// 'use client';

// import { useEffect, useMemo, useRef, useState } from 'react';
// import { motion, AnimatePresence, useReducedMotion, type Variants } from 'framer-motion';
// import { useIsDesktop } from '@/hooks/useIsDesktop';

// interface LoaderProps {
//   /** Curtains fully open, loader removed */
//   onComplete: () => void;
//   /** Progress hit 100% (mount things like MusicPlayer here) */
//   onReady?: () => void;
//   /** Curtains are about to open. On a tap this runs inside the click, so audio.play() works on iOS */
//   onOpen?: () => void;
//   initials?: [string, string];
//   names?: [string, string];
//   eyebrow?: string;
//   date?: string;
//   /** Plain image URLs to preload. Fonts are always awaited. */
//   assets?: string[];
//   /** Show an "Open Invitation" button at 100% (recommended for music) */
//   requireTap?: boolean;
// }

// const GOLD = '#c9a86a';
// const GOLD_LIGHT = '#e8cf9c';
// const CREAM = '#fdf8f0';
// const WINE = '#6b1f2e';
// const WINE_DARKER = '#2d0d15';

// const MESSAGES = [
//   'Preparing something beautiful',
//   'Arranging the flowers',
//   'Lighting the candles',
//   'Saving you a seat',
//   'Writing your story',
// ];

// const EASE = [0.22, 1, 0.36, 1] as const;
// const EXIT_EASE = [0.76, 0, 0.24, 1] as const;

// const R = 45;
// const CIRC = 2 * Math.PI * R;
// const TICKS = 72;
// const TICK_R = 48.4;
// const TICK_CIRC = 2 * Math.PI * TICK_R;

// /** Deterministic pseudo-random (same on server and client → no hydration mismatch) */
// const rnd = (i: number, a: number, b: number) => ((i * a + b) % 233280) / 233280;

// const STARS = Array.from({ length: 18 }, (_, i) => ({
//   left: `${(rnd(i, 7919, 1031) * 100).toFixed(2)}%`,
//   top: `${(rnd(i, 6733, 2791) * 100).toFixed(2)}%`,
//   size: +(1.5 + rnd(i, 4513, 17) * 2.2).toFixed(2),
//   delay: +(rnd(i, 3571, 91) * 4).toFixed(2),
//   dur: +(2.5 + rnd(i, 2749, 5) * 3).toFixed(2),
// }));

// const ORBS = Array.from({ length: 4 }, (_, i) => {
//   const r = rnd(i, 15485, 24599);
//   return {
//     id: i,
//     x: 8 + r * 80,
//     y: 45 + rnd(i, 9973, 3) * 45,
//     size: 70 + r * 100,
//     dur: 12 + r * 8,
//     dx: (i % 2 ? 1 : -1) * (30 + r * 30),
//   };
// });

// const BURST = Array.from({ length: 18 }, (_, i) => {
//   const a = (i / 18) * Math.PI * 2;
//   const d = i % 2 ? 120 : 175;
//   return { x: Math.cos(a) * d, y: Math.sin(a) * d };
// });

// function usePetals(count: number) {
//   return useMemo(
//     () =>
//       Array.from({ length: count }, (_, i) => {
//         const r = rnd(i, 9301, 49297);
//         const s = rnd(i, 12347, 61829);
//         const amp = 30 + s * 80;
//         return {
//           id: i,
//           left: r * 100,
//           top: -(5 + s * 15),
//           size: 5 + r * 8,
//           delay: r * 6,
//           duration: 10 + r * 8,
//           rotation: r * 720,
//           opacity: 0.25 + r * 0.4,
//           wave: [0, 0.7, 1, 0.7, 0, -0.7, -1, -0.7, 0].map((k) => k * amp),
//         };
//       }),
//     [count]
//   );
// }

// const letterIn = (from: 'left' | 'right'): Variants => ({
//   hidden: { opacity: 0, x: from === 'left' ? -80 : 80, filter: 'blur(12px)' },
//   show: {
//     opacity: 1,
//     x: 0,
//     filter: 'blur(0px)',
//     transition: { delay: 0.35, duration: 1.2, ease: EASE },
//   },
// });

// const ampersandIn: Variants = {
//   hidden: { opacity: 0, scale: 0, rotate: -120 },
//   show: {
//     opacity: 1,
//     scale: 1,
//     rotate: 0,
//     transition: { delay: 1.15, type: 'spring', bounce: 0.45, duration: 1.1 },
//   },
// };

// export default function Loader({
//   onComplete,
//   onReady,
//   onOpen,
//   initials = ['A', 'A'],
//   names = ['Angel', 'Akhil'],
//   eyebrow = 'The Wedding Of',
//   date,
//   assets = [],
//   requireTap = true,
// }: LoaderProps) {
//   const reduce = useReducedMotion() ?? false;
//   const isDesktop = useIsDesktop();

//   const [gone, setGone] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [opened, setOpened] = useState(false);
//   const [msgIdx, setMsgIdx] = useState(0);

//   // DOM nodes updated directly every frame (no React re-renders)
//   const ringRef = useRef<SVGCircleElement>(null);
//   const tickMaskRef = useRef<SVGCircleElement>(null);
//   const orbitRef = useRef<HTMLDivElement>(null);
//   const pctRef = useRef<HTMLParagraphElement>(null);

//   const doneRef = useRef(onComplete);
//   const readyRef = useRef(onReady);
//   const openRef = useRef(onOpen);
//   useEffect(() => {
//     doneRef.current = onComplete;
//     readyRef.current = onReady;
//     openRef.current = onOpen;
//   });

