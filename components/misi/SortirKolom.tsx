'use client';

import React, { useMemo } from 'react';
import { PenandaItem } from './PenandaItem';
import { acakDeterministik } from '@/lib/utils/acak';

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
  const butirAcak = useMemo(() => acakDeterministik(butir, true), [butir]);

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
        <p className="text-xs text-muted-foreground font-medium leading-relaxed">
          {instruksi}
        </p>
      )}

      {/* Rangkuman Kolom Target */}
      <div className="grid grid-cols-3 gap-2 bg-muted p-2.5 rounded-md border border-border text-center">
        {kolom.map((k) => (
          <div key={k.id} className="bg-card p-2 rounded-lg border border-border shadow-2xs">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block truncate">
              {k.label}
            </span>
            <span className="text-sm font-extrabold text-foreground">
              {hitungPerKolom[k.id] || 0} Butir
            </span>
          </div>
        ))}
      </div>

      {/* Daftar Kartu Butir */}
      <div className="space-y-3">
        {butirAcak.map((b) => {
          const kolomSekarang = petaTerpilih[b.id] || '';
          const tepat = detailItem ? detailItem[b.id] : undefined;

          return (
            <div
              key={b.id}
              className={`p-3.5 rounded-md border transition-all bg-card space-y-2.5 ${
                kolomSekarang
                  ? 'border-border shadow-2xs'
                  : 'border-border bg-muted'
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <p className="text-xs sm:text-sm font-semibold text-foreground leading-relaxed">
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
                <span className="text-[11px] font-medium text-muted-foreground block">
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
                            ? 'bg-primary text-primary-foreground shadow-xs'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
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
