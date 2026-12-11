'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform, type Variants } from 'framer-motion';
import { useIsDesktop } from '@/hooks/useIsDesktop';

interface Verse {
  language: 'english' | 'malayalam';
  label: string;
  langLabel: string;
  reference: string;
  text: string;
}

const verses: Verse[] = [
  {
    language: 'english',
    label: 'A Sacred Promise',
    langLabel: 'English',
    reference: 'Philippians 2:2',
    text: '"then make my joy complete by being like-minded, having the same love, being one in spirit and of one mind"',
  },
  {
    language: 'malayalam',
    label: 'ഒരു വിശുദ്ധ വാഗ്ദാനം',
    langLabel: 'മലയാളം',
    reference: 'ഫിലിപ്പിയർ 2:2',
    text: '"ഒരേ ചിന്താഗതിയും ഒരേ സ്നേഹവും ആത്മാവിൽ ഐക്യവും ഒരേ മനസ്സും പുലർത്തിക്കൊണ്ട് എന്റെ സന്തോഷം പൂർണ്ണമാക്കുവിൻ."',
  },
];

// Fixed positions (no Math.random → no hydration mismatch)
const SPARKS = [
  { left: '12%', top: '70%', size: 3, delay: 0,   dx: 14 },
  { left: '24%', top: '82%', size: 2, delay: 1.8, dx: -10 },
  { left: '38%', top: '66%', size: 3, delay: 3.2, dx: 12 },
  { left: '52%', top: '88%', size: 2, delay: 0.9, dx: -14 },
  { left: '66%', top: '72%', size: 3, delay: 2.4, dx: 10 },
  { left: '78%', top: '84%', size: 2, delay: 4.1, dx: -12 },
  { left: '88%', top: '68%', size: 3, delay: 1.3, dx: 8 },
  { left: '45%', top: '78%', size: 2, delay: 5.0, dx: -8 },
];

const EASE = [0.22, 1, 0.36, 1] as const;

type WordCtx = { i: number; base: number; reduce: boolean };

const wordVariants: Variants = {
  hidden: { opacity: 0, y: 16, transition: { duration: 0.25 } },
  show: ({ i, base, reduce }: WordCtx) => ({
    opacity: 1,
    y: 0,
    transition: reduce
      ? { duration: 0 }
      : { delay: base + i * 0.055, duration: 0.7, ease: EASE },
  }),
};

const fadeVariants: Variants = {
  hidden: { opacity: 0, y: 8, transition: { duration: 0.25 } },
  show: ({ delay, reduce }: { delay: number; reduce: boolean }) => ({
    opacity: 1,
    y: 0,
    transition: reduce ? { duration: 0 } : { delay, duration: 0.7, ease: EASE },
  }),
};

function Words({ text, show, base, reduce }: { text: string; show: boolean; base: number; reduce: boolean }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <motion.span
            className="inline-block"
            variants={wordVariants}
            custom={{ i, base, reduce }}
            initial="hidden"
            animate={show ? 'show' : 'hidden'}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  );
}

