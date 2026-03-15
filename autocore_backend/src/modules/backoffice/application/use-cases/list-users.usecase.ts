import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { IListUsersUseCase } from '../ports/in/list-users.usecase.port';
import type { UserResponseDto } from '../dto/user-response.dto';

@Injectable()
export class ListUsersUseCase implements IListUsersUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(): Promise<UserResponseDto[]> {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        memberships: {
          select: { tenantId: true, roleId: true },
        },
      },
    });

    return users.map((u) => ({
      id: u.id,
      email: u.email,
      createdAt: u.createdAt.toISOString(),
      memberships: u.memberships.map((m) => ({
        tenantId: m.tenantId,
        roleId: m.roleId,
      })),
    }));
  }
}
