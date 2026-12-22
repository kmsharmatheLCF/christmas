import { NextResponse } from 'next/server';
import { getPublicEventStatus } from '@/services/event.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const status = await getPublicEventStatus();
    return NextResponse.json(status, { status: 200 });
  } catch (error) {
    console.error('[GET /api/event/status]', error);
    return NextResponse.json(
      { error: 'Unable to load event status right now. Please try again later.' },
      { status: 500 }
    );
  }
}
