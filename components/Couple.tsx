'use client';

import Image from 'next/image';
import { useScrollReveal } from '@/hooks/useScrollReveal';

const people = [
  {
    role: 'The Bride',
    name: 'Angel Joseph',
    house: 'Palliparambil House',
    place: 'Kumbalam, Ernakulam',
    father: 'K.V Joseph',
    mother: 'Annie Joseph',
    img: '/angel1.webp',
    reveal: 'reveal-left reveal-delay-1',
  },
  {
    role: 'The Groom',
    name: 'Akhil Johnson',
    house: 'Moonjapilly House',
    place: 'Panorama Nagar, Maradu',
    father: 'Johnson M F',
    mother: 'Betty Johnson',
    img: '/akhil1.webp',
    reveal: 'reveal-right reveal-delay-2',
  },
];

function Divider() {
  return (
    <div className="flex items-center gap-2 justify-center">
      <div className="h-px w-8 bg-gradient-to-r from-transparent to-[#c9a86a]" />
      <span className="text-[#c9a86a] text-xs">✦</span>
      <div className="h-px w-8 bg-gradient-to-l from-transparent to-[#c9a86a]" />
    </div>
  );
}

export default function Couple() {
  const ref = useScrollReveal<HTMLElement>();

  return (
    <section ref={ref} className="py-32 md:py-44 px-6 paper-texture">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-20">
          <p className="reveal reveal-blur font-display text-xs tracking-[0.5em] text-[#6b1f2e]/60 uppercase mb-6">
            The Bride &amp; Groom
          </p>
          <h2 className="reveal reveal-scale reveal-delay-1 font-display text-3xl md:text-5xl tracking-[0.3em] uppercase text-[#6b1f2e]">
            Two Hearts, One Soul
          </h2>
          <div className="reveal reveal-delay-2 gold-divider" />
        </div>

        <div className="grid md:grid-cols-2 gap-16 md:gap-12">
          {people.map((p) => (
            <div key={p.name} className={`${p.reveal} text-center`}>
              <div className="relative inline-block mb-8 group">
                {/* Glow: gradient, not blur-2xl */}
                <div
                  aria-hidden
                  className="absolute -inset-8 rounded-full opacity-60 group-hover:opacity-100 transition-opacity duration-700"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(201,168,106,0.35) 0%, rgba(201,168,106,0) 70%)',
                  }}
                />
                <div className="relative w-56 h-56 md:w-64 md:h-64 rounded-full overflow-hidden border-4 border-[#c9a86a]/40 shadow-xl mx-auto transition-transform duration-700 group-hover:scale-[1.03]">
                  <Image
                    src={p.img}
                    alt={p.name}
                    fill
                    sizes="(max-width: 768px) 224px, 256px"
                    quality={75}
                    className="object-cover"
                  />
                </div>
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[#fdf8f0] px-4 py-1 rounded-full border border-[#c9a86a]/40">
                  <span className="font-display text-[10px] tracking-[0.3em] text-[#6b1f2e]/70 uppercase whitespace-nowrap">
                    {p.role}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-xl md:text-2xl tracking-[0.2em] uppercase text-[#6b1f2e] mb-1">
                    {p.name}
                  </h3>
                  <p className="text-xs tracking-[0.15em] text-[#6b1f2e]/60 uppercase font-light">{p.house}</p>
                  <p className="text-xs tracking-[0.15em] text-[#6b1f2e]/60 uppercase font-light">{p.place}</p>
                </div>

                <Divider />

                <div className="space-y-2">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-[#6b1f2e]/50 uppercase mb-1">Father</p>
                    <p className="font-display text-sm text-[#6b1f2e] tracking-[0.1em]">{p.father}</p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-[#6b1f2e]/50 uppercase mb-1">Mother</p>
                    <p className="font-display text-sm text-[#6b1f2e] tracking-[0.1em]">{p.mother}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="reveal reveal-delay-3 flex items-center justify-center gap-4 mt-16">
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#c9a86a]" />
          <span className="text-[#c9a86a] text-lg">♥</span>
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#c9a86a]" />
        </div>
      </div>
    </section>
  );
}