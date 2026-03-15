import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import type { IRemoveUserMembershipUseCase } from '../ports/in/remove-user-membership.usecase.port';

@Injectable()
export class RemoveUserMembershipUseCase
  implements IRemoveUserMembershipUseCase
{
  constructor(private readonly prisma: PrismaService) {}

  async execute(userId: string, membershipId: string): Promise<void> {
    const membership = await this.prisma.tenantMembership.findUnique({
      where: { id: membershipId },
    });

    if (!membership) {
      throw new Error('Membership not found');
    }

    if (membership.userId !== userId) {
      throw new Error('Membership does not belong to the specified user');
    }

    const siblingCount = await this.prisma.tenantMembership.count({
      where: { userId },
    });
    if (siblingCount <= 1) {
      throw new Error(
        'Cannot remove the last membership — user must belong to at least one tenant',
      );
    }

    await this.prisma.tenantMembership.delete({
      where: { id: membershipId },
    });
  }
}
