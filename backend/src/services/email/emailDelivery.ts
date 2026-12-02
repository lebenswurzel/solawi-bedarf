/*
This file is part of the SoLawi Bedarf app

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

export const VERIFY_BACKOFF_MS = [5_000, 15_000, 30_000, 60_000] as const;
export const VERIFY_TRANSIENT_INTERVAL_MS = 2 * 60 * 1000;
export const VERIFY_AUTH_INTERVAL_MS = 15 * 60 * 1000;
export const OUTBOX_CAP = 20;
export const OUTBOX_MAX_AGE_MS = 12 * 60 * 60 * 1000;
export const SEND_ATTEMPTS = 3;
export const SEND_RETRY_DELAY_MS = 1_000;

const TRANSIENT_CODES = new Set([
  "EDNS",
  "EAI_AGAIN",
  "ENOTFOUND",
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "ESOCKET",
  "ECONNECTION",
]);

export interface Cancelable {
  cancel: () => void;
}

export type ScheduleFn = (
  fn: () => void | Promise<void>,
  delayMs: number,
) => Cancelable;

export type LogFn = (...args: unknown[]) => void;

export interface OutboundMessage<T> {
  receiver?: string;
  subject: string;
  payload: T;
  enqueuedAt: number;
}

export function mailErrorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return undefined;
  }
  const code = error.code;
  return typeof code === "string" ? code : undefined;
}

export function mailResponseCode(error: unknown): number | undefined {
  if (
    typeof error !== "object" ||
    error === null ||
    !("responseCode" in error)
  ) {
    return undefined;
  }
  const responseCode = error.responseCode;
  return typeof responseCode === "number" ? responseCode : undefined;
}

export function isAuthMailError(error: unknown): boolean {
  return mailErrorCode(error) === "EAUTH" || mailResponseCode(error) === 535;
}

export function isTransientMailError(error: unknown): boolean {
  if (isAuthMailError(error)) {
    return false;
  }
  const responseCode = mailResponseCode(error);
  if (responseCode !== undefined && responseCode >= 500) {
    return false;
  }
  const code = mailErrorCode(error);
  return code !== undefined && TRANSIENT_CODES.has(code);
}

export function verifyDelayMs(attempt: number, error: unknown): number {
  if (attempt >= 0 && attempt < VERIFY_BACKOFF_MS.length) {
    return VERIFY_BACKOFF_MS[attempt];
  }
  return isAuthMailError(error)
    ? VERIFY_AUTH_INTERVAL_MS
    : VERIFY_TRANSIENT_INTERVAL_MS;
}

export class EmailOutbox<T> {
  private items: OutboundMessage<T>[] = [];

  constructor(
    private readonly cap = OUTBOX_CAP,
    private readonly maxAgeMs = OUTBOX_MAX_AGE_MS,
    private readonly log: LogFn = console.log,
  ) {}

  get size(): number {
    return this.items.length;
  }

  enqueue(
    message: Omit<OutboundMessage<T>, "enqueuedAt">,
    now: number,
  ): boolean {
    this.dropExpired(now);
    if (this.items.length >= this.cap) {
      this.log(
        `Email outbox is full. Dropping message to ${message.receiver} subject: ${message.subject}`,
      );
      return false;
    }
    this.items.push({ ...message, enqueuedAt: now });
    return true;
  }

  takeNext(now: number): OutboundMessage<T> | undefined {
    this.dropExpired(now);
    return this.items.shift();
  }

  returnToFront(message: OutboundMessage<T>): void {
    this.items.unshift(message);
  }

  private dropExpired(now: number): void {
    const kept: OutboundMessage<T>[] = [];
    for (const item of this.items) {
      if (now - item.enqueuedAt >= this.maxAgeMs) {
        this.log(
          `Email expired in outbox. Dropping message to ${item.receiver} subject: ${item.subject}`,
        );
      } else {
        kept.push(item);
      }
    }
    this.items = kept;
  }
}

export async function sendWithRetries(
  send: () => Promise<unknown>,
  sleep: (delayMs: number) => Promise<void>,
  attempts = SEND_ATTEMPTS,
  retryDelayMs = SEND_RETRY_DELAY_MS,
): Promise<unknown> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await send();
    } catch (error) {
      lastError = error;
      if (!isTransientMailError(error) || attempt + 1 >= attempts) {
        throw error;
      }
      await sleep(retryDelayMs);
    }
  }
  throw lastError;
}

export interface MailTransport<T> {
  verify: () => Promise<unknown>;
  send: (payload: T) => Promise<unknown>;
}

export class ResilientMailer<T> {
  private readonly outbox: EmailOutbox<T>;
  private ready = false;
  private verifying = false;
  private attempt = 0;
  private timer: Cancelable | null = null;
  private tail: Promise<void> = Promise.resolve();

  constructor(
    private readonly transport: MailTransport<T>,
    private readonly schedule: ScheduleFn,
    private readonly sleep: (delayMs: number) => Promise<void>,
    private readonly now: () => number = Date.now,
    private readonly log: LogFn = console.log,
    outboxCap = OUTBOX_CAP,
    outboxMaxAgeMs = OUTBOX_MAX_AGE_MS,
  ) {
    this.outbox = new EmailOutbox<T>(outboxCap, outboxMaxAgeMs, log);
  }

  start(): Promise<void> {
    return this.tick();
  }

  submit(message: Omit<OutboundMessage<T>, "enqueuedAt">): Promise<void> {
    return this.enqueueWork(async () => {
      if (!this.ready) {
        this.hold(message);
        return;
      }
      await this.trySend({ ...message, enqueuedAt: this.now() }, true);
    });
  }

  private hold(message: Omit<OutboundMessage<T>, "enqueuedAt">): void {
    this.outbox.enqueue(message, this.now());
    this.ensureVerifyScheduled();
  }

  private async tick(): Promise<void> {
    if (this.verifying) {
      return;
    }
    this.verifying = true;
    try {
      await this.transport.verify();
      this.attempt = 0;
      this.clearTimer();
      this.log("Server is ready to take our messages");
      await this.enqueueWork(async () => {
        this.ready = true;
        await this.flush();
      });
    } catch (error) {
      this.ready = false;
      const delay = verifyDelayMs(this.attempt, error);
      this.attempt += 1;
      this.log(error);
      this.log(
        `SMTP verify failed. Mail is held until a later attempt succeeds. Retrying in ${delay} ms.`,
      );
      this.armTimer(delay);
    } finally {
      this.verifying = false;
    }
  }

  private async flush(): Promise<void> {
    while (this.ready) {
      const next = this.outbox.takeNext(this.now());
      if (!next) {
        return;
      }
      await this.trySend(next, false);
    }
  }

  private async trySend(
    message: OutboundMessage<T>,
    throwOnPermanent: boolean,
  ): Promise<void> {
    try {
      const info = await sendWithRetries(
        () => this.transport.send(message.payload),
        this.sleep,
      );
      this.log("sendEmail", info);
    } catch (error) {
      if (isTransientMailError(error)) {
        this.ready = false;
        this.outbox.returnToFront(message);
        this.log(error);
        this.log(
          `SMTP send failed. Message to ${message.receiver} subject: ${message.subject} is held until SMTP is ready again.`,
        );
        this.armTimer(verifyDelayMs(this.attempt, error));
        return;
      }
      this.log(
        `SMTP rejected message to ${message.receiver} subject: ${message.subject}`,
        error,
      );
      if (throwOnPermanent) {
        throw error;
      }
    }
  }

  private ensureVerifyScheduled(): void {
    if (this.ready || this.verifying || this.timer) {
      return;
    }
    this.armTimer(0);
  }

  private armTimer(delayMs: number): void {
    this.clearTimer();
    this.timer = this.schedule(() => this.tick(), delayMs);
  }

  private clearTimer(): void {
    this.timer?.cancel();
    this.timer = null;
  }

  private enqueueWork<R>(fn: () => Promise<R>): Promise<R> {
    const run = this.tail.then(fn, fn);
    this.tail = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }
}
