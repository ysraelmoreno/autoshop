import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import type { Permission } from '../../domain/value-objects/permission.vo';
import type {
  IPolicyEvaluator,
  PolicyContext,
} from '../../application/ports/out/policy-evaluator.interface';
import type { PolicyRule } from '../../domain/policies/policy-rule.interface';
import { POLICY_RULES } from '../../application/constants';

interface CacheEntry {
  allowed: boolean;
  expiresAt: number;
}

const DEFAULT_TTL_MS = 60_000;
const SWEEP_INTERVAL_MS = 120_000;

/**
 * PolicyEngine that evaluates an ordered chain of PolicyRules
 * and caches decisions with a configurable TTL.
 *
 * Evaluation: first non-ABSTAIN decision wins. If all ABSTAIN → deny.
 * Cache key: tenantId|roleId|branchId|permission
 */
@Injectable()
export class CachedPolicyEngine implements IPolicyEvaluator, OnModuleDestroy {
  private readonly cache = new Map<string, CacheEntry>();
  private readonly sweepTimer: ReturnType<typeof setInterval>;
  private readonly ttlMs: number;

  constructor(@Inject(POLICY_RULES) private readonly rules: PolicyRule[]) {
    this.ttlMs = Number(process.env.POLICY_CACHE_TTL_MS) || DEFAULT_TTL_MS;
    this.sweepTimer = setInterval(() => this.sweep(), SWEEP_INTERVAL_MS);
  }

  onModuleDestroy(): void {
    clearInterval(this.sweepTimer);
  }

  async can(context: PolicyContext, permission: Permission): Promise<boolean> {
    const key = this.cacheKey(context, permission);
    const cached = this.cache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.allowed;
    }

    const allowed = await this.evaluate(context, permission);
    this.cache.set(key, { allowed, expiresAt: Date.now() + this.ttlMs });
    return allowed;
  }

  invalidateForRole(tenantId: string, roleId: string): void {
    const prefix = `${tenantId}|${roleId}|`;
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    }
  }

  invalidateAll(): void {
    this.cache.clear();
  }

  private async evaluate(
    context: PolicyContext,
    permission: Permission,
  ): Promise<boolean> {
    for (const rule of this.rules) {
      const decision = await rule.evaluate(context, permission);
      if (decision === 'ALLOW') return true;
      if (decision === 'DENY') return false;
    }
    return false;
  }

  private cacheKey(context: PolicyContext, permission: Permission): string {
    return `${context.tenantId}|${context.roleId}|${context.branchId ?? ''}|${context.departmentId ?? ''}|${permission.toString()}`;
  }

  private sweep(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache) {
      if (entry.expiresAt <= now) {
        this.cache.delete(key);
      }
    }
  }
}
