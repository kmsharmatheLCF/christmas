import { connectToDatabase } from '@/lib/mongodb';
import { verifyPassword } from '@/lib/auth';
import { getEnvConfig } from '@/lib/env';
import { User } from '@/models/User';
import { normalizeName } from '@/utils/validation';
import type { SessionPayload } from '@/types';

export class AuthError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 401) {
    super(message);
    this.name = 'AuthError';
    this.statusCode = statusCode;
  }
}

export async function authenticateParticipant(
  rawName: string,
  password: string
): Promise<SessionPayload> {
  await connectToDatabase();
  const normalized = normalizeName(rawName);

  const user = await User.findOne({ normalizedName: normalized }).select('+passwordHash');
  if (!user || !user.passwordHash) {
    throw new AuthError('Invalid name or password. Please check your credentials.', 401);
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    throw new AuthError('Invalid name or password. Please check your credentials.', 401);
  }

  return {
    userId: user._id.toString(),
    name: user.name,
    role: 'participant',
  };
}

export async function authenticateAdmin(
  username: string,
  password: string
): Promise<SessionPayload> {
  const { adminUsername, adminPasswordHash } = getEnvConfig();

  if (!adminPasswordHash) {
    throw new AuthError(
      'Admin login is not configured yet. Set ADMIN_PASSWORD_HASH in environment variables.',
      503
    );
  }

  const isUsernameMatch = username.trim().toLowerCase() === adminUsername.trim().toLowerCase();
  const isPasswordMatch = isUsernameMatch ? await verifyPassword(password, adminPasswordHash) : false;

  if (!isUsernameMatch || !isPasswordMatch) {
    throw new AuthError('Invalid admin credentials.', 401);
  }

  return {
    userId: 'admin',
    name: adminUsername,
    role: 'admin',
  };
}
