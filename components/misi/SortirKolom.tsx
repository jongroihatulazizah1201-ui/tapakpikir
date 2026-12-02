'use client';

import React from 'react';
import { PenandaItem } from './PenandaItem';

interface KolomDef {
  id: string;
  label: string;
}

interface ButirSortir {
  id: string;
  teks: string;
}

interface SortirKolomProps {
  instruksi?: string;
  kolom: KolomDef[];
  butir: ButirSortir[];
  petaTerpilih: Record<string, string>; // { butirId: kolomId }
  onChange: (val: { peta: Record<string, string> }) => void;
  disabled?: boolean;
  detailItem?: Record<string, boolean> | null;
}

export function SortirKolom({
  instruksi,
  kolom,
  butir,
  petaTerpilih = {},
  onChange,
  disabled = false,
  detailItem,
}: SortirKolomProps) {
  function handlePindahKolom(butirId: string, targetKolomId: string) {
    if (disabled) return;
    const baru = { ...petaTerpilih, [butirId]: targetKolomId };
    onChange({ peta: baru });
  }

  // Hitung jumlah item per kolom
  const hitungPerKolom: Record<string, number> = {};
  kolom.forEach((k) => {
    hitungPerKolom[k.id] = 0;
  });
  Object.values(petaTerpilih).forEach((colId) => {
    if (colId in hitungPerKolom) hitungPerKolom[colId]++;
  });

  return (
    <div className="space-y-4">
      {instruksi && (
        <p className="text-xs text-neutral-600 font-medium leading-relaxed">
          {instruksi}
        </p>
      )}

      {/* Rangkuman Kolom Target */}
      <div className="grid grid-cols-3 gap-2 bg-neutral-100 p-2.5 rounded-xl border border-neutral-300 text-center">
        {kolom.map((k) => (
          <div key={k.id} className="bg-white p-2 rounded-lg border border-neutral-300 shadow-2xs">
            <span className="text-[10px] font-bold text-neutral-600 uppercase tracking-wider block truncate">
              {k.label}
            </span>
            <span className="text-sm font-extrabold text-neutral-900">
              {hitungPerKolom[k.id] || 0} Butir
            </span>
          </div>
        ))}
      </div>

      {/* Daftar Kartu Butir */}
      <div className="space-y-3">
        {butir.map((b) => {
          const kolomSekarang = petaTerpilih[b.id] || '';
          const tepat = detailItem ? detailItem[b.id] : undefined;

          return (
            <div
              key={b.id}
              className={`p-3.5 rounded-xl border transition-all bg-white space-y-2.5 ${
                kolomSekarang
                  ? 'border-neutral-300 shadow-2xs'
                  : 'border-neutral-300 bg-neutral-100'
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <p className="text-xs sm:text-sm font-semibold text-neutral-900 leading-relaxed">
                  {b.teks}
                </p>

                {tepat !== undefined && (
                  <div className="flex-shrink-0 mt-0.5">
                    <PenandaItem tepat={tepat} size="sm" />
                  </div>
                )}
              </div>

              {/* Selector Kolom (Touch Target >= 44px) */}
              <div className="space-y-1">
                <span className="text-[11px] font-medium text-neutral-400 block">
                  Pilih Kolom:
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {kolom.map((k) => {
                    const isAktif = kolomSekarang === k.id;
                    return (
                      <button
                        key={k.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => handlePindahKolom(b.id, k.id)}
                        className={`py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all min-h-[44px] flex items-center justify-center text-center ${
                          isAktif
                            ? 'bg-neutral-900 text-white shadow-xs'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                        } ${disabled ? 'cursor-default' : 'active:scale-95'}`}
                      >
                        {k.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
