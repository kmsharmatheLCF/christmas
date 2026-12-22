import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { setSessionCookie } from '@/lib/session';
import { registerParticipant, RegistrationError } from '@/services/registration.service';
import { registerSchema } from '@/utils/validation';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many registration attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Please check your input fields.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const sessionPayload = await registerParticipant(
      parsed.data.name,
      parsed.data.email,
      parsed.data.password
    );
    await setSessionCookie(sessionPayload);

    return NextResponse.json(
      {
        message: 'Registration successful! Welcome to the Christmas Secret Santa game.',
        user: {
          id: sessionPayload.userId,
          name: sessionPayload.name,
          email: sessionPayload.email,
          role: sessionPayload.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof RegistrationError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('[POST /api/auth/register]', error);
    return NextResponse.json(
      { error: 'Registration failed due to a server error. Please try again.' },
      { status: 500 }
    );
  }
}
