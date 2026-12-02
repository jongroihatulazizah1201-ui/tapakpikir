'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Compass,
  Sparkles,
  BookOpen,
  Target,
  Trophy,
  Check,
  Lock,
  ArrowRight,
  Flame,
  Gem,
  Heart,
  Sliders,
  Scale,
  Award,
  Layers,
  ChevronRight,
  Volume2,
  VolumeX,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import MaskotPiki from './MaskotPiki';

/**
 * Modern Minimalist Piece — Tapak Pikir (Tekanan Zat Padat)
 * 
 * Defining Signals:
 * - Color Palette:
 *   - Deep Dark Purple: #3B0270 (Primary contrast, headings, structural borders)
 *   - Electric Violet: #6F00FF (Interactive elements, buttons, active highlights)
 *   - Soft Lilac: #E9B3FB (Translucent panels, badges, glowing accents)
 *   - Pale Pastel Pink: #FFF1F1 (Clean ambient background & surface tones)
 * - Surface & Material:
 *   - Glossy translucent surfaces with curved specular highlights & gloss caps
 *   - Smooth glassmorphism panels with high backdrop-blur
 *   - Soft layered gradients transitioning between purple and pastel pink
 * - Typography:
 *   - Clean humanist & modern sans-serif type in high contrast (> 4.5:1, up to 14:1)
 * - Supporting elements:
 *   - Subtle ambient glow, soft bokeh / light gradients, smooth shadow depths
 *   - Futuristic yet cozy, clean modern layout structures, visible focus states
 */
