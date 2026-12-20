'use client';

import React, { useEffect, useState } from 'react';
import { HelpCircle, Lock, X, Check, AlertTriangle } from 'lucide-react';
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
  jumlahSalah?: number;
}

export function PanelPetunjuk({
  isOpen,
  onClose,
  tingkatTertinggi,
  dapatDiminta = [],
  petunjukTerbuka = [],
  onRequestPetunjuk,
  loadingRequest = false,
  jumlahSalah = 0,
}: PanelPetunjukProps) {
  const [tabAktif, setTabAktif] = useState<number>(() => {
    return tingkatTertinggi > 0 ? tingkatTertinggi : 1;
  });
  const [konfirmasiT3, setKonfirmasiT3] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTabAktif(tingkatTertinggi > 0 ? tingkatTertinggi : 1);
    } else {
      setKonfirmasiT3(false);
    }
  }, [isOpen, tingkatTertinggi]);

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
      alasanKunci: 'Terbuka berurutan setelah Petunjuk 1 dibuka dan kamu minimal 1 kali mencoba menjawab.',
    },
    {
      tingkat: 3,
      nama: 'Petunjuk 3',
      deskripsi: 'Strategi lebih rinci untuk membantumu menemukan pola.',
      alasanKunci: 'Terbuka berurutan setelah Petunjuk 2 dibuka dan kamu minimal 1 kali mencoba menjawab.',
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
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/55"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] bg-card rounded-t-2xl border-t-2 border-x-2 border-border p-5 pb-7 space-y-4 max-h-[85dvh] overflow-y-auto overscroll-contain shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-petunjuk"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-muted text-foreground border-2 border-border flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="judul-petunjuk"
                className="text-[22px] leading-[28px] font-bold text-foreground"
              >
                Petunjuk Bertingkat
              </h3>
              <p className="text-[14px] leading-[20px] font-bold text-muted-foreground">
                Pakai petunjuk ini untuk membantumu berpikir.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel petunjuk"
            className="w-12 h-12 rounded-full bg-muted border-2 border-border text-foreground flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                onClick={() => {
                  setTabAktif(it.tingkat);
                  setKonfirmasiT3(false);
                }}
                className={cn(
                  'min-h-[48px] px-2 py-2 rounded-full text-[15px] font-extrabold border-2 inline-flex items-center justify-center gap-1.5',
                  isTabThis && 'bg-primary text-primary-foreground border-border',
                  !isTabThis && !terkunci && 'bg-card text-foreground border-border',
                  !isTabThis && terkunci && 'bg-muted text-muted-foreground border-border'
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
        <div className="p-4 rounded-md bg-muted border-2 border-border space-y-3">
          <div className="p-4 rounded-sm bg-card border-2 border-border space-y-3">
            {sudahBuka && isiAktif ? (
              <div className="space-y-3">
                <div className="space-y-2">
                  <p className="text-[14px] font-extrabold text-foreground">
                    {infoAktif.nama}
                  </p>
                  <p className="text-[16px] leading-[25px] font-semibold text-foreground">
                    {isiAktif}
                  </p>
                </div>
                {tabAktif < 3 && dapatDiminta.includes(tabAktif + 1) && (
                  <Button
                    type="button"
                    variant="tersier"
                    size="ringkas"
                    disabled={loadingRequest}
                    onClick={() => {
                      const nextT = tabAktif + 1;
                      setTabAktif(nextT);
                      setKonfirmasiT3(false);
                    }}
                    className="w-full"
                  >
                    <span>Minta Petunjuk {tabAktif + 1}</span>
                  </Button>
                )}
              </div>
            ) : bisaDiminta ? (
              <div className="space-y-3">
                <p className="text-[16px] leading-[24px] font-semibold text-foreground">
                  {infoAktif.deskripsi}
                </p>

                {tabAktif === 3 && (
                  <div className="p-3 rounded-sm bg-muted border-2 border-[#FE4F2D]/50 flex items-start gap-2 text-[13px] leading-[19px] font-bold text-foreground">
                    <AlertTriangle
                      className="w-4 h-4 text-[#FE4F2D] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      Perhatian: Jika kamu membuka Petunjuk 3 dan salah mencapai 3 kali,
                      aktivitas ini dicatat sebagai <strong>Dibantu</strong> (bukan Selesai
                      mandiri) di laporan guru.
                    </span>
                  </div>
                )}

                {tabAktif === 3 && konfirmasiT3 ? (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="nonaktif"
                      size="ringkas"
                      disabled={loadingRequest}
                      onClick={() => setKonfirmasiT3(false)}
                      className="flex-1"
                    >
                      Batal
                    </Button>
                    <Button
                      type="button"
                      variant="utama"
                      size="ringkas"
                      disabled={loadingRequest}
                      onClick={async () => {
                        await onRequestPetunjuk(3);
                        setKonfirmasiT3(false);
                      }}
                      className="flex-1"
                    >
                      {loadingRequest ? 'Membuka...' : 'Yakin, Buka Petunjuk 3'}
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="tersier"
                    size="ringkas"
                    disabled={loadingRequest}
                    onClick={() => {
                      if (tabAktif === 3) {
                        setKonfirmasiT3(true);
                      } else {
                        onRequestPetunjuk(tabAktif);
                      }
                    }}
                    className="w-full"
                  >
                    <span>
                      {loadingRequest
                        ? 'Membuka...'
                        : `Buka ${infoAktif.nama}`}
                    </span>
                  </Button>
                )}
              </div>
            ) : (
              <div className="flex items-start gap-2.5 text-muted-foreground">
                <Lock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-[15px] font-extrabold text-foreground">
                    {infoAktif.nama} belum terbuka
                  </p>
                  <p className="text-[14px] leading-[20px] font-bold text-muted-foreground">
                    {infoAktif.alasanKunci}
                  </p>
                </div>
              </div>
            )}
          </div>
          {isTerkunci && (
            <p className="text-[14px] font-bold text-muted-foreground">
              Menggunakan petunjuk hingga Petunjuk 3 dengan 3x salah akan mencatat aktivitas sebagai Dibantu (bukan Selesai mandiri).
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
