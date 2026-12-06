'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Lock, ArrowRight } from 'lucide-react';
import LottieIcon, {
  areAllLottiesCached,
  preloadLottieAssets,
} from '@/components/LottieIcon';

export interface MateriPulauItem {
  kode: string;
  judul: string;
  urutan: number;
  status: 'selesai' | 'terbuka' | 'terkunci';
}

interface TemaPulau {
  namaPulau: string;
  posisi: 'kiri' | 'kanan' | 'tengah';
  lottieSrc: string;
}

const TEMA_PULAU_BY_KODE: Record<string, TemaPulau> = {
  'M-01': {
    namaPulau: 'Pantai Pasir Hitam',
    posisi: 'kiri',
    lottieSrc: '/lottie/Cute_Floating_Island_Game_Icon_v10.json',
  },
  'M-02': {
    namaPulau: 'Lembah Tanah Liat',
    posisi: 'kanan',
    lottieSrc: '/lottie/Cute_Floating_Island_Game_Icon_v11.json',
  },
  'M-03': {
    namaPulau: 'Rawa Tanah Gambut',
    posisi: 'kiri',
    lottieSrc: '/lottie/Cute_Floating_Island_Game_Icon_v12.json',
  },
  'M-04': {
    namaPulau: 'Pos Batu Kapur',
    posisi: 'kanan',
    lottieSrc: '/lottie/Cute_Floating_Island_Game_Icon_v14.json',
  },
  'M-05': {
    namaPulau: 'Tebing Karang',
    posisi: 'tengah',
    lottieSrc: '/lottie/Cute_Floating_Island_Game_Icon_v16.json',
  },
};

export const LOTTIE_BENDERA_SELESAI = '/lottie/Victory_Flag_Waving_Animation_v1.json';
export const LOTTIE_MASKOT_KAKI = '/lottie/maskot-kaki.json';

export const LOTTIE_MISI_BIOMA: Record<number, string> = {
  1: '/lottie/Floating_Island_Snow_Game_Icon_v1.lottie',
  2: '/lottie/Floating_Island_Snow_Game_Icon_v2.lottie',
  3: '/lottie/Floating_Island_Snow_Game_Icon_v3.lottie',
};
export const LOTTIE_KUIS_SINGGASANA = '/lottie/Floating_Island_Snow_Game_Icon_v6.lottie';

export const ALL_PETA_LOTTIE_PATHS = [
  ...Object.values(TEMA_PULAU_BY_KODE).map((t) => t.lottieSrc),
  ...Object.values(LOTTIE_MISI_BIOMA),
  LOTTIE_KUIS_SINGGASANA,
  LOTTIE_BENDERA_SELESAI,
  LOTTIE_MASKOT_KAKI,
];

interface PetaPulauMateriProps {
  materi: MateriPulauItem[];
  onKlikTerkunci: (kode: string) => void;
}

