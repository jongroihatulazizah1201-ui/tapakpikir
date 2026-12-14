'use client';

import React from 'react';

interface TeksSoalTerformatProps {
  teks: string;
  ukuran?: 'normal' | 'kecil';
}

const POLA_POIN = /^(•\s*|\(\d+\)\s*|Langkah\s+\d+\s*:|\d+\.\s+)/i;

export function TeksSoalTerformat({ teks, ukuran = 'normal' }: TeksSoalTerformatProps) {
  const baris = teks
    .split('\n')
    .map((b) => b.trim())
    .filter(Boolean);

  const textClass =
    ukuran === 'kecil'
      ? 'text-[13px] leading-[1.65] text-foreground'
      : 'text-[15px] sm:text-[16px] leading-[1.65] font-semibold text-foreground';

  const itemTextClass =
    ukuran === 'kecil'
      ? 'text-[12.5px] leading-[1.6] text-foreground'
      : 'text-[14px] leading-[1.6] font-medium text-foreground';

  return (
    <div className="space-y-2.5">
      {baris.map((line, idx) => {
        if (POLA_POIN.test(line)) {
          return (
            <div
              key={idx}
              className="pl-3 pr-3 py-2 rounded-lg bg-muted/60 border border-border/80 break-words"
            >
              <p className={itemTextClass}>{line}</p>
            </div>
          );
        }
        return (
          <p key={idx} className={`${textClass} break-words`}>
            {line}
          </p>
        );
      })}
    </div>
  );
}
