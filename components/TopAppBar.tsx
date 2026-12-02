'use client';

import React from 'react';
import TombolKeluar from './TombolKeluar';
import LogoTapakPikir from './LogoTapakPikir';
import { HelpCircle } from 'lucide-react';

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

  return (
    <header className="sticky top-0 z-50 w-full bg-surface border-b-2 border-secondary">
      <div className="max-w-[480px] mx-auto px-[20px] h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <LogoTapakPikir size="md" variant="badge-blue" />
          <div className="min-w-0">
            <h1 className="font-display text-[20px] font-extrabold text-secondary leading-tight truncate">
              Tapak Pikir
            </h1>
            <p className="text-[14px] leading-[18px] font-bold text-ink-muted truncate">
              {kelas ? `Kelas ${kelas}` : 'SMPN 24 Semarang'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="w-12 h-12 rounded-full bg-accent-soft border-2 border-secondary text-secondary font-display font-extrabold text-[18px] flex items-center justify-center select-none"
            title={`${nama} (${peran})`}
            aria-label={`Profil ${nama}`}
          >
            {inisial}
          </div>

          {onBukaOrientasi && (
            <button
              type="button"
              onClick={onBukaOrientasi}
              className="w-12 h-12 rounded-pill bg-accent-soft border-2 border-secondary text-secondary shadow-btn-tertiary tp-pressable tp-focus-ring flex items-center justify-center"
              title="Petunjuk Penggunaan"
              aria-label="Buka Petunjuk Penggunaan"
            >
              <HelpCircle className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          <TombolKeluar />
        </div>
      </div>
    </header>
  );
}
