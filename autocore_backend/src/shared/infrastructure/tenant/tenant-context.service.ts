import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import type { Request } from 'express';
import type { ITenantContext } from '../../domain/tenant-context.interface';

@Injectable({ scope: Scope.REQUEST })
export class TenantContextService implements ITenantContext {
  constructor(
    @Inject(REQUEST) private readonly request: Request & { tenantId?: string },
  ) {}

  getTenantId(): string {
    const req = this.request as Request & {
      user?: { tenantId: string };
      tenantId?: string;
    };
    const id = req.user?.tenantId ?? req.tenantId;
    if (id == null || id === '') {
      throw new Error(
        'TenantContext: tenantId not set. Ensure TenantMiddleware or JwtAuthGuard runs first.',
      );
    }
    return id;
  }
}