//   const petals = usePetals(reduce ? 0 : isDesktop ? 16 : 10);
//   const assetKey = assets.join('|');

//   /* ───── Progress engine: real loading (fonts + assets) with a minimum duration ───── */
//   useEffect(() => {
//     const list = assetKey ? assetKey.split('|') : [];
//     const total = list.length + 1; // +1 for fonts
//     let loaded = 0;
//     const bump = () => {
//       loaded += 1;
//     };

//     (document.fonts?.ready ?? Promise.resolve()).then(bump, bump);
//     list.forEach((src) => {
//       const img = new window.Image();
//       img.onload = bump;
//       img.onerror = bump;
//       img.src = src;
//     });

//     const MIN_MS = reduce ? 1200 : 3400;
//     const HARD_MS = 9000; // never get stuck
//     const start = performance.now();
//     let shown = 0;
//     let lastIdx = 0;
//     let raf = 0;

//     const apply = (v: number) => {
//       const k = 1 - v / 100;
//       ringRef.current?.setAttribute('stroke-dashoffset', String(CIRC * k));
//       tickMaskRef.current?.setAttribute('stroke-dashoffset', String(TICK_CIRC * k));
//       if (orbitRef.current) orbitRef.current.style.transform = `rotate(${v * 3.6}deg)`;
//       if (pctRef.current) pctRef.current.textContent = String(Math.round(v));
//       const idx = Math.min(MESSAGES.length - 1, Math.floor(v / 20));
//       if (idx !== lastIdx) {
//         lastIdx = idx;
//         setMsgIdx(idx);
//       }
//     };

//     const tick = (now: number) => {
//       const t = now - start;
//       const p = Math.min(1, t / MIN_MS);
//       const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
//       const allLoaded = loaded >= total || t > HARD_MS;
//       const cap = allLoaded ? 1 : Math.min(0.9, 0.08 + (loaded / total) * 0.82);
//       const target = Math.min(eased, cap);

//       shown += (target - shown) * 0.14;

//       if (allLoaded && target >= 1 && shown > 0.995) {
//         apply(100);
//         setReady(true);
//         return;
//       }
//       apply(shown * 100);
//       raf = requestAnimationFrame(tick);
//     };

//     raf = requestAnimationFrame(tick);
//     return () => cancelAnimationFrame(raf);
//   }, [assetKey, reduce]);

//   /* ───── 100% reached ───── */
//   useEffect(() => {
//     if (!ready) return;
//     readyRef.current?.();
//     if (requireTap) return;
//     const t = setTimeout(() => {
//       openRef.current?.();
//       setGone(true);
//     }, 900);
//     return () => clearTimeout(t);
//   }, [ready, requireTap]);

//   const handleOpen = () => {
//     if (opened) return;
//     setOpened(true);
//     openRef.current?.(); // inside the click → audio.play() is allowed on iOS
//     window.setTimeout(() => setGone(true), 450);
//   };

//   const folds = `repeating-linear-gradient(90deg, rgba(0,0,0,0.22) 0px, rgba(255,255,255,0.05) 18px, rgba(0,0,0,0.22) 36px)`;
//   const haloMask = 'radial-gradient(circle closest-side, transparent 60%, #000 68%, #000 72%, transparent 80%)';

//   return (
//     <AnimatePresence onExitComplete={() => doneRef.current()}>
//       {!gone && (
//         <motion.div
//           className="fixed inset-0 z-[9999] overflow-hidden"
//           role="status"
//           aria-label="Loading invitation"
//           aria-busy={!ready}
//           initial={{ opacity: 1 }}
//           exit={{ opacity: 1, transition: { duration: 1.8 } }}
//         >
//           <style>{`
//             @keyframes ld-twinkle{0%,100%{opacity:.15;transform:scale(.7)}50%{opacity:.95;transform:scale(1.15)}}
//             @keyframes ld-spin{to{transform:rotate(360deg)}}
//             @keyframes ld-ping{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.35);opacity:0}}
//             .ld-star{position:absolute;border-radius:9999px;background:${GOLD_LIGHT};animation:ld-twinkle 3s ease-in-out infinite}
//             .ld-halo{animation:ld-spin 12s linear infinite}
//             .ld-ping{animation:ld-ping 1.8s ease-out infinite}
//             @media (prefers-reduced-motion:reduce){.ld-star,.ld-halo,.ld-ping{animation:none}}
//           `}</style>

//           {/* Background (revealed as the curtains open, then fades to show the site) */}
//           <motion.div
//             aria-hidden
//             className="absolute inset-0 bg-gradient-to-b from-[#3d1620] via-[#6b1f2e] to-[#2d0d15]"
//             exit={{ opacity: 0, transition: { duration: 1.1, delay: 0.4 } }}
//           />

