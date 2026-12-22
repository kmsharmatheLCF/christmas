'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Bell,
  CalendarClock,
  Check,
  Gift,
  Snowflake,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { SiteHeader } from '@/components/common/SiteHeader';
import { SiteFooter } from '@/components/common/SiteFooter';
import { Countdown } from './Countdown';
import type { PublicEventStatus, SessionPayload } from '@/types';

const wishes = [
  {
    n: '01',
    title: 'A little more wonder',
    copy: 'May the smallest moments become your most treasured memories.',
    icon: '✦',
  },
  {
    n: '02',
    title: 'A little more warmth',
    copy: 'May laughter linger long after the last candle goes out.',
    icon: '❄',
  },
  {
    n: '03',
    title: 'A little more magic',
    copy: 'May the season bring you closer to everything that matters.',
    icon: '✧',
  },
];

interface WonderlandHomeProps {
  session: SessionPayload | null;
  initialEventStatus: PublicEventStatus | null;
}

export function WonderlandHome({ session, initialEventStatus }: WonderlandHomeProps) {
  const [shaken, setShaken] = useState(false);
  const [lit, setLit] = useState(true);
  const [opened, setOpened] = useState<number | null>(null);
  const [eventStatus, setEventStatus] = useState<PublicEventStatus | null>(initialEventStatus);

  useEffect(() => {
    let active = true;
    fetch('/api/event/status', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicEventStatus | null) => {
        if (active && data) setEventStatus(data);
      })
      .catch(() => {
        // Keep initial SSR state silently
      });
    return () => {
      active = false;
    };
  }, []);

  const reveal = {
    hidden: { opacity: 0, y: 22 },
    show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const } },
  };

  const regStatus = eventStatus?.registrationStatus ?? 'upcoming';
  const badgeLabel =
    eventStatus?.canReveal
      ? 'REVEAL IS LIVE — NOW OPEN'
      : regStatus === 'open'
        ? 'REGISTRATION OPEN — 22 TO 25 DECEMBER'
        : regStatus === 'closed'
          ? eventStatus?.assignmentsGenerated
            ? 'MATCHES READY — REVEAL SOON'
            : 'REGISTRATION CLOSED'
          : 'REGISTRATION OPENS 22 DECEMBER';

  const badgeTone =
    eventStatus?.canReveal || regStatus === 'open'
      ? 'border-emerald-400/40 bg-emerald-950/60 text-emerald-200'
      : 'border-[#e2c58c]/40 bg-[#0a192e]/75 text-[#f2dfb9]';

  return (
    <>
      <SiteHeader session={session} />
      <main id="home">
        <section className="hero">
          <div className="hero-bg" />
          <div className="hero-shade" />
          <div className="hero-content">
            <motion.div initial="hidden" animate="show" variants={reveal}>
              <div className="eyebrow">
                <span /> THE MOST WONDERFUL TIME <span />
              </div>
              <h1>
                Let the
                <br />
                <em>magic</em> find you.
              </h1>
              <p className="hero-copy">
                A little wonder. A little warmth.
                <br />
                Our company Christmas Secret Santa gift exchange.
              </p>

              <div className="mb-6 flex flex-wrap items-center gap-3">
                <span
                  className={`inline-flex items-center gap-2 border px-3.5 py-2 text-[10px] tracking-[0.18em] uppercase backdrop-blur-sm ${badgeTone}`}
                >
                  <CalendarClock size={13} className="text-[#e2c58c]" />
                  {badgeLabel}
                </span>
                {eventStatus && (
                  <span className="inline-flex items-center gap-2 border border-white/15 bg-[#071326]/65 px-3 py-2 text-[10px] tracking-[0.16em] uppercase text-[#d6deea] backdrop-blur-sm">
                    <Users size={13} className="text-[#e2c58c]" />
                    {eventStatus.totalParticipants} Joined
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {session?.role === 'admin' ? (
                  <Link className="button-gold" href="/admin">
                    Open Admin Console <ArrowRight size={16} />
                  </Link>
                ) : session ? (
                  <Link className="button-gold" href="/dashboard">
                    <Gift size={16} /> Go to Secret Santa <ArrowRight size={16} />
                  </Link>
                ) : (
                  <>
                    <Link className="button-gold" href="/register">
                      <Sparkles size={15} /> Register for Secret Santa <ArrowRight size={16} />
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-2 border border-white/25 bg-[#071326]/45 px-5 py-[15px] text-[10px] uppercase tracking-[0.13em] text-[#e8eaf0] backdrop-blur-sm transition hover:border-[#e2c58c] hover:text-[#e2c58c]"
                    >
                      Already registered? Login
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          </div>
          <div className="hero-caption">
            <span>✧</span> SOMEWHERE UNDER THE NORTHERN SKY <span>✧</span>
          </div>
          <a className="scroll-cue" href="#magic">
            <span>SCROLL TO WANDER</span>
            <ArrowDown size={15} />
          </a>
          <div className="hero-index">
            01 <span>—</span> 03
          </div>
        </section>

        <section className="border-y border-white/10 bg-[#061123] px-[7.5%] py-10">
          <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
            <div className="border border-white/10 bg-[#0a192e]/80 p-6">
              <div className="mb-2 text-[10px] tracking-[0.22em] text-[#e2c58c]">STEP 01</div>
              <h3 className="font-serif text-2xl text-[#f7f5f0]">Register 22–25 Dec</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#a7afbd]">
                Create your one-time Secret Santa account with your full name and a secure password before the deadline closes.
              </p>
            </div>
            <div className="border border-white/10 bg-[#0a192e]/80 p-6">
              <div className="mb-2 text-[10px] tracking-[0.22em] text-[#e2c58c]">STEP 02</div>
              <h3 className="font-serif text-2xl text-[#f7f5f0]">Fair Random Draw</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#a7afbd]">
                Once registration closes, the server runs a secure derangement draw so nobody gets themselves and every match is unique.
              </p>
            </div>
            <div className="border border-white/10 bg-[#0a192e]/80 p-6">
              <div className="mb-2 text-[10px] tracking-[0.22em] text-[#e2c58c]">STEP 03</div>
              <h3 className="font-serif text-2xl text-[#f7f5f0]">Reveal Date Pending</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#a7afbd]">
                Sign in to your festive dashboard and tap the gift box to reveal the colleague you will surprise this Christmas!
              </p>
            </div>
          </div>
        </section>

        <section className="intro section-pad" id="magic">
          <motion.div
            className="intro-copy"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.35 }}
            variants={reveal}
          >
            <div className="eyebrow gold">A SEASON TO REMEMBER</div>
            <h2>
              Come in from
              <br />
              the <em>ordinary.</em>
            </h2>
            <p>
              Somewhere between the first snowfall and the last song, the world becomes a little
              softer. Join your team, light the tree, and let the Secret Santa season work its
              quiet magic.
            </p>
            <Link href={session ? '/dashboard' : '/register'} className="text-link">
              {session ? 'Visit your dashboard' : 'Join the gift exchange'} <ArrowRight size={15} />
            </Link>
          </motion.div>
          <div className="tree-wrap">
            <div className={'tree-glow ' + (lit ? 'lit' : '')} />
            <div className="tree-star">✦</div>
            <div className="tree-shape">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="tree-lights">
              {Array.from({ length: 15 }, (_, i) => (
                <button
                  key={i}
                  aria-label="Toggle Christmas lights"
                  onClick={() => setLit(!lit)}
                  style={{
                    left: `${19 + (i % 3) * 27 + (i % 2) * 4}%`,
                    top: `${14 + i * 4.5}%`,
                    animationDelay: `-${i * 0.3}s`,
                  }}
                />
              ))}
            </div>
            <button className="tree-toggle" onClick={() => setLit(!lit)}>
              <span className={lit ? 'status-dot' : ''} />
              {lit ? 'THE TREE IS GLOWING' : 'LIGHT THE TREE'} <span>↗</span>
            </button>
            <div className="tree-ground" />
          </div>
        </section>

        <section className="count-section" id="countdown">
          <div className="count-bg" />
          <div className="count-inner">
            <div className="eyebrow">THE WAIT IS PART OF THE MAGIC</div>
            <h2>
              Christmas is <em>coming.</em>
            </h2>
            <p>Registration from 22–25 December · Secret Santa Reveal on 26 December.</p>
            <Countdown />
            <div className="count-note">
              <Bell size={14} /> DECEMBER 25 — SAVE A LITTLE WONDER FOR US
            </div>
          </div>
        </section>

        <section className="globe-section">
          <div className="globe-copy">
            <div className="eyebrow gold">A MOMENT, JUST FOR YOU</div>
            <h2>
              A little world
              <br />
              of <em>your own.</em>
            </h2>
            <p>Close your eyes. Make a wish. Then give the snow a little whirl.</p>
            <button className="button-gold" onClick={() => setShaken(!shaken)}>
              <Snowflake size={15} /> Shake the snow globe
            </button>
          </div>
          <button
            className={'globe ' + (shaken ? 'shake' : '')}
            onClick={() => setShaken(false)}
            aria-label="Shake the snow globe"
          >
            <div className="globe-shine" />
            {Array.from({ length: 22 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: `${12 + (i * 37) % 76}%`,
                  top: `${10 + (i * 23) % 67}%`,
                  animationDelay: `-${i * 0.25}s`,
                }}
              />
            ))}
            <div className="globe-moon">☾</div>
            <div className="globe-tree">♠</div>
            <div className="globe-base">
              <span>MAKE A WISH</span>
              <b>✦</b>
            </div>
          </button>
        </section>

        <section className="gift-section">
          <div className="gift-intro">
            <div className="eyebrow">A LITTLE SOMETHING FOR YOU</div>
            <h2>
              Go on. <em>Open one.</em>
            </h2>
            <p>There’s a little Christmas wish waiting inside.</p>
          </div>
          <div className="gift-row">
            {[0, 1, 2].map((n) => (
              <button
                className={'gift ' + (opened === n ? 'opened' : '')}
                key={n}
                onClick={() => setOpened(opened === n ? null : n)}
                aria-label={`Open gift ${n + 1}`}
              >
                <span className="gift-lid" />
                <span className="gift-box">
                  <i />
                </span>
                <span className="gift-ribbon">
                  {opened === n ? 'A wish for you' : 'TAP TO OPEN'}
                </span>
                {opened === n && <span className="gift-spark">✦</span>}
              </button>
            ))}
          </div>
        </section>

        <SiteFooter />
      </main>

      <AnimatePresence>
        {opened !== null && (
          <motion.div
            className="wish-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpened(null)}
          >
            <motion.div
              initial={{ y: 15, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 10, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="modal-close"
                onClick={() => setOpened(null)}
                aria-label="Close"
              >
                <X />
              </button>
              <div className="eyebrow gold">A LITTLE MAGIC FOR YOU</div>
              <div className="modal-star">✦</div>
              <h2>{wishes[opened]?.title}</h2>
              <p>{wishes[opened]?.copy}</p>
              <div className="modal-foot">
                <Check size={15} /> WISH SENT WITH LOVE
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
