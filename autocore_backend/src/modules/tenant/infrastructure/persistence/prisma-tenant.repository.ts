import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { ITenantRepository } from '../../domain/repositories/tenant.repository.interface';
import { TenantAggregate } from '../../domain/aggregates/tenant.aggregate';
import { Address } from '../../domain/value-objects/address.vo';
import { Contact } from '../../domain/value-objects/contact.vo';
import type { LegalTypeValue } from '../../domain/value-objects/legal-type.vo';

function toJsonValue(vo: object): Prisma.InputJsonValue {
  return vo as unknown as Prisma.InputJsonValue;
}

type TenantRow = {
  id: string;
  version: number;
  legalName: string;
  tradeName: string;
  taxId: string;
  legalType: string;
  country: string;
  timezone: string;
  currency: string;
  language: string;
  billingAddress: unknown;
  headquartersAddress: unknown;
  primaryContact: unknown;
  financialContact: unknown;
  technicalContact: unknown;
  enabledFeatures: unknown;
  onboardingCompleted: boolean;
};

function toAggregate(row: TenantRow): TenantAggregate {
  return TenantAggregate.fromPersistence({
    id: row.id,
    version: row.version,
    legalName: row.legalName,
    tradeName: row.tradeName,
    taxId: row.taxId,
    legalType: row.legalType as LegalTypeValue,
    country: row.country,
    timezone: row.timezone,
    currency: row.currency,
    language: row.language,
    billingAddress: Address.fromPersistence(row.billingAddress),
    headquartersAddress: Address.fromPersistence(row.headquartersAddress),
    primaryContact: Contact.fromPersistence(row.primaryContact),
    financialContact: Contact.fromPersistence(row.financialContact),
    technicalContact: Contact.fromPersistence(row.technicalContact),
    enabledFeatures: Array.isArray(row.enabledFeatures)
      ? (row.enabledFeatures as string[])
      : [],
    onboardingCompleted: row.onboardingCompleted,
  });
}

@Injectable()
export class PrismaTenantRepository implements ITenantRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<TenantAggregate | null> {
    const row = await this.prisma.tenant.findUnique({ where: { id } });
    return row ? toAggregate(row) : null;
  }

  async findByTaxId(taxId: string): Promise<TenantAggregate | null> {
    const row = await this.prisma.tenant.findUnique({ where: { taxId } });
    return row ? toAggregate(row) : null;
  }

  async findByIds(ids: string[]): Promise<TenantAggregate[]> {
    if (ids.length === 0) return [];
    const rows = await this.prisma.tenant.findMany({
      where: { id: { in: ids } },
    });
    return rows.map(toAggregate);
  }

  async findAll(): Promise<TenantAggregate[]> {
    const rows = await this.prisma.tenant.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toAggregate);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.tenant.delete({ where: { id } });
  }

  async save(tenant: TenantAggregate): Promise<void> {
    const existing = await this.prisma.tenant.findUnique({
      where: { id: tenant.id },
    });

    if (
      existing &&
      tenant.version !== existing.version + 1 &&
      tenant.version !== 1
    ) {
      throw new Error('Optimistic locking: version conflict');
    }

    const data = {
      version: tenant.version,
      legalName: tenant.legalName,
      tradeName: tenant.tradeName,
      taxId: tenant.taxId,
      legalType: tenant.legalType,
      country: tenant.country,
      timezone: tenant.timezone,
      currency: tenant.currency,
      language: tenant.language,
      billingAddress: tenant.billingAddress
        ? toJsonValue(tenant.billingAddress.toJSON())
        : Prisma.DbNull,
      headquartersAddress: tenant.headquartersAddress
        ? toJsonValue(tenant.headquartersAddress.toJSON())
        : Prisma.DbNull,
      primaryContact: tenant.primaryContact
        ? toJsonValue(tenant.primaryContact.toJSON())
        : Prisma.DbNull,
      financialContact: tenant.financialContact
        ? toJsonValue(tenant.financialContact.toJSON())
        : Prisma.DbNull,
      technicalContact: tenant.technicalContact
        ? toJsonValue(tenant.technicalContact.toJSON())
        : Prisma.DbNull,
      enabledFeatures: tenant.enabledFeatures as unknown as Prisma.InputJsonValue,
      onboardingCompleted: tenant.onboardingCompleted,
    };

    await this.prisma.tenant.upsert({
      where: { id: tenant.id },
      create: { id: tenant.id, ...data },
      update: data,
    });
  }
}
