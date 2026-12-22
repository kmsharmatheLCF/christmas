import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import type { SessionPayload, UserRole } from '@/types';
import { getEnvConfig } from './env';

export const SESSION_COOKIE_NAME = 'santa_session';
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSigningKey(): Uint8Array {
  const { sessionSecret } = getEnvConfig();
  if (!sessionSecret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'SESSION_SECRET is not configured. Set a strong secret in environment variables.'
      );
    }
    return new TextEncoder().encode('dev-only-secret-santa-change-in-production-32chars');
  }
  return new TextEncoder().encode(sessionSecret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  const key = getSigningKey();
  return new SignJWT({
    userId: payload.userId,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(key);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const key = getSigningKey();
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
    });
    const userId = typeof payload.userId === 'string' ? payload.userId : null;
    const name = typeof payload.name === 'string' ? payload.name : null;
    const role = payload.role === 'admin' || payload.role === 'participant' ? (payload.role as UserRole) : null;

    if (!userId || !name || !role) {
      return null;
    }

    return { userId, name, role };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
