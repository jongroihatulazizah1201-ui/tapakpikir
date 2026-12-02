'use client';

import React, { useState } from 'react';
import { Lock, Sliders, ArrowDown, Sparkles } from 'lucide-react';
import { tekanan } from '@/lib/engine/tekanan';

type Skenario = 'gaya_sama' | 'luas_sama';

export default function SimulasiGayaLuas() {
  const [skenario, setSkenario] = useState<Skenario>('gaya_sama');
  const [gayaN, setGayaN] = useState<number>(600);
  const [luasCm2, setLuasCm2] = useState<number>(200);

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

  // Hitung tekanan menggunakan fungsi murni
  const hasil = tekanan(gayaN, luasCm2);

  // Perhitungan visual SVG balok
  // Luas A memengaruhi lebar balok (min 50px, max 180px)
  const lebarBalok = Math.max(50, Math.min(180, (luasCm2 / 500) * 180));
  const xBalok = (320 - lebarBalok) / 2;

  // Tekanan P memengaruhi kedalaman balok amblas (min 0px, max 35px)
  // Rentang tekanan normal: 2.000 s.d. 120.000 Pa
  const rasioTekanan = Math.min(1, hasil.tekanan_Pa / 60000);
  const amblasPx = Math.round(rasioTekanan * 35);
  const yAlas = 140;
  const tinggiBalok = 50;
  const yBalok = yAlas - tinggiBalok + amblasPx;

  return (
    <div className="bg-white rounded-2xl border border-neutral-300 shadow-xs p-4 sm:p-5 space-y-4 max-w-md mx-auto">
      {/* Header Simulasi */}
      <div className="flex items-center justify-between border-b border-neutral-300 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-600 flex items-center justify-center font-bold">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-neutral-900">Simulasi Gaya, Luas & Tekanan</h3>
            <p className="text-[11px] text-neutral-600 font-medium">Layar S-06 · Konsep $P = F / A$</p>
          </div>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-900 border border-neutral-300">
          Interaktif
        </span>
      </div>

      {/* Tab Pemilihan Skenario */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-neutral-100 rounded-xl">
        <button
          type="button"
          onClick={() => gantiSkenario('gaya_sama')}
          className={`py-2 px-2 text-xs font-bold rounded-lg transition-all min-h-[44px] flex items-center justify-center text-center ${
            skenario === 'gaya_sama'
              ? 'bg-neutral-900 text-white shadow-xs'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          1. Gaya Sama, Luas Beda
        </button>
        <button
          type="button"
          onClick={() => gantiSkenario('luas_sama')}
          className={`py-2 px-2 text-xs font-bold rounded-lg transition-all min-h-[44px] flex items-center justify-center text-center ${
            skenario === 'luas_sama'
              ? 'bg-neutral-900 text-white shadow-xs'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          2. Luas Sama, Gaya Beda
        </button>
      </div>

      {/* Visualisasi SVG Interaktif */}
      <div className="bg-neutral-100 rounded-xl p-3 border border-neutral-300 flex flex-col items-center">
        <svg
          viewBox="0 0 320 200"
          className="w-full h-auto max-w-[300px]"
          aria-label="Animasi balok di atas alas"
        >
          <defs>
            {/* Gradien Balok */}
            <linearGradient id="gradBalok" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            {/* Gradien Lapisan Pasir/Lumpur */}
            <linearGradient id="gradLumpur" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>

          {/* Garis batas permukaan tanah */}
          <rect x="10" y={yAlas} width="300" height="55" fill="url(#gradLumpur)" rx="4" />
          <line x1="10" y1={yAlas} x2="310" y2={yAlas} stroke="#78350F" strokeWidth="2" strokeDasharray="3 3" />
          <text x="20" y={yAlas + 42} fill="#FEF3C7" fontSize="10" fontWeight="bold">
            Permukaan Alas Uji (Lumpur/Pasir)
          </text>

          {/* Efek lekukan amblas saat balok menekan alas */}
          {amblasPx > 2 && (
            <path
              d={`M ${xBalok - 6} ${yAlas} Q ${xBalok} ${yAlas + amblasPx} ${xBalok + 4} ${yAlas + amblasPx} L ${xBalok + lebarBalok - 4} ${yAlas + amblasPx} Q ${xBalok + lebarBalok} ${yAlas + amblasPx} ${xBalok + lebarBalok + 6} ${yAlas} Z`}
              fill="#78350F"
              opacity="0.6"
            />
          )}

          {/* Panah Gaya Tekan (F) */}
          <g>
            <line
              x1="160"
              y1={Math.max(15, yBalok - 40)}
              x2="160"
              y2={yBalok - 6}
              stroke="#EF4444"
              strokeWidth="3.5"
            />
            <polygon
              points={`160,${yBalok - 2} 154,${yBalok - 14} 166,${yBalok - 14}`}
              fill="#EF4444"
            />
            <rect
              x="115"
              y={Math.max(8, yBalok - 46)}
              width="90"
              height="18"
              rx="4"
              fill="#FEE2E2"
              stroke="#FCA5A5"
            />
            <text
              x="160"
              y={Math.max(8, yBalok - 46) + 13}
              fill="#B91C1C"
              fontSize="10"
              fontWeight="bold"
              textAnchor="middle"
            >
              F = {hasil.gaya_formatted} N
            </text>
          </g>

          {/* Balok Penekan */}
          <rect
            x={xBalok}
            y={yBalok}
            width={lebarBalok}
            height={tinggiBalok}
            rx="6"
            fill="url(#gradBalok)"
            stroke="#1E40AF"
            strokeWidth="1.5"
          />

          {/* Teks Luas pada Balok */}
          <text
            x="160"
            y={yBalok + tinggiBalok / 2 + 4}
            fill="#FFFFFF"
            fontSize="10"
            fontWeight="bold"
            textAnchor="middle"
          >
            A = {hasil.luas_cm2_formatted} cm²
          </text>

          {/* Indikator amblas jika ada kedalaman */}
          {amblasPx > 0 && (
            <text
              x="300"
              y={yAlas + 20}
              fill="#FFF"
              fontSize="9"
              textAnchor="end"
              fontWeight="medium"
            >
              Kedalaman Amblas: {amblasPx} mm
            </text>
          )}
        </svg>

        {/* Indikator Status Tekanan */}
        <div className="w-full mt-2 pt-2 border-t border-neutral-300 flex items-center justify-between text-xs font-semibold">
          <span className="text-neutral-600">Tekanan yang Dihasilkan (P):</span>
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-extrabold text-neutral-900">
              {hasil.tekanan_Pa_formatted} Pa
            </span>
            {hasil.tekanan_kPa_formatted && (
              <span className="text-[11px] font-bold text-neutral-900 bg-neutral-100 px-1.5 py-0.5 rounded-md">
                ({hasil.tekanan_kPa_formatted} kPa)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Kontrol Slider Interaktif */}
      <div className="space-y-3 bg-neutral-100 p-3.5 rounded-xl border border-neutral-300">
        {/* Slider 1: Gaya Tekan F */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="input-gaya" className="font-bold text-neutral-900 flex items-center gap-1">
              Gaya Tekan (F)
              {skenario === 'gaya_sama' && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-neutral-900 font-semibold bg-neutral-100 px-1.5 py-0.2 rounded-md">
                  <Lock className="w-2.5 h-2.5" /> Terkunci
                </span>
              )}
            </label>
            <span className="font-extrabold text-neutral-600 font-mono text-sm">
              {hasil.gaya_formatted} N
            </span>
          </div>
          <input
            id="input-gaya"
            type="range"
            min="100"
            max="1200"
            step="50"
            value={gayaN}
            disabled={skenario === 'gaya_sama'}
            onChange={(e) => setGayaN(Number(e.target.value))}
            className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Slider 2: Luas Bidang Sentuh A */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="input-luas" className="font-bold text-neutral-900 flex items-center gap-1">
              Luas Bidang Sentuh (A)
              {skenario === 'luas_sama' && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-neutral-900 font-semibold bg-neutral-100 px-1.5 py-0.2 rounded-md">
                  <Lock className="w-2.5 h-2.5" /> Terkunci
                </span>
              )}
            </label>
            <span className="font-extrabold text-neutral-600 font-mono text-sm">
              {hasil.luas_cm2_formatted} cm² ({hasil.luas_m2_formatted} m²)
            </span>
          </div>
          <input
            id="input-luas"
            type="range"
            min="50"
            max="500"
            step="25"
            value={luasCm2}
            disabled={skenario === 'luas_sama'}
            onChange={(e) => setLuasCm2(Number(e.target.value))}
            className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
      </div>

      {/* Rangkuman Matematis & Pelurusan Miskonsepsi */}
      <div className="p-3 bg-neutral-100 border border-neutral-300 rounded-xl space-y-1.5 text-xs">
        <div className="flex items-center gap-1 text-neutral-900 font-bold">
          <Sparkles className="w-3.5 h-3.5 text-neutral-600" />
          <span>Langkah Matematis (SI):</span>
        </div>
        <p className="font-mono text-[11px] text-neutral-900 bg-white/80 p-2 rounded-lg border border-neutral-300">
          A = {hasil.luas_cm2_formatted} cm² = {hasil.luas_m2_formatted} m²
          <br />
          P = F / A = {hasil.gaya_formatted} N / {hasil.luas_m2_formatted} m² = <strong>{hasil.tekanan_Pa_formatted} Pa</strong>
          {hasil.tekanan_kPa_formatted && ` (${hasil.tekanan_kPa_formatted} kPa)`}
        </p>

        <p className="text-[11px] text-neutral-900 leading-relaxed font-normal">
          {skenario === 'gaya_sama' ? (
            <>
              <strong>Kesimpulan Skenario 1:</strong> Dengan gaya tekan yang sama ({GAYA_KUNCI} N), semakin <em>sempit/kecil</em> luas bidang sentuh, tekanan yang dihasilkan menjadi <em>semakin besar</em> dan balok amblas lebih dalam.
            </>
          ) : (
            <>
              <strong>Kesimpulan Skenario 2:</strong> Pada luas alas yang sama ({LUAS_KUNCI} cm²), semakin <em>besar</em> gaya tekan yang diberikan, tekanan yang dialami bidang sentuh akan menjadi <em>semakin besar</em> secara berbanding lurus.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
