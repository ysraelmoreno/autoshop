import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { IPasswordHasher } from '../../../auth/application/ports/out/password-hasher.interface';
import { TenantAggregate } from '../../../tenant/domain/aggregates/tenant.aggregate';
import { UserAggregate } from '../../../auth/domain/aggregates/user.aggregate';
import { TenantMembership } from '../../../auth/domain/entities/tenant-membership.entity';
import { RoleAggregate } from '../../../auth/domain/aggregates/role.aggregate';
import { Address } from '../../../tenant/domain/value-objects/address.vo';
import { Contact } from '../../../tenant/domain/value-objects/contact.vo';
import type { LegalTypeValue } from '../../../tenant/domain/value-objects/legal-type.vo';
import { resolvePreset } from '../../../tenant/domain/value-objects/feature-key.vo';
import { Permission } from '../../../auth/domain/value-objects/permission.vo';
import { PASSWORD_HASHER } from '../../../auth/application/constants';
import type { CreateTenantWithOwnerDto } from '../dto/create-tenant-with-owner.dto';
import type {
  ICreateTenantWithOwnerUseCase,
  CreateTenantWithOwnerResult,
} from '../ports/in/create-tenant-with-owner.usecase.port';

const DEFAULT_ADMIN_PERMISSIONS: Permission[] = [
  Permission.create('service-order', 'read'),
  Permission.create('service-order', 'create'),
  Permission.create('service-order', 'approve'),
  Permission.create('service-order', 'manage'),
  Permission.create('service-order', 'cancel'),
  Permission.create('clients', 'read'),
  Permission.create('clients', 'create'),
  Permission.create('clients', 'update'),
  Permission.create('clients', 'delete'),
  Permission.create('inventory', 'read'),
  Permission.create('inventory', 'create'),
  Permission.create('inventory', 'update'),
  Permission.create('inventory', 'delete'),
  Permission.create('vehicles', 'read'),
  Permission.create('vehicles', 'create'),
  Permission.create('vehicles', 'update'),
  Permission.create('vehicles', 'delete'),
  Permission.create('branches', 'read'),
  Permission.create('branches', 'create'),
  Permission.create('branches', 'update'),
  Permission.create('branches', 'delete'),
  Permission.create('users', 'create'),
  Permission.create('users', 'read'),
  Permission.create('users', 'update'),
  Permission.create('users', 'delete'),
];

@Injectable()
export class CreateTenantWithOwnerUseCase
  implements ICreateTenantWithOwnerUseCase
{
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(
    dto: CreateTenantWithOwnerDto,
  ): Promise<CreateTenantWithOwnerResult> {
    const existing = await this.prisma.tenant.findUnique({
      where: { taxId: dto.taxId },
    });
    if (existing) {
      throw new Error(`Tenant with taxId ${dto.taxId} already exists`);
    }

    const enabledFeatures =
      dto.enabledFeatures ?? (dto.preset ? resolvePreset(dto.preset) : []);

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

    if (!dto.owner) {
      await this.persistTenant(tenant);
      return {
        tenantId: tenant.id,
        tradeName: tenant.tradeName,
        legalName: tenant.legalName,
      };
    }

    const ownerEmail = dto.owner.email.toLowerCase().trim();
    const passwordHash = await this.passwordHasher.hash(dto.owner.password);

    let existingUser = await this.prisma.user.findUnique({
      where: { email: ownerEmail },
    });

    const userId = existingUser?.id ?? randomUUID();
    const roleId = randomUUID();
    const membershipId = randomUUID();

    const permissionsJson = DEFAULT_ADMIN_PERMISSIONS.map((p) => p.toString());

    await this.prisma.$transaction(async (tx) => {
      await tx.tenant.create({
        data: {
          id: tenant.id,
          version: tenant.version,
          legalName: tenant.legalName,
          tradeName: tenant.tradeName,
          taxId: tenant.taxId,
          legalType: tenant.legalType,
          country: tenant.country,
          timezone: tenant.timezone,
          currency: tenant.currency,
          language: tenant.language,
          enabledFeatures: tenant.enabledFeatures as any,
          billingAddress: tenant.billingAddress
            ? (tenant.billingAddress.toJSON() as any)
            : undefined,
          headquartersAddress: tenant.headquartersAddress
            ? (tenant.headquartersAddress.toJSON() as any)
            : undefined,
          primaryContact: tenant.primaryContact
            ? (tenant.primaryContact.toJSON() as any)
            : undefined,
          financialContact: tenant.financialContact
            ? (tenant.financialContact.toJSON() as any)
            : undefined,
          technicalContact: tenant.technicalContact
            ? (tenant.technicalContact.toJSON() as any)
            : undefined,
        },
      });

      if (!existingUser) {
        await tx.user.create({
          data: {
            id: userId,
            version: 1,
            email: ownerEmail,
            passwordHash,
          },
        });
      }

      await tx.role.create({
        data: {
          id: roleId,
          tenantId: tenant.id,
          version: 1,
          name: 'ADMIN',
          permissions: permissionsJson,
        },
      });

      await tx.tenantMembership.create({
        data: {
          id: membershipId,
          userId,
          tenantId: tenant.id,
          version: 1,
          roleId,
        },
      });
    });

    return {
      tenantId: tenant.id,
      tradeName: tenant.tradeName,
      legalName: tenant.legalName,
      ownerId: userId,
      ownerEmail,
    };
  }

  private async persistTenant(tenant: TenantAggregate): Promise<void> {
    await this.prisma.tenant.create({
      data: {
        id: tenant.id,
        version: tenant.version,
        legalName: tenant.legalName,
        tradeName: tenant.tradeName,
        taxId: tenant.taxId,
        legalType: tenant.legalType,
        country: tenant.country,
        timezone: tenant.timezone,
        currency: tenant.currency,
        language: tenant.language,
        enabledFeatures: tenant.enabledFeatures as any,
        billingAddress: tenant.billingAddress
          ? (tenant.billingAddress.toJSON() as any)
          : undefined,
        headquartersAddress: tenant.headquartersAddress
          ? (tenant.headquartersAddress.toJSON() as any)
          : undefined,
        primaryContact: tenant.primaryContact
          ? (tenant.primaryContact.toJSON() as any)
          : undefined,
        financialContact: tenant.financialContact
          ? (tenant.financialContact.toJSON() as any)
          : undefined,
        technicalContact: tenant.technicalContact
          ? (tenant.technicalContact.toJSON() as any)
          : undefined,
      },
    });
  }
}
