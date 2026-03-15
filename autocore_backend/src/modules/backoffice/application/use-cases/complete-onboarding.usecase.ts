import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { ITenantRepository } from '../../../tenant/domain/repositories/tenant.repository.interface';
import { TENANT_REPOSITORY } from '../../../tenant/application/constants';

export interface ICompleteOnboardingUseCase {
  execute(tenantId: string): Promise<void>;
}

@Injectable()
export class CompleteOnboardingUseCase implements ICompleteOnboardingUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepo: ITenantRepository,
  ) {}

  async execute(tenantId: string): Promise<void> {
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant) throw new NotFoundException('Tenant not found');
    if (tenant.onboardingCompleted) return;

    const updated = tenant.completeOnboarding();
    await this.tenantRepo.save(updated);
  }
}
