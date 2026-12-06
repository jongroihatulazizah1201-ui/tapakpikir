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
        className="p-5 bg-muted border-2 border-border rounded-md space-y-2"
      >
        <div className="flex items-center gap-2.5 text-foreground text-[20px] font-extrabold">
          <CheckCircle2 className="w-6 h-6 text-foreground shrink-0" aria-hidden="true" />
          <span>Benar!</span>
        </div>
        <p className="text-[16px] leading-[25px] text-foreground font-semibold">
          {umpanBalik || 'Pemahamanmu sudah tepat. Yuk lanjut ke langkah berikutnya!'}
        </p>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="p-5 bg-muted border-2 border-primary rounded-md space-y-4"
    >
      <div className="flex items-center gap-2.5 text-foreground text-[20px] font-extrabold">
        <AlertCircle className="w-6 h-6 text-foreground shrink-0" aria-hidden="true" />
        <span>Belum tepat</span>
      </div>

      <p className="text-[16px] leading-[25px] text-foreground font-semibold">
        {umpanBalik || 'Hampir! Yuk cek lagi bagian yang perlu diperbaiki.'}
      </p>

      {catatanBelajar && (
        <div className="p-4 bg-card rounded-sm border-2 border-border space-y-2">
          <span className="inline-block text-[14px] font-extrabold text-foreground bg-muted px-3 py-1 rounded-full border-2 border-border">
            Catatan Belajar
          </span>

          <h4 className="text-[16px] leading-[22px] font-extrabold text-foreground">
            {catatanBelajar.miskonsepsi}
          </h4>

          <p className="text-[16px] leading-[24px] text-muted-foreground font-semibold">
            {catatanBelajar.penjelasan}
          </p>

          {catatanBelajar.materi && (
            <div className="pt-2 border-t-2 border-accent-soft flex flex-wrap items-center justify-between gap-2">
              <span className="text-[14px] text-muted-foreground font-bold">
                Baca lagi materi terkait:
              </span>
              <Link
                href={`/materi/${catatanBelajar.materi.kode}`}
                className="inline-flex items-center gap-1.5 min-h-[48px] px-3 text-[15px] font-extrabold text-foreground hover:bg-muted rounded-full border-2 border-border transition-colors"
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