//           {/* Curtains */}
//           <motion.div
//             aria-hidden
//             className="pointer-events-none absolute inset-y-0 left-0 w-1/2 overflow-hidden"
//             style={{
//               background: `linear-gradient(90deg, ${WINE_DARKER}, ${WINE} 65%, #7d2a3b)`,
//               borderRight: `1px solid ${GOLD}55`,
//               boxShadow: `inset -2px 0 24px ${GOLD}22`,
//             }}
//             exit={{ x: '-100%', transition: { duration: 1.2, delay: 0.4, ease: EXIT_EASE } }}
//           >
//             <div className="absolute inset-0 opacity-60" style={{ backgroundImage: folds }} />
//           </motion.div>
//           <motion.div
//             aria-hidden
//             className="pointer-events-none absolute inset-y-0 right-0 w-1/2 overflow-hidden"
//             style={{
//               background: `linear-gradient(270deg, ${WINE_DARKER}, ${WINE} 65%, #7d2a3b)`,
//               borderLeft: `1px solid ${GOLD}55`,
//               boxShadow: `inset 2px 0 24px ${GOLD}22`,
//             }}
//             exit={{ x: '100%', transition: { duration: 1.2, delay: 0.4, ease: EXIT_EASE } }}
//           >
//             <div className="absolute inset-0 opacity-60" style={{ backgroundImage: folds }} />
//           </motion.div>

//           {/* Ambient layers (above the curtains, so they're actually visible now) */}
//           <motion.div
//             aria-hidden
//             className="pointer-events-none absolute inset-0"
//             exit={{ opacity: 0, transition: { duration: 0.4 } }}
//           >
//             <div
//               className="absolute inset-0"
//               style={{
//                 background: `linear-gradient(135deg, ${GOLD}1f 0%, transparent 50%, ${WINE_DARKER}66 100%)`,
//               }}
//             />
//             {!reduce && (
//               <motion.div
//                 className="absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full"
//                 style={{ background: `radial-gradient(circle, ${GOLD}38 0%, transparent 65%)` }}
//                 animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.95, 0.5] }}
//                 transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
//               />
//             )}
//             {STARS.map((s, i) => (
//               <span
//                 key={i}
//                 className="ld-star"
//                 style={{
//                   left: s.left,
//                   top: s.top,
//                   width: s.size,
//                   height: s.size,
//                   animationDelay: `${s.delay}s`,
//                   animationDuration: `${s.dur}s`,
//                 }}
//               />
//             ))}
//           </motion.div>

//           {!reduce && (
//             <motion.div
//               aria-hidden
//               className="pointer-events-none absolute inset-0"
//               exit={{ opacity: 0, transition: { duration: 0.4 } }}
//             >
//               {ORBS.map((o) => (
//                 <motion.div
//                   key={o.id}
//                   className="absolute rounded-full"
//                   style={{
//                     left: `${o.x}%`,
//                     top: `${o.y}%`,
//                     width: o.size,
//                     height: o.size,
//                     background: `radial-gradient(circle, ${GOLD_LIGHT}33 0%, transparent 70%)`,
//                   }}
//                   animate={{ y: [0, -80, 0], x: [0, o.dx, 0] }}
//                   transition={{ duration: o.dur, repeat: Infinity, ease: 'easeInOut' }}
//                 />
//               ))}

//               {petals.map((p) => (
//                 <motion.div
//                   key={p.id}
//                   className="absolute"
//                   style={{
//                     left: `${p.left}%`,
//                     top: `${p.top}%`,
//                     width: p.size,
//                     height: p.size * 0.8,
//                   }}
//                   initial={{ y: '0vh', x: 0, rotate: 0, opacity: p.opacity }}
//                   animate={{
//                     y: ['0vh', '120vh'],
//                     x: p.wave,
//                     rotate: [0, p.rotation],
//                     opacity: [p.opacity, p.opacity, p.opacity * 0.6, 0],
//                   }}
//                   transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
//                 >
//                   <div
//                     className="h-full w-full"
//                     style={{
//                       background: `linear-gradient(135deg, ${GOLD} 0%, ${GOLD_LIGHT} 100%)`,
//                       borderRadius: '50% 50% 50% 0',
//                       transform: 'rotate(45deg)',
//                     }}
//                   />
//                 </motion.div>
//               ))}
//             </motion.div>
//           )}

//           {/* Gold seam where the curtains meet */}
//           <motion.div
//             aria-hidden
//             className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2"
//             style={{ background: `linear-gradient(to bottom, transparent, ${GOLD}, transparent)`, opacity: 0.55 }}
//             exit={{ opacity: 0, transition: { duration: 0.3 } }}
//           />

//           {/* Frame + self-drawing corner brackets */}
//           <motion.div
//             aria-hidden
//             className="pointer-events-none absolute inset-0"
//             exit={{ opacity: 0, transition: { duration: 0.3 } }}
//           >
//             <motion.div
//               className="absolute inset-3 border md:inset-6"
//               style={{ borderColor: `${GOLD}26` }}
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               transition={{ delay: 0.2, duration: 1.2 }}
//             />
//             {[
//               'top-4 left-4',
//               'top-4 right-4 rotate-90',
//               'bottom-4 right-4 rotate-180',
//               'bottom-4 left-4 -rotate-90',
//             ].map((pos) => (
//               <svg key={pos} className={`absolute h-10 w-10 md:h-14 md:w-14 ${pos}`} viewBox="0 0 40 40" fill="none">
//                 <motion.path
//                   d="M2 26 V2 H26"
//                   stroke={GOLD}
//                   strokeOpacity="0.7"
//                   strokeWidth="1"
//                   strokeLinecap="round"
//                   initial={{ pathLength: 0 }}
//                   animate={{ pathLength: 1 }}
//                   transition={{ delay: 0.25, duration: 1.4, ease: 'easeInOut' }}
//                 />
//               </svg>
//             ))}
//           </motion.div>

