import { NextResponse } from 'next/server';
import { requireParticipantSession } from '@/lib/auth';
import {
  getParticipantSantaStatus,
  SecretSantaError,
} from '@/services/secretSanta.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await requireParticipantSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Please log in as a participant to view your Secret Santa status.' },
        { status: 401 }
      );
    }

    const status = await getParticipantSantaStatus(session.userId);
    return NextResponse.json(status, { status: 200 });
  } catch (error) {
    if (error instanceof SecretSantaError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('[GET /api/santa/status]', error);
    return NextResponse.json(
      { error: 'Unable to load your Secret Santa status.' },
      { status: 500 }
    );
  }
}
