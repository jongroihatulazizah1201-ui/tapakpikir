'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const LazySplashLottie = dynamic(
  async () => {
    const [{ LottieLight }, anim] = await Promise.all([
      import('lottie-react'),
      import('@/lib/lottie/telacak-kaki.json'),
    ]);
    return function SplashLottiePlayer({ onComplete }: { onComplete: () => void }) {
      return (
        <LottieLight
          src={anim.default}
          autoplay={true}
          loop={false}
          subscriptions={{ complete: onComplete }}
          className="w-full h-full"
        />
      );
    };
  },
  {
    ssr: false,
    loading: () => <div className="w-[200px] h-[200px]" aria-hidden="true" />,
  }
);

const SPLASH_SESSION_KEY = 'tp_splash_shown';
const RUTE_AWAL = new Set(['/', '/masuk', '/beranda', '/guru', '/admin', '/splash']);

interface SplashScreenProps {
  onSelesai?: () => void;
  hrefTujuan?: string;
}

export default function SplashScreen({
  onSelesai,
  hrefTujuan,
}: SplashScreenProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Default true pada rute awal agar SSR & frame pertama langsung menutup layar (nol glitch bocor)
  const [isSplashVisible, setIsSplashVisible] = useState<boolean>(
    () => RUTE_AWAL.has(pathname) || Boolean(hrefTujuan || onSelesai)
  );
  const [keluar, setKeluar] = useState(false);
  const sudahSelesaiRef = useRef(false);

  const selesaikanSplash = useCallback(() => {
    if (sudahSelesaiRef.current) return;
    sudahSelesaiRef.current = true;

    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }

    setKeluar(true);

    setTimeout(() => {
      setIsSplashVisible(false);
      if (onSelesai) {
        onSelesai();
      } else if (hrefTujuan) {
        router.push(hrefTujuan);
      }
    }, 500);
  }, [hrefTujuan, onSelesai, router]);

  useEffect(() => {
    if (hrefTujuan || onSelesai) {
      setIsSplashVisible(true);
      const fallback = setTimeout(selesaikanSplash, 4200);
      return () => clearTimeout(fallback);
    }

    let sudahDitampilkan = false;
    try {
      sudahDitampilkan = sessionStorage.getItem(SPLASH_SESSION_KEY) === '1';
    } catch {
      sudahDitampilkan = false;
    }

    if (sudahDitampilkan || !RUTE_AWAL.has(pathname)) {
      if (!RUTE_AWAL.has(pathname)) {
        try {
          sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
        } catch {
          // Abaikan jika sessionStorage tidak tersedia
        }
      }
      setIsSplashVisible(false);
      return;
    }

    setIsSplashVisible(true);
    const fallback = setTimeout(selesaikanSplash, 4200);
    return () => clearTimeout(fallback);
  }, [hrefTujuan, onSelesai, pathname, selesaikanSplash]);

  if (!isSplashVisible) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'fixed inset-0 z-[100] flex items-center justify-center bg-background transition-opacity duration-500 ease-out',
        keluar ? 'opacity-0 pointer-events-none' : 'opacity-100'
      )}
    >
      <div className="w-[200px] h-[200px]">
        <LazySplashLottie onComplete={selesaikanSplash} />
      </div>
    </div>
  );
}
