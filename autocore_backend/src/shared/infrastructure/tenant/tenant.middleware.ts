import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

export const TENANT_HEADER = 'x-tenant-id';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(
    req: Request & { tenantId?: string },
    _res: Response,
    next: NextFunction,
  ): void {
    const raw = req.headers[TENANT_HEADER];
    const value = Array.isArray(raw) ? raw[0] : raw;
    req.tenantId =
      typeof value === 'string' && UUID_RE.test(value) ? value : undefined;
    next();
  }
}