//           {/* ───────── Centre stage ───────── */}
//           <motion.div
//             className="relative z-10 flex h-full flex-col items-center justify-center px-4"
//             exit={{ opacity: 0, scale: 1.1, transition: { duration: 0.5, ease: 'easeIn' } }}
//           >
//             <motion.p
//               className="mb-6 font-display text-[10px] uppercase tracking-[0.5em] md:text-xs"
//               style={{ color: `${GOLD}b3` }}
//               initial={{ opacity: 0, y: -10 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ delay: 0.2, duration: 1, ease: EASE }}
//             >
//               {eyebrow}
//             </motion.p>

//             <div className="relative flex h-48 w-48 items-center justify-center md:h-72 md:w-72">
//               {/* Rotating gold halo */}
//               {!reduce && (
//                 <div
//                   aria-hidden
//                   className="ld-halo pointer-events-none absolute -inset-[14%] rounded-full"
//                   style={{
//                     background: `conic-gradient(from 0deg, transparent 0deg, ${GOLD}66 70deg, transparent 150deg, transparent 230deg, ${GOLD_LIGHT}44 290deg, transparent 360deg)`,
//                     WebkitMaskImage: haloMask,
//                     maskImage: haloMask,
//                   }}
//                 />
//               )}

//               {/* Ring + orbiting spark (pulses once at 100%) */}
//               <motion.div
//                 className="absolute inset-0"
//                 animate={ready && !reduce ? { scale: [1, 1.07, 1] } : {}}
//                 transition={{ duration: 0.9, ease: 'easeOut' }}
//               >
//                 <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden>
//                   <defs>
//                     <linearGradient id="ldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
//                       <stop offset="0%" stopColor={GOLD} />
//                       <stop offset="100%" stopColor={GOLD_LIGHT} />
//                     </linearGradient>
//                     <mask id="ldTickMask" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
//                       <circle
//                         ref={tickMaskRef}
//                         cx="50"
//                         cy="50"
//                         r={TICK_R}
//                         fill="none"
//                         stroke="#fff"
//                         strokeWidth="6"
//                         strokeDasharray={TICK_CIRC}
//                         strokeDashoffset={TICK_CIRC}
//                       />
//                     </mask>
//                   </defs>

//                   <circle cx="50" cy="50" r={R} fill="none" stroke={`${GOLD}20`} strokeWidth="0.8" />
//                   <circle cx="50" cy="50" r="38" fill="none" stroke={`${GOLD}12`} strokeWidth="0.4" />
//                   <circle cx="50" cy="50" r="42" fill="none" stroke={`${GOLD}15`} strokeWidth="0.5" />

//                   {/* Tick marks: dim, then bright ones revealed by the progress mask */}
//                   <circle
//                     cx="50"
//                     cy="50"
//                     r={TICK_R}
//                     fill="none"
//                     stroke={GOLD}
//                     strokeOpacity="0.28"
//                     strokeWidth="2"
//                     strokeDasharray={`0.5 ${TICK_CIRC / TICKS - 0.5}`}
//                   />
//                   <circle
//                     cx="50"
//                     cy="50"
//                     r={TICK_R}
//                     fill="none"
//                     stroke={GOLD_LIGHT}
//                     strokeWidth="2"
//                     strokeDasharray={`0.5 ${TICK_CIRC / TICKS - 0.5}`}
//                     mask="url(#ldTickMask)"
//                   />

//                   <circle
//                     ref={ringRef}
//                     cx="50"
//                     cy="50"
//                     r={R}
//                     fill="none"
//                     stroke="url(#ldGrad)"
//                     strokeWidth="1.4"
//                     strokeLinecap="round"
//                     strokeDasharray={CIRC}
//                     strokeDashoffset={CIRC}
//                   />
//                 </svg>

//                 <div ref={orbitRef} aria-hidden className="absolute inset-0">
//                   <div className="absolute left-1/2 top-[6%] -translate-x-1/2 -translate-y-1/2">
//                     <div
//                       className="h-3 w-3 rounded-full"
//                       style={{
//                         background: CREAM,
//                         boxShadow: `0 0 20px 6px ${GOLD}60, 0 0 40px 10px ${GOLD}30`,
//                       }}
//                     />
//                   </div>
//                 </div>
//               </motion.div>

//               {/* Burst of sparks at 100% */}
//               {ready && !reduce && (
//                 <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
//                   {BURST.map((b, i) => (
//                     <motion.span
//                       key={i}
//                       className="absolute -ml-[3px] -mt-[3px] block h-1.5 w-1.5 rounded-full"
//                       style={{ background: i % 3 === 0 ? CREAM : GOLD_LIGHT }}
//                       initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
//                       animate={{ x: b.x, y: b.y, opacity: 0, scale: 0.3 }}
//                       transition={{ duration: 1.1, ease: 'easeOut' }}
//                     />
//                   ))}
//                 </div>
//               )}

//               {/* Monogram */}
//               <div className="relative flex items-center justify-center gap-1 md:gap-4">
//                 <motion.span
//                   className="font-display text-5xl font-light tracking-tight md:text-7xl"
//                   style={{ color: CREAM }}
//                   variants={letterIn('left')}
//                   initial="hidden"
//                   animate="show"
//                 >
//                   {initials[0]}
//                 </motion.span>
//                 <motion.span
//                   className="font-display text-3xl font-light italic md:text-5xl"
//                   style={{ color: GOLD }}
//                   variants={ampersandIn}
//                   initial="hidden"
//                   animate="show"
//                 >
//                   &amp;
//                 </motion.span>
//                 <motion.span
//                   className="font-display text-5xl font-light tracking-tight md:text-7xl"
//                   style={{ color: CREAM }}
//                   variants={letterIn('right')}
//                   initial="hidden"
//                   animate="show"
//                 >
//                   {initials[1]}
//                 </motion.span>
//               </div>

