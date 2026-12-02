'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, ArrowRight, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import LogoTapakPikir from './LogoTapakPikir';

interface SplashScreenProps {
  onSelesai?: () => void;
  hrefTujuan?: string;
  autoRedirect?: boolean;
}

type FaseNapas = 'tarik' | 'tahan' | 'hembus' | 'siap';

/**
 * Splash Screen Interaktif — Terinspirasi dari Headspace iOS Splash Screen
 * 
 * Defining Signals & Aturan Design System:
 * - Color Palette Tokens:
 *   - Deep Dark Purple: #3B0270 (Tipografi utama, heading, fitur wajah karakter)
 *   - Electric Violet: #6F00FF (Kubah karakter interaktif, tombol CTA, progress breathing)
 *   - Soft Lilac: #E9B3FB (Aura halo pendaran cahaya, specular highlights, badge)
 *   - Pale Pastel Pink: #FFF1F1 (Kanvas latar belakang ambient bersih)
 * - Surface & Material:
 *   - Glossy translucent dome dengan curved specular highlight & specular gloss cap
 *   - Animasi bernapas (Breathe in / out) ritmis yang menenangkan siswa sebelum belajar
 *   - Wajah karakter tenang tersenyum dengan topi penjelajah khas Piki
 */
export default function SplashScreen({
  onSelesai,
  hrefTujuan = '/beranda',
  autoRedirect = false,
}: SplashScreenProps) {
  const router = useRouter();

  const [fase, setFase] = useState<FaseNapas>('tarik');
  const [detikSiklus, setDetikSiklus] = useState<number>(0);
  const [suaraAktif, setSuaraAktif] = useState<boolean>(true);
  const [bintangBerkilau, setBintangBerkilau] = useState<boolean>(true);

  // Siklus Breathing: Tarik (4s) -> Tahan (2s) -> Hembus (4s) -> Siap
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (fase === 'tarik') {
      timer = setTimeout(() => {
        setFase('tahan');
      }, 3500);
    } else if (fase === 'tahan') {
      timer = setTimeout(() => {
        setFase('hembus');
      }, 2000);
    } else if (fase === 'hembus') {
      timer = setTimeout(() => {
        setFase('siap');
      }, 3500);
    }

    return () => clearTimeout(timer);
  }, [fase]);

  // Efek waktu berjalan untuk indikator progress
  useEffect(() => {
    const interval = setInterval(() => {
      setDetikSiklus((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  function handleLanjutkan() {
    if (onSelesai) {
      onSelesai();
    } else {
      router.push(hrefTujuan);
    }
  }

  function handleUlangiSiklus() {
    setFase('tarik');
  }

  // Teks instruksi dinamis berdasarkan fase bernapas
  const infoFase = {
    tarik: {
      judul: 'Tarik napas...',
      subjudul: 'Isi paru-parumu dengan udara segar & tenangkan pikiran',
      skalaKubah: 'scale-105 -translate-y-4 sm:-translate-y-6',
      auraOpacity: 'opacity-80 scale-110',
    },
    tahan: {
      judul: 'Tahan sejenak...',
      subjudul: 'Fokuskan konsentrasi pada ruang berpikir di dalam dirimu',
      skalaKubah: 'scale-105 -translate-y-4 sm:-translate-y-6',
      auraOpacity: 'opacity-90 scale-115',
    },
    hembus: {
      judul: 'Hembuskan perlahan...',
      subjudul: 'Lepaskan ketegangan, bersiap menalar masalah fisika hari ini',
      skalaKubah: 'scale-100 translate-y-0',
      auraOpacity: 'opacity-40 scale-100',
    },
    siap: {
      judul: 'Pikiranmu siap!',
      subjudul: 'Ayo mulai ekspedisi sains & pecahkan misteri tekanan zat padat!',
      skalaKubah: 'scale-100 translate-y-0',
      auraOpacity: 'opacity-60 scale-105',
    },
  }[fase];

  return (
    <div
      className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden select-none"
      style={{
        background: 'linear-gradient(175deg, #FFF1F1 0%, #FDF3FC 30%, #F8E6FA 70%, #FFF1F1 100%)',
        fontFamily: "'Plus Jakarta Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
      }}
    >
      {/* ========================================================= */}
      {/* 1. AMBIENT BACKGROUND GLOW & BOKEH ORBS                   */}
      {/* ========================================================= */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-[#E9B3FB]/30 blur-3xl pointer-events-none" />
      <div className="absolute -top-16 -right-16 w-80 h-80 rounded-full bg-[#6F00FF]/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-48 left-12 w-32 h-32 rounded-full bg-white/60 blur-xl pointer-events-none" />

      {/* ========================================================= */}
      {/* 2. TOP STATUS BAR (iOS Headspace Reference Style)         */}
      {/* ========================================================= */}
      <header className="relative z-30 w-full max-w-lg mx-auto pt-3 px-6 sm:px-8">
        {/* Mockup Jam & Status Ponsel (9:41) */}
        <div className="flex items-center justify-between text-xs font-black text-[#3B0270] tracking-tight py-2">
          <span>9:41</span>
          <div className="flex items-center gap-1.5">
            {/* Cellular Bars */}
            <div className="flex items-end gap-0.5 h-3">
              <span className="w-0.5 h-1.5 bg-[#3B0270] rounded-xs" />
              <span className="w-0.5 h-2 bg-[#3B0270] rounded-xs" />
              <span className="w-0.5 h-2.5 bg-[#3B0270] rounded-xs" />
              <span className="w-0.5 h-3 bg-[#3B0270] rounded-xs" />
            </div>
            {/* WiFi Icon SVG */}
            <svg className="w-3.5 h-3.5 fill-[#3B0270]" viewBox="0 0 24 24">
              <path d="M12 4C7.31 4 3.07 5.9 0 8.98L12 21 24 8.98C20.93 5.9 16.69 4 12 4z" />
            </svg>
            {/* Battery Indicator */}
            <div className="w-5 h-2.5 rounded-xs border border-[#3B0270] p-0.5 flex items-center">
              <div className="w-full h-full bg-[#3B0270] rounded-2xs" />
            </div>
          </div>
        </div>

        {/* Top Controls: Logo Capsule & Skip Button */}
        <div className="flex items-center justify-between pt-4">
          {/* Logo Brand Tapak Pikir */}
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white shadow-xs">
            <LogoTapakPikir size="sm" variant="original" />
            <span className="text-xs font-black text-[#3B0270] tracking-tight">
              Tapak Pikir
            </span>
          </div>

          {/* Quick Actions: Audio & Skip */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSuaraAktif(!suaraAktif)}
              className="w-9 h-9 rounded-full bg-white/80 backdrop-blur-md border border-white shadow-xs flex items-center justify-center text-[#3B0270] hover:text-[#6F00FF] transition-colors"
              title={suaraAktif ? 'Matikan Suara' : 'Aktifkan Suara'}
            >
              {suaraAktif ? <Volume2 className="w-4 h-4 text-[#6F00FF]" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>

            <button
              type="button"
              onClick={handleLanjutkan}
              className="inline-flex items-center gap-1 bg-white/80 hover:bg-white backdrop-blur-md text-[#3B0270] text-xs font-black px-3.5 py-2 rounded-full border border-white shadow-xs transition-all active:scale-95"
            >
              <span>Lewati</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#6F00FF]" />
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* 3. CENTER MINDFULNESS TYPOGRAPHY ("Breathe In" Reference) */}
      {/* ========================================================= */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-6 text-center max-w-md mx-auto -mt-6 sm:-mt-10">
        {/* Breathing Phase Tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF1F1] border border-[#E9B3FB] text-[11px] font-black text-[#6F00FF] shadow-xs mb-3 transition-all duration-300">
          <Sparkles className="w-3.5 h-3.5 text-[#6F00FF]" />
          <span className="uppercase tracking-wider">Mindfulness Fisika</span>
        </div>

        {/* Dynamic Heading (e.g. "Tarik napas...") */}
        <h1 className="text-3xl sm:text-4xl font-black text-[#3B0270] tracking-tight drop-shadow-xs transition-all duration-500 min-h-[44px]">
          {infoFase.judul}
        </h1>

        {/* Dynamic Subtitle */}
        <p className="text-xs sm:text-sm font-semibold text-[#3B0270]/75 mt-2 leading-relaxed max-w-xs transition-all duration-500">
          {infoFase.subjudul}
        </p>

        {/* CTA Button when Ready or Replay */}
        {fase === 'siap' && (
          <div className="pt-6 animate-in fade-in zoom-in-95 duration-300 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={handleLanjutkan}
              className="relative group px-8 py-3.5 rounded-2xl font-black text-sm text-white shadow-[0_12px_28px_rgba(111,0,255,0.4),inset_0_2px_4px_rgba(255,255,255,0.8)] overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95 bg-gradient-to-b from-[#8A2BE2] via-[#6F00FF] to-[#3B0270]"
            >
              <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
              <div className="absolute -inset-full w-[200%] h-[200%] bg-gradient-to-r from-transparent via-white/35 to-transparent -rotate-45 -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
              <span className="relative z-10 flex items-center gap-2">
                <span>Mulai Belajar Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={handleUlangiSiklus}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6F00FF] hover:underline pt-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi Napas Tenang</span>
            </button>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* 4. ICONIC CURVED DOME CHARACTER (Headspace Bottom Half)    */}
      {/* ========================================================= */}
      <footer className="relative z-10 w-full flex flex-col items-center justify-end overflow-hidden">
        {/* Soft Lilac Ambient Glow Halo Rings */}
        <div
          className={`absolute bottom-0 w-[540px] sm:w-[680px] h-[340px] sm:h-[420px] rounded-t-full bg-gradient-to-t from-[#6F00FF]/25 via-[#E9B3FB]/40 to-transparent blur-2xl pointer-events-none transition-all duration-1000 ease-out ${infoFase.auraOpacity}`}
        />

        {/* The Enormous Breathing Dome Character */}
        <div
          className={`relative w-[120%] sm:w-[110%] max-w-2xl h-64 sm:h-80 rounded-t-[100%] transition-all duration-1000 ease-in-out flex flex-col items-center justify-start pt-8 sm:pt-12 overflow-hidden shadow-[0_-16px_50px_rgba(59,2,112,0.25),inset_0_4px_8px_rgba(255,255,255,0.9)] border-t-2 border-white/90 ${infoFase.skalaKubah}`}
          style={{
            background: 'linear-gradient(180deg, #8A2BE2 0%, #6F00FF 35%, #3B0270 100%)',
          }}
        >
          {/* Specular Curved Gloss Cap Reflection Across Upper Half */}
          <div
            className="absolute top-0 left-0 right-0 h-32 pointer-events-none rounded-t-[100%]"
            style={{
              background: 'linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
            }}
          />

          {/* Topi Penjelajah Mini Piki yang Duduk di Puncak Kubah */}
          <div className="relative -mt-6 sm:-mt-8 z-20 transition-transform duration-700">
            <div className="w-16 h-8 sm:w-20 sm:h-10 rounded-t-full bg-amber-200 border-2 border-white/80 shadow-md relative flex items-center justify-center">
              {/* Sabuk Topi Ungu */}
              <div className="absolute bottom-1 w-full h-2 bg-[#6F00FF] rounded-xs" />
              {/* Pet Topi */}
              <div className="absolute -bottom-1.5 -left-3 -right-3 h-2 rounded-full bg-amber-300 border border-white/80 shadow-xs" />
            </div>
          </div>

          {/* Calming Face Features (Closed Serene Eyes & Gentle Smile) */}
          <div className="relative z-20 flex flex-col items-center gap-3 mt-6 sm:mt-8">
            {/* Sepasang Mata Terpejam Tenang (Curved Upward Arcs: ‿ ‿) */}
            <div className="flex items-center gap-6 sm:gap-8">
              {/* Mata Kiri */}
              <svg
                className="w-10 h-5 sm:w-12 sm:h-6 text-white drop-shadow-[0_2px_4px_rgba(59,2,112,0.5)] transition-transform duration-500"
                viewBox="0 0 48 24"
                fill="none"
              >
                <path
                  d="M 4 8 Q 24 24 44 8"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>

              {/* Mata Kanan */}
              <svg
                className="w-10 h-5 sm:w-12 sm:h-6 text-white drop-shadow-[0_2px_4px_rgba(59,2,112,0.5)] transition-transform duration-500"
                viewBox="0 0 48 24"
                fill="none"
              >
                <path
                  d="M 4 8 Q 24 24 44 8"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Senyuman Lembut Hangat (Gentle Smile Arc: ‿) */}
            <svg
              className="w-12 h-6 sm:w-14 sm:h-7 text-white drop-shadow-[0_2px_4px_rgba(59,2,112,0.5)] transition-transform duration-500"
              viewBox="0 0 56 28"
              fill="none"
            >
              <path
                d="M 6 8 Q 28 26 50 8"
                stroke="currentColor"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Subtle Lilac Cheek Highlights */}
          <div className="absolute top-28 sm:top-36 left-1/2 -translate-x-1/2 w-48 sm:w-56 flex justify-between pointer-events-none opacity-40">
            <div className="w-8 h-4 rounded-full bg-[#E9B3FB] blur-xs" />
            <div className="w-8 h-4 rounded-full bg-[#E9B3FB] blur-xs" />
          </div>
        </div>

        {/* iPhone Bottom Home Indicator Bar */}
        <div className="relative z-30 w-full flex justify-center pb-2 bg-gradient-to-t from-[#3B0270] to-transparent">
          <div className="w-32 h-1 rounded-full bg-white/70" />
        </div>
      </footer>
    </div>
  );
}

