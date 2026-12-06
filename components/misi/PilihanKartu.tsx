'use client';

import React, { useMemo } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { acakDeterministik } from '@/lib/utils/acak';

interface OpsiButir {
  id: string;
  teks: string;
}

interface PilihanKartuProps {
  isGanda?: boolean;
  pertanyaan?: string;
  instruksi?: string;
  opsi: OpsiButir[];
  nilaiTerpilih: string | string[];
  onChange: (val: any) => void;
  disabled?: boolean;
  detailItem?: Record<string, boolean> | null;
}

export function PilihanKartu({
  isGanda = false,
  pertanyaan,
  instruksi,
  opsi,
  nilaiTerpilih,
  onChange,
  disabled = false,
  detailItem,
}: PilihanKartuProps) {
  const opsiAcak = useMemo(() => acakDeterministik(opsi), [opsi]);

  function handleSelect(id: string) {
    if (disabled) return;
    if (isGanda) {
      const arr = Array.isArray(nilaiTerpilih) ? [...nilaiTerpilih] : [];
      const idx = arr.indexOf(id);
      if (idx > -1) {
        arr.splice(idx, 1);
      } else {
        arr.push(id);
      }
      onChange({ pilihan: arr });
    } else {
      onChange({ pilihan: id });
    }
  }

  const selectedArray = Array.isArray(nilaiTerpilih)
    ? nilaiTerpilih
    : typeof nilaiTerpilih === 'string' && nilaiTerpilih
    ? [nilaiTerpilih]
    : [];

  return (
    <div className="space-y-4">
      {instruksi && (
        <p className="text-[16px] leading-[24px] text-muted-foreground font-semibold">
          {instruksi}
        </p>
      )}

      {pertanyaan && (
        <h3 className="text-[18px] leading-[28px] font-semibold text-foreground">
          {pertanyaan}
        </h3>
      )}

      <div
        role={isGanda ? 'group' : 'radiogroup'}
        className="space-y-3 pt-1"
      >
        {opsiAcak.map((op, idx) => {
          const isSelected = selectedArray.includes(op.id);
          const isEvaluated = detailItem && op.id in detailItem;
          const tepat = isEvaluated ? detailItem[op.id] : undefined;
          const huruf = String.fromCharCode(65 + idx);

          const status: 'biasa' | 'dipilih' | 'benar' | 'belum_tepat' =
            isEvaluated && tepat
              ? 'benar'
              : isEvaluated && !tepat
              ? 'belum_tepat'
              : isSelected
              ? 'dipilih'
              : 'biasa';

          return (
            <button
              key={op.id}
              type="button"
              role={isGanda ? 'checkbox' : 'radio'}
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => handleSelect(op.id)}
              className={cn(
                'w-full text-left p-4 rounded-[16px] min-h-[60px] flex items-center justify-between gap-3 transition-all',
                status === 'biasa' && 'bg-card border-2 border-border',
                status === 'dipilih' && 'bg-muted border-2 border-border',
                status === 'benar' && 'bg-muted border-2 border-border',
                status === 'belum_tepat' && 'bg-muted border-2 border-primary'
              )}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span
                  className={cn(
                    'w-9 h-9 rounded-full flex items-center justify-center text-[18px] font-extrabold shrink-0 border-2',
                    status === 'biasa' && 'bg-card border-border text-foreground',
                    (status === 'dipilih' || status === 'benar') &&
                      'bg-primary border-border text-white',
                    status === 'belum_tepat' && 'bg-primary border-border text-white'
                  )}
                  aria-hidden="true"
                >
                  {status === 'benar' ? (
                    <Check className="w-5 h-5 stroke-[3]" />
                  ) : status === 'belum_tepat' ? (
                    <AlertCircle className="w-5 h-5 stroke-[2.5]" />
                  ) : (
                    huruf
                  )}
                </span>

                <span className="text-[16px] leading-[24px] font-bold text-foreground">
                  {op.teks}
                </span>
              </div>

              {status === 'dipilih' && (
                <span className="shrink-0 text-[14px] font-extrabold text-foreground px-2.5 py-0.5 rounded-full bg-card border-2 border-border">
                  Dipilih
                </span>
              )}
              {status === 'benar' && (
                <span className="shrink-0 text-[14px] font-extrabold text-foreground px-2.5 py-0.5 rounded-full bg-card border-2 border-border">
                  Benar!
                </span>
              )}
              {status === 'belum_tepat' && (
                <span className="shrink-0 text-[14px] font-extrabold text-foreground px-2.5 py-0.5 rounded-full bg-card border-2 border-primary">
                  Belum tepat
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
