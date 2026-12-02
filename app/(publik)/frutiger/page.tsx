'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Map, HelpCircle, Layers, Sparkles, Gem } from 'lucide-react';
import ModernMinimalistPiece from '@/components/ModernMinimalistPiece';
import FrutigerPetaPetualangan from '@/components/frutiger/FrutigerPetaPetualangan';
import FrutigerKartuMateriKuis from '@/components/frutiger/FrutigerKartuMateriKuis';

export default function FrutigerAeroPage() {
  const [tabAktif, setTabAktif] = useState<'piece' | 'semua' | 'peta' | 'kuis'>('piece');

  return (
    <div
      className="min-h-screen -m-4 sm:-m-6 p-4 sm:p-6 space-y-6 pb-28 select-none"
      style={{
        background: 'linear-gradient(155deg, #FFF1F1 0%, #FDF4FC 25%, #F7E4FA 55%, #F2D2F9 85%, #FFF1F1 100%)',
        fontFamily: "'Plus Jakarta Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
      }}
    >
      {/* Top Bar Navigasi & Info Estetika */}
      <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/beranda"
          className="relative group inline-flex items-center gap-2 px-4 py-2.5 bg-white/80 hover:bg-white text-[#3B0270] text-xs font-black rounded-2xl border-2 border-white shadow-[0_8px_20px_rgba(59,2,112,0.08),inset_0_1px_2px_rgba(255,255,255,0.95)] backdrop-blur-md transition-all active:scale-95 overflow-hidden"
        >
          {/* Gloss Cap */}
          <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/70 to-transparent pointer-events-none" />
          <ArrowLeft className="w-4 h-4 text-[#6F00FF] group-hover:-translate-x-0.5 transition-transform" />
          <span>Kembali ke Beranda</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/beranda"
            className="relative group inline-flex items-center gap-2 px-4 py-2.5 bg-white/80 hover:bg-white text-[#3B0270] text-xs font-black rounded-2xl border-2 border-white shadow-[0_8px_20px_rgba(59,2,112,0.08),inset_0_1px_2px_rgba(255,255,255,0.95)] backdrop-blur-md transition-all active:scale-95 overflow-hidden"
          >
            {/* Gloss Cap */}
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/70 to-transparent pointer-events-none" />
            <ArrowLeft className="w-4 h-4 text-[#6F00FF] group-hover:-translate-x-0.5 transition-transform" />
            <span>Kembali ke Beranda</span>
          </Link>

          <Link
            href="/splash"
            className="relative group inline-flex items-center gap-2 px-4 py-2.5 bg-white/80 hover:bg-white text-[#6F00FF] text-xs font-black rounded-2xl border-2 border-white shadow-[0_8px_20px_rgba(111,0,255,0.12),inset_0_1px_2px_rgba(255,255,255,0.95)] backdrop-blur-md transition-all active:scale-95 overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/70 to-transparent pointer-events-none" />
            <span>📱 Buka Splash Screen</span>
          </Link>
        </div>

        {/* Badge Identitas Desain Modern Minimalist */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/75 border border-[#E9B3FB] shadow-[0_4px_16px_rgba(111,0,255,0.1)] backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-[#6F00FF]" />
          <span className="text-xs font-black text-[#3B0270]">
            Custom Modern Minimalist Design
          </span>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#6F00FF] text-white">
            SMP Kelas 9
          </span>
        </div>
      </div>

      {/* Hero Header & Selector Tab */}
      <div className="max-w-4xl mx-auto text-center space-y-3 pt-2">
        <h1 className="text-2xl sm:text-3xl font-black text-[#3B0270] tracking-tight drop-shadow-xs">
          Antarmuka Fisika: Tekanan Zat Padat
        </h1>
        <p className="text-xs sm:text-sm font-semibold text-[#3B0270]/80 max-w-xl mx-auto">
          Sentuhan modern minimalis elegan & futuristik nan nyaman: palet ungu pekat (#3B0270), violet elektrik (#6F00FF), lilac lembut (#E9B3FB), dan latar pink pastel (#FFF1F1).
        </p>

        {/* Glossy Tab Switcher */}
        <div className="inline-flex flex-wrap items-center justify-center p-1.5 rounded-2xl bg-white/75 backdrop-blur-md border-2 border-white shadow-[0_8px_24px_rgba(59,2,112,0.08)] gap-1.5 mt-2">
          <button
            type="button"
            onClick={() => setTabAktif('piece')}
            className={`relative px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              tabAktif === 'piece'
                ? 'bg-gradient-to-b from-[#8A2BE2] via-[#6F00FF] to-[#3B0270] text-white shadow-[0_6px_16px_rgba(111,0,255,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)]'
                : 'text-[#3B0270] hover:bg-white/60'
            }`}
          >
            {tabAktif === 'piece' && (
              <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl pointer-events-none" />
            )}
            <Gem className="w-3.5 h-3.5" />
            <span>✨ The Piece (Modern Minimalist)</span>
          </button>

          <button
            type="button"
            onClick={() => setTabAktif('peta')}
            className={`relative px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              tabAktif === 'peta'
                ? 'bg-gradient-to-b from-[#8A2BE2] via-[#6F00FF] to-[#3B0270] text-white shadow-[0_6px_16px_rgba(111,0,255,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)]'
                : 'text-[#3B0270] hover:bg-white/60'
            }`}
          >
            {tabAktif === 'peta' && (
              <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl pointer-events-none" />
            )}
            <Map className="w-3.5 h-3.5" />
            <span>Peta Petualangan (Quest)</span>
          </button>

          <button
            type="button"
            onClick={() => setTabAktif('kuis')}
            className={`relative px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              tabAktif === 'kuis'
                ? 'bg-gradient-to-b from-[#8A2BE2] via-[#6F00FF] to-[#3B0270] text-white shadow-[0_6px_16px_rgba(111,0,255,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)]'
                : 'text-[#3B0270] hover:bg-white/60'
            }`}
          >
            {tabAktif === 'kuis' && (
              <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl pointer-events-none" />
            )}
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Materi & Kuis Interaktif</span>
          </button>

          <button
            type="button"
            onClick={() => setTabAktif('semua')}
            className={`relative px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              tabAktif === 'semua'
                ? 'bg-gradient-to-b from-[#8A2BE2] via-[#6F00FF] to-[#3B0270] text-white shadow-[0_6px_16px_rgba(111,0,255,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)]'
                : 'text-[#3B0270] hover:bg-white/60'
            }`}
          >
            {tabAktif === 'semua' && (
              <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl pointer-events-none" />
            )}
            <Layers className="w-3.5 h-3.5" />
            <span>Keduanya (Berdampingan)</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto pt-2">
        {tabAktif === 'piece' && (
          <div className="w-full">
            <ModernMinimalistPiece />
          </div>
        )}

        {tabAktif === 'semua' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-3">
              <div className="flex items-center gap-2 px-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6F00FF] animate-pulse" />
                <h2 className="text-sm font-black uppercase tracking-wider text-[#3B0270]">
                  Komponen A: Peta Petualangan (Quest Island)
                </h2>
              </div>
              <FrutigerPetaPetualangan />
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 px-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6F00FF] animate-pulse" />
                <h2 className="text-sm font-black uppercase tracking-wider text-[#3B0270]">
                  Komponen B: Materi Interaktif & Kuis Pilihan Ganda
                </h2>
              </div>
              <FrutigerKartuMateriKuis />
            </div>
          </div>
        )}

        {tabAktif === 'peta' && (
          <div className="max-w-xl mx-auto space-y-3">
            <FrutigerPetaPetualangan />
          </div>
        )}

        {tabAktif === 'kuis' && (
          <div className="max-w-xl mx-auto space-y-3">
            <FrutigerKartuMateriKuis />
          </div>
        )}
      </div>
    </div>
  );
}
