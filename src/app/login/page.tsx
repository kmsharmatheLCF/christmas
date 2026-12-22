import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { SiteHeader } from '@/components/common/SiteHeader';
import { SiteFooter } from '@/components/common/SiteFooter';
import { LoginForm } from '@/components/auth/LoginForm';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect(session.role === 'admin' ? '/admin' : '/dashboard');
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#071326]">
      <SiteHeader session={null} solid />
      <main className="relative flex flex-1 items-center justify-center px-5 py-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background:
              'radial-gradient(ellipse at 80% 20%, rgba(226,197,140,0.35), transparent 50%), radial-gradient(ellipse at 20% 80%, rgba(16,58,55,0.55), transparent 50%)',
          }}
        />
        <div className="relative z-10 w-full">
          <Suspense fallback={<div className="text-center text-xs text-[#a7afbd]">Loading...</div>}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
