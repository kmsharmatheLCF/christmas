import { getSession } from '@/lib/session';
import { getPublicEventStatus } from '@/services/event.service';
import { WonderlandHome } from '@/components/christmas/WonderlandHome';
import type { PublicEventStatus } from '@/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getSession();

  let eventStatus: PublicEventStatus | null = null;
  try {
    eventStatus = await getPublicEventStatus();
  } catch {
    // Allow landing page to render gracefully even if MONGODB_URI is not configured yet
    eventStatus = null;
  }

  return <WonderlandHome session={session} initialEventStatus={eventStatus} />;
}
