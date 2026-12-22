'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Gift,
  Loader2,
  Lock,
  LogOut,
  Play,
  RefreshCw,
  Shuffle,
  Unlock,
  Users,
} from 'lucide-react';
import type { AdminOverviewDTO } from '@/types';

interface AdminDashboardProps {
  initialData: AdminOverviewDTO;
}

export function AdminDashboard({ initialData }: AdminDashboardProps) {
  const router = useRouter();
  const [data, setData] = useState<AdminOverviewDTO>(initialData);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  async function refreshOverview() {
    setBusyAction('refresh');
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (res.status === 401 || res.status === 403) {
        router.push('/login?mode=admin');
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to refresh overview.');
      }
      const next: AdminOverviewDTO = await res.json();
      setData(next);
    } catch {
      setFeedback({ type: 'error', text: 'Could not refresh admin data.' });
    } finally {
      setBusyAction(null);
    }
  }

  async function runAction(actionKey: string, endpoint: string) {
    setFeedback(null);
    setBusyAction(actionKey);
    try {
      const res = await fetch(endpoint, { method: 'POST' });
      const payload = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: payload.error || 'Action failed.' });
        return;
      }
      setFeedback({ type: 'success', text: payload.message || 'Action completed.' });
      await refreshOverview();
    } catch {
      setFeedback({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  const { event, participants, assignments } = data;
  const revealedCount = participants.filter((p) => p.hasRevealed).length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="eyebrow gold mb-2">ORGANIZER CONSOLE</div>
          <h1 className="font-serif text-4xl text-[#f7f5f0]">
            Secret Santa <em>Admin.</em>
          </h1>
          <p className="mt-1 text-xs text-[#a7afbd]">{event.eventName}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={refreshOverview}
            disabled={!!busyAction}
            className="inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 text-[10px] uppercase tracking-[0.15em] text-[#d6deea] transition hover:border-[#e2c58c] hover:text-[#e2c58c]"
          >
            <RefreshCw size={13} className={busyAction === 'refresh' ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 text-[10px] uppercase tracking-[0.15em] text-[#d6deea] transition hover:border-red-300 hover:text-red-200"
          >
            <LogOut size={13} /> Logout
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`mb-6 flex items-start gap-3 border p-4 text-xs ${
            feedback.type === 'success'
              ? 'border-emerald-400/40 bg-emerald-950/60 text-emerald-100'
              : 'border-red-400/40 bg-red-950/60 text-red-100'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-300" />
          ) : (
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-300" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-white/10 bg-[#0a192e]/90 p-5">
          <div className="text-[10px] uppercase tracking-[0.16em] text-[#a7afbd]">
            Total Participants
          </div>
          <div className="mt-2 flex items-center gap-2 font-serif text-3xl text-[#f7f5f0]">
            <Users size={22} className="text-[#e2c58c]" />
            {event.totalParticipants}
          </div>
        </div>
        <div className="border border-white/10 bg-[#0a192e]/90 p-5">
          <div className="text-[10px] uppercase tracking-[0.16em] text-[#a7afbd]">
            Registration
          </div>
          <div className="mt-2 font-serif text-2xl capitalize text-[#f4dfb5]">
            {event.registrationStatus}
          </div>
        </div>
        <div className="border border-white/10 bg-[#0a192e]/90 p-5">
          <div className="text-[10px] uppercase tracking-[0.16em] text-[#a7afbd]">
            Assignments
          </div>
          <div className="mt-2 font-serif text-2xl text-[#f7f5f0]">
            {event.assignmentsGenerated ? (
              <span className="text-emerald-300">Generated ({assignments.length})</span>
            ) : (
              <span className="text-[#a7afbd]">Not Generated</span>
            )}
          </div>
        </div>
        <div className="border border-white/10 bg-[#0a192e]/90 p-5">
          <div className="text-[10px] uppercase tracking-[0.16em] text-[#a7afbd]">
            Revealed Progress
          </div>
          <div className="mt-2 flex items-center gap-2 font-serif text-2xl text-[#f7f5f0]">
            <Gift size={20} className="text-[#e2c58c]" />
            {revealedCount} / {event.totalParticipants}
          </div>
        </div>
      </div>

      <div className="mb-10 border border-[#e2c58c]/25 bg-[#0a192e]/85 p-6">
        <div className="mb-4 text-[10px] uppercase tracking-[0.2em] text-[#e2c58c]">
          Event Controls
        </div>
        <div className="flex flex-wrap gap-3">
          {!event.manualRegistrationClosed && !event.assignmentsGenerated ? (
            <button
              onClick={() => runAction('close', '/api/admin/close-registration')}
              disabled={!!busyAction}
              className="inline-flex items-center gap-2 border border-amber-400/50 bg-amber-950/40 px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-amber-100 transition hover:bg-amber-900/50 disabled:opacity-50"
            >
              {busyAction === 'close' ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Lock size={14} />
              )}
              Close Registration
            </button>
          ) : !event.assignmentsGenerated ? (
            <button
              onClick={() => runAction('open', '/api/admin/open-registration')}
              disabled={!!busyAction}
              className="inline-flex items-center gap-2 border border-emerald-400/40 bg-emerald-950/40 px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-emerald-100 transition hover:bg-emerald-900/50 disabled:opacity-50"
            >
              {busyAction === 'open' ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Unlock size={14} />
              )}
              Reopen Registration
            </button>
          ) : null}

          <button
            onClick={() => runAction('generate', '/api/admin/generate-assignments')}
            disabled={!!busyAction || event.assignmentsGenerated || event.totalParticipants < 2}
            className="inline-flex items-center gap-2 border border-[#e2c58c]/70 bg-[#b98b41]/25 px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] text-[#f4dfb5] transition hover:bg-[#b98b41]/40 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {busyAction === 'generate' ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Shuffle size={14} />
            )}
            {event.assignmentsGenerated
              ? 'Assignments Generated & Locked'
              : 'Generate Secret Santa Assignments'}
          </button>

          <button
            onClick={() => runAction('start', '/api/admin/start-reveal')}
            disabled={!!busyAction || !event.assignmentsGenerated || event.canReveal}
            className="inline-flex items-center gap-2 border border-emerald-400/50 bg-[#103a37]/70 px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] text-emerald-100 transition hover:bg-[#1b5148] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {busyAction === 'start' ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Play size={14} />
            )}
            {event.canReveal ? 'Reveal Event Is Live' : 'Start Reveal Event'}
          </button>
        </div>

        {event.totalParticipants < 2 && !event.assignmentsGenerated && (
          <p className="mt-3 text-xs text-amber-200/80">
            At least 2 registered participants are required before generating Secret Santa matches.
          </p>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="border border-white/10 bg-[#0a192e]/85 p-6">
          <h2 className="mb-4 font-serif text-2xl text-[#f7f5f0]">
            Registered Participants ({participants.length})
          </h2>
          {participants.length === 0 ? (
            <p className="py-6 text-xs text-[#a7afbd]">No participants have registered yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.16em] text-[#e2c58c]">
                    <th className="py-2.5 pr-3">Name</th>
                    <th className="py-2.5 pr-3">Email</th>
                    <th className="py-2.5 pr-3">Revealed</th>
                    <th className="py-2.5">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-[#d6deea]">
                  {participants.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-3 font-medium">{p.name}</td>
                      <td className="py-3 pr-3 text-[#a7afbd]">{p.email || '—'}</td>
                      <td className="py-3 pr-3">
                        {p.hasRevealed ? (
                          <span className="text-emerald-300">Yes</span>
                        ) : (
                          <span className="text-[#8c98ab]">No</span>
                        )}
                      </td>
                      <td className="py-3 text-[#8c98ab]">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="border border-white/10 bg-[#0a192e]/85 p-6">
          <h2 className="mb-4 font-serif text-2xl text-[#f7f5f0]">
            Secret Santa Assignments
          </h2>
          {!event.assignmentsGenerated ? (
            <p className="py-6 text-xs text-[#a7afbd]">
              Assignments have not been generated yet. Close registration and click{' '}
              <strong>Generate Secret Santa Assignments</strong> once ready.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.16em] text-[#e2c58c]">
                    <th className="py-2.5 pr-3">Giver</th>
                    <th className="py-2.5">Assigned Recipient</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-[#d6deea]">
                  {assignments.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 pr-3 font-medium">{a.giverName}</td>
                      <td className="py-3 text-[#f4dfb5]">🎁 {a.receiverName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
