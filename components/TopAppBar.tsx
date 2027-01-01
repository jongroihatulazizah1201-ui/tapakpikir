'use client';

import React from 'react';
import Link from 'next/link';
import AppLogo from './AppLogo';
import { HelpCircle, Volume2, VolumeX } from 'lucide-react';
import { useSoundSettings } from '@/lib/sound-feedback';

interface TopAppBarProps {
  nama: string;
  peran: string;
  kelas?: string;
  validationMode?: boolean;
  onBukaOrientasi?: () => void;
}

export default function TopAppBar({
  nama,
  peran,
  kelas,
  onBukaOrientasi,
}: TopAppBarProps) {
  const inisial = nama ? nama.trim().charAt(0).toUpperCase() : 'S';
  const { isMuted, toggleMute } = useSoundSettings();

  return (
    <header className="relative shrink-0 z-30 w-full bg-card border-b-2 border-border">
      <div className="max-w-[480px] mx-auto px-[20px] h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <AppLogo size={42} animated={false} />
          <div className="min-w-0">
            <h1 className="text-[20px] font-extrabold text-foreground leading-tight truncate">
              Tapak Pikir
            </h1>
            <p className="text-[14px] leading-[18px] font-bold text-muted-foreground truncate">
              {kelas ? `Kelas ${kelas}` : 'SMPN 24 Semarang'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleMute}
            className={`w-11 h-11 rounded-full bg-muted hover:bg-muted/80 border-2 border-border flex items-center justify-center transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isMuted ? 'text-muted-foreground' : 'text-[#015551]'
            }`}
            title={isMuted ? 'Aktifkan suara umpan balik' : 'Bisukan suara umpan balik'}
            aria-label={isMuted ? 'Aktifkan suara umpan balik' : 'Bisukan suara umpan balik'}
            aria-pressed={isMuted}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Volume2 className="w-5 h-5" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/profil"
            prefetch={false}
            className="w-12 h-12 rounded-full bg-muted hover:bg-muted/80 border-2 border-border text-foreground font-extrabold text-[18px] flex items-center justify-center select-none transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title={`Profil ${nama}`}
            aria-label={`Buka profil ${nama}`}
          >
            {inisial}
          </Link>

          {onBukaOrientasi && (
            <button
              type="button"
              onClick={onBukaOrientasi}
              className="w-12 h-12 rounded-full bg-muted border-2 border-border text-foreground flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Petunjuk Penggunaan"
              aria-label="Buka Petunjuk Penggunaan"
            >
              <HelpCircle className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
