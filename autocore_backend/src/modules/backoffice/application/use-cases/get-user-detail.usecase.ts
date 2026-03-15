import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { IGetUserDetailUseCase } from '../ports/in/get-user-detail.usecase.port';
import type { UserDetailResponseDto } from '../dto/user-detail-response.dto';

@Injectable()
export class GetUserDetailUseCase implements IGetUserDetailUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: string): Promise<UserDetailResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        memberships: {
          include: {
            tenant: { select: { tradeName: true } },
            role: { select: { name: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
      memberships: user.memberships.map((m) => ({
        id: m.id,
        tenantId: m.tenantId,
        tenantTradeName: m.tenant.tradeName,
        roleId: m.roleId,
        roleName: m.role.name,
        branchId: m.branchId,
        departmentId: m.departmentId,
        createdAt: m.createdAt.toISOString(),
      })),
    };
  }
}
