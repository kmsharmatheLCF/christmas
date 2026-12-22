'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { SessionPayload } from '@/types';

interface SiteHeaderProps {
  session?: SessionPayload | null;
  solid?: boolean;
}

export function SiteHeader({ session, solid = false }: SiteHeaderProps) {
  const [menu, setMenu] = useState(false);

  return (
    <header
      className="topbar"
      style={
        solid
          ? {
              position: 'relative',
              background: 'rgba(6, 17, 35, 0.92)',
              backdropFilter: 'blur(12px)',
            }
          : undefined
      }
    >
      <Link className="brand" href="/">
        <span className="brand-mark">✳</span>
        <span>
          CHRISTMAS<span className="brand-small">SECRET SANTA</span>
        </span>
      </Link>

      <nav className={menu ? 'nav open' : 'nav'}>
        <Link href="/#magic" onClick={() => setMenu(false)}>
          The magic
        </Link>
        <Link href="/#countdown" onClick={() => setMenu(false)}>
          Christmas
        </Link>
        {session?.role === 'admin' ? (
          <Link href="/admin" onClick={() => setMenu(false)}>
            Admin
          </Link>
        ) : session ? (
          <Link href="/dashboard" onClick={() => setMenu(false)}>
            My Match
          </Link>
        ) : (
          <>
            <Link href="/login" onClick={() => setMenu(false)}>
              Login
            </Link>
            <Link href="/register" onClick={() => setMenu(false)}>
              Register
            </Link>
          </>
        )}
      </nav>

      {session?.role === 'admin' ? (
        <Link className="top-cta" href="/admin">
          Admin Console <span>↗</span>
        </Link>
      ) : session ? (
        <Link className="top-cta" href="/dashboard">
          Reveal Match <span>↗</span>
        </Link>
      ) : (
        <Link className="top-cta" href="/register">
          Join Secret Santa <span>↗</span>
        </Link>
      )}

      <button
        className="menu-button"
        aria-label="Toggle navigation"
        onClick={() => setMenu(!menu)}
      >
        {menu ? <X /> : <Menu />}
      </button>
    </header>
  );
}
