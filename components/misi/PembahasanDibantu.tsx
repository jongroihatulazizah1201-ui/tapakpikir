'use client';

import React from 'react';
import { HelpCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PembahasanDibantuProps {
  pembahasan: string;
  onLanjutkan: () => void;
  labelTombol?: string;
  jedaDetik?: number;
}

export function PembahasanDibantu({
  pembahasan,
  onLanjutkan,
  labelTombol = 'Lanjutkan',
  jedaDetik = 0,
}: PembahasanDibantuProps) {
  return (
    <div className="p-5 bg-muted border-2 border-border rounded-md space-y-4">
      <div className="flex items-start justify-between gap-3 border-b-2 border-secondary/20 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-muted text-foreground border-2 border-border flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h4 className="text-[20px] leading-[26px] font-extrabold text-foreground">
              Pembahasan Langkah
            </h4>
            <p className="text-[14px] leading-[20px] font-bold text-muted-foreground">
              Bantuan lengkap supaya kamu paham caranya.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-foreground bg-muted px-3 py-1 rounded-full border-2 border-primary shrink-0">
          Dibantu
        </span>
      </div>

      <div className="p-4 bg-card rounded-sm border-2 border-border text-[16px] leading-[25px] text-foreground font-semibold space-y-2">
        <p className="text-[14px] font-extrabold text-foreground uppercase">
          Cara Menyelesaikan:
        </p>
        <p className="whitespace-pre-line">{pembahasan}</p>
      </div>

      <div className="flex items-start gap-2 text-[14px] leading-[20px] font-bold text-muted-foreground">
        <CheckCircle2 className="w-5 h-5 text-foreground shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          Batas 3x percobaan salah &amp; 3 petunjuk telah tercapai. Aktivitas ini tercatat sebagai{' '}
          <strong className="text-foreground">Dibantu</strong> (bukan Selesai mandiri) — pahami
          pembahasan di atas sebelum lanjut.
        </span>
      </div>

      <Button
        type="button"
        variant="sekunder"
        disabled={jedaDetik > 0}
        onClick={onLanjutkan}
        className="w-full"
      >
        <span>
          {jedaDetik > 0 ? `Baca Pembahasan (${jedaDetik} dtk)...` : labelTombol}
        </span>
        <ArrowRight className="w-5 h-5" aria-hidden="true" />
      </Button>
    </div>
  );
}
