import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { tap } from 'rxjs';

const CORRELATION_ID_HEADER = 'x-correlation-id';

export type RequestWithCorrelation = Request & {
  correlationId?: string;
  tenantId?: string;
  user?: { tenantId: string; userId?: string; email?: string };
};

/**
 * US-012: Interceptor global – log estruturado por request com tenant e CorrelationId.
 * Gera ou propaga X-Correlation-Id; loga ao final da request em JSON.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const http = context.switchToHttp();
    const req = http.getRequest<RequestWithCorrelation>();
    const correlationId =
      (req.headers[CORRELATION_ID_HEADER] as string) || randomUUID();
    req.correlationId = correlationId;

    const start = Date.now();
    const method = req.method;
    const url = req.url;

    return next.handle().pipe(
      tap({
        next: () => {
          const res = http.getResponse<Response>();
          const tenantId = req.tenantId ?? req.user?.tenantId ?? '(no-tenant)';
          const log = {
            timestamp: new Date().toISOString(),
            correlationId,
            tenantId,
            method,
            url,
            statusCode: res.statusCode,
            durationMs: Date.now() - start,
          };
          console.log(JSON.stringify(log));
        },
        error: () => {
          const res = http.getResponse<Response>();
          const tenantId = req.tenantId ?? req.user?.tenantId ?? '(no-tenant)';
          const log = {
            timestamp: new Date().toISOString(),
            correlationId,
            tenantId,
            method,
            url,
            statusCode: res.statusCode ?? 500,
            durationMs: Date.now() - start,
          };
          console.log(JSON.stringify(log));
        },
      }),
    );
  }
}