export default function PetaPulauMateri({
  materi,
  onKlikTerkunci,
}: PetaPulauMateriProps) {
  const [asetSiap, setAsetSiap] = useState<boolean>(() =>
    areAllLottiesCached(ALL_PETA_LOTTIE_PATHS)
  );

  useEffect(() => {
    if (asetSiap) return;
    let dibatalkan = false;
    preloadLottieAssets(ALL_PETA_LOTTIE_PATHS).then(() => {
      if (!dibatalkan) {
        setAsetSiap(true);
      }
    });
    return () => {
      dibatalkan = true;
    };
  }, [asetSiap]);

  // Tentukan 1 pulau aktif utama (status 'terbuka' pertama yang belum selesai)
  const kodePulauAktif = materi.find((m) => m.status === 'terbuka')?.kode ?? null;

  return (
    <div
      className="relative rounded-3xl border-2 border-border px-3 py-6 overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #E8F6F8 0%, #DFF1F3 45%, #EBF6FA 100%)',
      }}
    >
      {/* Layer Background Lautan (z-0, pointer-events-none): Ombak, Hewan Laut Mini & Jalur Zig-Zag */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none z-0"
        aria-hidden="true"
      >
        {/* 4 Lapis Gelombang Ombak SVG Halus */}
        <svg
          viewBox="0 0 360 80"
          preserveAspectRatio="none"
          className="absolute top-12 -left-4 w-[calc(100%+32px)] h-16 opacity-25 animate-ocean-wave-a"
        >
          <path
            d="M 0 38 Q 45 20 90 38 T 180 38 T 270 38 T 360 38 L 360 80 L 0 80 Z"
            fill="#FFFFFF"
          />
          <path
            d="M 0 38 Q 45 20 90 38 T 180 38 T 270 38 T 360 38"
            fill="none"
            stroke="#57B4BA"
            strokeWidth="2"
          />
        </svg>

        <svg
          viewBox="0 0 360 80"
          preserveAspectRatio="none"
          className="absolute top-[30%] -left-4 w-[calc(100%+32px)] h-16 opacity-25 animate-ocean-wave-b"
        >
          <path
            d="M 0 42 Q 60 22 120 42 T 240 42 T 360 42"
            fill="none"
            stroke="#57B4BA"
            strokeWidth="2.2"
          />
          <path
            d="M 0 54 Q 60 36 120 54 T 240 54 T 360 54"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        </svg>

        <svg
          viewBox="0 0 360 80"
          preserveAspectRatio="none"
          className="absolute top-[58%] -left-4 w-[calc(100%+32px)] h-16 opacity-25 animate-ocean-wave-a"
        >
          <path
            d="M 0 40 Q 45 24 90 40 T 180 40 T 270 40 T 360 40 L 360 80 L 0 80 Z"
            fill="#FFFFFF"
          />
          <path
            d="M 0 40 Q 45 24 90 40 T 180 40 T 270 40 T 360 40"
            fill="none"
            stroke="#57B4BA"
            strokeWidth="1.8"
          />
        </svg>

        <svg
          viewBox="0 0 360 80"
          preserveAspectRatio="none"
          className="absolute bottom-8 -left-4 w-[calc(100%+32px)] h-16 opacity-30 animate-ocean-wave-b"
        >
          <path
            d="M 0 42 Q 60 24 120 42 T 240 42 T 360 42"
            fill="none"
            stroke="#57B4BA"
            strokeWidth="2.2"
          />
          <path
            d="M 0 56 Q 60 40 120 56 T 240 56 T 360 56"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        </svg>

        {/* Bintang Laut Mini 1 */}
        <svg
          viewBox="0 0 28 28"
          className="absolute top-28 right-8 w-6 h-6 opacity-35 animate-ocean-star-float"
        >
          <path
            d="M14 2.5 L16.9 9.2 L24 10 L18.6 14.8 L20.2 21.8 L14 18 L7.8 21.8 L9.4 14.8 L4 10 L11.1 9.2 Z"
            fill="#FE4F2D"
            stroke="#FE4F2D"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>

        {/* Bintang Laut Mini 2 */}
        <svg
          viewBox="0 0 28 28"
          className="absolute top-[52%] left-6 w-5 h-5 opacity-30 animate-ocean-star-float"
          style={{ animationDelay: '-3.5s' }}
        >
          <path
            d="M14 2.5 L16.9 9.2 L24 10 L18.6 14.8 L20.2 21.8 L14 18 L7.8 21.8 L9.4 14.8 L4 10 L11.1 9.2 Z"
            fill="#FE4F2D"
            stroke="#FE4F2D"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>

        {/* Kelompok Ikan Kecil 1 */}
        <svg
          viewBox="0 0 54 32"
          className="absolute top-[22%] left-5 w-11 h-7 opacity-30 animate-ocean-drift"
        >
          <g fill="#015551">
            <path d="M 10 10 Q 17 5 23 10 Q 17 15 10 10 Z M 10 10 L 5 7 L 5 13 Z" />
            <path d="M 26 18 Q 34 13 40 18 Q 34 23 26 18 Z M 26 18 L 21 15 L 21 21 Z" />
            <path d="M 14 24 Q 19 20 24 24 Q 19 28 14 24 Z M 14 24 L 10 22 L 10 26 Z" />
          </g>
        </svg>

        {/* Kelompok Ikan Kecil 2 */}
        <svg
          viewBox="0 0 54 32"
          className="absolute top-[70%] right-6 w-11 h-7 opacity-30 animate-ocean-drift"
          style={{ animationDelay: '-6s' }}
        >
          <g fill="#015551" transform="scale(-1, 1) translate(-54, 0)">
            <path d="M 12 11 Q 19 6 25 11 Q 19 16 12 11 Z M 12 11 L 7 8 L 7 14 Z" />
            <path d="M 28 20 Q 35 15 41 20 Q 35 25 28 20 Z M 28 20 L 23 17 L 23 23 Z" />
          </g>
        </svg>

        {/* Siluet Ubur-Ubur Mini */}
        <svg
          viewBox="0 0 36 42"
          className="absolute bottom-14 left-7 w-8 h-9 opacity-30 animate-ocean-star-float"
          style={{ animationDelay: '-2s' }}
        >
          <path d="M 8 18 C 8 8, 28 8, 28 18 Z" fill="#015551" />
          <path
            d="M 12 19 Q 10 26 13 32 M 18 19 Q 19 27 17 35 M 24 19 Q 26 26 23 32"
            stroke="#015551"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </svg>

        {/* Gelembung Air Mini */}
        <div className="absolute top-[18%] right-14 w-2.5 h-2.5 rounded-full bg-white/80 border border-[#57B4BA]/40 animate-ocean-bubble-rise" />
        <div
          className="absolute top-[37%] left-10 w-2 h-2 rounded-full bg-white/80 border border-[#57B4BA]/40 animate-ocean-bubble-rise"
          style={{ animationDelay: '-2.2s' }}
        />
        <div
          className="absolute top-[46%] right-9 w-3 h-3 rounded-full bg-white/80 border border-[#57B4BA]/40 animate-ocean-bubble-rise"
          style={{ animationDelay: '-4.1s' }}
        />
        <div
          className="absolute top-[66%] left-14 w-2.5 h-2.5 rounded-full bg-white/80 border border-[#57B4BA]/40 animate-ocean-bubble-rise"
          style={{ animationDelay: '-1.5s' }}
        />
        <div
          className="absolute bottom-20 right-14 w-2 h-2 rounded-full bg-white/80 border border-[#57B4BA]/40 animate-ocean-bubble-rise"
          style={{ animationDelay: '-5.2s' }}
        />

        {/* SVG Kompas Minimalis + Jalur Zig-Zag Putus-Putus 5 Pulau Materi */}
        <svg
          viewBox="0 0 320 920"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
        >
          <g transform="translate(268, 52)" opacity="0.22" stroke="#015551" fill="none">
            <circle cx="0" cy="0" r="20" strokeWidth="1.3" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="14" strokeWidth="1" />
            <polygon
              points="0,-16 3.5,-3.5 16,0 3.5,3.5 0,16 -3.5,3.5 -16,0 -3.5,-3.5"
              fill="#015551"
              opacity="0.55"
            />
            <text
              x="0"
              y="-23"
              textAnchor="middle"
              fill="#015551"
              fontSize="8"
              fontWeight="800"
              stroke="none"
            >
              U
            </text>
          </g>

          <path
            d="M 96 105 C 96 200, 224 185, 224 285 C 224 385, 96 370, 96 470 C 96 570, 224 555, 224 655 C 224 745, 160 755, 160 820"
            fill="none"
            stroke="#57B4BA"
            strokeWidth="5"
            strokeDasharray="10 10"
            strokeLinecap="round"
            opacity="0.72"
          />
        </svg>
      </div>

      {/* Daftar 5 Node Pulau Materi: tampil serentak setelah seluruh aset Lottie siap */}
      {!asetSiap ? (
        <div
          className="relative z-10 flex flex-col gap-5 animate-pulse"
          aria-label="Memuat peta pulau..."
        >
          {materi.map((bagian, index) => {
            const posisi =
              TEMA_PULAU_BY_KODE[bagian.kode]?.posisi ??
              (index % 2 === 0 ? 'kiri' : 'kanan');
            const alignClass =
              posisi === 'kiri'
                ? 'self-start pl-1 sm:pl-4'
                : posisi === 'kanan'
                ? 'self-end pr-1 sm:pr-4'
                : 'self-center';
            return (
              <div
                key={bagian.kode}
                className={`${alignClass} flex flex-col items-center w-[190px] sm:w-[195px]`}
              >
                <div className="w-40 h-40 rounded-full bg-muted/70 my-4" />
                <div className="-mt-4 w-full max-w-[195px] h-14 rounded-md bg-card/80 border-2 border-border" />
              </div>
            );
          })}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="relative z-10 flex flex-col gap-5"
        >
          {materi.map((bagian, index) => {
            const tema = TEMA_PULAU_BY_KODE[bagian.kode] ?? {
              namaPulau: `Pulau ${bagian.kode}`,
              posisi: index % 2 === 0 ? 'kiri' : 'kanan',
              lottieSrc: '/lottie/Cute_Floating_Island_Game_Icon_v10.json',
            };

            const terbuka = bagian.status !== 'terkunci';
            const selesai = bagian.status === 'selesai';
            const isAktif = bagian.kode === kodePulauAktif;

            const alignClass =
              tema.posisi === 'kiri'
                ? 'self-start pl-1 sm:pl-4'
                : tema.posisi === 'kanan'
                ? 'self-end pr-1 sm:pr-4'
                : 'self-center';

            const kontenPulau = (
              <div className="relative flex flex-col items-center text-center w-[190px] sm:w-[195px]">
                <motion.div
                  whileTap={terbuka ? { scaleX: 1.05, scaleY: 0.94 } : undefined}
                  transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                  className={`relative flex items-center justify-center w-48 h-48 overflow-visible ${
                    isAktif ? 'mt-12' : ''
                  }`}
                >
                  {isAktif && (
                    <div
                      className="absolute inset-4 rounded-full bg-[#FE4F2D]/20 blur-xl animate-pulse pointer-events-none z-0"
                      aria-hidden="true"
                    />
                  )}

                  <div
                    className={`relative z-10 w-48 h-48 overflow-visible ${
                      !terbuka ? 'grayscale opacity-55' : ''
                    }`}
                  >
                    <LottieIcon
                      src={tema.lottieSrc}
                      autoplay={terbuka}
                      loop={terbuka}
                      className="w-full h-full scale-125 origin-center"
                      ariaLabel={`Pulau ${tema.namaPulau} untuk materi ${bagian.kode}`}
                    />
                  </div>

                  {selesai && (
                    <div className="absolute top-10 right-2 translate-y-1 w-16 h-16 z-20 pointer-events-none drop-shadow-sm">
                      <LottieIcon
                        src={LOTTIE_BENDERA_SELESAI}
                        autoplay
                        loop
                        className="w-full h-full"
                        ariaLabel="Bendera materi selesai"
                      />
                    </div>
                  )}

                  {isAktif && (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
                      <div className="mb-0.5 px-2.5 py-0.5 rounded-full bg-card border border-[#FE4F2D] shadow-xs text-[11px] font-semibold leading-tight text-foreground whitespace-nowrap">
                        Ayo jelajahi!
                      </div>
                      <motion.div
                        animate={{ y: [0, -3, 0] }}
                        transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
                        className="w-24 h-24 drop-shadow-md"
                      >
                        <LottieIcon
                          src={LOTTIE_MASKOT_KAKI}
                          autoplay
                          loop
                          className="w-full h-full scale-110 origin-bottom"
                          ariaLabel="Maskot jejak kaki Tapak Pikir"
                        />
                      </motion.div>
                      <div
                        className="w-12 h-2.5 rounded-full bg-black/15 blur-[2px] -mt-3"
                        aria-hidden="true"
                      />
                    </div>
                  )}

                  {!terbuka && (
                    <span
                      className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 w-7 h-7 rounded-full bg-card/95 text-muted-foreground border-2 border-border flex items-center justify-center shadow-sm"
                      aria-label="Terkunci"
                    >
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  )}
                </motion.div>

                <div
                  className={`relative z-20 -mt-7 px-3 py-2 rounded-md border-2 w-full max-w-[195px] shadow-xs transition-colors ${
                    isAktif
                      ? 'bg-card border-[#FE4F2D]'
                      : terbuka
                      ? 'bg-card border-border hover:bg-muted'
                      : 'bg-muted/95 border-border text-muted-foreground'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 mb-0.5">
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#015551]/10 text-[#015551] text-[10px] font-extrabold whitespace-nowrap shrink-0">
                      {bagian.kode}
                    </span>
                    <span className="text-[9.5px] font-extrabold uppercase tracking-wide text-[#015551] text-right leading-tight">
                      {tema.namaPulau}
                    </span>
                  </div>
                  <p className="text-[12px] leading-[16px] font-extrabold text-foreground line-clamp-2 flex items-center justify-center gap-1">
                    <span>{bagian.judul}</span>
                    {terbuka && !selesai && (
                      <ArrowRight className="w-3.5 h-3.5 text-[#FE4F2D] shrink-0" aria-hidden="true" />
                    )}
                  </p>
                </div>
              </div>
            );

            return terbuka ? (
              <Link
                key={bagian.kode}
                href={`/materi/${bagian.kode}`}
                prefetch={false}
                className={`${alignClass} cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                aria-label={`${bagian.kode}: ${bagian.judul} (${selesai ? 'Selesai' : 'Aktif'})`}
              >
                {kontenPulau}
              </Link>
            ) : (
              <button
                key={bagian.kode}
                type="button"
                onClick={() => onKlikTerkunci(bagian.kode)}
                className={`${alignClass} cursor-not-allowed rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                aria-label={`${bagian.kode}: ${bagian.judul} (Terkunci)`}
              >
                {kontenPulau}
              </button>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
