'use client';

import { useEffect, useState } from 'react';

interface CountdownProps {
  targetIso?: string;
}

export function Countdown({ targetIso }: CountdownProps) {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    setMounted(true);
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  let diff = 0;
  if (mounted) {
    if (targetIso) {
      const target = new Date(targetIso).getTime();
      diff = Math.max(0, target - now);
    } else {
      const d = new Date().getFullYear();
      let target = new Date(d, 11, 25).getTime();
      if (target < now) target = new Date(d + 1, 11, 25).getTime();
      diff = Math.max(0, target - now);
    }
  }

  const units = [
    ['days', Math.floor(diff / 86400000)],
    ['hours', Math.floor(diff / 3600000) % 24],
    ['minutes', Math.floor(diff / 60000) % 60],
    ['seconds', Math.floor(diff / 1000) % 60],
  ] as const;

  return (
    <div className="countdown">
      {units.map(([label, value]) => (
        <div className="count-unit" key={label}>
          <strong>{mounted ? String(value).padStart(2, '0') : '--'}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
