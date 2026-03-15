import { Inject, Injectable } from '@nestjs/common';
import type { ITenantRepository } from '../../domain/repositories/tenant.repository.interface';
import type { IUpdateTenantUseCase } from '../ports/in/update-tenant.usecase.port';
import type { UpdateTenantDto } from '../dto/update-tenant.dto';
import type { TenantResponseDto } from '../dto/tenant-response.dto';
import { Address } from '../../domain/value-objects/address.vo';
import { Contact } from '../../domain/value-objects/contact.vo';
import type { LegalTypeValue } from '../../domain/value-objects/legal-type.vo';
import { toTenantResponse } from '../mappers/tenant.mapper';
import { TENANT_REPOSITORY } from '../constants';

@Injectable()
export class UpdateTenantUseCase implements IUpdateTenantUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly repository: ITenantRepository,
  ) {}

  async execute(
    tenantId: string,
    dto: UpdateTenantDto,
  ): Promise<TenantResponseDto | null> {
    const tenant = await this.repository.findById(tenantId);
    if (!tenant) return null;

    const updated = tenant.update({
      legalName: dto.legalName,
      tradeName: dto.tradeName,
      taxId: dto.taxId,
      legalType: dto.legalType as LegalTypeValue | undefined,
      country: dto.country,
      timezone: dto.timezone,
      currency: dto.currency,
      language: dto.language,
      enabledFeatures: dto.enabledFeatures,
      billingAddress:
        dto.billingAddress === null
          ? null
          : dto.billingAddress
            ? Address.create({
                ...dto.billingAddress,
                complement: dto.billingAddress.complement ?? null,
              })
            : undefined,
      headquartersAddress:
        dto.headquartersAddress === null
          ? null
          : dto.headquartersAddress
            ? Address.create({
                ...dto.headquartersAddress,
                complement: dto.headquartersAddress.complement ?? null,
              })
            : undefined,
      primaryContact:
        dto.primaryContact === null
          ? null
          : dto.primaryContact
            ? Contact.create(dto.primaryContact)
            : undefined,
      financialContact:
        dto.financialContact === null
          ? null
          : dto.financialContact
            ? Contact.create(dto.financialContact)
            : undefined,
      technicalContact:
        dto.technicalContact === null
          ? null
          : dto.technicalContact
            ? Contact.create(dto.technicalContact)
            : undefined,
    });

    await this.repository.save(updated);
    return toTenantResponse(updated);
  }
}
