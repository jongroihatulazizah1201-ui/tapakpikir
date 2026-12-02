'use client';

import React from 'react';
import { PenandaItem } from './PenandaItem';

interface IsianAngkaProps {
  instruksi?: string;
  label?: string;
  satuanDikunci?: string | null;
  nilai: string;
  satuan: string;
  onChange: (val: { nilai: string; satuan: string }) => void;
  disabled?: boolean;
  detailItem?: Record<string, boolean> | null;
}

export function IsianAngka({
  instruksi,
  label = 'Nilai Tekanan',
  satuanDikunci,
  nilai = '',
  satuan = '',
  onChange,
  disabled = false,
  detailItem,
}: IsianAngkaProps) {
  const effectiveSatuan = satuanDikunci || satuan;

  function handleNilaiChange(e: React.ChangeEvent<HTMLInputElement>) {
    onChange({ nilai: e.target.value, satuan: effectiveSatuan });
  }

  function handleSatuanChange(e: React.ChangeEvent<HTMLInputElement>) {
    onChange({ nilai, satuan: e.target.value });
  }

  const nilaiTepat = detailItem ? detailItem.nilai_benar : undefined;
  const satuanTepat = detailItem ? detailItem.satuan_benar : undefined;

  return (
    <div className="space-y-4">
      {instruksi && (
        <p className="text-[16px] leading-[25px] text-neutral-900 font-semibold">
          {instruksi}
        </p>
      )}

      <div className="p-5 bg-white rounded-md border-2 border-neutral-300 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Kolom Angka (inputMode="decimal") */}
          <div className="sm:col-span-2 space-y-2">
            <label
              htmlFor="input-angka-nilai"
              className="block text-[16px] leading-[22px] font-extrabold text-neutral-900"
            >
              {label}
            </label>
            <input
              id="input-angka-nilai"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              disabled={disabled}
              value={nilai}
              onChange={handleNilaiChange}
              placeholder="Contoh: 20000 atau 0,02"
              className={`w-full min-h-[56px] px-4 rounded-sm border-2 text-[17px] font-bold text-neutral-900 transition-all ${
                nilaiTepat === false
                  ? 'border-neutral-900 bg-neutral-100'
                  : 'border-neutral-300 bg-white'
              }`}
            />
            {nilaiTepat !== undefined && (
              <div className="pt-1">
                <PenandaItem
                  tepat={nilaiTepat}
                  labelTepat="Angka benar!"
                  labelKeliru="Angka belum tepat"
                  size="sm"
                />
              </div>
            )}
          </div>

          {/* Kolom Satuan */}
          <div className="space-y-2">
            <label
              htmlFor="input-angka-satuan"
              className="block text-[16px] leading-[22px] font-extrabold text-neutral-900"
            >
              Satuan
            </label>
            <input
              id="input-angka-satuan"
              type="text"
              autoComplete="off"
              disabled={disabled || Boolean(satuanDikunci)}
              value={effectiveSatuan}
              onChange={handleSatuanChange}
              placeholder="Pa"
              className={`w-full min-h-[56px] px-4 rounded-sm border-2 text-[17px] font-bold text-neutral-900 uppercase transition-all ${
                satuanTepat === false
                  ? 'border-neutral-900 bg-neutral-100'
                  : 'border-neutral-300 bg-white'
              }`}
            />
            {satuanTepat !== undefined && (
              <div className="pt-1">
                <PenandaItem
                  tepat={satuanTepat}
                  labelTepat="Satuan benar!"
                  labelKeliru="Satuan belum tepat"
                  size="sm"
                />
              </div>
            )}
          </div>
        </div>

        <p className="text-[14px] leading-[20px] font-bold text-neutral-600">
          Kamu bisa pakai koma (,) atau titik (.). Contoh satuan: Pa, N/m2, atau Pascal.
        </p>
      </div>
    </div>
  );
}
