import React from 'react';
import { Lock, Check, BookOpen, Target, Trophy, Award, Scroll, Compass } from 'lucide-react';

interface TombolPerisai3DProps {
  status: 'terkunci' | 'terbuka' | 'selesai' | 'dibantu';
  tipe?: 'materi' | 'fase' | 'refleksi' | 'kuis';
  icon?: any;
  jumlahBintang?: number;
  isAktif?: boolean;
  onClick?: () => void;
  className?: string;
  size?: 'md' | 'lg';
}

/**
 * Komponen Tombol 3D Berbentuk Perisai (MUI Design System)
 * Sesuai prinsip mui-design.md:
 * - Primary: #1976d2 (Dark: #1565c0)
 * - Success: #2e7d32 (Dark: #1b5e20)
 * - Warning: #ed6c02 (Dark: #e65100)
 * - Vektor SVG murni ultra-ringan (0 KB raster), bebas lag, bebas AI slop
 */
export default function TombolPerisai3D({
  status,
  tipe = 'fase',
  icon: CustomIcon,
  jumlahBintang = 3,
  isAktif = false,
  onClick,
  className = '',
  size = 'md',
}: TombolPerisai3DProps) {
  const isTerkunci = status === 'terkunci';
  const isSelesai = status === 'selesai';
  const isDibantu = status === 'dibantu';

  // Token resmi MUI Palette
  let baseColor = '#1976d2';
  let bevelColor = '#1565c0';
  let highlightColor = '#64b5f6';

  if (isTerkunci) {
    baseColor = '#e2e8f0';
    bevelColor = '#cbd5e1';
    highlightColor = '#f8fafc';
  } else if (isSelesai) {
    baseColor = '#2e7d32';
    bevelColor = '#1b5e20';
    highlightColor = '#81c784';
  } else if (isDibantu) {
    baseColor = '#ed6c02';
    bevelColor = '#e65100';
    highlightColor = '#ffb74d';
  }

  // Tentukan Ikon yang Ditampilkan
  let IconComponent = CustomIcon;
  if (!IconComponent) {
    if (isTerkunci) IconComponent = Lock;
    else if (isSelesai) IconComponent = Check;
    else if (tipe === 'materi') IconComponent = BookOpen;
    else if (tipe === 'refleksi') IconComponent = Scroll;
    else if (tipe === 'kuis') IconComponent = Trophy;
    else IconComponent = Target;
  }

  const dimensions = size === 'lg' ? { w: 90, h: 104 } : { w: 76, h: 88 };

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex flex-col items-center select-none cursor-pointer group transition-transform duration-200 ease-out active:scale-95 active:translate-y-1 ${className}`}
      style={{ width: dimensions.w, height: dimensions.h + (isSelesai || isAktif ? 16 : 0) }}
    >
      {/* 3 Bintang Bersih di Atas Perisai (Status Tuntas / Aktif) */}
      {(isSelesai || isAktif) && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center justify-center gap-1 z-20 pointer-events-none">
          <svg className="w-4 h-4 -rotate-12 drop-shadow-xs" viewBox="0 0 24 24" fill="#ffb74d" stroke="#f57c00" strokeWidth="1.5">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          <svg className="w-5 h-5 -translate-y-1 drop-shadow-sm" viewBox="0 0 24 24" fill="#ffb74d" stroke="#f57c00" strokeWidth="1.5">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          <svg className="w-4 h-4 rotate-12 drop-shadow-xs" viewBox="0 0 24 24" fill="#ffb74d" stroke="#f57c00" strokeWidth="1.5">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>
      )}

      {/* SVG 3D Shield (Vektor Ringan, Presisi Matematika) */}
      <svg
        viewBox="0 0 80 92"
        className="w-full h-full drop-shadow-sm"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Lapisan Bevel 3D Bawah */}
        <path
          d="M 12 15 Q 40 9 68 15 L 72 46 C 72 68 40 85 40 85 C 40 85 8 68 8 46 Z"
          fill={bevelColor}
        />

        {/* Permukaan Utama Perisai */}
        <path
          d="M 12 8 Q 40 2 68 8 L 72 39 C 72 61 40 78 40 78 C 40 78 8 61 8 39 Z"
          fill={baseColor}
        />

        {/* Garis Kilau Permukaan Dalam */}
        <path
          d="M 16 12 Q 40 7 64 12 L 67 38 C 67 56 40 71 40 71 C 40 71 13 56 13 38 Z"
          stroke={highlightColor}
          strokeWidth="2"
          strokeOpacity="0.5"
          fill="none"
        />

        {/* Lingkaran Pusat Ikon */}
        <circle cx="40" cy="40" r="19" fill="#000000" fillOpacity="0.1" />
        <circle cx="40" cy="38" r="19" fill="#ffffff" fillOpacity="0.15" />
      </svg>

      {/* Ikon di Tengah Perisai */}
      <div className="absolute inset-0 flex items-center justify-center pt-2 pointer-events-none">
        <IconComponent
          className={`w-7 h-7 ${
            isTerkunci ? 'text-neutral-500' : 'text-white'
          }`}
          strokeWidth={isSelesai ? 3 : 2.2}
        />
      </div>

      {/* Pendar Halus & Elevation-8 untuk Node Aktif */}
      {isAktif && (
        <div className="absolute -inset-1 rounded-3xl ring-4 ring-primary/30 shadow-[0_5px_5px_-3px_rgba(25,118,210,0.35),0_8px_10px_1px_rgba(25,118,210,0.22),0_3px_14px_2px_rgba(25,118,210,0.18)] pointer-events-none" />
      )}
    </div>
  );
}
