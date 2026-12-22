'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Gift,
  Loader2,
  Lock,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { Countdown } from '@/components/christmas/Countdown';
import type { SantaStatusDTO } from '@/types';

interface SantaDashboardProps {
  userName: string;
  initialStatus: SantaStatusDTO;
}

export function SantaDashboard({ userName, initialStatus }: SantaDashboardProps) {
  const router = useRouter();
  const [status, setStatus] = useState<SantaStatusDTO>(initialStatus);
  const [revealing, setRevealing] = useState(false);
  const [openingAnimation, setOpeningAnimation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justRevealedName, setJustRevealedName] = useState<string | null>(
    initialStatus.hasRevealed ? initialStatus.recipientName : null
  );

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  async function handleReveal() {
    if (revealing || status.hasRevealed) return;
    setError(null);
    setRevealing(true);
    setOpeningAnimation(true);

    try {
      const [res] = await Promise.all([
        fetch('/api/santa/reveal', { method: 'POST' }),
        // Brief festive suspense pause for the gift opening animation
        new Promise((resolve) => setTimeout(resolve, 1400)),
      ]);

      const data = await res.json();
      if (!res.ok) {
        setOpeningAnimation(false);
        setError(data.error || 'Unable to reveal your Secret Santa right now.');
        return;
      }

      setJustRevealedName(data.recipientName);
      setStatus((prev) => ({
        ...prev,
        hasRevealed: true,
        revealedAt: data.revealedAt,
        recipientName: data.recipientName,
        message: 'You have already revealed your Secret Santa recipient.',
      }));
    } catch {
      setOpeningAnimation(false);
      setError('Network error while revealing your match. Please try again.');
    } finally {
      setRevealing(false);
    }
  }

  const displayRecipient = justRevealedName || status.recipientName;

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 md:py-16">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="eyebrow gold mb-2">PARTICIPANT DASHBOARD</div>
          <h1 className="font-serif text-4xl text-[#f7f5f0] md:text-5xl">
            Merry Christmas, <em>{userName}.</em>
          </h1>
          <p className="mt-2 text-xs text-[#a7afbd]">{status.eventName}</p>
        </div>

        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-[#d6deea] transition hover:border-[#e2c58c] hover:text-[#e2c58c]"
        >
          <LogOut size={14} /> Logout
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 border border-red-400/40 bg-red-950/60 p-4 text-xs text-red-100"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-300" />
          <span>{error}</span>
        </div>
      )}

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="border border-white/10 bg-[#0a192e]/85 p-5">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[#a7afbd]">Registration</div>
          <div className="mt-2 flex items-center gap-2 font-serif text-xl text-emerald-300">
            <CheckCircle2 size={18} /> Confirmed
          </div>
        </div>
        <div className="border border-white/10 bg-[#0a192e]/85 p-5">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[#a7afbd]">Draw Status</div>
          <div className="mt-2 flex items-center gap-2 font-serif text-xl text-[#f4dfb5]">
            <Sparkles size={18} className="text-[#e2c58c]" />
            {status.assignmentsGenerated ? 'Matches Locked' : 'Pending Draw'}
          </div>
        </div>
        <div className="border border-white/10 bg-[#0a192e]/85 p-5">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[#a7afbd]">Reveal Status</div>
          <div className="mt-2 flex items-center gap-2 font-serif text-xl text-[#f7f5f0]">
            {status.hasRevealed ? (
              <>
                <Gift size={18} className="text-[#e2c58c]" /> Revealed
              </>
            ) : status.canReveal ? (
              <>
                <Gift size={18} className="text-emerald-300" /> Ready Now
              </>
            ) : (
              <>
                <Lock size={18} className="text-[#a7afbd]" /> Locked
              </>
            )}
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden border border-[#e2c58c]/30 bg-gradient-to-b from-[#0d223b]/95 to-[#081527]/95 p-8 text-center shadow-2xl md:p-14">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#e2c58c]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-[#a72832]/15 blur-3xl" />

        <AnimatePresence mode="wait">
          {status.hasRevealed && displayRecipient ? (
            <motion.div
              key="revealed"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 mx-auto max-w-lg"
            >
              <motion.div
                initial={{ rotate: -8, scale: 0.6 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 14 }}
                className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-[#e2c58c]/60 bg-[#a72832]/35 text-5xl shadow-[0_0_50px_rgba(226,197,140,0.28)]"
              >
                🎁
              </motion.div>

              <p className="eyebrow gold mb-3">
                🎄 YOUR SECRET SANTA GIFT RECIPIENT IS...
              </p>

              <h2 className="font-serif text-5xl text-[#f4dfb5] md:text-6xl">
                {displayRecipient}!
              </h2>

              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#d6deea]">
                Get ready to surprise <strong>{displayRecipient}</strong> with a wonderful
                Christmas gift!
              </p>

              <div className="mt-8 inline-flex items-center gap-2 border border-white/15 bg-[#061123]/80 px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-[#a7afbd]">
                <Lock size={13} className="text-[#e2c58c]" />
                Assignment locked permanently — revealed once
              </div>
            </motion.div>
          ) : openingAnimation ? (
            <motion.div
              key="opening"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 py-8"
            >
              <motion.div
                animate={{
                  rotate: [-4, 4, -6, 6, 0],
                  scale: [1, 1.08, 1.05, 1.15, 1.2],
                }}
                transition={{ duration: 1.3, ease: 'easeInOut' }}
                className="mx-auto mb-8 flex h-28 w-28 items-center justify-center"
              >
                <div className="relative h-24 w-24">
                  <motion.div
                    animate={{ y: [0, -28], rotate: [0, -14], opacity: [1, 0.85] }}
                    transition={{ delay: 0.85, duration: 0.45 }}
                    className="absolute left-0 top-0 z-10 h-6 w-24 bg-[#bb3740] shadow-lg"
                  />
                  <div className="absolute bottom-0 left-2 h-18 w-20 bg-gradient-to-br from-[#a72832] to-[#781927] shadow-2xl" style={{ height: '72px' }}>
                    <div className="mx-auto h-full w-3.5 bg-[#e2c58c]/90" />
                  </div>
                </div>
              </motion.div>
              <div className="flex items-center justify-center gap-2 text-sm text-[#f4dfb5]">
                <Loader2 size={16} className="animate-spin text-[#e2c58c]" />
                Unwrapping your Secret Santa match...
              </div>
            </motion.div>
          ) : status.canReveal ? (
            <motion.div
              key="ready"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative z-10 mx-auto max-w-lg"
            >
              <div className="mx-auto mb-7 flex justify-center">
                <div className="relative h-28 w-32 animate-bounce" style={{ animationDuration: '3s' }}>
                  <div className="absolute left-1 top-3 z-10 h-6 w-[120px] bg-[#bb3740] shadow-md" />
                  <div className="absolute bottom-0 left-3 h-20 w-[104px] bg-gradient-to-br from-[#a72832] to-[#781927] shadow-2xl">
                    <div className="mx-auto h-full w-4 bg-[#e2c58c]/90" />
                  </div>
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-2xl text-[#e2c58c]">
                    ✦
                  </div>
                </div>
              </div>

              <div className="eyebrow gold mb-3">THE MOMENT HAS ARRIVED</div>
              <h2 className="font-serif text-4xl text-[#f7f5f0] md:text-5xl">
                Ready to meet your <em>match?</em>
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#a7afbd]">
                You can reveal your Secret Santa recipient only once. Keep it a secret until gift
                exchange day!
              </p>

              <button
                onClick={handleReveal}
                disabled={revealing}
                className="mt-8 inline-flex items-center gap-3 border border-[#e2c58c]/80 bg-gradient-to-r from-[#a72832] to-[#871f2b] px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#f7f5f0] shadow-[0_12px_35px_rgba(167,40,50,0.45)] transition hover:-translate-y-0.5 hover:border-[#f4dfb5] hover:shadow-[0_16px_42px_rgba(226,197,140,0.28)]"
              >
                <Gift size={18} /> Reveal My Secret Santa
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="waiting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative z-10 mx-auto max-w-xl"
            >
              <div className="mx-auto mb-5 inline-flex h-16 w-16 items-center justify-center rounded-full border border-[#e2c58c]/35 bg-[#103a37]/60 text-[#e2c58c]">
                <CalendarClock size={28} />
              </div>
              <div className="eyebrow gold mb-2">SECRET SANTA REVEAL — 24 DECEMBER</div>
              <h2 className="font-serif text-3xl text-[#f7f5f0] md:text-4xl">
                The sleigh is on its <em>way.</em>
              </h2>
              <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#a7afbd]">
                {status.message}
              </p>

              <div className="mt-4">
                <Countdown targetIso={status.revealStart} />
              </div>

              <button
                disabled
                className="mt-4 inline-flex cursor-not-allowed items-center gap-2 border border-white/15 bg-white/5 px-6 py-3.5 text-[11px] uppercase tracking-[0.16em] text-[#8c98ab]"
              >
                <Lock size={14} /> Reveal Unlocks on 24 December
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
