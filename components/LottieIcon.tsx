'use client';

import React, { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import type { LottieHandle } from 'lottie-react';
import type { DotLottie } from '@lottiefiles/dotlottie-react';

export interface LottieIconProps {
  src: string | object;
  autoplay?: boolean;
  loop?: boolean;
  className?: string;
  ariaLabel?: string;
  lottieRef?: React.RefObject<LottieHandle | null>;
}

// Module-level cache agar aset Lottie (.json & .lottie) tidak di-fetch ulang saat kembali ke /peta
const lottieDataCache = new Map<string, object>();
const dotLottieDataCache = new Map<string, ArrayBuffer>();
const lottieInFlight = new Map<string, Promise<unknown>>();
let lottieLibPreloaded = false;
let dotLottieLibPreloaded = false;

function isDotLottiePath(path: string): boolean {
  return path.toLowerCase().endsWith('.lottie');
}

export function getCachedLottie(path: string): object | undefined {
  return lottieDataCache.get(path);
}

export function areAllLottiesCached(paths: string[]): boolean {
  const needsJson = paths.some((p) => !isDotLottiePath(p));
  const needsDotLottie = paths.some((p) => isDotLottiePath(p));
  if (needsJson && !lottieLibPreloaded) return false;
  if (needsDotLottie && !dotLottieLibPreloaded) return false;
  return paths.every((p) =>
    isDotLottiePath(p) ? dotLottieDataCache.has(p) : lottieDataCache.has(p)
  );
}

export async function preloadLottieAssets(paths: string[]): Promise<void> {
  const libPromises: Promise<void>[] = [];

  if (paths.some((p) => !isDotLottiePath(p)) && !lottieLibPreloaded) {
    libPromises.push(
      import('lottie-react').then(() => {
        lottieLibPreloaded = true;
      })
    );
  }

  if (paths.some((p) => isDotLottiePath(p)) && !dotLottieLibPreloaded) {
    libPromises.push(
      import('@lottiefiles/dotlottie-react').then(() => {
        dotLottieLibPreloaded = true;
      })
    );
  }

  const assetPromises = paths.map(async (path) => {
    const isDot = isDotLottiePath(path);
    if (isDot ? dotLottieDataCache.has(path) : lottieDataCache.has(path)) return;

    let pending = lottieInFlight.get(path);
    if (!pending) {
      pending = fetch(path)
        .then(async (res) => {
          if (!res.ok) return null;
          if (isDot) {
            const buf = await res.arrayBuffer();
            dotLottieDataCache.set(path, buf);
            return buf;
          }
          const json = (await res.json()) as object;
          lottieDataCache.set(path, json);
          return json;
        })
        .catch(() => null)
        .finally(() => {
          lottieInFlight.delete(path);
        });
      lottieInFlight.set(path, pending);
    }
    await pending;
  });

  await Promise.all([...libPromises, ...assetPromises]);
}

// Deklarasi satu kali di luar komponen agar bundle lottie-react hanya di-load sekali
const LazyLottieLight = dynamic(
  async () => {
    const { LottieLight } = await import('lottie-react');
    lottieLibPreloaded = true;
    return function LottieLightClient({
      src,
      autoplay = true,
      loop = true,
      className = 'w-full h-full',
      lottieRef,
    }: LottieIconProps) {
      return (
        <LottieLight
          lottieRef={lottieRef}
          src={src}
          renderer="svg"
          rendererSettings={{ progressiveLoad: true }}
          autoplay={autoplay}
          loop={loop}
          className={className}
        />
      );
    };
  },
  {
    ssr: false,
    loading: () => <div className="w-full h-full" aria-hidden="true" />,
  }
);

interface DotLottieClientProps {
  src?: string;
  data?: ArrayBuffer;
  autoplay?: boolean;
  loop?: boolean;
  className?: string;
  dotLottieRefCallback: (instance: DotLottie | null) => void;
}

const LazyDotLottie = dynamic(
  async () => {
    const { DotLottieReact } = await import('@lottiefiles/dotlottie-react');
    dotLottieLibPreloaded = true;
    return function DotLottieClient({
      src,
      data,
      autoplay = true,
      loop = true,
      className = 'w-full h-full',
      dotLottieRefCallback,
    }: DotLottieClientProps) {
      return (
        <DotLottieReact
          src={data ? undefined : src}
          data={data}
          autoplay={autoplay}
          loop={loop}
          className={className}
          dotLottieRefCallback={dotLottieRefCallback}
        />
      );
    };
  },
  {
    ssr: false,
    loading: () => <div className="w-full h-full" aria-hidden="true" />,
  }
);

export default function LottieIcon({
  src,
  autoplay = true,
  loop = true,
  className = 'w-full h-full',
  ariaLabel,
}: LottieIconProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lottieRef = useRef<LottieHandle | null>(null);
  const dotLottieRef = useRef<DotLottie | null>(null);
  const isDot = typeof src === 'string' && isDotLottiePath(src);

  // Pause otomatis saat animasi berada di luar viewport, play lagi saat terlihat
  useEffect(() => {
    if (!autoplay) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    let pernahTerlihat = true;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!pernahTerlihat) {
            if (isDot) {
              dotLottieRef.current?.play();
            } else {
              lottieRef.current?.play();
            }
          }
          pernahTerlihat = true;
        } else {
          pernahTerlihat = false;
          if (isDot) {
            dotLottieRef.current?.pause();
          } else {
            lottieRef.current?.pause();
          }
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [autoplay, isDot]);

  const resolvedJsonSrc =
    !isDot && typeof src === 'string' ? (lottieDataCache.get(src) ?? src) : src;
  const resolvedDotData =
    isDot && typeof src === 'string' ? dotLottieDataCache.get(src) : undefined;

  return (
    <div
      ref={containerRef}
      className={`inline-flex items-center justify-center ${className}`}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      {isDot && typeof src === 'string' ? (
        <LazyDotLottie
          src={src}
          data={resolvedDotData}
          autoplay={autoplay}
          loop={loop}
          className="w-full h-full"
          dotLottieRefCallback={(instance) => {
            dotLottieRef.current = instance;
          }}
        />
      ) : (
        <LazyLottieLight
          lottieRef={lottieRef}
          src={resolvedJsonSrc}
          autoplay={autoplay}
          loop={loop}
          className="w-full h-full"
        />
      )}
    </div>
  );
}
