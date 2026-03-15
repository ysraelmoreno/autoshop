import { Module } from '@nestjs/common';
import { AUDIT_ENTRY_REPOSITORY } from './application/constants';
import { AuditDomainEventsHandler } from './infrastructure/handlers/audit-domain-events.handler';
import { PrismaAuditEntryRepository } from './infrastructure/persistence/prisma-audit-entry.repository';

@Module({
  providers: [
    {
      provide: AUDIT_ENTRY_REPOSITORY,
      useClass: PrismaAuditEntryRepository,
    },
    AuditDomainEventsHandler,
  ],
})
export class AuditModule {}
