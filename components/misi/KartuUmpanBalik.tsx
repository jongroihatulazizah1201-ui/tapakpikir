'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, BookOpen, ArrowRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface CatatanBelajarData {
  miskonsepsi: string;
  penjelasan: string;
  materi?: {
    kode: string;
    judul: string;
  } | null;
}

interface KartuUmpanBalikProps {
  benar: boolean;
  umpanBalik?: string;
  catatanBelajar?: CatatanBelajarData | null;
  onTutup?: () => void;
}

export function KartuUmpanBalik({
  benar,
  umpanBalik,
  catatanBelajar,
  onTutup,
}: KartuUmpanBalikProps) {
  if (benar) {
    return (
      <div
        role="status"
        className="p-5 bg-accent-soft border-2 border-secondary rounded-md shadow-card space-y-2"
      >
        <div className="flex items-center gap-2.5 text-secondary font-display text-[20px] font-extrabold">
          <CheckCircle2 className="w-6 h-6 text-secondary shrink-0" aria-hidden="true" />
          <span>Benar!</span>
        </div>
        <p className="text-[16px] leading-[25px] text-ink font-semibold">
          {umpanBalik || 'Pemahamanmu sudah tepat. Yuk lanjut ke langkah berikutnya!'}
        </p>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="p-5 bg-primary-soft border-2 border-primary rounded-md shadow-card space-y-4"
    >
      <div className="flex items-center gap-2.5 text-ink font-display text-[20px] font-extrabold">
        <AlertCircle className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
        <span>Belum tepat</span>
      </div>

      <p className="text-[16px] leading-[25px] text-ink font-semibold">
        {umpanBalik || 'Hampir! Yuk cek lagi bagian yang perlu diperbaiki.'}
      </p>

      {catatanBelajar && (
        <div className="p-4 bg-surface rounded-sm border-2 border-secondary space-y-2">
          <span className="inline-block text-[14px] font-extrabold text-secondary bg-accent-soft px-3 py-1 rounded-pill border-2 border-secondary">
            Catatan Belajar
          </span>

          <h4 className="font-body text-[16px] leading-[22px] font-extrabold text-ink">
            {catatanBelajar.miskonsepsi}
          </h4>

          <p className="text-[16px] leading-[24px] text-ink-muted font-semibold">
            {catatanBelajar.penjelasan}
          </p>

          {catatanBelajar.materi && (
            <div className="pt-2 border-t-2 border-accent-soft flex flex-wrap items-center justify-between gap-2">
              <span className="text-[14px] text-ink-muted font-bold">
                Baca lagi materi terkait:
              </span>
              <Link
                href={`/materi/${catatanBelajar.materi.kode}`}
                className="inline-flex items-center gap-1.5 min-h-[48px] px-3 text-[15px] font-extrabold text-secondary hover:bg-accent-soft rounded-pill border-2 border-secondary transition-colors"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>
                  {catatanBelajar.materi.kode}: {catatanBelajar.materi.judul}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      )}

      {onTutup && (
        <Button
          type="button"
          variant="sekunder"
          size="ringkas"
          onClick={onTutup}
          className="w-full"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Coba Lagi</span>
        </Button>
      )}
    </div>
  );
}
