import type { InviteEntity } from '../entities/invite.entity';

export interface IInviteRepository {
  findByToken(token: string): Promise<InviteEntity | null>;
  findByTenant(tenantId: string): Promise<InviteEntity[]>;
  save(invite: InviteEntity): Promise<void>;
  markAccepted(id: string): Promise<void>;
  markRevoked(id: string): Promise<void>;
}
