import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import { setRegistrationClosed, SecretSantaError } from '@/services/secretSanta.service';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    await setRegistrationClosed(false);
    return NextResponse.json(
      { message: 'Registration manual lock cleared (follows configured dates).' },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof SecretSantaError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('[POST /api/admin/open-registration]', error);
    return NextResponse.json(
      { error: 'Failed to reopen registration.' },
      { status: 500 }
    );
  }
}
