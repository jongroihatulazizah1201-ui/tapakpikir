import React from 'react';
import Link from 'next/link';
import { FlaskConical } from 'lucide-react';

interface BannerModeValidasiProps {
  aktif: boolean;
  peran?: string;
}

export default function BannerModeValidasi({ aktif, peran }: BannerModeValidasiProps) {
  if (!aktif) return null;

  return (
    <div
      role="status"
      data-testid="banner-mode-validasi"
      className="sticky top-0 z-[60] w-full bg-amber-400 text-[#0B1E33] px-4 py-2 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b-2 border-amber-600 shadow-sm"
    >
      <span className="inline-flex items-center gap-1.5">
        <FlaskConical className="w-4 h-4 shrink-0" />
        <span>MODE UJI VALIDASI AKTIF</span>
      </span>
      <span className="font-medium text-[#0B1E33]/90">
        Penguncian dilewati &amp; data tidak dicatat ke tabel penelitian.
      </span>
      {peran === 'peneliti_validator' && (
        <Link
          href="/admin"
          className="underline font-bold hover:text-black ml-1"
        >
          Kelola di Panel Admin
        </Link>
      )}
    </div>
  );
}
