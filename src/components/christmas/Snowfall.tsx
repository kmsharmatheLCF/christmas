'use client';

import { useReducedMotion } from 'framer-motion';

export function Snowfall() {
  const reduced = useReducedMotion();
  if (reduced) return null;

  return (
    <div className="snowfall" aria-hidden="true">
      {Array.from({ length: 54 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 47) % 100}%`,
            animationDelay: `-${(i % 17) * 1.15}s`,
            animationDuration: `${9 + (i % 11)}s`,
            opacity: 0.35 + (i % 5) * 0.12,
            width: `${2 + (i % 3)}px`,
            height: `${2 + (i % 3)}px`,
          }}
        />
      ))}
    </div>
  );
}
