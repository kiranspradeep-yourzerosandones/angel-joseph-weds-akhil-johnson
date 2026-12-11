'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

import Loader from '@/components/Loader';
import MusicPlayer from '@/components/MusicPlayer';
import FallingPetals from '@/components/FallingPetals';
import ScrollProgressBar from '@/components/ScrollProgressBar';

import Hero from '@/components/Hero';
import BibleVerse from '@/components/BibleVerse';
import Couple from '@/components/Couple';

const Countdown = dynamic(() => import('@/components/Countdown'));
const Events = dynamic(() => import('@/components/Events'));
const Gallery = dynamic(() => import('@/components/Gallery'));
const RSVP = dynamic(() => import('@/components/RSVP'));
const Footer = dynamic(() => import('@/components/Footer'));

export default function Home() {
  const [loading, setLoading] = useState<boolean>(true);

  // Warm the below-the-fold chunks while the loader is on screen
  useEffect(() => {
    const preload = () => {
      import('@/components/Countdown');
      import('@/components/Events');
      import('@/components/Gallery');
      import('@/components/RSVP');
      import('@/components/Footer');
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(preload);
    else setTimeout(preload, 500);
  }, []);

  // Lock scroll during loading
  useEffect(() => {
    if (loading) {
      document.body.classList.add('locked');
    } else {
      document.body.classList.remove('locked');
      window.scrollTo(0, 0);
    }
    return () => document.body.classList.remove('locked');
  }, [loading]);

  return (
    <>
      {loading && <Loader onComplete={() => setLoading(false)} />}

      {!loading && (
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <ScrollProgressBar />
          <FallingPetals count={14} mobileCount={7} />
          <MusicPlayer autoPlay />

          <Hero />
          <BibleVerse />
          <Couple />
          <Countdown />
          <Events />
          <Gallery />
          <RSVP />
          <Footer />
        </motion.main>
      )}
    </>
  );
}