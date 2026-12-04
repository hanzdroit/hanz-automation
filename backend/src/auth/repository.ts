import type { UserRole } from "./roles.js";

export interface AuthUser {
  id: string;
  username: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
}

export interface AuthSession {
  id: string;
  userId: string;
  tokenDigest: string;
  expiresAt: Date;
}

export interface AuthRepository {
  findUserByUsername(normalizedUsername: string): Promise<AuthUser | null>;
  findUserById(id: string): Promise<AuthUser | null>;
  createSession(session: AuthSession): Promise<void>;
  findSessionByDigest(tokenDigest: string): Promise<(AuthSession & { user: AuthUser }) | null>;
  deleteSessionByDigest(tokenDigest: string): Promise<void>;
  deleteExpiredSessions(now: Date): Promise<number>;
}
