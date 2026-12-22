import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { setSessionCookie } from '@/lib/session';
import { authenticateParticipant, AuthError } from '@/services/auth.service';
import { loginSchema } from '@/utils/validation';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Please enter your email and password.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const sessionPayload = await authenticateParticipant(parsed.data.email, parsed.data.password);
    await setSessionCookie(sessionPayload);

    return NextResponse.json(
      {
        message: 'Login successful.',
        user: {
          id: sessionPayload.userId,
          name: sessionPayload.name,
          email: sessionPayload.email,
          role: sessionPayload.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('[POST /api/auth/login]', error);
    return NextResponse.json(
      { error: 'Unable to sign in right now. Please try again.' },
      { status: 500 }
    );
  }
}
