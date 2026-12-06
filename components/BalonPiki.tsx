'use client';

import React from 'react';
import AppLogo from './AppLogo';

interface BalonPikiProps {
  judul?: string;
  pesan: string;
  aksiTombol?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

/**
 * Komponen Balon Piki (Asisten Panduan Belajar Siswa)
 * - Clean Material Design style
 * - Memberikan scaffolding kontekstual tanpa elemen visual yang mengganggu
 */
export default function BalonPiki({
  judul = 'Piki si Pemandu Belajar',
  pesan,
  aksiTombol,
  className = '',
}: BalonPikiProps) {
  return (
    <div
      className={`bg-card rounded-lg border border-border p-4 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-3.5 ${className}`}
    >
      {/* Avatar Piki */}
      <div className="flex-shrink-0 flex flex-col items-center">
        <div className="w-14 h-14 rounded-lg bg-muted border border-border flex items-center justify-center p-1.5 shadow-xs">
          <AppLogo size={36} animated={false} />
        </div>
        <span className="text-[10px] font-bold text-foreground mt-1 uppercase tracking-wider">
          Piki
        </span>
      </div>

      {/* Konten Ucapan Piki */}
      <div className="flex-1 text-left w-full">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary" />
            {judul}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-muted-foreground font-normal leading-relaxed">
          {pesan}
        </p>

        {aksiTombol && (
          <div className="mt-2.5 pt-2 border-t border-border flex justify-end">
            <button
              onClick={aksiTombol.onClick}
              className="text-xs font-semibold text-foreground hover:text-foreground hover:underline flex items-center gap-1 transition-colors"
            >
              {aksiTombol.label} &rarr;
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
