export interface StoredRefreshToken {
  id: string;
  userId: string;
  tokenHash: string;
  family: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export interface IRefreshTokenStore {
  save(token: StoredRefreshToken): Promise<void>;
  findByTokenHash(hash: string): Promise<StoredRefreshToken | null>;
  revokeByTokenHash(hash: string): Promise<void>;
  revokeFamily(family: string): Promise<void>;
  deleteExpired(): Promise<number>;
}
