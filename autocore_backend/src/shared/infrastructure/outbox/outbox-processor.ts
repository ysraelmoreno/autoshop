import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { EVENT_BUS } from '../../application/ports/event-bus.interface';
import type { IEventBus } from '../../application/ports/event-bus.interface';
import type { DomainEvent } from '../../domain/domain-event';
import { PrismaService } from '../prisma/prisma.service';

const POLL_INTERVAL_MS = 2_000;
const BATCH_SIZE = 50;

/**
 * US-016: Internal worker that polls unprocessed outbox events and dispatches
 * them to registered handlers via IEventBus.dispatch().
 * Marks events as processed after successful delivery.
 */
@Injectable()
export class OutboxProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OutboxProcessor.name);
  private timer: ReturnType<typeof setInterval> | null = null;
  private processing = false;

  constructor(
    private readonly prisma: PrismaService,
    @Inject(EVENT_BUS) private readonly eventBus: IEventBus,
  ) {}

  onModuleInit(): void {
    this.timer = setInterval(() => void this.processEvents(), POLL_INTERVAL_MS);
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  private async processEvents(): Promise<void> {
    if (this.processing) return;
    this.processing = true;

    try {
      const rows = await this.prisma.outboxEvent.findMany({
        where: { processedAt: null },
        orderBy: { createdAt: 'asc' },
        take: BATCH_SIZE,
      });

      for (const row of rows) {
        try {
          const event = row.payload as unknown as DomainEvent;
          await this.eventBus.dispatch(event);
          await this.prisma.outboxEvent.update({
            where: { id: row.id },
            data: { processedAt: new Date() },
          });
        } catch (err) {
          this.logger.error(
            `Failed to process outbox event ${row.id} (${row.type}): ${
              err instanceof Error ? err.message : String(err)
            }`,
          );
        }
      }
    } catch (err) {
      this.logger.error(
        `Outbox polling error: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      this.processing = false;
    }
  }
}
