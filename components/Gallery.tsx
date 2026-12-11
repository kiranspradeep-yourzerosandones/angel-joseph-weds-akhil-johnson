'use client';

import Image from 'next/image';
import { useScrollReveal } from '@/hooks/useScrollReveal';

interface Photo {
  src: string;
  gradient: string;
}

const photos: Photo[] = [
  { src: '/image6.webp', gradient: 'from-[#e8c4b8] to-[#c9a86a]/50' },
  { src: '/image8.webp', gradient: 'from-[#c9a86a]/50 to-[#6b1f2e]/30' },
  { src: '/image7.webp', gradient: 'from-[#6b1f2e]/25 to-[#e8c4b8]' },
  { src: '/image9.webp', gradient: 'from-[#e8c4b8]/60 to-[#6b1f2e]/20' },
];

const revealClasses = ['reveal-scale', 'reveal', 'reveal-right', 'reveal-left'];

export default function Gallery() {
  const ref = useScrollReveal<HTMLElement>();

  return (
    <section ref={ref} className="cv-auto py-32 md:py-44 px-6 paper-texture">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <p className="reveal reveal-blur font-display text-xs tracking-[0.5em] text-[#6b1f2e]/60 uppercase mb-6">
            Our Journey
          </p>
          <h2 className="reveal reveal-scale reveal-delay-1 font-display text-3xl md:text-5xl tracking-[0.3em] uppercase text-[#6b1f2e]">
            Moments We Cherish
          </h2>
          <div className="reveal reveal-delay-2 gold-divider" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto">
          {photos.map((photo, i) => (
            // Outer = reveal animation, inner = hover effects
            <div key={photo.src} className={`${revealClasses[i]} reveal-delay-${i + 1}`}>
              <div className="group relative aspect-[3/4] rounded-xl overflow-hidden shadow-md transition-shadow duration-500 hover:shadow-2xl">
                <Image
                  src={photo.src}
                  alt={`Angel and Akhil, photo ${i + 1}`}
                  fill
                  quality={70}
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${photo.gradient} opacity-0 transition-opacity duration-500 group-hover:opacity-40`}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="reveal reveal-delay-3 mt-16 text-center max-w-2xl mx-auto">
          <p className="font-light text-sm md:text-base tracking-wide text-[#6b1f2e]/70 leading-relaxed">
            Every photograph tells a story of love, laughter, and unforgettable moments. These memories have
            shaped our journey and made us who we are today.
          </p>
        </div>
      </div>
    </section>
  );
}