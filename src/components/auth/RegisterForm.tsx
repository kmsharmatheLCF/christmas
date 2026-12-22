'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Gift,
  Loader2,
  Lock,
  UserPlus,
} from 'lucide-react';
import type { PublicEventStatus } from '@/types';

interface RegisterFormProps {
  eventStatus: PublicEventStatus | null;
}

export function RegisterForm({ eventStatus }: RegisterFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isRegistrationOpen = eventStatus?.registrationStatus === 'open';
  const isUpcoming = eventStatus?.registrationStatus === 'upcoming';
  const isClosed = eventStatus?.registrationStatus === 'closed';

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, confirmPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not complete registration.');
        return;
      }

      setSuccess(
        data.message || 'Registration successful! Taking you to your Secret Santa dashboard...'
      );
      setTimeout(() => {
        router.push('/dashboard');
        router.refresh();
      }, 1200);
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto w-full max-w-md border border-[#e2c58c]/25 bg-[#0a192e]/90 p-8 shadow-2xl backdrop-blur-md"
    >
      <div className="mb-6 text-center">
        <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#e2c58c]/40 bg-[#a72832]/30 text-[#e2c58c]">
          <Gift size={22} />
        </div>
        <div className="eyebrow gold mb-2">SECRET SANTA 2026</div>
        <h1 className="font-serif text-4xl text-[#f7f5f0]">
          Join the <em>magic.</em>
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#a7afbd]">
          Register once between 22 and 25 December to participate in our company gift exchange.
        </p>
      </div>

      {!eventStatus && (
        <div className="mb-5 flex items-start gap-3 border border-amber-400/40 bg-amber-950/50 p-3.5 text-xs text-amber-100">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-300" />
          <div>
            <p className="font-semibold">Unable to Load Event Status</p>
            <p className="mt-1 text-amber-100/80">
              Could not connect to the database to verify registration dates. Check your MongoDB Atlas connection and refresh this page.
            </p>
          </div>
        </div>
      )}

      {isUpcoming && (
        <div className="mb-5 flex items-start gap-3 border border-[#e2c58c]/35 bg-[#e2c58c]/10 p-3.5 text-xs text-[#f2dfb9]">
          <CalendarClock size={16} className="mt-0.5 shrink-0 text-[#e2c58c]" />
          <div>
            <p className="font-semibold">Registration Opens on 22 December</p>
            <p className="mt-1 text-[#d6deea]/80">
              Please return when the registration window opens to claim your spot.
            </p>
          </div>
        </div>
      )}

      {isClosed && (
        <div className="mb-5 flex items-start gap-3 border border-[#a72832]/50 bg-[#a72832]/20 p-3.5 text-xs text-red-100">
          <Lock size={16} className="mt-0.5 shrink-0 text-red-300" />
          <div>
            <p className="font-semibold">Registration Is Closed</p>
            <p className="mt-1 text-red-100/80">
              The deadline has passed. If you already registered, please sign in to view your match.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 border border-red-400/40 bg-red-950/60 p-3.5 text-xs text-red-100"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-300" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-start gap-2.5 border border-emerald-400/40 bg-emerald-950/60 p-3.5 text-xs text-emerald-100">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-300" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="reg-name"
            className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-[#e2c58c]"
          >
            Full Name
          </label>
          <input
            id="reg-name"
            type="text"
            required
            autoComplete="name"
            placeholder="e.g. Ram Sharma"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading || !isRegistrationOpen || !!success}
            className="w-full border border-white/15 bg-[#061123] px-4 py-3 text-sm text-[#f7f5f0] placeholder:text-[#6e7b8f] focus:border-[#e2c58c] focus:outline-none disabled:opacity-50"
          />
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-[#e2c58c]"
          >
            Email Address
          </label>
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            placeholder="e.g. ram@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading || !isRegistrationOpen || !!success}
            className="w-full border border-white/15 bg-[#061123] px-4 py-3 text-sm text-[#f7f5f0] placeholder:text-[#6e7b8f] focus:border-[#e2c58c] focus:outline-none disabled:opacity-50"
          />
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-[#e2c58c]"
          >
            Password
          </label>
          <input
            id="reg-password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading || !isRegistrationOpen || !!success}
            className="w-full border border-white/15 bg-[#061123] px-4 py-3 text-sm text-[#f7f5f0] placeholder:text-[#6e7b8f] focus:border-[#e2c58c] focus:outline-none disabled:opacity-50"
          />
        </div>

        <div>
          <label
            htmlFor="reg-confirm"
            className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-[#e2c58c]"
          >
            Confirm Password
          </label>
          <input
            id="reg-confirm"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={loading || !isRegistrationOpen || !!success}
            className="w-full border border-white/15 bg-[#061123] px-4 py-3 text-sm text-[#f7f5f0] placeholder:text-[#6e7b8f] focus:border-[#e2c58c] focus:outline-none disabled:opacity-50"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !isRegistrationOpen || !!success}
          className="mt-2 flex w-full items-center justify-center gap-2 border border-[#e2c58c]/70 bg-[#b98b41]/25 px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#f4dfb5] transition hover:bg-[#b98b41]/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={15} className="animate-spin" /> Registering...
            </>
          ) : (
            <>
              <UserPlus size={15} /> Create Secret Santa Account
            </>
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-white/10 pt-5 text-center text-xs text-[#a7afbd]">
        Already registered?{' '}
        <Link href="/login" className="text-[#e2c58c] underline-offset-4 hover:underline">
          Sign in here
        </Link>
      </div>
    </motion.div>
  );
}
