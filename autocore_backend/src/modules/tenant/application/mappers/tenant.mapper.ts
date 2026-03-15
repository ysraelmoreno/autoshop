import type { TenantAggregate } from '../../domain/aggregates/tenant.aggregate';
import type { TenantResponseDto, TenantSummaryDto } from '../dto/tenant-response.dto';

export function toTenantResponse(tenant: TenantAggregate): TenantResponseDto {
  return {
    id: tenant.id,
    legalName: tenant.legalName,
    tradeName: tenant.tradeName,
    taxId: tenant.taxId,
    legalType: tenant.legalType,
    country: tenant.country,
    timezone: tenant.timezone,
    currency: tenant.currency,
    language: tenant.language,
    billingAddress: tenant.billingAddress?.toJSON() ?? null,
    headquartersAddress: tenant.headquartersAddress?.toJSON() ?? null,
    primaryContact: tenant.primaryContact?.toJSON() ?? null,
    financialContact: tenant.financialContact?.toJSON() ?? null,
    technicalContact: tenant.technicalContact?.toJSON() ?? null,
    enabledFeatures: [...tenant.enabledFeatures],
  };
}

export function toTenantSummary(tenant: TenantAggregate): TenantSummaryDto {
  return {
    id: tenant.id,
    tradeName: tenant.tradeName,
    legalName: tenant.legalName,
  };
}
