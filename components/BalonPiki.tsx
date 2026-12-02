'use client';

import React from 'react';
import MaskotPiki from './MaskotPiki';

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
      className={`bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-3.5 ${className}`}
    >
      {/* Avatar Piki */}
      <div className="flex-shrink-0 flex flex-col items-center">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center p-1.5 shadow-xs">
          <MaskotPiki size="sm" pose="senang" />
        </div>
        <span className="text-[10px] font-bold text-blue-700 mt-1 uppercase tracking-wider">
          Piki
        </span>
      </div>

      {/* Konten Ucapan Piki */}
      <div className="flex-1 text-left w-full">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            {judul}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
          {pesan}
        </p>

        {aksiTombol && (
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex justify-end">
            <button
              onClick={aksiTombol.onClick}
              className="text-xs font-semibold text-[#1976D2] hover:text-[#1565C0] hover:underline flex items-center gap-1 transition-colors"
            >
              {aksiTombol.label} &rarr;
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
