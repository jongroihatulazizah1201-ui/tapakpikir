'use client';

import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { PeringatanKeluar } from '@/hooks/useDeteksiKeluarLayar';

interface BannerIntegritasProps {
  peringatan: PeringatanKeluar | null;
  onTutup: () => void;
}

export function BannerIntegritas({ peringatan, onTutup }: BannerIntegritasProps) {
  if (!peringatan) return null;

  return (
    <div
      role="status"
      className="sticky top-[68px] z-30 p-3.5 rounded-xl border-2 border-[#FE4F2D]/70 bg-[#FDF6EE] text-foreground flex items-start justify-between gap-3 shadow-md"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle
          className="w-5 h-5 text-[#FE4F2D] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="text-[13px] leading-[19px] font-bold space-y-0.5">
          <p className="font-extrabold text-[#C8371B]">
            Terdeteksi meninggalkan layar ({peringatan.durasiTerakhirDetik} detik)
          </p>
          <p className="text-foreground/90">
            Perpindahan tab atau aplikasi ke-{peringatan.jumlahKeluar} pada sesi ini
            dicatat untuk guru. Tetap kerjakan secara mandiri, ya.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onTutup}
        aria-label="Tutup peringatan"
        className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center shrink-0 text-muted-foreground"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
