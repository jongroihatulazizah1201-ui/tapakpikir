'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { LottieHandle } from 'lottie-react';

interface MascotPlayerProps {
  lottieRef: React.RefObject<LottieHandle | null>;
  reducedMotion: boolean;
}

const LazyMascotLottie = dynamic(
  async () => {
    const [{ LottieLight }, anim] = await Promise.all([
      import('lottie-react'),
      import('@/lib/lottie/maskot-kaki.json'),
    ]);

    return function MascotLottiePlayer({ lottieRef, reducedMotion }: MascotPlayerProps) {
      return (
        <LottieLight
          lottieRef={lottieRef}
          src={anim.default}
          renderer="svg"
          autoplay={!reducedMotion}
          loop={!reducedMotion}
          className="w-full h-full scale-110 origin-center"
        />
      );
    };
  },
  {
    ssr: false,
    loading: () => <div className="w-36 h-36 sm:w-40 sm:h-40 shrink-0" aria-hidden="true" />,
  }
);

interface WelcomeHeroBannerProps {
  namaPengguna?: string;
}

export function WelcomeHeroBanner({ namaPengguna }: WelcomeHeroBannerProps) {
  const mascotContainerRef = useRef<HTMLDivElement>(null);
  const lottieRef = useRef<LottieHandle | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const namaDepan = namaPengguna?.trim().split(/\s+/)[0] || 'Penjelajah';

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(mq.matches);
    updatePreference();
    mq.addEventListener('change', updatePreference);
    return () => mq.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    const target = mascotContainerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const player = lottieRef.current;
        if (!player || !entry) return;

        if (reducedMotion) {
          player.pause();
          return;
        }

        if (entry.isIntersecting) {
          player.play();
        } else {
          player.pause();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <div className="overflow-x-clip">
      <section
        aria-label="Sambutan Tapak Pikir"
        className="relative overflow-visible mt-4 rounded-2xl p-4 sm:p-6 bg-gradient-to-br from-accent/15 to-muted border border-border/60"
      >
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="w-[58%] sm:w-[62%] min-w-0 py-1">
            <p className="text-xs font-semibold text-secondary dark:text-accent truncate">
              Halo, {namaDepan}! 👋
            </p>
            <h2 className="text-lg sm:text-2xl font-bold text-foreground leading-tight mt-1">
              Urai Masalahnya, Temukan Jawabannya!
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
              Yuk, urai tantangan Tekanan Zat Padat langkah demi langkah.
            </p>
          </div>

          <div className="w-[42%] sm:w-[38%] flex items-center justify-end shrink-0">
            <div
              ref={mascotContainerRef}
              className="w-36 h-36 sm:w-40 sm:h-40 -mt-3 -mb-2 sm:-mt-5 sm:-mb-2 overflow-hidden shrink-0"
              aria-hidden="true"
            >
              <LazyMascotLottie lottieRef={lottieRef} reducedMotion={reducedMotion} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default WelcomeHeroBanner;
