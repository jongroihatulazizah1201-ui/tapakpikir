'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Sliders,
  Scale,
  Award,
  ChevronRight,
  Flame,
} from 'lucide-react';

/**
 * Frutiger Aero Interactive Learning Card & Multiple Choice Quiz
 * 
 * Strict Color Palette Tokens:
 * - Primary (Deep Purple): #3B0270
 * - Secondary (Electric Purple): #6F00FF
 * - Accent (Lavender Soft): #E9B3FB
 * - Background (Light Cream/Soft Tint): #FFF1F1
 */

interface PilihanKuis {
  id: string;
  teks: string;
  isBenar: boolean;
}

const PILIHAN_KUIS: PilihanKuis[] = [
  {
    id: 'A',
    teks: 'Memperkecil luas sol sepatu dan menambah muatan ransel agar pijakan lebih mantap.',
    isBenar: false,
  },
  {
    id: 'B',
    teks: 'Memperbesar luas bidang sol sepatu (seperti sepatu salju/sol lebar) agar tekanan ke tanah mengecil.',
    isBenar: true,
  },
  {
    id: 'C',
    teks: 'Menggunakan sepatu berhak runcing agar gaya tekan terpusat di satu titik tajam.',
    isBenar: false,
  },
  {
    id: 'D',
    teks: 'Melompat dengan satu kaki agar gaya gravitasi terdistribusi lebih cepat.',
    isBenar: false,
  },
];

