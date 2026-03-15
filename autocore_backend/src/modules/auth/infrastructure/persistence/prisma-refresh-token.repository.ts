import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type {
  IRefreshTokenStore,
  StoredRefreshToken,
} from '../../application/ports/out/refresh-token-store.interface';

@Injectable()
export class PrismaRefreshTokenRepository implements IRefreshTokenStore {
  constructor(private readonly prisma: PrismaService) {}

  async save(token: StoredRefreshToken): Promise<void> {
    await this.prisma.refreshToken.create({
      data: {
        id: token.id,
        userId: token.userId,
        tokenHash: token.tokenHash,
        family: token.family,
        expiresAt: token.expiresAt,
        revokedAt: token.revokedAt,
      },
    });
  }

  async findByTokenHash(hash: string): Promise<StoredRefreshToken | null> {
    const row = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hash },
    });
    return row ?? null;
  }

  async revokeByTokenHash(hash: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: hash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeFamily(family: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { family, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async deleteExpired(): Promise<number> {
    const result = await this.prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
    return result.count;
  }
}
