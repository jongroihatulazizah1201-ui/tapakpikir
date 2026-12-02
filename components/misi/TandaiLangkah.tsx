'use client';

import React from 'react';
import { PenandaItem } from './PenandaItem';
import { AlertCircle } from 'lucide-react';

interface OpsiPerbaikan {
  id: string;
  teks: string;
}

interface LangkahItem {
  id: string;
  teks: string;
  perbaikan: OpsiPerbaikan[];
}

interface TandaiLangkahProps {
  soal?: string;
  langkah: LangkahItem[];
  hitungUlang?: {
    label: string;
    satuan_dikunci?: string | null;
  } | null;
  jawaban: {
    keliru: string[];
    perbaikan: Record<string, string>;
    hitung_ulang: { nilai: string; satuan: string };
  };
  onChange: (val: any) => void;
  disabled?: boolean;
  detailItem?: Record<string, boolean> | null;
}

export function TandaiLangkah({
  soal,
  langkah,
  hitungUlang,
  jawaban = { keliru: [], perbaikan: {}, hitung_ulang: { nilai: '', satuan: '' } },
  onChange,
  disabled = false,
  detailItem,
}: TandaiLangkahProps) {
  const keliruList = jawaban.keliru || [];
  const perbaikanMap = jawaban.perbaikan || {};
  const hitungUlangVal = jawaban.hitung_ulang || { nilai: '', satuan: '' };

  function handleToggleKeliru(langkahId: string) {
    if (disabled) return;
    const isKeliru = keliruList.includes(langkahId);
    let newKeliru: string[];
    const newPerbaikan = { ...perbaikanMap };

    if (isKeliru) {
      newKeliru = keliruList.filter((id) => id !== langkahId);
      delete newPerbaikan[langkahId];
    } else {
      newKeliru = [...keliruList, langkahId];
    }

    onChange({
      ...jawaban,
      keliru: newKeliru,
      perbaikan: newPerbaikan,
    });
  }

  function handlePilihPerbaikan(langkahId: string, perbaikanId: string) {
    if (disabled) return;
    onChange({
      ...jawaban,
      perbaikan: {
        ...perbaikanMap,
        [langkahId]: perbaikanId,
      },
    });
  }

  function handleHitungUlangChange(field: 'nilai' | 'satuan', val: string) {
    if (disabled) return;
    onChange({
      ...jawaban,
      hitung_ulang: {
        ...hitungUlangVal,
        [field]: val,
      },
    });
  }

  return (
    <div className="space-y-4">
      {soal && (
        <div className="p-3.5 bg-neutral-100 rounded-xl border border-neutral-300 text-xs sm:text-sm text-neutral-900 leading-relaxed font-medium">
          {soal}
        </div>
      )}

      {/* Daftar Langkah Pemeriksaan Debugging */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
          Pemeriksaan Langkah Penyelesaian:
        </h4>

        {langkah.map((l, idx) => {
          const isKeliru = keliruList.includes(l.id);
          const perbaikanTerpilih = perbaikanMap[l.id];
          const tepat = detailItem ? detailItem[l.id] : undefined;

          return (
            <div
              key={l.id}
              className={`p-3.5 rounded-xl border transition-all space-y-2.5 ${
                isKeliru
                  ? 'border-neutral-300 bg-neutral-100 shadow-xs'
                  : 'border-neutral-300 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 flex-1">
                  <span className="w-5 h-5 rounded-full bg-neutral-100 text-neutral-900 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5 border border-neutral-300">
                    {idx + 1}
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-neutral-900 leading-relaxed">
                    {l.teks}
                  </p>
                </div>

                {tepat !== undefined && (
                  <div className="flex-shrink-0">
                    <PenandaItem tepat={tepat} size="sm" />
                  </div>
                )}
              </div>

              {/* Tombol Tandai Keliru */}
              <div className="pt-1 flex items-center gap-2">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => handleToggleKeliru(l.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold min-h-[44px] flex items-center gap-1.5 transition-all ${
                    isKeliru
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{isKeliru ? 'Ditandai Keliru' : 'Tandai Sebagai Keliru'}</span>
                </button>
              </div>

              {/* Opsi Perbaikan (Jika ditandai keliru dan ada opsi perbaikan) */}
              {isKeliru && l.perbaikan && l.perbaikan.length > 0 && (
                <div className="pt-2 pl-3 border-l-2 border-neutral-300 space-y-2 animate-in fade-in">
                  <span className="text-[11px] font-bold text-neutral-900 block">
                    Pilih Perbaikan yang Tepat:
                  </span>
                  <div className="space-y-1.5">
                    {l.perbaikan.map((p) => {
                      const isSelected = perbaikanTerpilih === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => handlePilihPerbaikan(l.id, p.id)}
                          className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all min-h-[44px] flex items-center gap-2 ${
                            isSelected
                              ? 'bg-neutral-100 border-neutral-300 font-bold text-neutral-900 shadow-2xs'
                              : 'bg-white border-neutral-300 text-neutral-900 hover:bg-neutral-100'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full border text-[10px] flex items-center justify-center font-bold flex-shrink-0 ${
                              isSelected
                                ? 'bg-neutral-900 text-white border-neutral-300'
                                : 'border-neutral-300 bg-white'
                            }`}
                          >
                            {isSelected ? '✓' : ''}
                          </span>
                          <span>{p.teks}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bagian Hitung Ulang Hasil yang Benar */}
      {hitungUlang && (
        <div className="p-4 bg-white rounded-xl border border-neutral-300 shadow-xs space-y-3 pt-4">
          <label className="block text-xs font-bold text-neutral-900">
            {hitungUlang.label || 'Hitung Ulang Hasil Tekanan yang Benar:'}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2">
              <input
                type="text"
                inputMode="decimal"
                disabled={disabled}
                value={hitungUlangVal.nilai}
                onChange={(e) => handleHitungUlangChange('nilai', e.target.value)}
                placeholder="Nilai benar (contoh: 10000)"
                className="w-full px-3.5 py-3 rounded-xl border border-neutral-300 text-sm font-semibold text-neutral-900 placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-400 min-h-[44px] bg-neutral-100"
              />
            </div>
            <div>
              <input
                type="text"
                disabled={disabled || Boolean(hitungUlang.satuan_dikunci)}
                value={hitungUlang.satuan_dikunci || hitungUlangVal.satuan}
                onChange={(e) => handleHitungUlangChange('satuan', e.target.value)}
                placeholder="Satuan (Pa)"
                className="w-full px-3.5 py-3 rounded-xl border border-neutral-300 text-sm font-semibold text-neutral-900 placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-400 min-h-[44px] bg-neutral-100 uppercase"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