export default function FrutigerKartuMateriKuis() {
  // State untuk Simulasi Interaktif Materi Tekanan
  const [gayaF, setGayaF] = useState<number>(300); // Newton (N)
  const [luasA, setLuasA] = useState<number>(150); // cm² (150 cm² = 0.015 m²)

  // State untuk Kuis
  const [pilihanDipilih, setPilihanDipilih] = useState<string | null>(null);
  const [sudahDiperiksa, setSudahDiperiksa] = useState<boolean>(false);
  const [modalFeedbackBuka, setModalFeedbackBuka] = useState<boolean>(false);

  // Perhitungan Tekanan Fisika: P = F / A
  // A dalam m²: luasA cm² / 10.000
  const luasM2 = Math.max(0.001, luasA / 10000);
  const tekananPascal = Math.round(gayaF / luasM2); // Pascal (N/m²)
  const kedalamanAmblas = Math.min(100, Math.round((tekananPascal / 200000) * 100)); // Persentase visual amblas

  function periksaJawaban() {
    if (!pilihanDipilih) return;
    setSudahDiperiksa(true);
    const dipilih = PILIHAN_KUIS.find((p) => p.id === pilihanDipilih);
    if (dipilih?.isBenar) {
      setModalFeedbackBuka(true);
    }
  }

  function resetKuis() {
    setPilihanDipilih(null);
    setSudahDiperiksa(false);
    setModalFeedbackBuka(false);
  }

  return (
    <div
      className="w-full max-w-xl mx-auto space-y-6 font-sans select-none"
      style={{
        fontFamily: "'Segoe UI', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
      }}
    >
      {/* ========================================================= */}
      {/* 1. KARTU MATERI INTERAKTIF: KONSEP RUMUS P = F / A        */}
      {/* ========================================================= */}
      <div className="relative rounded-3xl p-5 sm:p-7 bg-white/80 backdrop-blur-md border-2 border-white shadow-[0_16px_40px_rgba(59,2,112,0.1),inset_0_2px_4px_rgba(255,255,255,0.95)] overflow-hidden">
        {/* Top Specular Curved Gloss Cap */}
        <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-white/70 via-white/25 to-transparent rounded-t-3xl pointer-events-none" />

        {/* Ambient Subtle Sun Glow */}
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#E9B3FB]/30 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-5">
          {/* Header Kartu Materi */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#8A2BE2] via-[#6F00FF] to-[#3B0270] text-white flex items-center justify-center border border-white/80 shadow-[0_6px_16px_rgba(111,0,255,0.35)]">
                <BookOpen className="w-5 h-5 drop-shadow-xs" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#6F00FF] block">
                  Eksplorasi Konsep Fisika
                </span>
                <h3 className="text-base sm:text-lg font-black text-[#3B0270] tracking-tight">
                  Rumus Tekanan Zat Padat
                </h3>
              </div>
            </div>

            <div className="px-3 py-1 rounded-full bg-[#FFF1F1] border border-[#E9B3FB] text-xs font-black text-[#3B0270] shadow-xs">
              P = F / A
            </div>
          </div>

          {/* Kotak Formula Bergaya Kaca Glossy */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FFF1F1] via-white to-[#F5E8FF] border border-[#E9B3FB] shadow-xs text-center space-y-1">
            <div className="text-2xl sm:text-3xl font-black text-[#3B0270] tracking-wider">
              <span className="text-[#6F00FF]">P</span> = <span className="text-rose-600">F</span> / <span className="text-emerald-600">A</span>
            </div>
            <p className="text-[11px] font-semibold text-[#3B0270]/80">
              <strong>P</strong> (Tekanan dalam N/m² atau Pascal) • <strong>F</strong> (Gaya Tekan dalam N) • <strong>A</strong> (Luas Bidang dalam m²)
            </p>
          </div>

          {/* Lab Simulasi Interaktif Cepat (Sliders) */}
          <div className="space-y-4 pt-1 bg-white/60 p-4 rounded-2xl border border-white/80 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#3B0270] flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-[#6F00FF]" />
                Uji Interaktif: Geser Besaran Gaya & Luas
              </span>
              <span className="text-[10px] text-[#6F00FF] font-bold bg-[#FFF1F1] px-2 py-0.5 rounded-full border border-[#E9B3FB]">
                Simulasi
              </span>
            </div>

            {/* Slider 1: Gaya Tekan F */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-[#3B0270]">
                <span>Gaya Tekan (F): Berat Beban</span>
                <span className="text-[#6F00FF] font-black">{gayaF} Newton</span>
              </div>
              <input
                type="range"
                min="100"
                max="600"
                step="50"
                value={gayaF}
                onChange={(e) => setGayaF(Number(e.target.value))}
                className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#6F00FF]"
              />
            </div>

            {/* Slider 2: Luas Bidang Sentuh A */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-[#3B0270]">
                <span>Luas Bidang Sentuh Sol (A)</span>
                <span className="text-emerald-700 font-black">{luasA} cm²</span>
              </div>
              <input
                type="range"
                min="15"
                max="300"
                step="15"
                value={luasA}
                onChange={(e) => setLuasA(Number(e.target.value))}
                className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-semibold px-0.5">
                <span>15 cm² (Hak Runcing)</span>
                <span>150 cm² (Sepatu Datar)</span>
                <span>300 cm² (Sepatu Salju)</span>
              </div>
            </div>

            {/* Kotak Hasil Perhitungan Tekanan Real-time */}
            <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-[#3B0270] via-[#5200A3] to-[#6F00FF] text-white flex items-center justify-between shadow-[0_8px_20px_rgba(59,2,112,0.25)] border border-white/60 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent pointer-events-none" />
              
              <div className="relative z-10">
                <span className="text-[10px] font-bold text-[#E9B3FB] uppercase tracking-wider block">
                  Hasil Tekanan (P)
                </span>
                <span className="text-xl sm:text-2xl font-black text-white">
                  {tekananPascal.toLocaleString()} <span className="text-xs font-bold text-[#E9B3FB]">Pa</span>
                </span>
              </div>

              {/* Bar Indikator Kedalaman Amblas */}
              <div className="relative z-10 text-right space-y-1">
                <span className="text-[10px] font-bold text-white/90 block">
                  Tingkat Amblas: {kedalamanAmblas > 60 ? '⚠️ Dalam' : kedalamanAmblas > 30 ? 'Sedang' : '✅ Aman'}
                </span>
                <div className="w-24 bg-white/20 h-2 rounded-full overflow-hidden border border-white/40">
                  <div
                    className={`h-full transition-all duration-300 rounded-full ${
                      kedalamanAmblas > 60 ? 'bg-rose-400' : kedalamanAmblas > 30 ? 'bg-amber-300' : 'bg-emerald-300'
                    }`}
                    style={{ width: `${kedalamanAmblas}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. KUIS PILIHAN GANDA BERGAYA GLOSSY FRUTIGER AERO         */}
      {/* ========================================================= */}
      <div className="relative rounded-3xl p-5 sm:p-7 bg-white/80 backdrop-blur-md border-2 border-white shadow-[0_16px_40px_rgba(59,2,112,0.1),inset_0_2px_4px_rgba(255,255,255,0.95)] overflow-hidden">
        {/* Top Gloss Cap */}
        <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-white/70 via-white/25 to-transparent rounded-t-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          {/* Header Kuis */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 text-white flex items-center justify-center border border-white/80 shadow-[0_6px_16px_rgba(245,158,11,0.35)]">
                <HelpCircle className="w-5 h-5 drop-shadow-xs" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#6F00FF] block">
                  Tantangan Soal #1
                </span>
                <h3 className="text-base sm:text-lg font-black text-[#3B0270] tracking-tight">
                  Uji Pemahaman: Misteri Amblas di Lumpur
                </h3>
              </div>
            </div>

            <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-[#FFF1F1] text-[#3B0270] border border-[#E9B3FB]">
              +50 XP
            </span>
          </div>

          {/* Pertanyaan Soal */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-white via-[#FFF1F1] to-[#F5E8FF] border border-[#E9B3FB] shadow-xs">
            <p className="text-xs sm:text-sm font-bold text-[#3B0270] leading-relaxed">
              Kamu sedang menjelajahi tanah gambut basah di Pulau Misteri. Agar sepatumu <strong>TIDAK mudah amblas</strong> ke dalam tanah berlumpur, strategi manakah yang paling tepat berdasarkan konsep fisika $P = F / A$?
            </p>
          </div>

          {/* 4 Pilihan Jawaban dengan Glossy Cap Buttons */}
          <div className="space-y-2.5 pt-1">
            {PILIHAN_KUIS.map((pilihan) => {
              const isSelected = pilihanDipilih === pilihan.id;
              const isChecking = sudahDiperiksa;
              let borderClass = 'border-white/90 hover:border-[#6F00FF]/50';
              let bgStyle = 'linear-gradient(180deg, #FFFFFF 0%, #FFF5F5 60%, #F5E8FF 100%)';

              if (isSelected) {
                borderClass = 'border-white ring-4 ring-[#E9B3FB] shadow-[0_8px_20px_rgba(111,0,255,0.25)]';
                bgStyle = 'linear-gradient(180deg, #E9B3FB/40 0%, #D8B4FE/30 60%, #C084FC/25 100%)';
              }

              if (isChecking && isSelected) {
                if (pilihan.isBenar) {
                  borderClass = 'border-emerald-300 ring-4 ring-emerald-300 bg-emerald-50';
                  bgStyle = 'linear-gradient(180deg, #ECFDF5 0%, #D1FAE5 100%)';
                } else {
                  borderClass = 'border-rose-300 ring-4 ring-rose-200 bg-rose-50';
                  bgStyle = 'linear-gradient(180deg, #FFF1F2 0%, #FFE4E6 100%)';
                }
              }

              return (
                <button
                  key={pilihan.id}
                  onClick={() => {
                    if (!sudahDiperiksa) {
                      setPilihanDipilih(pilihan.id);
                    }
                  }}
                  className={`group relative w-full text-left p-3.5 sm:p-4 rounded-2xl transition-all duration-200 ease-out active:scale-[0.99] flex items-start gap-3.5 border-2 shadow-xs overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9B3FB] ${borderClass}`}
                  style={{ background: bgStyle }}
                >
                  {/* Top Half Curved Gloss Cap */}
                  <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/70 via-white/20 to-transparent rounded-t-2xl pointer-events-none" />

                  {/* Diagonal Sheen Sweep on Hover */}
                  <div className="absolute -inset-full w-[200%] h-[200%] bg-gradient-to-r from-transparent via-white/40 to-transparent -rotate-45 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out pointer-events-none motion-reduce:hidden" />

                  {/* Badge Huruf Pilihan (A, B, C, D) */}
                  <div
                    className={`relative z-10 w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs flex-shrink-0 transition-colors shadow-xs ${
                      isSelected
                        ? 'bg-[#6F00FF] text-white'
                        : 'bg-white text-[#3B0270] border border-[#E9B3FB]'
                    }`}
                  >
                    {pilihan.id}
                  </div>

                  {/* Teks Pilihan */}
                  <div className="relative z-10 flex-1 pt-0.5">
                    <p className="text-xs sm:text-sm font-semibold text-[#3B0270] leading-snug">
                      {pilihan.teks}
                    </p>
                  </div>

                  {/* Ikon Status jika sudah diperiksa */}
                  {isChecking && isSelected && (
                    <div className="relative z-10 flex-shrink-0 pt-0.5">
                      {pilihan.isBenar ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600" />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tombol Periksa Jawaban / Reset */}
          <div className="pt-3 flex items-center gap-3">
            {!sudahDiperiksa ? (
              <button
                onClick={periksaJawaban}
                disabled={!pilihanDipilih}
                className={`group relative flex-1 py-3.5 px-6 rounded-2xl font-black text-sm text-white transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 overflow-hidden border border-white/80 ${
                  pilihanDipilih
                    ? 'shadow-[0_8px_20px_rgba(111,0,255,0.4)] hover:shadow-[0_10px_24px_rgba(111,0,255,0.5)] cursor-pointer'
                    : 'opacity-50 cursor-not-allowed shadow-none'
                }`}
                style={{
                  background: 'linear-gradient(180deg, #8A2BE2 0%, #6F00FF 55%, #3B0270 100%)',
                }}
              >
                {/* Curved Gloss Cap */}
                <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/60 to-transparent rounded-t-2xl pointer-events-none" />

                {/* Hover Sheen Sweep */}
                <div className="absolute -inset-full w-[200%] h-[200%] bg-gradient-to-r from-transparent via-white/50 to-transparent -rotate-45 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out pointer-events-none motion-reduce:hidden" />

                <Sparkles className="w-4 h-4 relative z-10 text-[#E9B3FB]" />
                <span className="relative z-10 tracking-wide">Periksa Jawaban</span>
                <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <button
                onClick={resetKuis}
                className="w-full py-3.5 px-6 rounded-2xl font-black text-sm text-[#3B0270] bg-white hover:bg-slate-50 border-2 border-[#E9B3FB] shadow-xs transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4 text-[#6F00FF]" />
                <span>Ulangi Soal Tantangan</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. POP-UP FEEDBACK CELEBRATION (Saat Siswa Menjawab Benar) */}
      {/* ========================================================= */}
      {modalFeedbackBuka && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-md rounded-3xl p-6 sm:p-7 bg-white/95 border-2 border-white shadow-[0_24px_60px_rgba(111,0,255,0.35)] overflow-hidden text-center space-y-4 animate-in zoom-in-95 duration-200"
            style={{
              background: 'linear-gradient(180deg, #FFFFFF 0%, #FFF1F1 50%, #F5E8FF 100%)',
            }}
          >
            {/* Top Gloss Cap */}
            <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-white/90 via-white/30 to-transparent rounded-t-3xl pointer-events-none" />

            {/* Sparkle Confetti Orbs */}
            <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-[#E9B3FB]/40 blur-xl pointer-events-none" />
            <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-[#6F00FF]/20 blur-xl pointer-events-none" />

            {/* Badge Bintang Pemenang */}
            <div className="relative z-10 mx-auto w-16 h-16 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 text-white flex items-center justify-center border-2 border-white shadow-[0_8px_20px_rgba(245,158,11,0.4)]">
              <Award className="w-9 h-9 drop-shadow-sm animate-bounce" />
            </div>

            <div className="relative z-10 space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 border border-emerald-200 px-3 py-0.5 rounded-full inline-block">
                Tepat Sekali! 🎉
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-[#3B0270] tracking-tight">
                Jawaban Kamu 100% Benar!
              </h3>
            </div>

            {/* Penjelasan Konseptual Ilmiah */}
            <div className="relative z-10 p-4 rounded-2xl bg-white/80 border border-[#E9B3FB] text-left text-xs sm:text-sm font-medium text-[#3B0270] leading-relaxed shadow-xs">
              <p>
                Berdasarkan persamaan <strong>P = F / A</strong>, besarnya tekanan (P) berbanding terbalik dengan luas bidang tekan (A).
              </p>
              <p className="mt-2 text-[#6F00FF] font-bold">
                💡 Solusi CT: Dengan memakai sepatu bersol lebar (A besar), tekanan ke tanah gambut menjadi kecil sehingga kamu tidak amblas ke dalam lumpur!
              </p>
            </div>

            {/* Hadiah Poin Gamifikasi */}
            <div className="relative z-10 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF1F1] border border-[#E9B3FB] text-xs font-black text-[#6F00FF]">
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>+50 XP Permata Ditambahkan!</span>
            </div>

            {/* Tombol Lanjut Petualangan */}
            <div className="relative z-10 pt-2">
              <button
                onClick={() => setModalFeedbackBuka(false)}
                className="group relative w-full py-3.5 px-6 rounded-2xl font-black text-sm text-white transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 overflow-hidden border border-white/80 shadow-[0_8px_20px_rgba(111,0,255,0.35)]"
                style={{
                  background: 'linear-gradient(180deg, #8A2BE2 0%, #6F00FF 55%, #3B0270 100%)',
                }}
              >
                <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/60 to-transparent rounded-t-2xl pointer-events-none" />
                <span className="relative z-10">Lanjut Menuju Misi 1</span>
                <ChevronRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

