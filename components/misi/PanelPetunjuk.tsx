'use client';

import React, { useState } from 'react';
import { HelpCircle, Lock, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface PetunjukTerbukaItem {
  tingkat: number;
  isi: string;
}

interface PanelPetunjukProps {
  isOpen: boolean;
  onClose: () => void;
  tingkatTertinggi: number;
  dapatDiminta: number[];
  petunjukTerbuka: PetunjukTerbukaItem[];
  onRequestPetunjuk: (tingkat: number) => Promise<void>;
  loadingRequest?: boolean;
}

export function PanelPetunjuk({
  isOpen,
  onClose,
  tingkatTertinggi,
  dapatDiminta = [],
  petunjukTerbuka = [],
  onRequestPetunjuk,
  loadingRequest = false,
}: PanelPetunjukProps) {
  const [tabAktif, setTabAktif] = useState<number>(() => {
    return tingkatTertinggi > 0 ? tingkatTertinggi : 1;
  });

  if (!isOpen) return null;

  const infoTingkat = [
    {
      tingkat: 1,
      nama: 'Petunjuk 1',
      deskripsi: 'Arah berpikir awal untuk memahami masalah.',
      alasanKunci: 'Bisa kamu buka kapan saja saat butuh bantuan awal.',
    },
    {
      tingkat: 2,
      nama: 'Petunjuk 2',
      deskripsi: 'Panduan langkah tanpa memberi tahu jawaban akhir.',
      alasanKunci: 'Terbuka setelah Petunjuk 1 dibuka dan kamu mencoba menjawab lagi.',
    },
    {
      tingkat: 3,
      nama: 'Petunjuk 3',
      deskripsi: 'Strategi lebih rinci untuk membantumu menemukan pola.',
      alasanKunci: 'Terbuka setelah Petunjuk 2 dibuka dan kamu mencoba menjawab lagi.',
    },
  ];

  const petunjukMap = new Map<number, string>();
  petunjukTerbuka.forEach((p) => petunjukMap.set(p.tingkat, p.isi));

  const isiAktif = petunjukMap.get(tabAktif);
  const bisaDiminta = dapatDiminta.includes(tabAktif);
  const sudahBuka = tabAktif <= tingkatTertinggi && Boolean(isiAktif);
  const isTerkunci = !sudahBuka && !bisaDiminta;
  const infoAktif = infoTingkat[tabAktif - 1];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50">
      <div
        className="w-full max-w-[480px] bg-bg rounded-t-lg border-t-2 border-x-2 border-secondary p-5 space-y-4 max-h-[85vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-petunjuk"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-accent text-ink border-2 border-secondary flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="judul-petunjuk"
                className="font-display text-[22px] leading-[28px] font-bold text-secondary"
              >
                Petunjuk Bertingkat
              </h3>
              <p className="text-[14px] leading-[20px] font-bold text-ink-muted">
                Pakai petunjuk ini untuk membantumu berpikir.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel petunjuk"
            className="w-12 h-12 rounded-pill bg-accent-soft border-2 border-secondary text-secondary shadow-btn-tertiary tp-pressable tp-focus-ring flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tiga Chip Petunjuk 1, 2, 3 (DESIGN.md 3.6) */}
        <div className="grid grid-cols-3 gap-2">
          {infoTingkat.map((it) => {
            const isTabThis = tabAktif === it.tingkat;
            const isUnlocked = it.tingkat <= tingkatTertinggi;
            const canUnlock = dapatDiminta.includes(it.tingkat);
            const terkunci = !isUnlocked && !canUnlock;

            return (
              <button
                key={it.tingkat}
                type="button"
                onClick={() => setTabAktif(it.tingkat)}
                className={cn(
                  'min-h-[48px] px-2 py-2 rounded-pill text-[15px] font-extrabold border-2 inline-flex items-center justify-center gap-1.5 tp-pressable tp-focus-ring',
                  isTabThis && 'bg-secondary text-bg border-secondary',
                  !isTabThis && !terkunci && 'bg-surface text-secondary border-secondary',
                  !isTabThis && terkunci && 'bg-disabled-bg text-disabled-text border-disabled-border'
                )}
              >
                {isUnlocked && <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />}
                {terkunci && <Lock className="w-4 h-4" aria-hidden="true" />}
                <span>Petunjuk {it.tingkat}</span>
              </button>
            );
          })}
        </div>

        {/* Panel putih di dalam kartu accentSoft (DESIGN.md 3.6) */}
        <div className="p-4 rounded-md bg-accent-soft border-2 border-secondary space-y-3">
          <div className="p-4 rounded-sm bg-surface border-2 border-secondary space-y-3">
            {sudahBuka && isiAktif ? (
              <div className="space-y-2">
                <p className="text-[14px] font-extrabold text-secondary">
                  {infoAktif.nama}
                </p>
                <p className="text-[16px] leading-[25px] font-semibold text-ink">
                  {isiAktif}
                </p>
              </div>
            ) : bisaDiminta ? (
              <div className="space-y-3">
                <p className="text-[16px] leading-[24px] font-semibold text-ink">
                  {infoAktif.deskripsi}
                </p>
                <Button
                  type="button"
                  variant="tersier"
                  size="ringkas"
                  disabled={loadingRequest}
                  onClick={() => onRequestPetunjuk(tabAktif)}
                  className="w-full"
                >
                  <span>
                    {loadingRequest
                      ? 'Membuka...'
                      : `Buka ${infoAktif.nama}`}
                  </span>
                </Button>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 text-disabled-text">
                <Lock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-[15px] font-extrabold text-ink">
                    {infoAktif.nama} belum terbuka
                  </p>
                  <p className="text-[14px] leading-[20px] font-bold text-ink-muted">
                    {infoAktif.alasanKunci}
                  </p>
                </div>
              </div>
            )}
          </div>
          {isTerkunci && (
            <p className="text-[14px] font-bold text-ink-muted">
              Memakai petunjuk hanya mengurangi XP bonus, tidak ada hukuman.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
