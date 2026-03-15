import { Injectable, Logger } from '@nestjs/common';
import type { IEmailService } from '../../../../shared/application/ports/email-service.interface';

/**
 * Dev-only email service that logs invite emails to the console.
 * Replace with a real implementation (Nodemailer, SES, Resend) for production.
 */
@Injectable()
export class ConsoleEmailService implements IEmailService {
  private readonly logger = new Logger(ConsoleEmailService.name);

  async sendInvite(params: {
    to: string;
    tenantName: string;
    inviteUrl: string;
    roleName: string;
  }): Promise<void> {
    this.logger.log(
      `\n` +
        `╔══════════════════════════════════════════════╗\n` +
        `║           📧 INVITE EMAIL (dev)             ║\n` +
        `╠══════════════════════════════════════════════╣\n` +
        `║ To:     ${params.to}\n` +
        `║ Tenant: ${params.tenantName}\n` +
        `║ Role:   ${params.roleName}\n` +
        `║ Link:   ${params.inviteUrl}\n` +
        `╚══════════════════════════════════════════════╝`,
    );
  }
}
