import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { IInviteRepository } from '../../domain/repositories/invite.repository.interface';
import { InviteEntity } from '../../domain/entities/invite.entity';

@Injectable()
export class PrismaInviteRepository implements IInviteRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByToken(token: string): Promise<InviteEntity | null> {
    const row = await this.prisma.invite.findUnique({ where: { token } });
    return row ? toEntity(row) : null;
  }

  async findByTenant(tenantId: string): Promise<InviteEntity[]> {
    const rows = await this.prisma.invite.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toEntity);
  }

  async save(invite: InviteEntity): Promise<void> {
    await this.prisma.invite.create({
      data: {
        id: invite.id,
        tenantId: invite.tenantId,
        email: invite.email,
        roleName: invite.roleName,
        token: invite.token,
        expiresAt: invite.expiresAt,
        acceptedAt: invite.acceptedAt,
        revokedAt: invite.revokedAt,
      },
    });
  }

  async markAccepted(id: string): Promise<void> {
    await this.prisma.invite.update({
      where: { id },
      data: { acceptedAt: new Date() },
    });
  }

  async markRevoked(id: string): Promise<void> {
    await this.prisma.invite.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }
}

function toEntity(row: {
  id: string;
  tenantId: string;
  email: string;
  roleName: string;
  token: string;
  expiresAt: Date;
  acceptedAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
}): InviteEntity {
  return InviteEntity.create({
    id: row.id,
    tenantId: row.tenantId,
    email: row.email,
    roleName: row.roleName,
    token: row.token,
    expiresAt: row.expiresAt,
    acceptedAt: row.acceptedAt,
    revokedAt: row.revokedAt,
    createdAt: row.createdAt,
  });
}
