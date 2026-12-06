'use client';

import React, { useState } from 'react';
import { Lock, Sliders, Sparkles } from 'lucide-react';
import { tekanan } from '@/lib/engine/tekanan';
import { PresetObjectSVG, PresetType, hitungLebarKontak } from '@/components/PresetObjectSVG';

type Skenario = 'gaya_sama' | 'luas_sama';

interface PresetObjek {
  id: PresetType;
  label: string;
  luasCm2: number;
  keterangan: string;
}

const PRESET_OBJEK: PresetObjek[] = [
  { id: 'balok_uji', label: 'Balok Uji', luasCm2: 200, keterangan: 'Standar' },
  { id: 'ujung_paku', label: 'Ujung Paku', luasCm2: 50, keterangan: 'Sangat sempit' },
  { id: 'kepala_paku', label: 'Kepala Paku', luasCm2: 150, keterangan: 'Lebih lebar' },
  { id: 'kaki_ayam', label: 'Kaki Ayam', luasCm2: 75, keterangan: 'Ramping' },
  { id: 'kaki_bebek', label: 'Kaki Bebek', luasCm2: 350, keterangan: 'Berselaput' },
];

interface SimulasiGayaLuasProps {
  petunjukEksplorasi?: string;
}

export default function SimulasiGayaLuas({
  petunjukEksplorasi,
}: SimulasiGayaLuasProps) {
  const [skenario, setSkenario] = useState<Skenario>('gaya_sama');
  const [gayaN, setGayaN] = useState<number>(600);
  const [luasCm2, setLuasCm2] = useState<number>(200);
  const [presetTerpilih, setPresetTerpilih] = useState<PresetType>('balok_uji');

  // Nilai terkunci untuk masing-masing skenario
  const GAYA_KUNCI = 600;
  const LUAS_KUNCI = 100;

  // Tangani perpindahan skenario
  function gantiSkenario(baru: Skenario) {
    setSkenario(baru);
    if (baru === 'gaya_sama') {
      setGayaN(GAYA_KUNCI);
    } else {
      setLuasCm2(LUAS_KUNCI);
    }
  }

  // Terapkan preset objek sehari-hari (otomatis ke mode ubah luas jika sedang terkunci)
  function pilihPreset(preset: PresetObjek) {
    if (skenario === 'luas_sama') {
      setSkenario('gaya_sama');
      setGayaN(GAYA_KUNCI);
    }
    setPresetTerpilih(preset.id);
    setLuasCm2(preset.luasCm2);
  }

  // Ubah luas melalui slider tanpa mereset objek preset yang sedang dipilih
  function handleUbahLuas(nilaiBaru: number) {
    setLuasCm2(nilaiBaru);
  }

  // Hitung tekanan menggunakan fungsi murni
  const hasil = tekanan(gayaN, luasCm2);

  // Skala visual SVG lab (viewBox 0 0 350 214) - rasio 1:1 dengan PresetObjectSVG
  const xLumpurKiri = 10;
  const xLumpurKanan = 258;
  const pusatX = (xLumpurKiri + xLumpurKanan) / 2; // 134

  const lebarKontak = hitungLebarKontak(luasCm2);
  const xBalok = pusatX - lebarKontak / 2;
  const xKananBalok = pusatX + lebarKontak / 2;

  // Kedalaman amblas: 0 mm s.d. 40 mm (berdasarkan rentang tekanan normal 0 - 60.000 Pa)
  const rasioTekanan = Math.min(1, hasil.tekanan_Pa / 60000);
  const amblasMm = Math.round(rasioTekanan * 40);
  const amblasPx = amblasMm;

  const yAlas = 132;
  const yLumpurBawah = 198;

  // Ukuran & posisi PresetObjectSVG (140 x 95) tepat di tengah dan alasnya pas di yAlas
  const objWidth = 140;
  const objHeight = 95;
  const objX = pusatX - objWidth / 2;
  const objY = yAlas - 90;
  const yAtasObjek = objY + 10;

  // Ketebalan dan panjang panah gaya berdasarkan Gaya Tekan (F: 100 - 1200 N)
  const ketebalanPanah = 2.5 + ((gayaN - 100) / 1100) * 4.5;
  const panjangPanah = 14 + ((gayaN - 100) / 1100) * 10;

  // Deformasi path permukaan lumpur/pasir mengikuti lebarKontak objek
  const xLekukKiri = Math.max(xLumpurKiri + 4, xBalok - 12);
  const xLekukKanan = Math.min(xLumpurKanan - 4, xKananBalok + 12);
  const yDasarLekuk = yAlas + amblasPx;

  const pathLumpur =
    amblasPx > 0
      ? `M ${xLumpurKiri} ${yAlas} ` +
        `L ${xLekukKiri} ${yAlas} ` +
        `C ${xBalok - 4} ${yAlas}, ${xBalok - 2} ${yDasarLekuk}, ${xBalok + 3} ${yDasarLekuk} ` +
        `L ${xKananBalok - 3} ${yDasarLekuk} ` +
        `C ${xKananBalok + 2} ${yDasarLekuk}, ${xKananBalok + 4} ${yAlas}, ${xLekukKanan} ${yAlas} ` +
        `L ${xLumpurKanan} ${yAlas} ` +
        `L ${xLumpurKanan} ${yLumpurBawah} ` +
        `L ${xLumpurKiri} ${yLumpurBawah} Z`
      : `M ${xLumpurKiri} ${yAlas} L ${xLumpurKanan} ${yAlas} L ${xLumpurKanan} ${yLumpurBawah} L ${xLumpurKiri} ${yLumpurBawah} Z`;

  // Indikator Pressure Bar & Kategori Tekanan
  const persenGauge = Math.max(4, Math.min(100, Math.round((hasil.tekanan_Pa / 60000) * 100)));
  const kategoriTekanan =
    hasil.tekanan_Pa < 20000
      ? {
          label: 'Tekanan Kecil',
          badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        }
      : hasil.tekanan_Pa < 45000
      ? {
          label: 'Tekanan Sedang',
          badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
        }
      : {
          label: 'Tekanan Besar',
          badgeClass: 'bg-red-100 text-red-800 border-red-300',
        };

  // Persentase posisi thumb slider untuk fill track yang kontras
  const persenGaya = ((gayaN - 100) / (1200 - 100)) * 100;
  const persenLuas = ((luasCm2 - 50) / (500 - 50)) * 100;

  const presetAktif = PRESET_OBJEK.find((p) => p.luasCm2 === luasCm2);

  // Class slider agar track terlihat jelas, thumb >= 24px, & warna non-aktif netral saat terkunci
  const sliderClass =
    'w-full h-3 rounded-full appearance-none cursor-pointer border border-border ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ' +
    'disabled:opacity-80 disabled:cursor-not-allowed ' +
    '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 ' +
    '[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary ' +
    'disabled:[&::-webkit-slider-thumb]:bg-slate-400 ' +
    '[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white ' +
    '[&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:transition-transform ' +
    '[&::-webkit-slider-thumb]:active:scale-110 ' +
    '[&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:rounded-full ' +
    '[&::-moz-range-thumb]:bg-primary disabled:[&::-moz-range-thumb]:bg-slate-400 ' +
    '[&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white ' +
    '[&::-moz-range-thumb]:shadow-md';

  return (
    <div className="bg-card rounded-lg border border-border shadow-xs p-3.5 sm:p-5 space-y-4 max-w-md mx-auto">
      {/* Header Simulasi */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-muted text-foreground flex items-center justify-center font-bold border border-border">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground">Simulasi Gaya, Luas & Tekanan</h3>
            <p className="text-[11px] text-muted-foreground font-semibold">
              Konsep Tekanan: P = F / A
            </p>
          </div>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted text-foreground border border-border">
          Lab Virtual
        </span>
      </div>

      {/* Instruksi Misi Eksplorasi Spesifik per Modul Materi */}
      {petunjukEksplorasi && (
        <div className="p-3 rounded-md bg-secondary/10 border border-secondary/30 text-xs text-foreground leading-relaxed space-y-1">
          <p className="font-extrabold text-secondary text-[11px] uppercase tracking-wider">
            Misi Eksplorasi Lab Virtual
          </p>
          <p className="font-medium">{petunjukEksplorasi}</p>
        </div>
      )}

      {/* Tab Pemilihan Skenario */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-muted rounded-md border border-border">
        <button
          type="button"
          onClick={() => gantiSkenario('gaya_sama')}
          className={`py-2 px-2 text-xs font-bold rounded-md transition-all min-h-[44px] flex items-center justify-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            skenario === 'gaya_sama'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          1. Gaya Sama, Luas Beda
        </button>
        <button
          type="button"
          onClick={() => gantiSkenario('luas_sama')}
          className={`py-2 px-2 text-xs font-bold rounded-md transition-all min-h-[44px] flex items-center justify-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            skenario === 'luas_sama'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          2. Luas Sama, Gaya Beda
        </button>
      </div>

      {/* Preset Objek Sehari-hari */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold text-foreground">Pilih Preset Objek Sehari-hari:</span>
          {presetAktif && (
            <span className="text-muted-foreground font-semibold">
              {presetAktif.label} ({presetAktif.keterangan})
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_OBJEK.map((preset) => {
            const aktif = presetTerpilih === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => pilihPreset(preset)}
                className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold border transition-all min-h-[40px] flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  aktif
                    ? 'bg-secondary text-secondary-foreground border-secondary shadow-2xs'
                    : 'bg-background text-foreground border-border hover:bg-muted'
                }`}
              >
                <span>{preset.label}</span>
                <span className="opacity-75 text-[10px]">({preset.luasCm2})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Kartu Tunggal: Visualisasi Lab Virtual + Hasil Tekanan */}
      <div className="bg-card rounded-lg border border-border shadow-xs overflow-hidden">
        <div className="px-3 pt-2.5 pb-2 flex flex-col items-center">
          <svg
            viewBox="0 0 350 214"
            className="w-full h-auto max-w-[340px]"
            role="img"
            aria-label={`Simulasi tekanan: gaya ${hasil.gaya_formatted} Newton pada luas ${hasil.luas_cm2_formatted} sentimeter persegi menghasilkan kedalaman amblas ${amblasMm} milimeter`}
          >
            <defs>
              {/* Gradien Lapisan Lumpur/Pasir */}
              <linearGradient id="gradLumpurLab" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#D97706" />
                <stop offset="55%" stopColor="#B45309" />
                <stop offset="100%" stopColor="#78350F" />
              </linearGradient>
            </defs>

            {/* Garis referensi permukaan awal (0 mm) */}
            <line
              x1={xLumpurKiri}
              y1={yAlas}
              x2="270"
              y2={yAlas}
              stroke="#92400E"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              opacity="0.7"
            />

            {/* Grup bergerak vertikal mengikuti kedalaman amblas */}
            <g
              style={{
                transform: `translateY(${amblasPx}px)`,
                transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Panah Gaya Tekan (F) + Badge */}
              <g>
                <rect
                  x={pusatX - 46}
                  y={Math.max(4, yAtasObjek - panjangPanah - 19)}
                  width="92"
                  height="17"
                  rx="4"
                  fill="#FEE2E2"
                  stroke="#F87171"
                  strokeWidth="1"
                />
                <text
                  x={pusatX}
                  y={Math.max(4, yAtasObjek - panjangPanah - 19) + 12}
                  fill="#991B1B"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  F = {hasil.gaya_formatted} N
                </text>

                <line
                  x1={pusatX}
                  y1={Math.max(22, yAtasObjek - panjangPanah - 1)}
                  x2={pusatX}
                  y2={yAtasObjek - 4}
                  stroke="#DC2626"
                  strokeWidth={ketebalanPanah}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-width 200ms ease, y1 200ms ease' }}
                />
                <polygon
                  points={`${pusatX},${yAtasObjek + 2} ${pusatX - 6.5},${yAtasObjek - 6} ${pusatX + 6.5},${yAtasObjek - 6}`}
                  fill="#DC2626"
                />
              </g>

              {/* Bentuk Objek Dinamis Sesuai Preset (tepat di tengah & menempel di alas) */}
              <PresetObjectSVG
                preset={presetTerpilih}
                areaCm2={luasCm2}
                x={objX}
                y={objY}
                width={objWidth}
                height={objHeight}
              />
            </g>

            {/* Permukaan Lumpur/Pasir yang Terdeformasi */}
            <path
              d={pathLumpur}
              fill="url(#gradLumpurLab)"
              stroke="#78350F"
              strokeWidth="1.5"
              style={{ transition: 'd 280ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />

            {/* Tekstur butiran pasir/lumpur */}
            <g fill="#FEF3C7" opacity="0.35">
              <circle cx="32" cy="156" r="1.5" />
              <circle cx="60" cy="172" r="1.8" />
              <circle cx="108" cy="178" r="1.4" />
              <circle cx="172" cy="176" r="1.8" />
              <circle cx="218" cy="164" r="1.5" />
              <circle cx="240" cy="150" r="1.4" />
            </g>

            <text x="18" y="188" fill="#FEF3C7" fontSize="9.5" fontWeight="bold">
              Alas Lumpur / Pasir · A = {hasil.luas_cm2_formatted} cm²
            </text>

            {/* Garis penunjuk kedalaman ke penggaris */}
            {amblasMm > 0 && (
              <line
                x1={xKananBalok}
                y1={yDasarLekuk}
                x2="270"
                y2={yDasarLekuk}
                stroke="#DC2626"
                strokeWidth="1.2"
                strokeDasharray="2 2"
                style={{ transition: 'all 280ms ease' }}
              />
            )}

            {/* Skala Penggaris Kedalaman (0 mm - 40 mm) di sisi kanan dengan margin lega */}
            <g aria-label="Penggaris kedalaman amblas 0 sampai 40 milimeter">
              <rect
                x="270"
                y={yAlas - 4}
                width="56"
                height="49"
                rx="4"
                fill="#F8FAFC"
                stroke="#CBD5E1"
                strokeWidth="1"
              />
              <line x1="278" y1={yAlas} x2="278" y2={yAlas + 40} stroke="#334155" strokeWidth="1.5" />
              {[0, 10, 20, 30, 40].map((mm) => (
                <g key={mm}>
                  <line
                    x1="275"
                    y1={yAlas + mm}
                    x2={mm % 20 === 0 ? '283' : '281'}
                    y2={yAlas + mm}
                    stroke="#334155"
                    strokeWidth={mm % 20 === 0 ? '1.3' : '1'}
                  />
                  {mm % 20 === 0 && (
                    <text
                      x="286"
                      y={yAlas + mm + 3}
                      fill="#334155"
                      fontSize="8"
                      fontWeight="bold"
                    >
                      {mm} mm
                    </text>
                  )}
                </g>
              ))}

              {/* Penunjuk aktif kedalaman pada penggaris */}
              <polygon
                points={`271,${yDasarLekuk - 3.5} 277,${yDasarLekuk} 271,${yDasarLekuk + 3.5}`}
                fill="#DC2626"
                style={{ transition: 'all 280ms ease' }}
              />
            </g>

            {/* Pill badge kedalaman amblas di kanan bawah dengan margin lega */}
            <rect
              x="264"
              y="186"
              width="76"
              height="20"
              rx="10"
              fill="#F1F5F9"
              stroke="#CBD5E1"
              strokeWidth="1"
            />
            <text
              x="302"
              y="199"
              fill="#0F172A"
              fontSize="9"
              fontWeight="bold"
              textAnchor="middle"
            >
              Amblas: {amblasMm} mm
            </text>
          </svg>
        </div>

        {/* Indikator Hasil Tekanan (P) + Pressure Bar dalam satu kartu */}
        <div className="border-t border-slate-100 px-4 py-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold text-muted-foreground">
              Tekanan yang Dihasilkan (P):
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold text-foreground">
                {hasil.tekanan_Pa_formatted} Pa
              </span>
              {hasil.tekanan_kPa_formatted && (
                <span className="text-[11px] font-bold text-foreground bg-muted border border-border px-1.5 py-0.5 rounded-md">
                  ({hasil.tekanan_kPa_formatted} kPa)
                </span>
              )}
            </div>
          </div>

          {/* Gauge / Pressure Bar Warna dengan Penanda Posisi Bulat */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-muted-foreground">Level Tekanan:</span>
              <span
                className={`px-2 py-0.5 rounded-full font-extrabold border text-[10px] ${kategoriTekanan.badgeClass}`}
              >
                {kategoriTekanan.label}
              </span>
            </div>
            <div
              className="relative w-full h-3 rounded-full border border-border"
              style={{
                background:
                  'linear-gradient(90deg, #10B981 0%, #FACC15 45%, #F97316 75%, #EF4444 100%)',
              }}
              role="progressbar"
              aria-valuenow={persenGauge}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Indikator level tekanan: ${kategoriTekanan.label}`}
            >
              {/* Penanda posisi bulat putih berbingkai */}
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-2 border-slate-800 shadow-md transition-all duration-300"
                style={{ left: `${Math.max(4, Math.min(96, persenGauge))}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-medium text-muted-foreground">
              <span>Kecil</span>
              <span>Sedang</span>
              <span>Besar</span>
            </div>
          </div>
        </div>
      </div>

      {/* Kontrol Slider Interaktif (Kartu Putih Bersih & Serasi) */}
      <div className="space-y-4 bg-card p-3.5 sm:p-4 rounded-lg border border-border shadow-xs">
        {/* Slider 1: Gaya Tekan F */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="input-gaya" className="font-bold text-foreground flex items-center gap-1.5">
              <span>Gaya Tekan (F)</span>
              {skenario === 'gaya_sama' && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground font-semibold bg-muted border border-border px-1.5 py-0.5 rounded-md">
                  <Lock className="w-2.5 h-2.5" aria-hidden="true" /> Terkunci
                </span>
              )}
            </label>
            <span className="font-extrabold text-foreground text-sm">
              {hasil.gaya_formatted} N
            </span>
          </div>
          <div className="min-h-[44px] flex items-center">
            <input
              id="input-gaya"
              type="range"
              min="100"
              max="1200"
              step="50"
              value={gayaN}
              disabled={skenario === 'gaya_sama'}
              onChange={(e) => setGayaN(Number(e.target.value))}
              style={{
                background:
                  skenario === 'gaya_sama'
                    ? '#CBD5E1'
                    : `linear-gradient(to right, #FE4F2D 0%, #FE4F2D ${persenGaya}%, #CBD5E1 ${persenGaya}%, #CBD5E1 100%)`,
              }}
              className={sliderClass}
            />
          </div>
          <div className="flex justify-between text-[10px] font-medium text-muted-foreground -mt-1">
            <span>100 N</span>
            <span>600 N</span>
            <span>1.200 N</span>
          </div>
        </div>

        {/* Slider 2: Luas Bidang Sentuh A */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="input-luas" className="font-bold text-foreground flex items-center gap-1.5">
              <span>Luas Bidang Sentuh (A)</span>
              {skenario === 'luas_sama' && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground font-semibold bg-muted border border-border px-1.5 py-0.5 rounded-md">
                  <Lock className="w-2.5 h-2.5" aria-hidden="true" /> Terkunci
                </span>
              )}
            </label>
            <span className="font-extrabold text-foreground text-sm">
              {hasil.luas_cm2_formatted} cm² ({hasil.luas_m2_formatted} m²)
            </span>
          </div>
          <div className="min-h-[44px] flex items-center">
            <input
              id="input-luas"
              type="range"
              min="50"
              max="500"
              step="25"
              value={luasCm2}
              disabled={skenario === 'luas_sama'}
              onChange={(e) => handleUbahLuas(Number(e.target.value))}
              style={{
                background:
                  skenario === 'luas_sama'
                    ? '#CBD5E1'
                    : `linear-gradient(to right, #FE4F2D 0%, #FE4F2D ${persenLuas}%, #CBD5E1 ${persenLuas}%, #CBD5E1 100%)`,
              }}
              className={sliderClass}
            />
          </div>
          <div className="flex justify-between text-[10px] font-medium text-muted-foreground -mt-1">
            <span>50 cm²</span>
            <span>250 cm²</span>
            <span>500 cm²</span>
          </div>
        </div>
      </div>

      {/* Rangkuman Matematis & Pelurusan Miskonsepsi */}
      <div className="p-3 bg-muted border border-border rounded-md space-y-1.5 text-xs">
        <div className="flex items-center gap-1 text-foreground font-bold">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>Langkah Matematis (SI):</span>
        </div>
        <p className="font-mono text-[11px] text-foreground bg-card p-2.5 rounded-md border border-border leading-relaxed">
          A = {hasil.luas_cm2_formatted} cm² = {hasil.luas_m2_formatted} m²
          <br />
          P = F / A = {hasil.gaya_formatted} N / {hasil.luas_m2_formatted} m² ={' '}
          <strong>{hasil.tekanan_Pa_formatted} Pa</strong>
          {hasil.tekanan_kPa_formatted && ` (${hasil.tekanan_kPa_formatted} kPa)`}
        </p>

        <p className="text-[11px] text-foreground leading-relaxed font-normal">
          {skenario === 'gaya_sama' ? (
            <>
              <strong>Kesimpulan Skenario 1:</strong> Dengan gaya tekan yang sama ({GAYA_KUNCI} N), semakin{' '}
              <em>sempit/kecil</em> luas bidang sentuh, tekanan yang dihasilkan menjadi <em>semakin besar</em> dan
              balok amblas lebih dalam.
            </>
          ) : (
            <>
              <strong>Kesimpulan Skenario 2:</strong> Pada luas alas yang sama ({LUAS_KUNCI} cm²), semakin{' '}
              <em>besar</em> gaya tekan yang diberikan, tekanan yang dialami bidang sentuh akan menjadi{' '}
              <em>semakin besar</em> secara berbanding lurus.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
