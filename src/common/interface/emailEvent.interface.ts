import { sendEmail } from "../utils/email";

type SendEmailParams = Parameters<typeof sendEmail>[0];

export interface IEmailEvent {
  recipients: Pick<SendEmailParams, "to" | "cc" | "bcc">;
  subject: string;
  html: string;
}