//               {/* Percentage (text updated directly, no re-render) */}
//               <div className="absolute bottom-[16%] text-center">
//                 <p
//                   ref={pctRef}
//                   className="font-display text-base font-light tabular-nums md:text-xl"
//                   style={{ color: GOLD }}
//                 >
//                   0
//                 </p>
//                 <p className="text-[10px] tracking-widest md:text-xs" style={{ color: `${GOLD}80` }}>
//                   COMPLETE
//                 </p>
//               </div>
//             </div>

//             {/* Names */}
//             <motion.h2
//               className="mt-6 text-center font-display text-lg font-light uppercase tracking-[0.3em] md:text-3xl"
//               style={{ color: CREAM }}
//               initial={{ opacity: 0, y: 14 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ delay: 1.6, duration: 1.1, ease: EASE }}
//             >
//               {names[0]}{' '}
//               <span className="italic" style={{ color: GOLD }}>
//                 &amp;
//               </span>{' '}
//               {names[1]}
//             </motion.h2>

//             {date && (
//               <motion.div
//                 className="mt-4 flex items-center gap-3"
//                 initial={{ opacity: 0, y: 12 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ delay: 2, duration: 1 }}
//               >
//                 <span className="h-px w-8" style={{ background: `linear-gradient(to right, transparent, ${GOLD})` }} />
//                 <p
//                   className="font-display text-xs font-light uppercase tracking-[0.25em] md:text-sm"
//                   style={{ color: `${CREAM}b0` }}
//                 >
//                   {date}
//                 </p>
//                 <span className="h-px w-8" style={{ background: `linear-gradient(to left, transparent, ${GOLD})` }} />
//               </motion.div>
//             )}

//             {/* Status message → Open button → Welcome */}
//             <div className="mt-8 flex min-h-[6.5rem] flex-col items-center gap-6">
//               <div className="flex h-12 items-center justify-center text-center">
//                 <AnimatePresence mode="wait">
//                   {!ready && (
//                     <motion.p
//                       key={`m${msgIdx}`}
//                       className="font-display text-sm font-light italic tracking-wide md:text-base"
//                       style={{ color: `${CREAM}d9` }}
//                       initial={{ opacity: 0, y: 12 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       exit={{ opacity: 0, y: -12 }}
//                       transition={{ duration: 0.5, ease: 'easeOut' }}
//                     >
//                       {MESSAGES[msgIdx]}
//                     </motion.p>
//                   )}

//                   {ready && requireTap && !opened && (
//                     <motion.button
//                       key="open"
//                       type="button"
//                       onClick={handleOpen}
//                       className="relative rounded-full border px-9 py-3.5 font-display text-xs uppercase tracking-[0.35em] md:text-sm"
//                       style={{
//                         color: CREAM,
//                         borderColor: `${GOLD}99`,
//                         background: `linear-gradient(135deg, ${GOLD}26, ${GOLD}0d)`,
//                       }}
//                       initial={{ opacity: 0, y: 14, scale: 0.96 }}
//                       animate={{ opacity: 1, y: 0, scale: 1 }}
//                       exit={{ opacity: 0, y: -8 }}
//                       transition={{ duration: 0.7, ease: EASE }}
//                       whileTap={{ scale: 0.96 }}
//                     >
//                       <span
//                         aria-hidden
//                         className="ld-ping pointer-events-none absolute inset-0 rounded-full border"
//                         style={{ borderColor: GOLD }}
//                       />
//                       Open Invitation
//                     </motion.button>
//                   )}

//                   {ready && (!requireTap || opened) && (
//                     <motion.p
//                       key="welcome"
//                       className="font-display text-sm font-light italic tracking-[0.3em] md:text-base"
//                       style={{ color: GOLD_LIGHT }}
//                       initial={{ opacity: 0, scale: 0.9 }}
//                       animate={{ opacity: 1, scale: 1 }}
//                       exit={{ opacity: 0 }}
//                       transition={{ duration: 0.4 }}
//                     >
//                       Welcome
//                     </motion.p>
//                   )}
//                 </AnimatePresence>
//               </div>

//               <motion.div
//                 className="flex gap-3"
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: ready ? 0 : 1 }}
//                 transition={{ delay: ready ? 0 : 0.5, duration: 0.4 }}
//               >
//                 {[0, 1, 2].map((i) => (
//                   <motion.div
//                     key={i}
//                     className="h-1.5 w-1.5 rounded-full"
//                     style={{ background: GOLD }}
//                     animate={{ opacity: [0.4, 1, 0.4], scale: [0.7, 1.1, 0.7] }}
//                     transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.2, ease: 'easeInOut' }}
//                   />
//                 ))}
//               </motion.div>
//             </div>
//           </motion.div>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// }

'use client';

import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type Variants,
} from 'framer-motion';

interface LoaderProps {
  onComplete: () => void;
  initials?: [string, string];
  date?: string;
}

const GOLD = '#c9a86a';
const GOLD_LIGHT = '#e8cf9c';
const CREAM = '#fdf8f0';
const WINE = '#6b1f2e';
const WINE_DEEP = '#4a1420';
const WINE_DARKER = '#2d0d15';

const MESSAGES = [
  'Preparing something beautiful',
  'Arranging the flowers',
  'Lighting the candles',
  'Saving you a seat',
  'Writing your story',
];

