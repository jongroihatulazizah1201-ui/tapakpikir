'use client';

import React, { useMemo } from 'react';
import { Reorder } from 'framer-motion';
import { GripVertical } from 'lucide-react';
import { PenandaItem } from './PenandaItem';
import { acakDeterministik } from '@/lib/utils/acak';

interface ButirUrutan {
  id: string;
  teks: string;
}

interface SusunUrutanProps {
  instruksi?: string;
  butir: ButirUrutan[];
  urutanTerpilih: string[];
  onChange: (val: { urutan: string[] }) => void;
  disabled?: boolean;
  detailItem?: Record<string, boolean> | null;
}

export function SusunUrutan({
  instruksi,
  butir,
  urutanTerpilih,
  onChange,
  disabled = false,
  detailItem,
}: SusunUrutanProps) {
  // Buat map id ke butir
  const butirMap = new Map<string, ButirUrutan>();
  butir.forEach((b) => butirMap.set(b.id, b));

  // Acak urutan awal secara deterministik agar tidak langsung urut 1-2-3-4
  const butirAcak = useMemo(() => acakDeterministik(butir, true), [butir]);

  // Buat daftar item saat ini sesuai urutan terpilih
  const idList =
    urutanTerpilih && urutanTerpilih.length === butir.length
      ? urutanTerpilih
      : butirAcak.map((b) => b.id);

  const items = idList
    .map((id) => butirMap.get(id))
    .filter((b): b is ButirUrutan => Boolean(b));

  function handleReorder(newItems: ButirUrutan[]) {
    if (disabled) return;
    onChange({ urutan: newItems.map((it) => it.id) });
  }

  return (
    <div className="space-y-3.5">
      {instruksi && (
        <p className="text-xs text-muted-foreground font-medium leading-relaxed">
          {instruksi}
        </p>
      )}

      {/* Petunjuk Interaksi Singkat */}
      <div className="text-[11px] text-muted-foreground bg-muted px-3 py-2 rounded-lg border border-border">
        Tahan dan geser kartu ke atas atau ke bawah untuk mengurutkan langkah.
      </div>

      <Reorder.Group
        axis="y"
        values={items}
        onReorder={handleReorder}
        className="space-y-2.5 list-none p-0 m-0"
      >
        {items.map((item, idx) => {
          const tepat = detailItem ? detailItem[item.id] : undefined;

          return (
            <Reorder.Item
              key={item.id}
              value={item}
              dragListener={!disabled}
              whileDrag={{
                scale: 1.03,
                boxShadow: '0 12px 24px -6px rgba(15, 23, 42, 0.18)',
                borderColor: '#FE4F2D',
                zIndex: 30,
              }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className={`relative p-3.5 rounded-md border-2 bg-card flex items-center justify-between gap-2.5 select-none ${
                disabled
                  ? 'border-border cursor-default opacity-90'
                  : 'border-border shadow-2xs hover:border-[#FE4F2D]/50 cursor-grab active:cursor-grabbing touch-none'
              }`}
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                {/* Ikon Drag Handle */}
                <span
                  className="text-slate-400 min-h-[44px] min-w-[24px] flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <GripVertical className="w-5 h-5" />
                </span>

                {/* Indikator Urutan Angka Real-Time */}
                <span className="w-7 h-7 rounded-full bg-muted text-foreground font-bold text-xs flex items-center justify-center shrink-0 border border-border">
                  {idx + 1}
                </span>

                {/* Teks Langkah */}
                <span className="text-left text-xs sm:text-sm font-medium text-foreground leading-relaxed flex-1">
                  {item.teks}
                </span>
              </div>

              {/* Penanda Benar/Salah Setelah Cek Jawaban */}
              {tepat !== undefined && (
                <div className="shrink-0">
                  <PenandaItem tepat={tepat} size="sm" />
                </div>
              )}
            </Reorder.Item>
          );
        })}
      </Reorder.Group>
    </div>
  );
}
