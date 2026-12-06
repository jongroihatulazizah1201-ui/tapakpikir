'use client';

import React, { useMemo } from 'react';
import SimulasiGayaLuas from '@/components/SimulasiGayaLuas';
import { PenandaItem } from './PenandaItem';
import { acakDeterministik } from '@/lib/utils/acak';

interface OpsiPernyataan {
  id: string;
  teks: string;
}

interface SimulasiPilihProps {
  instruksi?: string;
  pertanyaan?: string;
  opsi: OpsiPernyataan[];
  pilihanTerpilih: string[];
  isGanda?: boolean;
  onChange: (val: { pilihan: string[] }) => void;
  disabled?: boolean;
  detailItem?: Record<string, boolean> | null;
}

export function SimulasiPilih({
  instruksi,
  pertanyaan,
  opsi,
  pilihanTerpilih = [],
  isGanda = false,
  onChange,
  disabled = false,
  detailItem,
}: SimulasiPilihProps) {
  const opsiAcak = useMemo(() => acakDeterministik(opsi), [opsi]);

  function handleSelect(id: string) {
    if (disabled) return;
    if (isGanda) {
      const sudahAda = pilihanTerpilih.includes(id);
      const baru = sudahAda
        ? pilihanTerpilih.filter((item) => item !== id)
        : [...pilihanTerpilih, id];
      onChange({ pilihan: baru });
    } else {
      onChange({ pilihan: [id] });
    }
  }

  return (
    <div className="space-y-4">
      {instruksi && (
        <p className="text-xs text-muted-foreground font-medium leading-relaxed">
          {instruksi}
        </p>
      )}

      {/* Embed Simulasi Fisika SVG Gaya-Luas-Tekanan */}
      <div className="rounded-lg overflow-hidden border border-border shadow-xs">
        <SimulasiGayaLuas />
      </div>

      {pertanyaan && (
        <h3 className="text-sm font-bold text-foreground leading-snug pt-2">
          {pertanyaan}
        </h3>
      )}

      {/* Pilihan Kesimpulan Pola Hubungan */}
      <div className="space-y-2">
        {opsiAcak.map((op, idx) => {
          const isSelected = pilihanTerpilih.includes(op.id);
          const tepat = detailItem ? detailItem[op.id] : undefined;

          return (
            <button
              key={op.id}
              type="button"
              disabled={disabled}
              onClick={() => handleSelect(op.id)}
              className={`w-full text-left p-3.5 rounded-md border text-xs sm:text-sm transition-all min-h-[48px] flex items-start justify-between gap-3 ${
                isSelected
                  ? 'bg-muted border-border text-foreground font-bold shadow-xs'
                  : 'bg-card border-border text-foreground hover:bg-muted font-medium'
              } ${disabled ? 'cursor-default' : 'active:scale-[0.99]'}`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`w-5 h-5 rounded-full border text-[11px] flex items-center justify-center font-bold flex-shrink-0 mt-0.5 ${
                    isSelected
                      ? 'bg-primary text-primary-foreground border-border'
                      : 'border-border text-muted-foreground bg-card'
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="leading-relaxed">{op.teks}</span>
              </div>

              {tepat !== undefined && (
                <div className="flex-shrink-0 mt-0.5">
                  <PenandaItem tepat={tepat} size="sm" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
