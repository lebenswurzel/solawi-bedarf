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
import { describe, expect, test } from "vitest";
import {
  EmailOutbox,
  OUTBOX_CAP,
  OUTBOX_MAX_AGE_MS,
  ResilientMailer,
  SEND_RETRY_DELAY_MS,
  VERIFY_AUTH_INTERVAL_MS,
  VERIFY_BACKOFF_MS,
  VERIFY_TRANSIENT_INTERVAL_MS,
  isTransientMailError,
  verifyDelayMs,
} from "./emailDelivery";

const transient = (code: string) => Object.assign(new Error(code), { code });

const authError = () => Object.assign(new Error("auth"), { code: "EAUTH" });

const rejected = () =>
  Object.assign(new Error("rejected"), {
    code: "EENVELOPE",
    responseCode: 550,
  });

interface Payload {
  n: number;
}

class FakeClock {
  nowMs = 0;
  readonly delays: number[] = [];
  readonly sleeps: number[] = [];
  private timers: {
    at: number;
    fn: () => void | Promise<void>;
    cancelled: boolean;
  }[] = [];

  now = (): number => this.nowMs;

  schedule = (fn: () => void | Promise<void>, delayMs: number) => {
    this.delays.push(delayMs);
    const timer = { at: this.nowMs + delayMs, fn, cancelled: false };
    this.timers.push(timer);
    return {
      cancel: () => {
        timer.cancelled = true;
      },
    };
  };

  sleep = async (delayMs: number) => {
    this.sleeps.push(delayMs);
  };

  async advance(ms: number): Promise<void> {
    this.nowMs += ms;
    await this.drain();
  }

  private async drain(): Promise<void> {
    for (;;) {
      const pending = this.timers
        .filter((timer) => !timer.cancelled && timer.at <= this.nowMs)
        .sort((a, b) => a.at - b.at);
      if (pending.length === 0) {
        return;
      }
      const next = pending[0];
      this.timers = this.timers.filter((timer) => timer !== next);
      await next.fn();
    }
  }
}

const message = (n: number) => ({
  receiver: `user${n}@example.com`,
  subject: `subject ${n}`,
  payload: { n },
});

describe("verifyDelayMs", () => {
  test("uses the stepped backoff and then the steady interval", () => {
    const error = transient("EDNS");
    expect(
      VERIFY_BACKOFF_MS.map((_, attempt) => verifyDelayMs(attempt, error)),
    ).toEqual([5_000, 15_000, 30_000, 60_000]);
    expect(verifyDelayMs(VERIFY_BACKOFF_MS.length, error)).toBe(
      VERIFY_TRANSIENT_INTERVAL_MS,
    );
  });

  test("waits 15 minutes after the stepped backoff when authentication fails", () => {
    const error = authError();
    expect(verifyDelayMs(VERIFY_BACKOFF_MS.length, error)).toBe(
      VERIFY_AUTH_INTERVAL_MS,
    );
    expect(verifyDelayMs(0, error)).toBe(VERIFY_BACKOFF_MS[0]);
  });
});

describe("isTransientMailError", () => {
  test.each([
    "EDNS",
    "EAI_AGAIN",
    "ENOTFOUND",
    "ECONNRESET",
    "ECONNREFUSED",
    "ETIMEDOUT",
    "ESOCKET",
    "ECONNECTION",
  ])("retries %s", (code) => {
    expect(isTransientMailError(transient(code))).toBe(true);
  });

  test("does not retry authentication or recipient rejects", () => {
    expect(isTransientMailError(authError())).toBe(false);
    expect(isTransientMailError(rejected())).toBe(false);
    expect(
      isTransientMailError(
        Object.assign(new Error("busy"), { responseCode: 450 }),
      ),
    ).toBe(false);
  });
});

