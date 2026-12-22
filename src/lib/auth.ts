import bcrypt from 'bcryptjs';
import { getSession } from './session';
import type { SessionPayload } from '@/types';

const BCRYPT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!hash) return false;
  return bcrypt.compare(password, hash);
}

export async function requireParticipantSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session || session.role !== 'participant') {
    return null;
  }
  return session;
}

export async function requireAdminSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return null;
  }
  return session;
}
