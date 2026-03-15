import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { ITenantRepository } from '../../domain/repositories/tenant.repository.interface';
import type { ICreateTenantUseCase } from '../ports/in/create-tenant.usecase.port';
import type { CreateTenantDto } from '../dto/create-tenant.dto';
import type { TenantResponseDto } from '../dto/tenant-response.dto';
import { TenantAggregate } from '../../domain/aggregates/tenant.aggregate';
import { Address } from '../../domain/value-objects/address.vo';
import { Contact } from '../../domain/value-objects/contact.vo';
import type { LegalTypeValue } from '../../domain/value-objects/legal-type.vo';
import { resolvePreset } from '../../domain/value-objects/feature-key.vo';
import { toTenantResponse } from '../mappers/tenant.mapper';
import { TENANT_REPOSITORY } from '../constants';

@Injectable()
export class CreateTenantUseCase implements ICreateTenantUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly repository: ITenantRepository,
  ) {}

  async execute(dto: CreateTenantDto): Promise<TenantResponseDto> {
    const existing = await this.repository.findByTaxId(dto.taxId);
    if (existing) {
      throw new Error(`Tenant with taxId ${dto.taxId} already exists`);
    }

    const enabledFeatures =
      dto.enabledFeatures ??
      (dto.preset ? resolvePreset(dto.preset) : undefined);

    const tenant = TenantAggregate.create({
      id: randomUUID(),
      legalName: dto.legalName,
      tradeName: dto.tradeName,
      taxId: dto.taxId,
      legalType: dto.legalType as LegalTypeValue,
      country: dto.country,
      timezone: dto.timezone,
      currency: dto.currency,
      language: dto.language,
      enabledFeatures,
      billingAddress: dto.billingAddress
        ? Address.create({
            ...dto.billingAddress,
            complement: dto.billingAddress.complement ?? null,
          })
        : null,
      headquartersAddress: dto.headquartersAddress
        ? Address.create({
            ...dto.headquartersAddress,
            complement: dto.headquartersAddress.complement ?? null,
          })
        : null,
      primaryContact: dto.primaryContact
        ? Contact.create(dto.primaryContact)
        : null,
      financialContact: dto.financialContact
        ? Contact.create(dto.financialContact)
        : null,
      technicalContact: dto.technicalContact
        ? Contact.create(dto.technicalContact)
        : null,
    });

    await this.repository.save(tenant);
    return toTenantResponse(tenant);
  }
}
