import { connectToDatabase } from '@/lib/mongodb';
import { hashPassword } from '@/lib/auth';
import { User } from '@/models/User';
import { computeEventState, getOrCreateActiveEvent } from './event.service';
import { normalizeEmail, normalizeName, sanitizeDisplayName } from '@/utils/validation';
import type { SessionPayload } from '@/types';

export class RegistrationError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'RegistrationError';
    this.statusCode = statusCode;
  }
}

export async function registerParticipant(
  rawName: string,
  rawEmail: string,
  password: string
): Promise<SessionPayload> {
  await connectToDatabase();

  const event = await getOrCreateActiveEvent();
  const state = computeEventState(event, new Date());

  if (state.registrationStatus === 'upcoming') {
    throw new RegistrationError(
      'Registration has not opened yet. Please come back when the Secret Santa registration window begins on 22 December.',
      403
    );
  }

  if (state.registrationStatus === 'closed') {
    throw new RegistrationError(
      'Registration is now closed. No new participants can register for this Secret Santa event.',
      403
    );
  }

  const displayName = sanitizeDisplayName(rawName);
  const normalized = normalizeName(displayName);
  const email = normalizeEmail(rawEmail);

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw new RegistrationError(
      'This email is already registered. Each participant can register only once. Please log in instead.',
      409
    );
  }

  const passwordHash = await hashPassword(password);

  try {
    const user = await User.create({
      name: displayName,
      email,
      normalizedName: normalized,
      passwordHash,
      isRegistered: true,
      hasRevealed: false,
      revealedAt: null,
    });

    return {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: 'participant',
    };
  } catch (err: unknown) {
    const mongoErr = err as { code?: number };
    if (mongoErr?.code === 11000) {
      throw new RegistrationError(
        'This email is already registered. Each participant can register only once.',
        409
      );
    }
    throw err;
  }
}