export default function ModernMinimalistPiece() {
  const [activeTab, setActiveTab] = useState<'simulasi' | 'misi' | 'kuis'>('simulasi');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // State Simulasi Tekanan Fisika P = F / A
  const [gayaF, setGayaF] = useState<number>(360); // Newton (N)
  const [luasA, setLuasA] = useState<number>(120); // cm²
  
  // Perhitungan Tekanan: P = F / (A / 10000 m²)
  const luasM2 = Math.max(0.001, luasA / 10000);
  const tekananPascal = Math.round(gayaF / luasM2);
  const rasioTekanan = Math.min(100, Math.round((tekananPascal / 150000) * 100));

  // State Mini Kuis Cepat
  const [jawabanKuis, setJawabanKuis] = useState<string | null>(null);

  return (
    <section
      aria-label="Modern Minimalist Showcase: Tekanan Zat Padat"
      className="relative w-full max-w-4xl mx-auto rounded-3xl overflow-hidden border border-white/90 shadow-[0_24px_70px_rgba(59,2,112,0.12)] select-none transition-all duration-300 font-sans"
      style={{
        background: 'linear-gradient(155deg, #FFF1F1 0%, #FDF4FC 25%, #F7E4FA 55%, #F2D2F9 85%, #FFF1F1 100%)',
        fontFamily: "'Plus Jakarta Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
      }}
    >
      {/* ========================================================= */}
      {/* 1. AMBIENT GLOW & SOFT BOKEH LIGHT GRADIENTS              */}
      {/* ========================================================= */}

      {/* Top-Right Diffuse Ambient Glow */}
      <div className="absolute -top-20 -right-20 w-96 h-96 pointer-events-none overflow-hidden opacity-60">
        <div
          className="w-full h-full rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(233,179,251,0.7) 0%, rgba(111,0,255,0.15) 50%, transparent 75%)',
          }}
        />
      </div>

      {/* Bottom-Left Diffuse Soft Violet Aura */}
      <div className="absolute -bottom-24 -left-24 w-88 h-88 pointer-events-none overflow-hidden opacity-40">
        <div
          className="w-full h-full rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(111,0,255,0.2) 0%, rgba(233,179,251,0.4) 45%, transparent 75%)',
          }}
        />
      </div>

      {/* Subtle Floating Bokeh Orbs */}
      <div className="absolute top-20 left-16 w-24 h-24 rounded-full bg-[#E9B3FB]/25 blur-xl pointer-events-none motion-safe:animate-pulse" />
      <div className="absolute top-44 right-32 w-16 h-16 rounded-full bg-white/60 blur-md pointer-events-none" />
      <div className="absolute bottom-36 left-1/3 w-20 h-20 rounded-full bg-[#6F00FF]/10 blur-xl pointer-events-none" />

      {/* ========================================================= */}
      {/* 2. TOP BRAND & STATUS BAR                                  */}
      {/* ========================================================= */}
      <div className="relative z-20 p-5 sm:p-7 space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-3.5">
            {/* Glossy Translucent Logo Capsule */}
            <div className="relative w-13 h-13 rounded-2xl p-2 bg-gradient-to-b from-white/95 via-white/80 to-[#E9B3FB]/40 border-2 border-white shadow-[0_8px_20px_rgba(59,2,112,0.12),inset_0_2px_4px_rgba(255,255,255,0.95)] flex items-center justify-center overflow-hidden flex-shrink-0">
              {/* Curved Specular Gloss Highlight */}
              <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/90 to-transparent rounded-t-xl pointer-events-none" />
              <img
                src="/images/logo-blue-sm.png"
                alt="Tapak Pikir Logo"
                className="w-8 h-8 object-contain relative z-10 drop-shadow-xs"
              />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/70 border border-[#E9B3FB] shadow-xs mb-0.5 backdrop-blur-sm">
                <Sparkles className="w-3 h-3 text-[#6F00FF]" />
                <span className="text-[10px] font-black uppercase tracking-wider text-[#3B0270]">
                  Modern Minimalist Edition
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-[#3B0270] tracking-tight">
                Tapak Pikir: Tekanan Zat Padat
              </h1>
              <p className="text-xs font-semibold text-[#3B0270]/75">
                Problem-Based Learning & Scaffolding Computational Thinking
              </p>
            </div>
          </div>

          {/* Quick Stats & Audio Toggle Pill */}
          <div className="inline-flex items-center gap-3 bg-white/75 backdrop-blur-md border border-white/90 rounded-2xl px-4 py-2 shadow-[0_6px_20px_rgba(59,2,112,0.06),inset_0_1px_2px_rgba(255,255,255,0.9)] self-start sm:self-auto">
            <div className="flex items-center gap-1.5 text-xs font-black text-orange-600">
              <Flame className="w-4 h-4 fill-orange-500 text-orange-600" />
              <span>3 Hari</span>
            </div>
            <div className="w-px h-3.5 bg-[#E9B3FB]" />
            <div className="flex items-center gap-1.5 text-xs font-black text-[#6F00FF]">
              <Gem className="w-4 h-4 fill-[#E9B3FB] text-[#6F00FF]" />
              <span>320 XP</span>
            </div>
            <div className="w-px h-3.5 bg-[#E9B3FB]" />
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1 rounded-lg text-[#3B0270]/70 hover:text-[#6F00FF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F00FF]"
              title={soundEnabled ? 'Matikan Suara' : 'Aktifkan Suara'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#6F00FF]" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>
          </div>
        </header>

        {/* ========================================================= */}
        {/* 3. HERO GLOSSY GLASSMORPHISM PANEL (The Main Canvas)     */}
        {/* ========================================================= */}
        <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-white/90 via-white/75 to-[#E9B3FB]/20 backdrop-blur-xl border-2 border-white/90 shadow-[0_16px_45px_rgba(59,2,112,0.09),inset_0_2px_4px_rgba(255,255,255,0.95)] overflow-hidden">
          {/* Specular Curved Gloss Cap Across Top Half */}
          <div
            className="absolute top-0 left-0 right-0 h-28 pointer-events-none rounded-t-3xl"
            style={{
              background: 'linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.3) 45%, rgba(255,255,255,0) 100%)',
            }}
          />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Left Content Column */}
            <div className="space-y-4 max-w-lg">
              <div className="inline-flex items-center gap-2 bg-[#FFF1F1] border border-[#E9B3FB] rounded-full px-3.5 py-1 text-xs font-black text-[#6F00FF] shadow-xs">
                <Compass className="w-3.5 h-3.5 text-[#6F00FF]" />
                <span>Simulasi Interaktif & Penyelidikan Sains</span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#3B0270] leading-tight tracking-tight">
                  Pahami Tekanan Lewat Sentuhan Nyata
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#3B0270]/80 mt-2 leading-relaxed bg-white/50 p-3.5 rounded-2xl border border-white/80 shadow-xs">
                  Bersama <strong>Piki si Penjelajah</strong>, amati bagaimana perubahan <em>Gaya Tekan (F)</em> dan <em>Luas Permukaan (A)</em> mengubah besarnya tekanan secara langsung pada lumpur dan salju.
                </p>
              </div>

              {/* Action Buttons with Specular Highlights */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {/* Primary CTA (Electric Violet 3D Glossy) */}
                <Link
                  href="/beranda"
                  className="group relative inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl font-black text-sm text-white shadow-[0_10px_24px_rgba(111,0,255,0.35),inset_0_2px_4px_rgba(255,255,255,0.7)] border border-white/80 transition-all duration-200 active:scale-95 hover:scale-[1.02] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F00FF] focus-visible:ring-offset-2"
                  style={{
                    background: 'linear-gradient(180deg, #8A2BE2 0%, #6F00FF 55%, #3B0270 100%)',
                  }}
                >
                  {/* Top Gloss Cap */}
                  <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/45 to-transparent rounded-t-2xl pointer-events-none" />

                  {/* Diagonal Sheen Sweep on Hover */}
                  <div className="absolute -inset-full w-[200%] h-[200%] bg-gradient-to-r from-transparent via-white/35 to-transparent -rotate-45 -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none motion-reduce:hidden" />

                  <Compass className="w-4 h-4 relative z-10" />
                  <span className="relative z-10 tracking-wide">Mulai Petualangan</span>
                  <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
                </Link>

                {/* Secondary CTA (Soft Lilac Frosted Glass) */}
                <button
                  type="button"
                  onClick={() => setActiveTab('simulasi')}
                  className="group relative inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl font-black text-sm text-[#3B0270] bg-white/75 hover:bg-white border-2 border-white shadow-[0_6px_18px_rgba(59,2,112,0.07),inset_0_1px_2px_rgba(255,255,255,0.95)] transition-all duration-200 active:scale-95 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6F00FF] focus-visible:ring-offset-2"
                >
                  <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/80 to-transparent rounded-t-2xl pointer-events-none" />
                  <Sliders className="w-4 h-4 text-[#6F00FF] relative z-10" />
                  <span className="relative z-10">Uji Parameter Rumus</span>
                </button>
              </div>
            </div>

            {/* Right Mascot Showcase with Glowing Lilac Orbed Pedestal */}
            <div className="relative flex-shrink-0 flex flex-col items-center">
              {/* Outer Ambient Glow Ring */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#6F00FF]/25 via-[#E9B3FB]/40 to-transparent blur-xl pointer-events-none motion-safe:animate-pulse" />

              {/* Glossy Pedestal */}
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-gradient-to-b from-white/90 via-[#F7E4FA]/60 to-[#E9B3FB]/30 border-2 border-white shadow-[0_16px_36px_rgba(59,2,112,0.12),inset_0_3px_6px_rgba(255,255,255,0.95)] flex items-center justify-center overflow-hidden">
                {/* Specular Highlight Arc on Pedestal */}
                <div className="absolute top-2 left-6 right-6 h-12 rounded-t-full bg-gradient-to-b from-white/90 via-white/40 to-transparent pointer-events-none" />

                {/* Mascot Image */}
                <div className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center drop-shadow-[0_12px_24px_rgba(59,2,112,0.22)] motion-safe:animate-[bounce_4s_ease-in-out_infinite]">
                  <MaskotPiki pose="depan" size="xl" className="w-full h-full" />
                </div>
              </div>

              {/* Interactive Speech Bubble */}
              <div className="relative -mt-4 z-20 max-w-xs bg-white/95 backdrop-blur-md px-4 py-2 rounded-2xl border-2 border-[#E9B3FB] shadow-[0_8px_20px_rgba(59,2,112,0.1)] text-center">
                <p className="text-[11px] font-black text-[#3B0270] leading-snug">
                  &ldquo;Makin sempit bidang sentuh <span className="text-[#6F00FF]">A</span>, makin tajam tekanan <span className="text-[#6F00FF]">P</span> yang dihasilkan!&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 4. GLOSSY TAB SELECTOR & INTERACTIVE VIEWS               */}
        {/* ========================================================= */}
        <div className="space-y-4">
          {/* Tab Switcher Pills */}
          <div className="flex items-center justify-center sm:justify-start gap-2 p-1.5 rounded-2xl bg-white/70 backdrop-blur-md border border-white shadow-xs max-w-md mx-auto sm:mx-0">
            <button
              type="button"
              onClick={() => setActiveTab('simulasi')}
              className={`relative flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'simulasi'
                  ? 'bg-gradient-to-b from-[#8A2BE2] via-[#6F00FF] to-[#3B0270] text-white shadow-[0_4px_12px_rgba(111,0,255,0.3)]'
                  : 'text-[#3B0270] hover:bg-white/60'
              }`}
            >
              {activeTab === 'simulasi' && (
                <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl pointer-events-none" />
              )}
              <Sliders className="w-3.5 h-3.5" />
              <span>Lab Tekanan P = F/A</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('misi')}
              className={`relative flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'misi'
                  ? 'bg-gradient-to-b from-[#8A2BE2] via-[#6F00FF] to-[#3B0270] text-white shadow-[0_4px_12px_rgba(111,0,255,0.3)]'
                  : 'text-[#3B0270] hover:bg-white/60'
              }`}
            >
              {activeTab === 'misi' && (
                <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl pointer-events-none" />
              )}
              <Target className="w-3.5 h-3.5" />
              <span>Misi PBL & CT</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('kuis')}
              className={`relative flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'kuis'
                  ? 'bg-gradient-to-b from-[#8A2BE2] via-[#6F00FF] to-[#3B0270] text-white shadow-[0_4px_12px_rgba(111,0,255,0.3)]'
                  : 'text-[#3B0270] hover:bg-white/60'
              }`}
            >
              {activeTab === 'kuis' && (
                <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl pointer-events-none" />
              )}
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Tantangan Kilat</span>
            </button>
          </div>

          {/* TAB 1: LAB TEKANAN P = F / A */}
          {activeTab === 'simulasi' && (
            <div className="rounded-3xl p-6 bg-white/80 backdrop-blur-md border-2 border-white shadow-[0_12px_32px_rgba(59,2,112,0.08),inset_0_1px_2px_rgba(255,255,255,0.95)] space-y-6">
              {/* Formula & Live Calculation Display */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FFF1F1] to-white border border-[#E9B3FB] text-center shadow-xs">
                  <span className="text-[10px] font-bold text-[#3B0270]/70 uppercase block">Rumus Pokok</span>
                  <span className="text-xl font-black text-[#3B0270] tracking-wide">P = F / A</span>
                </div>
                <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FFF1F1] to-white border border-[#E9B3FB] text-center shadow-xs">
                  <span className="text-[10px] font-bold text-[#3B0270]/70 uppercase block">Luas Efektif (A)</span>
                  <span className="text-xl font-black text-[#6F00FF]">{luasA} cm²</span>
                </div>
                <div className="p-4 rounded-2xl bg-gradient-to-br from-[#6F00FF]/10 via-[#FFF1F1] to-white border-2 border-[#6F00FF]/30 text-center shadow-xs">
                  <span className="text-[10px] font-bold text-[#6F00FF] uppercase block">Tekanan Dihasilkan</span>
                  <span className="text-xl font-black text-[#3B0270]">{tekananPascal.toLocaleString('id-ID')} Pa</span>
                </div>
              </div>

              {/* Dual Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
                <div className="space-y-2 bg-[#FFF1F1]/70 p-4 rounded-2xl border border-white">
                  <div className="flex justify-between text-xs font-black text-[#3B0270]">
                    <span>Gaya Tekan (F)</span>
                    <span className="text-[#6F00FF] font-extrabold">{gayaF} N</span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="800"
                    step="20"
                    value={gayaF}
                    onChange={(e) => setGayaF(Number(e.target.value))}
                    className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#6F00FF]"
                  />
                  <div className="flex justify-between text-[10px] text-[#3B0270]/60 font-semibold">
                    <span>100 N (Ringan)</span>
                    <span>800 N (Muatan Penuh)</span>
                  </div>
                </div>

                <div className="space-y-2 bg-[#FFF1F1]/70 p-4 rounded-2xl border border-white">
                  <div className="flex justify-between text-xs font-black text-[#3B0270]">
                    <span>Luas Penampang (A)</span>
                    <span className="text-[#6F00FF] font-extrabold">{luasA} cm²</span>
                  </div>
                  <input
                    type="range"
                    min="40"
                    max="400"
                    step="10"
                    value={luasA}
                    onChange={(e) => setLuasA(Number(e.target.value))}
                    className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#6F00FF]"
                  />
                  <div className="flex justify-between text-[10px] text-[#3B0270]/60 font-semibold">
                    <span>40 cm² (Runcing)</span>
                    <span>400 cm² (Lebar)</span>
                  </div>
                </div>
              </div>

              {/* Visual Gauge Bar */}
              <div className="p-4 rounded-2xl bg-white/70 border border-slate-200/80 space-y-2">
                <div className="flex justify-between text-xs font-black text-[#3B0270]">
                  <span>Tingkat Kedalaman Amblas Permukaan:</span>
                  <span className="text-[#6F00FF]">{rasioTekanan}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 p-0.5 border border-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#E9B3FB] via-[#6F00FF] to-[#3B0270] transition-all duration-300"
                    style={{ width: `${rasioTekanan}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MISI PBL & 5 KETERAMPILAN CT */}
          {activeTab === 'misi' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white/80 border-2 border-white shadow-[0_8px_24px_rgba(59,2,112,0.06)] space-y-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#6F00FF] text-white flex items-center justify-center font-black text-xs shadow-xs">
                  01
                </div>
                <h3 className="text-sm font-black text-[#3B0270]">Lembah Jejak Berlumpur</h3>
                <p className="text-xs text-[#3B0270]/80 font-medium">
                  Gunakan <em>Dekomposisi & Abstraksi</em> untuk menganalisis mengapa truk bermuatan amblas sementara traktor beroda lebar tetap melaju.
                </p>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                  Misi Aktif
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white/80 border-2 border-white shadow-[0_8px_24px_rgba(59,2,112,0.06)] space-y-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#3B0270] text-white flex items-center justify-center font-black text-xs shadow-xs">
                  02
                </div>
                <h3 className="text-sm font-black text-[#3B0270]">Jurang Jembatan Muatan</h3>
                <p className="text-xs text-[#3B0270]/80 font-medium">
                  Terapkan <em>Pengenalan Pola</em> jumlah gandar roda kendaraan terhadap daya dukung lantai kayu jembatan.
                </p>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-600">
                  Terkunci
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white/80 border-2 border-white shadow-[0_8px_24px_rgba(59,2,112,0.06)] space-y-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#E9B3FB] text-[#3B0270] flex items-center justify-center font-black text-xs shadow-xs">
                  03
                </div>
                <h3 className="text-sm font-black text-[#3B0270]">Puncak Menara Rawa</h3>
                <p className="text-xs text-[#3B0270]/80 font-medium">
                  Rancang <em>Algoritma & Debugging</em> pondasi tiang pancang bertapak lebar agar menara tidak miring di tanah gambut.
                </p>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-600">
                  Terkunci
                </span>
              </div>
            </div>
          )}

          {/* TAB 3: TANTANGAN KILAT */}
          {activeTab === 'kuis' && (
            <div className="rounded-3xl p-6 bg-white/80 backdrop-blur-md border-2 border-white shadow-[0_12px_32px_rgba(59,2,112,0.08)] space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase text-[#6F00FF]">Kuis Cepat Konseptual</span>
                <h3 className="text-base font-black text-[#3B0270]">
                  Manakah yang memberikan tekanan paling besar pada permukaan lantai?
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setJawabanKuis('A')}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    jawabanKuis === 'A'
                      ? 'bg-rose-50 border-rose-400 text-rose-950'
                      : 'bg-white/80 border-white hover:bg-white text-[#3B0270]'
                  }`}
                >
                  <span className="font-black text-xs block mb-1">A. Sepatu Olahraga Sol Lebar</span>
                  <span className="text-xs text-[#3B0270]/70 font-medium">
                    Gaya tekan terbagi merata ke area luas bidang $A$ yang besar.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setJawabanKuis('B')}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    jawabanKuis === 'B'
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                      : 'bg-white/80 border-white hover:bg-white text-[#3B0270]'
                  }`}
                >
                  <span className="font-black text-xs block mb-1">B. Sepatu Hak Runcing (Stiletto)</span>
                  <span className="text-xs text-[#3B0270]/70 font-medium">
                    Seluruh berat tubuh bertumpu pada luas bidang $A$ yang sangat kecil.
                  </span>
                </button>
              </div>

              {jawabanKuis && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
                    jawabanKuis === 'B'
                      ? 'bg-emerald-100/70 border-emerald-300 text-emerald-950'
                      : 'bg-rose-100/70 border-rose-300 text-rose-950'
                  }`}
                >
                  {jawabanKuis === 'B' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>
                        <strong>Tepat sekali!</strong> Luas bidang sentuh $A$ yang sangat kecil membuat tekanan $P = F/A$ melonjak tinggi!
                      </span>
                    </>
                  ) : (
                    <>
                      <HelpCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                      <span>
                        Kurang tepat. Ingat rumus $P = F/A$: tekanan berbanding terbalik dengan luas permukaan sentuh.
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* 5. BENTO GRID FOOTER CARDS                                */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Card Kiri: Jalur Petualangan Pulau */}
          <Link
            href="/beranda"
            className="group relative p-5 rounded-3xl bg-white/70 hover:bg-white/90 backdrop-blur-md border border-white shadow-[0_8px_24px_rgba(59,2,112,0.06)] transition-all duration-200 overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/70 to-transparent pointer-events-none" />
            <div className="relative z-10 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase text-[#6F00FF]">Navigasi Utama</span>
                <h4 className="text-base font-black text-[#3B0270]">Peta Pulau Misteri</h4>
                <p className="text-xs text-[#3B0270]/75 font-medium">Buka jalur ekspedisi 6 pos pembelajaran</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-[#6F00FF] text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <ChevronRight className="w-5 h-5" />
              </div>
            </div>
          </Link>

          {/* Card Kanan: Kuil Pembuktian CT */}
          <div className="relative p-5 rounded-3xl bg-white/70 backdrop-blur-md border border-white shadow-[0_8px_24px_rgba(59,2,112,0.06)] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/70 to-transparent pointer-events-none" />
            <div className="relative z-10 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase text-[#3B0270]/60">Evaluasi Pamungkas</span>
                <h4 className="text-base font-black text-[#3B0270]">Kuil Pembuktian CT</h4>
                <p className="text-xs text-[#3B0270]/75 font-medium">Selesaikan 3 misi untuk membuka kuis akhir</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-[#FFF1F1] border border-[#E9B3FB] text-[#3B0270] flex items-center justify-center shadow-xs">
                <Lock className="w-5 h-5 text-slate-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
