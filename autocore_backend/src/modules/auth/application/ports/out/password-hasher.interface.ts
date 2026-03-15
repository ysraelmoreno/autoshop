/**
 * Port (out): password hashing. Implemented by infrastructure (e.g. bcrypt).
 */
export interface IPasswordHasher {
  hash(plainPassword: string): Promise<string>;
  compare(plainPassword: string, hash: string): Promise<boolean>;
}
