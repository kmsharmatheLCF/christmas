'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { AlertCircle, KeyRound, Loader2, Shield, Sparkles } from 'lucide-react';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialAdmin = searchParams.get('mode') === 'admin';

  const [mode, setMode] = useState<'participant' | 'admin'>(initialAdmin ? 'admin' : 'participant');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === 'admin' ? '/api/auth/admin-login' : '/api/auth/login';
      const payload =
        mode === 'admin'
          ? { username: identifier, password }
          : { email: identifier, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid credentials.');
        return;
      }

      if (mode === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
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
        <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#e2c58c]/40 bg-[#103a37]/70 text-[#e2c58c]">
          {mode === 'admin' ? <Shield size={21} /> : <KeyRound size={21} />}
        </div>
        <div className="eyebrow gold mb-2">
          {mode === 'admin' ? 'ORGANIZER ACCESS' : 'WELCOME BACK'}
        </div>
        <h1 className="font-serif text-4xl text-[#f7f5f0]">
          {mode === 'admin' ? (
            <>
              Admin <em>console.</em>
            </>
          ) : (
            <>
              Sign <em>in.</em>
            </>
          )}
        </h1>
        <p className="mt-2 text-xs text-[#a7afbd]">
          {mode === 'admin'
            ? 'Manage registrations, generate assignments, and start the reveal.'
            : 'Log in with your registered email and password to reveal your Secret Santa match.'}
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 border border-white/10 bg-[#061123] p-1">
        <button
          type="button"
          onClick={() => {
            setMode('participant');
            setError(null);
            setIdentifier('');
            setPassword('');
          }}
          className={`py-2 text-[10px] uppercase tracking-[0.16em] transition ${
            mode === 'participant'
              ? 'bg-[#e2c58c]/20 text-[#f4dfb5]'
              : 'text-[#8c98ab] hover:text-[#d6deea]'
          }`}
        >
          Participant
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('admin');
            setError(null);
            setIdentifier('');
            setPassword('');
          }}
          className={`py-2 text-[10px] uppercase tracking-[0.16em] transition ${
            mode === 'admin'
              ? 'bg-[#a72832]/35 text-[#f4dfb5]'
              : 'text-[#8c98ab] hover:text-[#d6deea]'
          }`}
        >
          Admin
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 border border-red-400/40 bg-red-950/60 p-3.5 text-xs text-red-100"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-300" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-id"
            className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-[#e2c58c]"
          >
            {mode === 'admin' ? 'Admin Username' : 'Email Address'}
          </label>
          <input
            id="login-id"
            type={mode === 'admin' ? 'text' : 'email'}
            required
            autoComplete={mode === 'admin' ? 'username' : 'email'}
            placeholder={mode === 'admin' ? 'Enter your username' : 'e.g. ram@company.com'}
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            disabled={loading}
            className="w-full border border-white/15 bg-[#061123] px-4 py-3 text-sm text-[#f7f5f0] placeholder:text-[#6e7b8f] focus:border-[#e2c58c] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-[#e2c58c]"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="w-full border border-white/15 bg-[#061123] px-4 py-3 text-sm text-[#f7f5f0] placeholder:text-[#6e7b8f] focus:border-[#e2c58c] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 border border-[#e2c58c]/70 bg-[#b98b41]/25 px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#f4dfb5] transition hover:bg-[#b98b41]/40 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={15} className="animate-spin" /> Signing in...
            </>
          ) : (
            <>
              <Sparkles size={15} /> {mode === 'admin' ? 'Enter Admin Console' : 'Sign In'}
            </>
          )}
        </button>
      </form>

      {mode === 'participant' && (
        <div className="mt-6 border-t border-white/10 pt-5 text-center text-xs text-[#a7afbd]">
          New here?{' '}
          <Link href="/register" className="text-[#e2c58c] underline-offset-4 hover:underline">
            Register (22–25 December)
          </Link>
        </div>
      )}
    </motion.div>
  );
}
