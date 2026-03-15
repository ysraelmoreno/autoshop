/**
 * Port (out): email sending. Implemented by infrastructure (e.g. Nodemailer, SES, Resend).
 */
export interface IEmailService {
  sendInvite(params: {
    to: string;
    tenantName: string;
    inviteUrl: string;
    roleName: string;
  }): Promise<void>;
}
