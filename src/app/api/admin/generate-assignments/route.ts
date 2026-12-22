import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import {
  generateAssignmentsForActiveEvent,
  SecretSantaError,
} from '@/services/secretSanta.service';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const result = await generateAssignmentsForActiveEvent();
    return NextResponse.json(
      {
        message: `Secret Santa assignments generated and locked for ${result.totalAssigned} participants!`,
        ...result,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof SecretSantaError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('[POST /api/admin/generate-assignments]', error);
    return NextResponse.json(
      { error: 'Failed to generate Secret Santa assignments.' },
      { status: 500 }
    );
  }
}