describe("EmailOutbox", () => {
  test("returns queued messages in order", () => {
    const outbox = new EmailOutbox<Payload>();
    expect(outbox.enqueue(message(1), 0)).toBe(true);
    expect(outbox.enqueue(message(2), 0)).toBe(true);

    expect(outbox.takeNext(0)?.payload).toEqual({ n: 1 });
    expect(outbox.takeNext(0)?.payload).toEqual({ n: 2 });
    expect(outbox.takeNext(0)).toBeUndefined();
  });

  test("drops a new message when the cap is reached", () => {
    const logs: string[] = [];
    const outbox = new EmailOutbox<Payload>(
      OUTBOX_CAP,
      OUTBOX_MAX_AGE_MS,
      (message) => logs.push(String(message)),
    );

    for (let n = 1; n <= OUTBOX_CAP; n++) {
      expect(outbox.enqueue(message(n), 0)).toBe(true);
    }
    expect(outbox.enqueue(message(OUTBOX_CAP + 1), 0)).toBe(false);
    expect(outbox.size).toBe(OUTBOX_CAP);
    expect(logs[0]).toContain("user21@example.com");
    expect(logs[0]).toContain("subject 21");

    expect(outbox.takeNext(0)?.payload).toEqual({ n: 1 });
    for (let n = 2; n < OUTBOX_CAP; n++) {
      outbox.takeNext(0);
    }
    expect(outbox.takeNext(0)?.payload).toEqual({ n: OUTBOX_CAP });
  });

  test("drops messages that have been waiting for 12 hours", () => {
    const logs: string[] = [];
    const outbox = new EmailOutbox<Payload>(
      OUTBOX_CAP,
      OUTBOX_MAX_AGE_MS,
      (message) => logs.push(String(message)),
    );
    outbox.enqueue(message(1), 0);

    expect(outbox.takeNext(OUTBOX_MAX_AGE_MS - 1)?.payload).toEqual({ n: 1 });
    outbox.returnToFront({
      ...message(1),
      enqueuedAt: 0,
    });

    expect(outbox.takeNext(OUTBOX_MAX_AGE_MS)).toBeUndefined();
    expect(logs.some((line) => line.includes("user1@example.com"))).toBe(true);
    expect(outbox.size).toBe(0);
  });

  test("puts a returned message ahead of mail that is still queued", () => {
    const outbox = new EmailOutbox<Payload>();
    outbox.enqueue(message(1), 0);
    outbox.enqueue(message(2), 0);
    const first = outbox.takeNext(0);
    expect(first?.payload).toEqual({ n: 1 });
    outbox.returnToFront(first!);
    expect(outbox.takeNext(0)?.payload).toEqual({ n: 1 });
    expect(outbox.takeNext(0)?.payload).toEqual({ n: 2 });
  });
});

