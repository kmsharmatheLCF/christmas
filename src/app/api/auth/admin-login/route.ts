import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { setSessionCookie } from '@/lib/session';
import { authenticateAdmin, AuthError } from '@/services/auth.service';
import { adminLoginSchema } from '@/utils/validation';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many admin login attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message || 'Please enter admin username and password.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const sessionPayload = await authenticateAdmin(parsed.data.username, parsed.data.password);
    await setSessionCookie(sessionPayload);

    return NextResponse.json(
      {
        message: 'Admin login successful.',
        user: {
          id: sessionPayload.userId,
          name: sessionPayload.name,
          role: sessionPayload.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('[POST /api/auth/admin-login]', error);
    return NextResponse.json(
      { error: 'Admin login failed due to a server error.' },
      { status: 500 }
    );
  }
}
