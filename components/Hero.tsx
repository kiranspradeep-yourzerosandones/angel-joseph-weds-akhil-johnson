'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

type Petal = {
  id: number;
  left: string;
  delay: number;
  duration: number;
  rotation: number;
  size: number;
};

export default function Hero() {
  const [loaded, setLoaded] = useState<boolean>(false);
  const [petals, setPetals] = useState<Petal[]>([]);
  const [parallax, setParallax] = useState<boolean>(false);
  const containerRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Device-aware setup: fewer petals on phones, parallax only on desktop
  useEffect(() => {
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setParallax(!isMobile && !reduceMotion);

    const count = reduceMotion ? 0 : isMobile ? 6 : 10;
    setPetals(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: Math.random() * 8,
        duration: Math.random() * 6 + 9,
        rotation: Math.random() * 360,
        size: Math.random() * 8 + 8,
      }))
    );
  }, []);

  // Pause all CSS animations when the hero is off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => el.classList.toggle('hero-paused', !entry.isIntersecting),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Hero tap - ONLY plays music (won't stop it)
  const handleHeroTap = () => {
    const audio = document.querySelector('audio') as HTMLAudioElement | null;
    if (!audio) return;
    if (audio.paused) {
      audio.volume = 0.4;
      audio.play().catch((err) => console.log('Play blocked:', err));
    }
  };

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden cursor-pointer"
      onClick={handleHeroTap}
    >
      {/* Premium gradient background (parallax on desktop only) */}
      <motion.div
        style={parallax ? { y: y1, scale } : undefined}
        className="absolute inset-0 bg-gradient-to-b from-[#fdf8f0] via-[#faf4ed] to-[#f5ebe2]"
      />

      {/* Soft atmospheric glows (radial gradients instead of huge box-shadows) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="hero-glow absolute top-[8%] left-[-5%] w-[420px] h-[420px] md:top-[5%] md:left-[0%] md:w-[800px] md:h-[800px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(201,168,106,0.28) 0%, rgba(201,168,106,0) 70%)',
            animationDuration: '8s',
          }}
        />
        <div
          className="hero-glow absolute bottom-[0%] right-[-8%] w-[380px] h-[380px] md:bottom-[-2%] md:right-[-2%] md:w-[720px] md:h-[720px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(232,207,156,0.26) 0%, rgba(232,207,156,0) 70%)',
            animationDuration: '9s',
            animationDelay: '1s',
          }}
        />
        <div
          className="hero-glow hidden md:block absolute top-1/2 right-[5%] w-[560px] h-[560px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(107,31,46,0.14) 0%, rgba(107,31,46,0) 70%)',
            animationDuration: '10s',
            animationDelay: '2s',
          }}
        />
      </div>

      {/* Decorative ornaments */}
      <svg
        className="hero-spin absolute top-[8%] right-[8%] w-24 h-24 text-[#c9a86a]/30 pointer-events-none"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
      >
        <path d="M50 10 L50 90 M10 50 L90 50" strokeLinecap="round" />
        <circle cx="50" cy="50" r="8" fill="currentColor" opacity="0.6" />
        <circle cx="50" cy="50" r="15" fill="none" />
        <circle cx="50" cy="50" r="22" fill="none" opacity="0.5" />
      </svg>

      <svg
        className="hero-spin-rev absolute bottom-[6%] left-[6%] w-32 h-32 text-[#c9a86a]/20 pointer-events-none"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.6"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={i}
            x1="50"
            y1="10"
            x2="50"
            y2="35"
            transform={`rotate(${i * 30} 50 50)`}
            opacity={0.6 - i * 0.04}
          />
        ))}
        <circle cx="50" cy="50" r="6" fill="currentColor" opacity="0.5" />
      </svg>

      {/* Falling petals (pure CSS animation, GPU accelerated) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {petals.map((petal) => (
          <div
            key={petal.id}
            className="hero-petal absolute -top-8"
            style={
              {
                left: petal.left,
                '--rot': `${petal.rotation}deg`,
                animationDuration: `${petal.duration}s`,
                animationDelay: `${petal.delay}s`,
              } as React.CSSProperties
            }
          >
            <PetalSVG size={petal.size} />
          </div>
        ))}
      </div>

      {/* Main content */}
      <motion.div
        style={parallax ? { y: y2, opacity } : { opacity }}
        className="relative z-10 text-center px-6 max-w-4xl"
      >
        {/* Top decorative line */}
        <motion.div
          initial={{ opacity: 0, width: 0 }}
          animate={loaded ? { opacity: 1, width: 60 } : {}}
          transition={{ duration: 1, delay: 0.1 }}
          className="mx-auto mb-8 h-px bg-gradient-to-r from-transparent via-[#c9a86a] to-transparent"
        />

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={loaded ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="font-light text-xs md:text-sm tracking-[0.6em] text-[#6b1f2e]/60 uppercase mb-2"
        >
          Together in the presence of God
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={loaded ? { opacity: 1 } : {}}
          transition={{ duration: 1.1, delay: 0.4 }}
          className="text-[#6b1f2e]/50 text-sm italic font-light mb-10 tracking-wide"
        >
          ദൈവത്തിന്റെ അനുഗ്രഹത്തോടെ
        </motion.p>

        {/* Names section */}
        <div className="space-y-0">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={loaded ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.3, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="font-display text-3xl md:text-6xl tracking-[0.15em] text-[#2d0d15] font-light mb-1">
              ANGEL JOSEPH
            </h1>
          </motion.div>

          {/* Ampersand separator */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={loaded ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.8, delay: 1.0, ease: 'easeOut' }}
            className="flex items-center justify-center gap-6 my-6"
          >
            <span className="hero-line-pulse h-px bg-gradient-to-r from-transparent to-[#c9a86a] w-12" />
            <span
              className="hero-fade-pulse font-display text-lg md:text-2xl tracking-[0.3em] text-[#c9a86a] font-light"
              style={{ animationDelay: '0.2s' }}
            >
              &amp;
            </span>
            <span
              className="hero-line-pulse h-px bg-gradient-to-l from-transparent to-[#c9a86a] w-12"
              style={{ animationDelay: '0.4s' }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={loaded ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.3, delay: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="font-display text-3xl md:text-6xl tracking-[0.15em] text-[#2d0d15] font-light mb-3">
              AKHIL JOHNSON
            </h1>
          </motion.div>
        </div>

        {/* Date and location */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={loaded ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.1, delay: 1.5 }}
          className="mt-12 space-y-3"
        >
          <div className="flex items-center justify-center gap-3">
            <span className="hero-fade-pulse h-px w-8 bg-gradient-to-r from-transparent to-[#c9a86a]" />
            <p className="font-display text-sm md:text-base tracking-[0.2em] text-[#3a2a1f] font-light">
              10 · JANUARY · 2027
            </p>
            <span
              className="hero-fade-pulse h-px w-8 bg-gradient-to-l from-transparent to-[#c9a86a]"
              style={{ animationDelay: '0.2s' }}
            />
          </div>

          <p
            className="hero-fade-pulse font-display text-xs md:text-sm tracking-[0.35em] text-[#6b1f2e]/70 uppercase font-light"
            style={{ animationDuration: '4s' }}
          >
            Little Flower Roman Catholic Church · Ernakulam
          </p>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <div className="hero-scroll-hint absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 pointer-events-none">
        <p className="font-display text-[8px] tracking-[0.5em] text-[#c9a86a]/60 uppercase font-light">
          Scroll to explore
        </p>
        <svg
          className="w-4 h-6 text-[#c9a86a]/60"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </div>

      {/* Bottom gradient overlay */}
      <div
        className="absolute bottom-0 left-0 w-full h-32 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(253, 248, 240, 0.8), transparent)',
        }}
      />
    </section>
  );
}

function PetalSVG({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse
        cx="7"
        cy="7"
        rx="3.5"
        ry="2.5"
        fill="#6B2D44"
        fillOpacity="0.5"
        transform="rotate(45 7 7)"
      />
      <ellipse
        cx="6"
        cy="6"
        rx="1.5"
        ry="1"
        fill="#8B3D5A"
        fillOpacity="0.6"
        transform="rotate(45 6 6)"
      />
    </svg>
  );
}