const R = 45;
const CIRC = 2 * Math.PI * R;

/** Optimized particle system - reduced calculations */
function useFloatingParticles(count: number) {
  return useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const seed = (i * 9301 + 49297) % 233280;
        const r = seed / 233280;
        const secondary = ((i * 12347 + 61829) % 233280) / 233280;
        
        return {
          id: i,
          startX: r * 100,
          startY: -20 - r * 30,
          size: 4 + r * 8,
          delay: r * 6,
          duration: 10 + r * 8,
          waveAmplitude: 30 + secondary * 80,
          rotation: r * 720,
          opacity: 0.15 + r * 0.35,
        };
      }),
    [count]
  );
}

/** Optimized orbs - fewer and simpler */
function useFloatingOrbs(count: number) {
  return useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const seed = (i * 15485 + 24599) % 233280;
        const r = seed / 233280;
        
        return {
          id: i,
          startX: r * 100,
          startY: 50 + r * 50,
          size: 8 + r * 16,
          delay: r * 4,
          duration: 12 + r * 10,
          opacity: 0.08 + r * 0.12,
          blur: 8 + r * 12,
        };
      }),
    [count]
  );
}

const letterIn = (from: 'left' | 'right'): Variants => ({
  hidden: { 
    opacity: 0, 
    x: from === 'left' ? -80 : 80, 
    filter: 'blur(12px)',
  },
  show: {
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
    transition: { 
      delay: 0.35, 
      duration: 1.2, 
      ease: [0.22, 1, 0.36, 1] 
    },
  },
});

const ampersandAnimation: Variants = {
  hidden: { 
    opacity: 0, 
    scale: 0, 
    rotate: -120,
  },
  show: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { 
      delay: 1.15, 
      duration: 1.1, 
      type: 'spring', 
      bounce: 0.5,
      damping: 8,
    },
  },
};

// Memoized particle component
const FloatingParticle = motion(({ p, wavePoints }: any) => (
  <div
    className="pointer-events-none absolute"
    style={{
      left: `${p.startX}%`,
      top: `${p.startY}%`,
      width: p.size,
      height: p.size * 0.8,
    }}
  >
    <div
      className="w-full h-full rounded-full"
      style={{
        background: `linear-gradient(135deg, ${GOLD} 0%, ${GOLD_LIGHT} 100%)`,
        borderRadius: '50% 50% 50% 0',
        transform: `rotate(45deg)`,
        boxShadow: `0 2px 8px ${GOLD}40`,
      }}
    />
  </div>
));

// Memoized orb component
const FloatingOrb = motion(({ orb }: any) => (
  <div
    aria-hidden
    className="pointer-events-none absolute rounded-full"
    style={{
      left: `${orb.startX}%`,
      top: `${orb.startY}%`,
      width: orb.size,
      height: orb.size,
      background: `radial-gradient(circle at 30% 30%, ${GOLD_LIGHT}40, ${GOLD}20)`,
      filter: `blur(${orb.blur}px)`,
      opacity: orb.opacity,
      willChange: 'transform',
    }}
  />
));

