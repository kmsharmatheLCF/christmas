import { NextResponse } from 'next/server';
import { requireParticipantSession } from '@/lib/auth';
import {
  revealSecretSantaForUser,
  SecretSantaError,
} from '@/services/secretSanta.service';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const session = await requireParticipantSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Please log in to reveal your Secret Santa recipient.' },
        { status: 401 }
      );
    }

    const result = await revealSecretSantaForUser(session.userId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof SecretSantaError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('[POST /api/santa/reveal]', error);
    return NextResponse.json(
      { error: 'Unable to reveal your Secret Santa recipient right now.' },
      { status: 500 }
    );
  }
}