export default function BibleVerse() {
  const ref = useRef<HTMLElement | null>(null);
  const isDesktop = useIsDesktop();
  const reduce = useReducedMotion() ?? false;

  // revealed: becomes true once, the first time the section is ~35% visible
  const revealed = useInView(ref, { once: true, amount: 0.35 });
  // inView: live visibility, used to pause cycling and sparkles off-screen
  const inView = useInView(ref, { margin: '-15% 0px -15% 0px' });

  const [current, setCurrent] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const [intro, setIntro] = useState(true);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);

  // After the opening sequence, switching languages animates faster
  useEffect(() => {
    if (!revealed) return;
    const t = setTimeout(() => setIntro(false), 4500);
    return () => clearTimeout(t);
  }, [revealed]);

  // Auto-cycle only while visible AND after the intro has played
  useEffect(() => {
    if (!inView || !revealed) return;
    const id = setInterval(() => setCurrent((p) => (p + 1) % verses.length), 7000);
    return () => clearInterval(id);
  }, [inView, revealed, cycleKey]);

  const select = (i: number) => {
    setCurrent(i);
    setCycleKey((k) => k + 1);
  };

  const base = intro ? 1.1 : 0.15;

  return (
    <section
      ref={ref}
      className={`relative py-32 md:py-44 px-6 bg-[#6b1f2e] text-[#fdf8f0] overflow-hidden ${
        inView ? 'sparks-on' : ''
      }`}
    >
      {/* Glow bloom */}
      <div aria-hidden className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.4 }}
          animate={revealed ? { opacity: 1, scale: 1 } : {}}
          transition={reduce ? { duration: 0 } : { duration: 2.2, ease: EASE }}
          className="w-[460px] h-[460px] md:w-[800px] md:h-[800px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(201,168,106,0.30) 0%, rgba(201,168,106,0) 65%)',
          }}
        />
      </div>

      {/* Slow rotating light rays (desktop only) */}
      <div aria-hidden className="hidden md:flex absolute inset-0 items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0 }}
          animate={revealed ? { opacity: 1 } : {}}
          transition={{ duration: 2.5, delay: 0.6 }}
        >
          <div
            className="rays w-[900px] h-[900px] rounded-full"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(232,207,156,0.10) 0deg 6deg, transparent 6deg 30deg)',
              WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 62%)',
              maskImage: 'radial-gradient(circle, black 0%, transparent 62%)',
            }}
          />
        </motion.div>
      </div>

      {/* Rising sparkles */}
      {!reduce && (
        <div aria-hidden className="absolute inset-0 pointer-events-none">
          {SPARKS.map((s, i) => (
            <span
              key={i}
              className={`spark ${i > 4 ? 'hidden md:block' : ''}`}
              style={
                {
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  animationDelay: `${s.delay}s`,
                  '--dx': `${s.dx}px`,
                  opacity: revealed ? undefined : 0,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      <motion.div style={isDesktop ? { y } : undefined} className="relative max-w-3xl mx-auto text-center">
        {/* Cross: ring + outline draw themselves, then fill with gold */}
        <div className="flex justify-center mb-10" aria-hidden>
          <svg className="w-20 h-20 md:w-24 md:h-24 text-[#c9a86a]" viewBox="0 0 48 48" fill="none">
            <motion.circle
              cx="24"
              cy="24"
              r="22"
              stroke="currentColor"
              strokeWidth="0.6"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={revealed ? { pathLength: 1, opacity: 0.7 } : {}}
              transition={reduce ? { duration: 0 } : { duration: 1.6, ease: 'easeInOut' }}
            />
            <motion.circle
              cx="24"
              cy="24"
              r="18"
              stroke="currentColor"
              strokeWidth="0.4"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={revealed ? { pathLength: 1, opacity: 0.4 } : {}}
              transition={reduce ? { duration: 0 } : { duration: 1.8, delay: 0.2, ease: 'easeInOut' }}
            />
            <g transform="translate(12 12)">
              <motion.path
                d="M11 2h2v7h7v2h-7v11h-2V11H4V9h7V2z"
                stroke="currentColor"
                strokeWidth="0.5"
                strokeLinejoin="round"
                initial={{ pathLength: 0, fillOpacity: 0 }}
                animate={revealed ? { pathLength: 1, fillOpacity: 1 } : {}}
                transition={
                  reduce
                    ? { duration: 0 }
                    : {
                        pathLength: { duration: 1.4, delay: 0.3, ease: 'easeInOut' },
                        fillOpacity: { duration: 0.8, delay: 1.5 },
                      }
                }
                fill="currentColor"
              />
            </g>
          </svg>
        </div>

        {/* Both verses share one grid cell → no overflow, height = tallest verse */}
        <div className="grid place-items-center">
          {verses.map((v, i) => {
            const active = i === current;
            const show = revealed && active;
            const ml = v.language === 'malayalam';
            return (
              <div
                key={v.language}
                aria-hidden={!active}
                className={`col-start-1 row-start-1 w-full flex flex-col items-center transition-opacity duration-500 ${
                  active ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <motion.p
                  className="font-display text-xs tracking-[0.5em] text-[#c9a86a] uppercase mb-8"
                  variants={fadeVariants}
                  custom={{ delay: base - 0.3, reduce }}
                  initial="hidden"
                  animate={show ? 'show' : 'hidden'}
                >
                  {v.label}
                </motion.p>

                <blockquote
                  className={`font-display text-xl md:text-4xl leading-relaxed text-[#fdf8f0] px-2 md:px-4 ${
                    ml ? 'font-mal tracking-normal' : 'italic tracking-[0.06em] md:tracking-[0.15em]'
                  }`}
                >
                  <Words text={v.text} show={show} base={base} reduce={reduce} />
                </blockquote>

                <motion.p
                  className="font-display text-sm tracking-[0.3em] text-[#c9a86a] uppercase mt-10"
                  variants={fadeVariants}
                  custom={{ delay: base + v.text.split(' ').length * 0.055 + 0.3, reduce }}
                  initial="hidden"
                  animate={show ? 'show' : 'hidden'}
                >
                  — {v.reference}
                </motion.p>
              </div>
            );
          })}
        </div>

        {/* Language dots */}
        <motion.div
          className="flex items-center justify-center gap-1 mt-10"
          initial={{ opacity: 0 }}
          animate={revealed ? { opacity: 1 } : {}}
          transition={{ delay: reduce ? 0 : 3, duration: 0.6 }}
        >
          {verses.map((v, i) => (
            <button
              key={v.language}
              type="button"
              onClick={() => select(i)}
              aria-label={`Show ${v.language} version`}
              className="group p-2"
            >
              <span
                className={`block w-2 h-2 rounded-full transition-[background-color,scale] duration-300 ${
                  i === current ? 'bg-[#c9a86a] scale-125' : 'bg-[#c9a86a]/40 group-hover:scale-110'
                }`}
              />
            </button>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={revealed ? { opacity: 1, scaleX: 1 } : {}}
          transition={{ delay: reduce ? 0 : 3.2, duration: 0.8 }}
          className="h-px w-20 mx-auto mt-4 bg-gradient-to-r from-transparent via-[#c9a86a] to-transparent"
        />

        <p aria-live="polite" className="font-mal text-[10px] tracking-[0.3em] text-[#c9a86a]/60 uppercase mt-6 h-4">
          {verses[current].langLabel}
        </p>
      </motion.div>
    </section>
  );
}