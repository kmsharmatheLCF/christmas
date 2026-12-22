import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getPublicEventStatus } from '@/services/event.service';
import { SiteHeader } from '@/components/common/SiteHeader';
import { SiteFooter } from '@/components/common/SiteFooter';
import { RegisterForm } from '@/components/auth/RegisterForm';
import type { PublicEventStatus } from '@/types';

export const dynamic = 'force-dynamic';

export default async function RegisterPage() {
  const session = await getSession();
  if (session) {
    redirect(session.role === 'admin' ? '/admin' : '/dashboard');
  }

  let eventStatus: PublicEventStatus | null = null;
  try {
    eventStatus = await getPublicEventStatus();
  } catch {
    eventStatus = null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#071326]">
      <SiteHeader session={null} solid />
      <main className="relative flex flex-1 items-center justify-center px-5 py-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background:
              'radial-gradient(ellipse at 20% 20%, rgba(167,40,50,0.45), transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(27,81,72,0.5), transparent 50%)',
          }}
        />
        <div className="relative z-10 w-full">
          <RegisterForm eventStatus={eventStatus} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
