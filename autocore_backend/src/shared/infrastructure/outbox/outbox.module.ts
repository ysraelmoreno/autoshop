import { Global, Module } from '@nestjs/common';
import { EVENT_BUS } from '../../application/ports/event-bus.interface';
import { PrismaOutboxEventBus } from './prisma-outbox-event-bus';
import { OutboxProcessor } from './outbox-processor';

/**
 * US-016: Replaces EventModule. Provides outbox-backed event bus and processor.
 */
@Global()
@Module({
  providers: [
    { provide: EVENT_BUS, useClass: PrismaOutboxEventBus },
    OutboxProcessor,
  ],
  exports: [EVENT_BUS],
})
export class OutboxModule {}
