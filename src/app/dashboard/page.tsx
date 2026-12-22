import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getParticipantSantaStatus } from '@/services/secretSanta.service';
import { SiteHeader } from '@/components/common/SiteHeader';
import { SiteFooter } from '@/components/common/SiteFooter';
import { SantaDashboard } from '@/components/dashboard/SantaDashboard';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  if (session.role === 'admin') {
    redirect('/admin');
  }

  const santaStatus = await getParticipantSantaStatus(session.userId);

  return (
    <div className="flex min-h-screen flex-col bg-[#071326]">
      <SiteHeader session={session} solid />
      <main className="flex-1">
        <SantaDashboard userName={session.name} initialStatus={santaStatus} />
      </main>
      <SiteFooter />
    </div>
  );
}
