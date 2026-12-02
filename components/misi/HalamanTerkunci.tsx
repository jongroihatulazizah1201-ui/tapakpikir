'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, ArrowLeft, Compass } from 'lucide-react';

interface HalamanTerkunciProps {
  judul?: string;
  pesan: string;
  rincian?: {
    misi_sebelum?: number;
    judul_sebelum?: string;
    fase_sebelum?: number;
    aktivitas_sebelum?: number;
    syarat?: string;
    [key: string]: any;
  } | null;
  targetHref?: string;
  targetLabel?: string;
}

export function HalamanTerkunci({
  judul = 'Misi / Fase Belum Terbuka',
  pesan,
  rincian,
  targetHref = '/peta',
  targetLabel = 'Kembali ke Peta Belajar',
}: HalamanTerkunciProps) {
  return (
    <div className="max-w-md mx-auto py-10 px-4 space-y-5 text-center">
      {/* Icon Terkunci */}
      <div className="w-16 h-16 rounded-3xl bg-neutral-100 text-neutral-600 border border-neutral-300 flex items-center justify-center mx-auto shadow-xs">
        <Lock className="w-8 h-8 stroke-[2.2]" />
      </div>

      <div className="space-y-2">
        <span className="text-[11px] font-extrabold text-neutral-900 bg-neutral-100 px-3 py-1 rounded-full uppercase tracking-wider">
          Akses Terkunci · 403
        </span>
        <h2 className="text-xl font-black text-neutral-900 tracking-tight">
          {judul}
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-medium max-w-sm mx-auto">
          {pesan}
        </p>
      </div>

      {/* Rincian Syarat Pembukaan yang Belum Terpenuhi */}
      {rincian && (
        <div className="p-4 bg-neutral-100 rounded-2xl border border-neutral-300 text-left space-y-2 shadow-2xs">
          <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
            Syarat Pembukaan:
          </h4>
          <ul className="text-xs text-neutral-600 space-y-1.5 list-disc pl-4 font-normal">
            {rincian.misi_sebelum && (
              <li>
                Selesaikan seluruh aktivitas Misi {rincian.misi_sebelum}
                {rincian.judul_sebelum ? ` (${rincian.judul_sebelum})` : ''} serta isi refleksinya.
              </li>
            )}
            {rincian.fase_sebelum && (
              <li>
                Selesaikan Fase {rincian.fase_sebelum} terlebih dahulu.
              </li>
            )}
            {rincian.aktivitas_sebelum && (
              <li>
                Selesaikan Aktivitas {rincian.aktivitas_sebelum} terlebih dahulu.
              </li>
            )}
            {rincian.syarat && <li>{rincian.syarat}</li>}
          </ul>
        </div>
      )}

      {/* Tombol Aksi */}
      <div className="pt-2 flex flex-col gap-2.5">
        <Link
          href={targetHref}
          className="w-full py-3 px-4 bg-neutral-900 hover:bg-neutral-900 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 min-h-[44px] shadow-xs transition-all"
        >
          <Compass className="w-4 h-4" />
          <span>{targetLabel}</span>
        </Link>

        <Link
          href="/beranda"
          className="w-full py-2.5 px-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-bold text-xs rounded-xl flex items-center justify-center gap-2 min-h-[44px] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ke Beranda</span>
        </Link>
      </div>
    </div>
  );
}
