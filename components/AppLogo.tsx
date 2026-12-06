'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';

const LazyLogoLottie = dynamic(
  async () => {
    const [{ LottieLight }, anim] = await Promise.all([
      import('lottie-react'),
      import('@/lib/lottie/logo-tapak-pikir.json'),
    ]);
    return function AnimatedLogo() {
      return (
        <LottieLight
          src={anim.default}
          renderer="svg"
          autoplay={true}
          loop={true}
          className="w-full h-full scale-[1.35] origin-center"
        />
      );
    };
  },
  { ssr: false }
);

type LogoSizePreset = 'sm' | 'md' | 'lg' | 'xl';

export interface AppLogoProps {
  size?: number | LogoSizePreset;
  className?: string;
  showText?: boolean;
  textClassName?: string;
  animated?: boolean;
}

const SIZE_MAP: Record<LogoSizePreset, number> = {
  sm: 36,
  md: 44,
  lg: 76,
  xl: 96,
};

function StaticLogoSvg() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="145 72 230 356"
      className="w-full h-full"
      aria-hidden="true"
    >
      <g transform="translate(250, 252)">
        <path
          d="M -10 -90 C 50 -95, 92 -60, 92 0 C 92 50, 70 80, 62 110 C 55 140, 35 160, 0 160 C -38 160, -62 138, -64 105 C -66 75, -50 55, -62 15 C -75 -30, -60 -88, -10 -90 Z"
          fill="#FE4F2D"
        />
        <ellipse cx="-40" cy="-132" rx="31" ry="36" fill="#FE4F2D" />
        <ellipse cx="12" cy="-146" rx="20" ry="22" fill="#FE4F2D" />
        <ellipse cx="48" cy="-132" rx="17" ry="18" fill="#FE4F2D" />
        <ellipse cx="76" cy="-110" rx="14" ry="15" fill="#FE4F2D" />
        <ellipse cx="94" cy="-80" rx="11" ry="12" fill="#FE4F2D" />
        <path
          d="M -40 -20 L 46 -20"
          fill="none"
          stroke="#015551"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M -40 30 L 8 30 L 28 10 L 56 10"
          fill="none"
          stroke="#015551"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M -40 80 L 24 80"
          fill="none"
          stroke="#015551"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="46" cy="-20" r="10" fill="#015551" />
        <circle cx="56" cy="10" r="10" fill="#015551" />
        <circle cx="24" cy="80" r="10" fill="#015551" />
      </g>
    </svg>
  );
}

export default function AppLogo({
  size = 'md',
  className,
  showText = false,
  textClassName,
  animated = true,
}: AppLogoProps) {
  const px = typeof size === 'number' ? size : SIZE_MAP[size];

  return (
    <div
      className={cn('inline-flex items-center gap-2.5 shrink-0 select-none', className)}
      aria-label="Logo Tapak Pikir"
    >
      <div
        style={{ width: px, height: px }}
        className="shrink-0 overflow-hidden flex items-center justify-center"
      >
        {animated ? <LazyLogoLottie /> : <StaticLogoSvg />}
      </div>
      {showText && (
        <span
          className={cn(
            'text-[20px] font-extrabold text-foreground leading-tight tracking-tight',
            textClassName
          )}
        >
          Tapak Pikir
        </span>
      )}
    </div>
  );
}
