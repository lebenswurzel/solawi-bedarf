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
import nodemailer from "nodemailer";
import { config } from "../../config";
import { escapeHtmlEntities } from "@lebenswurzel/solawi-bedarf-shared/src/util/stringHelper";
import { Attachment, Options as MailOptions } from "nodemailer/lib/mailer";
import { getOrganizationInfo } from "../text/getOrganizationInfo";
import { EmailService, SendEmailRequest } from "../../ports/email";
import { ResultAsync } from "neverthrow";
import { InfrastructureError } from "../../error";
import { ResilientMailer } from "./emailDelivery";

const transporter = nodemailer.createTransport({
  host: config.email.host,
  port:
    typeof config.email.port === "number"
      ? config.email.port
      : parseInt(config.email.port),
  secure: false,
  requireTLS: true,
  auth: {
    user: config.email.username,
    pass: config.email.password,
  },
  logger: true,
});

const mailer = new ResilientMailer<MailOptions>(
  {
    verify: () => transporter.verify(),
    send: (options) => transporter.sendMail(options),
  },
  (fn, delayMs) => {
    const timer = setTimeout(() => {
      void fn();
    }, delayMs);
    return { cancel: () => clearTimeout(timer) };
  },
  (delayMs) => new Promise((resolve) => setTimeout(resolve, delayMs)),
);

const buildMailOptions = async ({
  sender,
  receiver,
  subject,
  paragraphs,
  html,
  attachments,
  bcc,
}: SendEmailRequest): Promise<MailOptions> => {
  if (!html && !paragraphs) {
    throw new Error("Must either specify 'html' or 'paragraphs'!");
  }
  if (html === undefined && paragraphs) {
    const content = paragraphs
      .map((v) => escapeHtmlEntities(v))
      .join("</p><p>");
    html =
      '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
      `<title>${subject}</title></head><body><p>${content}</p></body></html>`;
  }

  const attachementList: Attachment[] = [];

  for (const attachment of attachments || []) {
    attachementList.push({
      filename: attachment.filename,
      content: Buffer.from(await attachment.data.arrayBuffer()),
      encoding: "base64",
    });
  }

  const organizationInfo = await getOrganizationInfo();
  const senderName = organizationInfo.address.name;
  return {
    from: `"${senderName}" <${sender}>`,
    to: receiver,
    bcc,
    subject: subject,
    text: paragraphs ? paragraphs.join("\n\n") : undefined,
    html: html,
    attachments: attachementList.length ? attachementList : undefined,
  };
};

// Use NodemailerEmailService for new code!
export const sendEmail = async (request: SendEmailRequest) => {
  if (!config.email.enabled) {
    console.log(
      "Email sending is disabled! Attempt to send email to",
      request.receiver,
      "subject:",
      request.subject,
    );
    return;
  }

  const options = await buildMailOptions(request);
  await mailer.submit({
    receiver: request.receiver,
    subject: request.subject,
    payload: options,
  });
};

if (config.email.enabled) {
  console.log("Email enabled.");
  void mailer.start();
}

export class NodemailerEmailService implements EmailService {
  sendEmail(req: SendEmailRequest): ResultAsync<void, InfrastructureError> {
    return ResultAsync.fromThrowable(
      sendEmail,
      (err) => new InfrastructureError("email", err),
    )(req);
  }
}