export default function Loader({
  onComplete,
  initials = ['A', 'A'],
  date,
}: LoaderProps) {
  const reduce = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [gone, setGone] = useState(false);
  const [phase, setPhase] = useState<'intro' | 'progress' | 'complete'>('intro');

  const doneRef = useRef(onComplete);
  useEffect(() => {
    doneRef.current = onComplete;
  }, [onComplete]);

  // Reduce particles significantly for performance
  const particles = useFloatingParticles(reduce ? 0 : 12);
  const orbs = useFloatingOrbs(reduce ? 0 : 3);

  // Optimized progress update - use requestAnimationFrame
  useEffect(() => {
    let animationFrameId: number;
    let lastUpdateTime = Date.now();
    const updateInterval = 95;

    const updateProgress = () => {
      const now = Date.now();
      if (now - lastUpdateTime >= updateInterval) {
        setProgress((p) => {
          const increment = Math.random() * 4 + 1.2;
          const newProgress = Math.min(100, p + increment);
          
          if (newProgress >= 100) {
            setPhase('complete');
          } else if (newProgress >= 20) {
            setPhase('progress');
          }
          
          return newProgress;
        });
        lastUpdateTime = now;
      }

      if (progress < 100) {
        animationFrameId = requestAnimationFrame(updateProgress);
      }
    };

    animationFrameId = requestAnimationFrame(updateProgress);
    return () => cancelAnimationFrame(animationFrameId);
  }, [progress]);

  useEffect(() => {
    if (progress < 100) return;
    const t = setTimeout(() => setGone(true), 700);
    return () => clearTimeout(t);
  }, [progress]);

  const pct = Math.round(progress);
  const messageIndex = Math.min(
    MESSAGES.length - 1, 
    Math.floor(progress / 20)
  );
  const message = MESSAGES[messageIndex];
  const exitEase = [0.76, 0, 0.24, 1] as const;

  // Pre-calculated wave points to avoid recalculation
  const wavePointsMap = useMemo(() => {
    return new Map(particles.map(p => [
      p.id,
      [
        0,
        Math.sin(0) * p.waveAmplitude,
        Math.sin(Math.PI / 4) * p.waveAmplitude,
        Math.sin(Math.PI / 2) * p.waveAmplitude,
        Math.sin((3 * Math.PI) / 4) * p.waveAmplitude,
        Math.sin(Math.PI) * p.waveAmplitude,
        Math.sin((5 * Math.PI) / 4) * p.waveAmplitude,
        Math.sin((3 * Math.PI) / 2) * p.waveAmplitude,
        0,
      ]
    ]))
  }, [particles]);

  return (
    <AnimatePresence onExitComplete={() => doneRef.current()}>
      {!gone && (
        <motion.div
          className="fixed inset-0 z-[9999] overflow-hidden bg-gradient-to-b from-[#3d1620] via-[#6b1f2e] to-[#2d0d15]"
          role="status"
          aria-live="polite"
          aria-label={`Loading ${pct} percent`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 1, transition: { duration: 1.5 } }}
          style={{ willChange: 'opacity' }}
        >
          {/* Diagonal gradient accent */}
          <div className="absolute inset-0 opacity-30 pointer-events-none">
            <div 
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, ${GOLD}15 0%, transparent 50%, ${WINE_DARKER}40 100%)`,
              }}
            />
          </div>

          {/* Floating orbs - reduced count */}
          {orbs.map((orb) => (
            <motion.div
              key={`orb-${orb.id}`}
              aria-hidden
              className="pointer-events-none absolute rounded-full"
              style={{
                left: `${orb.startX}%`,
                top: `${orb.startY}%`,
                width: orb.size,
                height: orb.size,
                background: `radial-gradient(circle at 30% 30%, ${GOLD_LIGHT}40, ${GOLD}20)`,
                filter: `blur(${orb.blur}px)`,
                opacity: orb.opacity,
                willChange: 'transform',
              }}
              initial={{
                y: 0,
                x: 0,
              }}
              animate={{
                y: [0, -80, 0],
                x: [0, Math.cos(orb.id) * 40, 0],
              }}
              transition={{
                duration: orb.duration,
                delay: orb.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
            />
          ))}

          {/* Organic floating petals - optimized */}
          {particles.map((p) => {
            const wavePoints = wavePointsMap.get(p.id) || [];

            return (
              <motion.div
                key={`particle-${p.id}`}
                aria-hidden
                className="pointer-events-none absolute"
                style={{
                  left: `${p.startX}%`,
                  top: `${p.startY}%`,
                  width: p.size,
                  height: p.size * 0.8,
                  willChange: 'transform, opacity',
                }}
                initial={{
                  y: 0,
                  x: 0,
                  rotate: 0,
                  opacity: p.opacity,
                }}
                animate={{
                  y: [0, 1200],
                  x: wavePoints,
                  rotate: [0, p.rotation],
                  opacity: [p.opacity, p.opacity * 0.8, p.opacity * 0.5, 0],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                exit={{ opacity: 0, transition: { duration: 0.5 } }}
              >
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background: `linear-gradient(135deg, ${GOLD} 0%, ${GOLD_LIGHT} 100%)`,
                    borderRadius: '50% 50% 50% 0',
                    transform: `rotate(45deg)`,
                    boxShadow: `0 2px 8px ${GOLD}40`,
                  }}
                />
              </motion.div>
            );
          })}

          {/* Optimized curtain halves */}
          <motion.div
            className="absolute inset-y-0 left-0 w-1/2 overflow-hidden pointer-events-none"
            style={{
              background: `linear-gradient(90deg, ${WINE_DARKER}, ${WINE} 60%, ${GOLD}08)`,
              boxShadow: `inset -2px 0 24px ${GOLD}22`,
              willChange: 'transform',
            }}
            initial={{ x: 0 }}
            exit={{ x: '-100%', transition: { duration: 1.2, delay: 0.4, ease: exitEase } }}
          >
            <div 
              className="absolute inset-0 opacity-10" 
              style={{
                backgroundImage: `repeating-linear-gradient(
                  90deg,
                  transparent,
                  transparent 1px,
                  ${CREAM} 1px,
                  ${CREAM} 2px
                )`,
              }} 
            />
          </motion.div>

          <motion.div
            className="absolute inset-y-0 right-0 w-1/2 overflow-hidden pointer-events-none"
            style={{
              background: `linear-gradient(270deg, ${WINE_DARKER}, ${WINE} 60%, ${GOLD}08)`,
              boxShadow: `inset 2px 0 24px ${GOLD}22`,
              willChange: 'transform',
            }}
            initial={{ x: 0 }}
            exit={{ x: '100%', transition: { duration: 1.2, delay: 0.4, ease: exitEase } }}
          >
            <div 
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `repeating-linear-gradient(
                  90deg,
                  transparent,
                  transparent 1px,
                  ${CREAM} 1px,
                  ${CREAM} 2px
                )`,
              }}
            />
          </motion.div>

          {/* Single optimized breathing glow */}
          {!reduce && (
            <motion.div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[180px]"
              style={{ 
                background: `${GOLD}20`,
                willChange: 'transform, opacity',
              }}
              animate={{ 
                scale: [1, 1.15, 1],
                opacity: [0.5, 0.9, 0.5],
              }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
            />
          )}

          {/* Corner brackets - simplified */}
          {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
            <motion.div
              key={c}
              aria-hidden
              className="absolute pointer-events-none"
              style={{
                top: c[0] === 't' ? 20 : undefined,
                bottom: c[0] === 'b' ? 20 : undefined,
                left: c[1] === 'l' ? 20 : undefined,
                right: c[1] === 'r' ? 20 : undefined,
                width: 40,
                height: 40,
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25, duration: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            >
              <svg 
                className="w-full h-full" 
                viewBox="0 0 40 40"
                fill="none"
                stroke={GOLD}
                strokeWidth="1"
                strokeOpacity="0.6"
              >
                {c === 'tl' && (
                  <>
                    <line x1="5" y1="5" x2="20" y2="5" />
                    <line x1="5" y1="5" x2="5" y2="20" />
                  </>
                )}
                {c === 'tr' && (
                  <>
                    <line x1="20" y1="5" x2="35" y2="5" />
                    <line x1="35" y1="5" x2="35" y2="20" />
                  </>
                )}
                {c === 'bl' && (
                  <>
                    <line x1="5" y1="20" x2="5" y2="35" />
                    <line x1="5" y1="35" x2="20" y2="35" />
                  </>
                )}
                {c === 'br' && (
                  <>
                    <line x1="35" y1="20" x2="35" y2="35" />
                    <line x1="20" y1="35" x2="35" y2="35" />
                  </>
                )}
              </svg>
            </motion.div>
          ))}

          {/* Centre stage */}
          <motion.div
            className="relative z-10 flex h-full flex-col items-center justify-center px-4"
            exit={{ opacity: 0, scale: 1.1, transition: { duration: 0.5, ease: 'easeIn' } }}
          >
            <div className="relative flex h-56 w-56 items-center justify-center md:h-72 md:w-72">
              {/* Progress ring */}
              <svg
                className="absolute inset-0 h-full w-full -rotate-90"
                viewBox="0 0 100 100"
                aria-hidden
                style={{ willChange: 'filter' }}
              >
                <circle 
                  cx="50" 
                  cy="50" 
                  r={R} 
                  fill="none" 
                  stroke={`${GOLD}20`} 
                  strokeWidth="0.8" 
                />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="38" 
                  fill="none" 
                  stroke={`${GOLD}12`} 
                  strokeWidth="0.4" 
                />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="42" 
                  fill="none" 
                  stroke={`${GOLD}15`} 
                  strokeWidth="0.5" 
                />

                <defs>
                  <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={GOLD} />
                    <stop offset="100%" stopColor={GOLD_LIGHT} />
                  </linearGradient>
                </defs>

                <motion.circle
                  cx="50"
                  cy="50"
                  r={R}
                  fill="none"
                  stroke="url(#progressGrad)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeDasharray={CIRC}
                  animate={{ strokeDashoffset: CIRC * (1 - progress / 100) }}
                  transition={{ duration: 0.25, ease: 'linear' }}
                  style={{ willChange: 'stroke-dashoffset' }}
                />
              </svg>

              {/* Orbiting spark */}
              <motion.div
                aria-hidden
                className="absolute inset-0"
                animate={{ rotate: progress * 3.6 }}
                transition={{ duration: 0.25, ease: 'linear' }}
                style={{ willChange: 'transform' }}
              >
                <div
                  className="absolute left-1/2 top-[6%] -translate-x-1/2 -translate-y-1/2"
                >
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ 
                      background: CREAM,
                      boxShadow: `
                        0 0 20px 6px ${GOLD}60,
                        0 0 40px 10px ${GOLD}30,
                        inset 0 0 8px ${CREAM}80
                      `,
                    }}
                  />
                </div>
              </motion.div>

              {/* Monogram */}
              <div className="flex items-center justify-center gap-1 md:gap-4">
                <motion.span
                  className="font-display text-6xl md:text-7xl font-light tracking-tight"
                  style={{ color: CREAM }}
                  variants={letterIn('left')}
                  initial="hidden"
                  animate="show"
                >
                  {initials[0]}
                </motion.span>

                <motion.span
                  className="font-display text-4xl md:text-5xl italic font-light"
                  style={{ color: GOLD }}
                  variants={ampersandAnimation}
                  initial="hidden"
                  animate="show"
                >
                  &amp;
                </motion.span>

                <motion.span
                  className="font-display text-6xl md:text-7xl font-light tracking-tight"
                  style={{ color: CREAM }}
                  variants={letterIn('right')}
                  initial="hidden"
                  animate="show"
                >
                  {initials[1]}
                </motion.span>
              </div>

              {/* Percentage display - optimized */}
              <motion.div
                className="absolute bottom-[20%] text-center"
                animate={{ y: [0, -2, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                style={{ willChange: 'transform' }}
              >
                <p
                  className="font-display text-lg md:text-xl tabular-nums font-light"
                  style={{ color: GOLD }}
                >
                  {pct}
                </p>
                <p className="text-xs tracking-widest" style={{ color: `${GOLD}80` }}>
                  COMPLETE
                </p>
              </motion.div>
            </div>

            {/* Date line */}
            {date && (
              <motion.div
                className="mt-8 text-center"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.9, duration: 1 }}
              >
                <p
                  className="font-display text-sm md:text-base font-light tracking-wider"
                  style={{ color: `${CREAM}90` }}
                >
                  {date}
                </p>
                <div 
                  className="mx-auto mt-2 w-8 h-px"
                  style={{ background: `${GOLD}60` }}
                />
              </motion.div>
            )}

            {/* Status messages */}
            <div className="mt-12 h-8 text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={message}
                  initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                >
                  <p
                    className="font-display text-sm md:text-base font-light italic tracking-wide"
                    style={{ color: `${CREAM}85` }}
                  >
                    {message}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Loading dots */}
            <motion.div
              className="mt-6 flex gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ 
                    background: GOLD,
                    willChange: 'transform, opacity',
                  }}
                  animate={{
                    opacity: [0.4, 1, 0.4],
                    scale: [0.7, 1.1, 0.7],
                  }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
