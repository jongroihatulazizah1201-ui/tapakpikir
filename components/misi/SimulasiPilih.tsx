'use client';

import React from 'react';
import SimulasiGayaLuas from '@/components/SimulasiGayaLuas';
import { PenandaItem } from './PenandaItem';

interface OpsiPernyataan {
  id: string;
  teks: string;
}

interface SimulasiPilihProps {
  instruksi?: string;
  pertanyaan?: string;
  opsi: OpsiPernyataan[];
  pilihanTerpilih: string[];
  onChange: (val: { pilihan: string[] }) => void;
  disabled?: boolean;
  detailItem?: Record<string, boolean> | null;
}

export function SimulasiPilih({
  instruksi,
  pertanyaan,
  opsi,
  pilihanTerpilih = [],
  onChange,
  disabled = false,
  detailItem,
}: SimulasiPilihProps) {
  function handleSelect(id: string) {
    if (disabled) return;
    onChange({ pilihan: [id] });
  }

  const selectedId = pilihanTerpilih[0] || '';

  return (
    <div className="space-y-4">
      {instruksi && (
        <p className="text-xs text-slate-500 font-medium leading-relaxed">
          {instruksi}
        </p>
      )}

      {/* Embed Simulasi Fisika SVG Gaya-Luas-Tekanan */}
      <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-xs">
        <SimulasiGayaLuas />
      </div>

      {pertanyaan && (
        <h3 className="text-sm font-bold text-slate-900 leading-snug pt-2">
          {pertanyaan}
        </h3>
      )}

      {/* Pilihan Kesimpulan Pola Hubungan */}
      <div className="space-y-2">
        {opsi.map((op, idx) => {
          const isSelected = selectedId === op.id;
          const tepat = detailItem ? detailItem[op.id] : undefined;

          return (
            <button
              key={op.id}
              type="button"
              disabled={disabled}
              onClick={() => handleSelect(op.id)}
              className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all min-h-[48px] flex items-start justify-between gap-3 ${
                isSelected
                  ? 'bg-blue-50/80 border-[#1E7FE0] text-blue-950 font-bold shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium'
              } ${disabled ? 'cursor-default' : 'active:scale-[0.99]'}`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`w-5 h-5 rounded-full border text-[11px] flex items-center justify-center font-bold flex-shrink-0 mt-0.5 ${
                    isSelected
                      ? 'bg-[#1E7FE0] text-white border-[#1E7FE0]'
                      : 'border-slate-300 text-slate-500 bg-white'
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
