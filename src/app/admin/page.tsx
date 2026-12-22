import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getAdminOverview } from '@/services/secretSanta.service';
import { SiteHeader } from '@/components/common/SiteHeader';
import { SiteFooter } from '@/components/common/SiteFooter';
import { AdminDashboard } from '@/components/dashboard/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    redirect('/login?mode=admin');
  }

  const overview = await getAdminOverview();

  return (
    <div className="flex min-h-screen flex-col bg-[#071326]">
      <SiteHeader session={session} solid />
      <main className="flex-1">
        <AdminDashboard initialData={overview} />
      </main>
      <SiteFooter />
    </div>
  );
}
