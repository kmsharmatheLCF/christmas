import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import { startRevealEvent, SecretSantaError } from '@/services/secretSanta.service';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    await startRevealEvent();
    return NextResponse.json(
      { message: 'The Secret Santa reveal event is now live for all participants!' },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof SecretSantaError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('[POST /api/admin/start-reveal]', error);
    return NextResponse.json(
      { error: 'Failed to start the reveal event.' },
      { status: 500 }
    );
  }
}
