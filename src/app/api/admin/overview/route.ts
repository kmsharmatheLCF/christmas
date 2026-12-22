import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import { getAdminOverview, SecretSantaError } from '@/services/secretSanta.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const overview = await getAdminOverview();
    return NextResponse.json(overview, { status: 200 });
  } catch (error) {
    if (error instanceof SecretSantaError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('[GET /api/admin/overview]', error);
    return NextResponse.json(
      { error: 'Failed to load admin overview.' },
      { status: 500 }
    );
  }
}
