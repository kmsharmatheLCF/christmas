import { randomInt } from 'crypto';

export interface AssignmentPair {
  giverId: string;
  receiverId: string;
}

export class InsufficientParticipantsError extends Error {
  constructor(count: number) {
    super(
      `At least 2 registered participants are required to generate Secret Santa assignments (found ${count}).`
    );
    this.name = 'InsufficientParticipantsError';
  }
}

/**
 * Generates a cryptographically random derangement using a single-cycle
 * Fisher-Yates shuffle. Every participant gives to exactly one other
 * participant, receives from exactly one other participant, and can never
 * be assigned to themselves.
 */
export function generateDerangementAssignments(participantIds: string[]): AssignmentPair[] {
  const uniqueIds = Array.from(new Set(participantIds.map((id) => id.trim()).filter(Boolean)));

  if (uniqueIds.length < 2) {
    throw new InsufficientParticipantsError(uniqueIds.length);
  }

  // Fisher-Yates shuffle using crypto.randomInt for unbiased CSPRNG randomness
  const shuffled = [...uniqueIds];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i + 1);
    const temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }

  // Form a single cycle: shuffled[i] -> shuffled[(i + 1) % n]
  // Guarantees no fixed points (giverId !== receiverId) and exact 1-to-1 bijection
  const pairs: AssignmentPair[] = shuffled.map((giverId, index) => ({
    giverId,
    receiverId: shuffled[(index + 1) % shuffled.length],
  }));

  verifyDerangement(uniqueIds, pairs);

  return pairs;
}

/**
 * Strictly validates that generated pairs form a valid Secret Santa derangement.
 */
export function verifyDerangement(participantIds: string[], pairs: AssignmentPair[]): void {
  if (pairs.length !== participantIds.length) {
    throw new Error('Assignment count does not match participant count.');
  }

  const givers = new Set<string>();
  const receivers = new Set<string>();
  const expectedSet = new Set(participantIds);

  for (const pair of pairs) {
    if (pair.giverId === pair.receiverId) {
      throw new Error('Invalid assignment detected: self-assignment is not allowed.');
    }
    if (!expectedSet.has(pair.giverId) || !expectedSet.has(pair.receiverId)) {
      throw new Error('Invalid assignment detected: unknown participant reference.');
    }
    if (givers.has(pair.giverId)) {
      throw new Error('Invalid assignment detected: duplicate giver.');
    }
    if (receivers.has(pair.receiverId)) {
      throw new Error('Invalid assignment detected: duplicate receiver.');
    }
    givers.add(pair.giverId);
    receivers.add(pair.receiverId);
  }
}
