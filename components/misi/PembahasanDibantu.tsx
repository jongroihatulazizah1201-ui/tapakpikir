'use client';

import React from 'react';
import { HelpCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PembahasanDibantuProps {
  pembahasan: string;
  onLanjutkan: () => void;
  labelTombol?: string;
}

export function PembahasanDibantu({
  pembahasan,
  onLanjutkan,
  labelTombol = 'Lanjutkan',
}: PembahasanDibantuProps) {
  return (
    <div className="p-5 bg-accent-soft border-2 border-secondary rounded-md shadow-card space-y-4">
      <div className="flex items-start justify-between gap-3 border-b-2 border-secondary/20 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-accent text-ink border-2 border-secondary flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h4 className="font-display text-[20px] leading-[26px] font-extrabold text-secondary">
              Pembahasan Langkah
            </h4>
            <p className="text-[14px] leading-[20px] font-bold text-ink-muted">
              Bantuan lengkap supaya kamu paham caranya.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-ink bg-primary-soft px-3 py-1 rounded-pill border-2 border-primary shrink-0">
          Dibantu
        </span>
      </div>

      <div className="p-4 bg-surface rounded-sm border-2 border-secondary text-[16px] leading-[25px] text-ink font-semibold space-y-2">
        <p className="text-[14px] font-extrabold text-secondary uppercase">
          Cara Menyelesaikan:
        </p>
        <p className="whitespace-pre-line">{pembahasan}</p>
      </div>

      <div className="flex items-start gap-2 text-[14px] leading-[20px] font-bold text-ink-muted">
        <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
        <span>Aktivitas ini ditandai Dibantu. Kamu bisa lanjut ke langkah berikutnya.</span>
      </div>

      <Button type="button" variant="sekunder" onClick={onLanjutkan} className="w-full">
        <span>{labelTombol}</span>
        <ArrowRight className="w-5 h-5" aria-hidden="true" />
      </Button>
    </div>
  );
}
