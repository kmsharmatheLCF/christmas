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

    await setRegistrationClosed(true);
    return NextResponse.json(
      { message: 'Registration has been closed manually.' },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof SecretSantaError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('[POST /api/admin/close-registration]', error);
    return NextResponse.json(
      { error: 'Failed to close registration.' },
      { status: 500 }
    );
  }
}
