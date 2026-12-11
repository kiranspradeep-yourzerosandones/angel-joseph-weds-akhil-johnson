'use client';

import { useEffect, useState, type CSSProperties } from 'react';

interface PetalConfig {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  color: string;
  rotate: number;
}

const COLORS = ['#e8c4b8', '#c9a86a', '#f5d5c8', '#d8b98a'];

export default function FallingPetals({
  count = 14,
  mobileCount = 7,
}: {
  count?: number;
  mobileCount?: number;
}) {
  const [petals, setPetals] = useState<PetalConfig[]>([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const n = window.matchMedia('(max-width: 767px)').matches ? mobileCount : count;

    setPetals(
      Array.from({ length: n }, (_, id) => ({
        id,
        left: Math.random() * 100,
        size: 6 + Math.random() * 10,
        delay: Math.random() * 12,
        duration: 12 + Math.random() * 12,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotate: Math.random() * 360,
      }))
    );
  }, [count, mobileCount]);

  if (petals.length === 0) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[5] overflow-hidden">
      {petals.map((p) => (
        <span
          key={p.id}
          className="petal"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              background: p.color,
              '--rot': `${p.rotate}deg`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}