describe("ResilientMailer", () => {
  const createMailer = (
    clock: FakeClock,
    transport: {
      verify: () => Promise<unknown>;
      send: (payload: Payload) => Promise<unknown>;
    },
    logs: unknown[][] = [],
  ) =>
    new ResilientMailer<Payload>(
      transport,
      clock.schedule,
      clock.sleep,
      clock.now,
      (...args) => logs.push(args),
    );

  test("stops verifying after the first success", async () => {
    const clock = new FakeClock();
    const logs: unknown[][] = [];
    let verifies = 0;
    const mailer = createMailer(
      clock,
      {
        verify: async () => {
          verifies += 1;
        },
        send: async () => ({ ok: true }),
      },
      logs,
    );

    await mailer.start();
    await clock.advance(VERIFY_AUTH_INTERVAL_MS);

    expect(verifies).toBe(1);
    expect(clock.delays).toEqual([]);
    expect(logs[0]).toEqual(["Server is ready to take our messages"]);
  });

  test("sends mail that arrived while verify was failing, in order", async () => {
    const clock = new FakeClock();
    let verifies = 0;
    const sent: Payload[] = [];
    const mailer = createMailer(clock, {
      verify: async () => {
        verifies += 1;
        if (verifies === 1) {
          throw transient("EAI_AGAIN");
        }
      },
      send: async (payload) => {
        sent.push(payload);
        return { ok: true };
      },
    });

    await mailer.start();
    await mailer.submit(message(1));
    await mailer.submit(message(2));
    expect(sent).toEqual([]);

    await clock.advance(clock.delays[0]);

    expect(sent).toEqual([{ n: 1 }, { n: 2 }]);
    expect(clock.delays).toEqual([VERIFY_BACKOFF_MS[0]]);
  });

  test("keeps the auth retry at 15 minutes after the stepped backoff", async () => {
    const clock = new FakeClock();
    const mailer = createMailer(clock, {
      verify: async () => {
        throw authError();
      },
      send: async () => ({ ok: true }),
    });

    await mailer.start();
    for (let i = 0; i < VERIFY_BACKOFF_MS.length; i++) {
      await clock.advance(clock.delays[i]);
    }

    expect(clock.delays).toEqual([
      ...VERIFY_BACKOFF_MS,
      VERIFY_AUTH_INTERVAL_MS,
    ]);
  });

  test("keeps retrying a DNS failure every 2 minutes", async () => {
    const clock = new FakeClock();
    const mailer = createMailer(clock, {
      verify: async () => {
        throw transient("EDNS");
      },
      send: async () => ({ ok: true }),
    });

    await mailer.start();
    for (let i = 0; i < VERIFY_BACKOFF_MS.length; i++) {
      await clock.advance(clock.delays[i]);
    }

    expect(clock.delays).toEqual([
      ...VERIFY_BACKOFF_MS,
      VERIFY_TRANSIENT_INTERVAL_MS,
    ]);
  });

  test("drops mail that is still queued after 12 hours", async () => {
    const clock = new FakeClock();
    const logs: unknown[][] = [];
    let verifies = 0;
    const sent: Payload[] = [];
    const mailer = createMailer(
      clock,
      {
        verify: async () => {
          verifies += 1;
          if (verifies === 1) {
            throw transient("EDNS");
          }
        },
        send: async (payload) => {
          sent.push(payload);
          return { ok: true };
        },
      },
      logs,
    );

    await mailer.start();
    await mailer.submit(message(1));
    clock.nowMs = OUTBOX_MAX_AGE_MS;
    await clock.advance(0);

    expect(sent).toEqual([]);
    expect(
      logs.some((line) => String(line[0]).includes("Email expired in outbox")),
    ).toBe(true);
  });

  test("drops mail submitted after the outbox is full", async () => {
    const clock = new FakeClock();
    const logs: unknown[][] = [];
    let verifies = 0;
    const sent: Payload[] = [];
    const mailer = createMailer(
      clock,
      {
        verify: async () => {
          verifies += 1;
          if (verifies === 1) {
            throw transient("ENOTFOUND");
          }
        },
        send: async (payload) => {
          sent.push(payload);
          return { ok: true };
        },
      },
      logs,
    );

    await mailer.start();
    for (let n = 1; n <= OUTBOX_CAP + 1; n++) {
      await mailer.submit(message(n));
    }
    await clock.advance(clock.delays[0]);

    expect(sent.map((payload) => payload.n)).toEqual(
      Array.from({ length: OUTBOX_CAP }, (_, index) => index + 1),
    );
    expect(
      logs.some((line) => String(line[0]).includes("Email outbox is full")),
    ).toBe(true);
  });

  test("retries a transient send and then delivers", async () => {
    const clock = new FakeClock();
    let attempts = 0;
    const mailer = createMailer(clock, {
      verify: async () => undefined,
      send: async () => {
        attempts += 1;
        if (attempts < 3) {
          throw transient("ECONNRESET");
        }
        return { accepted: true };
      },
    });

    await mailer.start();
    await mailer.submit(message(1));

    expect(attempts).toBe(3);
    expect(clock.sleeps).toEqual([SEND_RETRY_DELAY_MS, SEND_RETRY_DELAY_MS]);
    expect(clock.delays).toEqual([]);
  });

  test("holds a message when every transient send attempt fails", async () => {
    const clock = new FakeClock();
    let verifies = 0;
    let attempts = 0;
    const mailer = createMailer(clock, {
      verify: async () => {
        verifies += 1;
        if (verifies === 1) {
          return undefined;
        }
      },
      send: async () => {
        attempts += 1;
        if (attempts <= 3) {
          throw transient("ESOCKET");
        }
        return { accepted: true };
      },
    });

    await mailer.start();
    await mailer.submit(message(1));
    expect(attempts).toBe(3);
    expect(clock.delays).toEqual([VERIFY_BACKOFF_MS[0]]);

    await clock.advance(clock.delays[0]);

    expect(attempts).toBe(4);
    expect(verifies).toBe(2);
  });

  test("retries a failed message before mail waiting behind it", async () => {
    const clock = new FakeClock();
    let verifies = 0;
    const attempts: number[] = [];
    const mailer = createMailer(clock, {
      verify: async () => {
        verifies += 1;
        if (verifies === 1) {
          throw transient("ECONNRESET");
        }
      },
      send: async (payload) => {
        attempts.push(payload.n);
        const firstAttempts = attempts.filter((n) => n === 1).length;
        if (payload.n === 1 && firstAttempts <= 3) {
          throw transient("ECONNRESET");
        }
        return { ok: true };
      },
    });

    await mailer.start();
    await mailer.submit(message(1));
    await mailer.submit(message(2));
    await clock.advance(clock.delays[0]);
    expect(attempts).toEqual([1, 1, 1]);

    await clock.advance(clock.delays[1]);

    expect(attempts).toEqual([1, 1, 1, 1, 2]);
  });

  test("rejects a recipient failure without retrying or holding it", async () => {
    const clock = new FakeClock();
    let attempts = 0;
    const mailer = createMailer(clock, {
      verify: async () => undefined,
      send: async () => {
        attempts += 1;
        throw rejected();
      },
    });

    await mailer.start();
    await expect(mailer.submit(message(1))).rejects.toMatchObject({
      responseCode: 550,
    });
    await clock.advance(VERIFY_TRANSIENT_INTERVAL_MS);

    expect(attempts).toBe(1);
    expect(clock.sleeps).toEqual([]);
    expect(clock.delays).toEqual([]);
  });

  test("continues the queue after a permanent reject", async () => {
    const clock = new FakeClock();
    let verifies = 0;
    const sent: Payload[] = [];
    const mailer = createMailer(clock, {
      verify: async () => {
        verifies += 1;
        if (verifies === 1) {
          throw transient("ECONNREFUSED");
        }
      },
      send: async (payload) => {
        sent.push(payload);
        if (payload.n === 1) {
          throw rejected();
        }
        return { ok: true };
      },
    });

    await mailer.start();
    await mailer.submit(message(1));
    await mailer.submit(message(2));
    await clock.advance(clock.delays[0]);

    expect(sent).toEqual([{ n: 1 }, { n: 2 }]);
  });
});
