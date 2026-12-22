import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { connectToDatabase } from '@/lib/mongodb';
import { User } from '@/models/User';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }

  if (session.role === 'admin') {
    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: session.userId,
          name: session.name,
          role: 'admin',
        },
      },
      { status: 200 }
    );
  }

  try {
    await connectToDatabase();
    const user = await User.findById(session.userId)
      .select('name isRegistered hasRevealed revealedAt')
      .lean();

    if (!user) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
    }

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: user._id.toString(),
          name: user.name,
          role: 'participant',
          isRegistered: user.isRegistered,
          hasRevealed: user.hasRevealed,
          revealedAt: user.revealedAt ? user.revealedAt.toISOString() : null,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[GET /api/auth/me]', error);
    return NextResponse.json({ error: 'Unable to verify session.' }, { status: 500 });
  }
}
