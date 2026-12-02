'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Lock,
  Check,
  BookOpen,
  Target,
  Trophy,
  Compass,
  Sparkles,
  Flame,
  Gem,
  Heart,
  ChevronRight,
  Sun,
  Droplets,
} from 'lucide-react';
import MaskotPiki from '../MaskotPiki';

/**
 * Frutiger Aero Quest Island — Node Pathways (Duolingo-style)
 * 
 * Strict Color Palette Tokens:
 * - Primary (Deep Purple): #3B0270
 * - Secondary (Electric Purple): #6F00FF
 * - Accent (Lavender Soft): #E9B3FB
 * - Background (Light Cream/Soft Tint): #FFF1F1
 */

interface LevelNode {
  id: number;
  kode: string;
  judul: string;
  subjudul: string;
  status: 'selesai' | 'aktif' | 'terkunci';
  tipe: 'materi' | 'misi' | 'kuil';
  bintang: number;
}

const LEVEL_NODES: LevelNode[] = [
  {
    id: 1,
    kode: 'POS 01',
    judul: 'Pesisir Konsep Tekanan',
    subjudul: 'Pahami gaya tekan (F), luas bidang (A), dan rumus P = F / A',
    status: 'selesai',
    tipe: 'materi',
    bintang: 3,
  },
  {
    id: 2,
    kode: 'POS 02',
    judul: 'Eksperimen Jejak Salju',
    subjudul: 'Simulasi luas bidang sol sepatu vs kedalaman amblas',
    status: 'selesai',
    tipe: 'materi',
    bintang: 3,
  },
  {
    id: 3,
    kode: 'MISI 01',
    judul: 'Lembah Jejak Kaki Berlumpur',
    subjudul: 'Investigasi dekomposisi & abstraksi amblasnya kendaraan logistik',
    status: 'aktif',
    tipe: 'misi',
    bintang: 0,
  },
  {
    id: 4,
    kode: 'MISI 02',
    judul: 'Jurang Jembatan Muatan',
    subjudul: 'Pengenalan pola distribusi gandar roda truk di jembatan kayu',
    status: 'terkunci',
    tipe: 'misi',
    bintang: 0,
  },
  {
    id: 5,
    kode: 'MISI 03',
    judul: 'Puncak Menara Rawa',
    subjudul: 'Desain algoritma & debugging rekayasa fondasi cakar ayam',
    status: 'terkunci',
    tipe: 'misi',
    bintang: 0,
  },
  {
    id: 6,
    kode: 'KUIL',
    judul: 'Kuil Pembuktian Akhir CT',
    subjudul: 'Ujian pamungkas 5 komponen Computational Thinking',
    status: 'terkunci',
    tipe: 'kuil',
    bintang: 0,
  },
];

export default function FrutigerPetaPetualangan({
  onPilihNode,
}: {
  onPilihNode?: (node: LevelNode) => void;
}) {
  const [selectedNode, setSelectedNode] = useState<LevelNode>(LEVEL_NODES[2]);

  // Pola posisi S-Curve Duolingo: Tengah, Kiri, Tengah, Kanan
  const polaOffset = [
    'translate-x-0',
    '-translate-x-12 sm:-translate-x-16',
    'translate-x-0',
    'translate-x-12 sm:translate-x-16',
  ];

  return (
    <div
      className="relative w-full max-w-xl mx-auto rounded-3xl p-4 sm:p-7 shadow-[0_24px_60px_rgba(59,2,112,0.12)] border border-white/80 overflow-hidden select-none transition-all duration-300"
      style={{
        background: 'linear-gradient(180deg, #FFF1F1 0%, #F5E8FF 30%, #E9B3FB/20 70%, #FFF1F1 100%)',
      }}
    >
      {/* ========================================================= */}
      {/* 1. AMBIENT NATURE BACKDROP: SUNLIGHT & TRANSLUCENT BUBBLES */}
      {/* ========================================================= */}

      {/* Volumetric Sunburst Corner */}
      <div className="absolute -top-16 -right-16 w-80 h-80 pointer-events-none overflow-hidden opacity-50">
        <div
          className="w-full h-full rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(233,179,251,0.8) 0%, rgba(255,241,241,0.4) 40%, transparent 70%)',
          }}
        />
        <div className="absolute inset-0 bg-[conic-gradient(from_200deg_at_100%_0%,rgba(255,255,255,0.4)_0deg,transparent_20deg,rgba(233,179,251,0.3)_40deg,transparent_60deg)] motion-safe:animate-[spin_60s_linear_infinite]" />
      </div>

      {/* Translucent Aqua Floating Bubbles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Bubble 1 */}
        <div className="absolute top-28 left-6 w-14 h-14 rounded-full border border-white/80 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),inset_0_-3px_5px_rgba(111,0,255,0.25),0_6px_16px_rgba(59,2,112,0.08)] bg-gradient-to-br from-white/40 via-[#E9B3FB]/25 to-[#6F00FF]/15 backdrop-blur-[1px] motion-safe:animate-[bounce_7s_ease-in-out_infinite]">
          <div className="absolute top-1.5 left-2 w-3.5 h-2 rounded-full bg-white/90 -rotate-45" />
          <div className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-white/60" />
        </div>

        {/* Bubble 2 */}
        <div className="absolute top-96 right-8 w-12 h-12 rounded-full border border-white/80 shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),inset_0_-2px_4px_rgba(111,0,255,0.2),0_4px_12px_rgba(0,0,0,0.06)] bg-gradient-to-br from-white/35 via-[#E9B3FB]/20 to-sky-200/20 motion-safe:animate-[bounce_6s_ease-in-out_infinite_1.5s]">
          <div className="absolute top-1.5 left-2 w-3 h-1.5 rounded-full bg-white/85 -rotate-45" />
        </div>

        {/* Bubble 3 */}
        <div className="absolute bottom-36 left-12 w-8 h-8 rounded-full border border-white/60 shadow-[inset_0_1px_3px_rgba(255,255,255,0.8)] bg-white/30 motion-safe:animate-[bounce_5s_ease-in-out_infinite_2.5s]">
          <div className="absolute top-1 left-1.5 w-2 h-1 rounded-full bg-white/90 -rotate-45" />
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. GLOSSY HEADER STATUS BAR (Gamifikasi Duolingo Frutiger) */}
      {/* ========================================================= */}
      <div className="relative z-20 bg-white/75 backdrop-blur-md rounded-2xl p-3 sm:p-4 border-2 border-white shadow-[0_8px_24px_rgba(59,2,112,0.08),inset_0_1px_2px_rgba(255,255,255,0.95)] flex items-center justify-between mb-5">
        {/* Curved Gloss Cap Top Highlight */}
        <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/70 to-transparent rounded-t-2xl pointer-events-none" />

        {/* Badge Subjek Fisika IX */}
        <div className="relative z-10 flex items-center gap-1.5 bg-[#FFF1F1] border border-[#E9B3FB] px-3 py-1 rounded-xl shadow-xs">
          <span className="text-sm">⚛️</span>
          <span className="text-xs font-black text-[#3B0270] tracking-tight">
            Fisika IX • Tekanan
          </span>
        </div>

        {/* Status Streak Api 🔥 */}
        <div className="relative z-10 flex items-center gap-1 text-orange-600 font-black text-xs sm:text-sm">
          <Flame className="w-4 h-4 fill-orange-500 text-orange-600 drop-shadow-xs" />
          <span>3 Hari</span>
        </div>

        {/* Status Permata CT 💎 */}
        <div className="relative z-10 flex items-center gap-1 text-[#6F00FF] font-black text-xs sm:text-sm">
          <Gem className="w-4 h-4 fill-[#E9B3FB] text-[#6F00FF] drop-shadow-xs" />
          <span>280 XP</span>
        </div>

        {/* Status Energi ❤️ */}
        <div className="relative z-10 flex items-center gap-1 text-rose-500 font-black text-xs sm:text-sm">
          <Heart className="w-4 h-4 fill-rose-500 text-rose-600 drop-shadow-xs" />
          <span>5/5</span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. HERO SECTION BANNER: PULAU MISTERI PENGETAHUAN         */}
      {/* ========================================================= */}
      <div className="relative z-20 rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-[#3B0270] via-[#5200A3] to-[#6F00FF] text-white shadow-[0_12px_28px_rgba(59,2,112,0.3),inset_0_2px_4px_rgba(255,255,255,0.4)] border border-white/60 overflow-hidden mb-6">
        {/* Curved Gloss Cap Overlay */}
        <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/35 to-transparent rounded-t-2xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 border border-white/30 text-[10px] font-black tracking-wider uppercase">
              <Sparkles className="w-3 h-3 text-[#E9B3FB]" />
              <span>Petualangan Quest Island</span>
            </div>
            <h2 className="text-base sm:text-lg font-black tracking-tight text-white drop-shadow-sm">
              Pulau Misteri Pengetahuan
            </h2>
            <p className="text-xs text-white/90 font-medium line-clamp-1 max-w-xs">
              Pecahkan 3 misi tantangan & raih gelar Juara Komputasional!
            </p>
          </div>

          <div className="flex-shrink-0 text-right">
            <span className="text-xl sm:text-2xl font-black text-[#E9B3FB]">
              33%
            </span>
            <span className="text-[10px] font-bold text-white/80 uppercase block">
              Tuntas
            </span>
          </div>
        </div>

        {/* Progress Bar Glossy Electric Purple */}
        <div className="relative z-10 w-full bg-white/20 h-2.5 rounded-full overflow-hidden p-0.5 border border-white/30 mt-3.5">
          <div
            className="h-full bg-gradient-to-r from-[#E9B3FB] to-white rounded-full shadow-[0_0_10px_rgba(233,179,251,0.8)] transition-all duration-500"
            style={{ width: '33%' }}
          />
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. DUOLINGO-STYLE S-CURVE NODE PATHWAY (Frutiger Aqua)    */}
      {/* ========================================================= */}
      <div className="relative py-6 min-h-[640px]">
        {/* Winding Connecting Path (Glowing Lavender S-Curve Trail) */}
        <div className="absolute inset-0 flex justify-center pointer-events-none">
          <svg
            className="w-full h-full"
            viewBox="0 0 360 720"
            preserveAspectRatio="none"
            fill="none"
          >
            {/* Soft Ambient Shadow of Path */}
            <path
              d="M 180 30 Q 90 140 180 250 T 180 470 Q 270 570 180 670"
              stroke="#E9B3FB"
              strokeWidth="52"
              strokeLinecap="round"
              strokeOpacity="0.4"
            />
            {/* Translucent Aqua Path Body */}
            <path
              d="M 180 30 Q 90 140 180 250 T 180 470 Q 270 570 180 670"
              stroke="#ffffff"
              strokeWidth="42"
              strokeLinecap="round"
              strokeOpacity="0.8"
            />
            {/* Electric Purple Dashed Stepping Stone Guide */}
            <path
              d="M 180 30 Q 90 140 180 250 T 180 470 Q 270 570 180 670"
              stroke="#6F00FF"
              strokeWidth="3.5"
              strokeDasharray="8 10"
              strokeLinecap="round"
              strokeOpacity="0.6"
            />
          </svg>
        </div>

        {/* Nodes Container */}
        <div className="relative z-10 space-y-12">
          {LEVEL_NODES.map((node, idx) => {
            const isSelesai = node.status === 'selesai';
            const isAktif = node.status === 'aktif';
            const isTerkunci = node.status === 'terkunci';
            const offsetClass = polaOffset[idx % 4];
            const isOffsetRight = idx % 4 === 3;

            return (
              <div
                key={node.id}
                className="relative flex flex-col items-center"
              >
                <div className={`relative flex flex-col items-center ${offsetClass}`}>
                  {/* Maskot Piki berdiri memandu tepat di samping Node Aktif */}
                  {isAktif && (
                    <div
                      className={`absolute top-1/2 -translate-y-1/2 z-30 flex items-center gap-2 pointer-events-auto ${
                        isOffsetRight
                          ? 'right-full mr-3 sm:mr-4 flex-row-reverse'
                          : 'left-full ml-3 sm:ml-4 flex-row'
                      }`}
                    >
                      <div className="transition-transform duration-200 active:scale-110 motion-safe:animate-bounce">
                        <MaskotPiki size="sm" pose={isOffsetRight ? 'kanan' : 'kiri'} />
                      </div>
                      <div className="bg-white/95 border-2 border-[#6F00FF] text-[#3B0270] font-black text-[10px] px-3 py-1.5 rounded-2xl shadow-[0_6px_16px_rgba(111,0,255,0.25)] whitespace-nowrap">
                        <span className="block text-[9px] uppercase tracking-wider text-[#6F00FF]">
                          Mulai di Sini!
                        </span>
                        <span>Pecahkan Misi 1</span>
                      </div>
                    </div>
                  )}

                  {/* 3 Bintang Emas untuk Level Tuntas */}
                  {isSelesai && (
                    <div className="flex items-center gap-1 mb-1 pointer-events-none drop-shadow-sm">
                      <span className="text-amber-400 text-xs">⭐</span>
                      <span className="text-amber-400 text-sm -translate-y-0.5">⭐</span>
                      <span className="text-amber-400 text-xs">⭐</span>
                    </div>
                  )}

                  {/* Tombol Perisai Glossy Frutiger Aero */}
                  <button
                    onClick={() => {
                      setSelectedNode(node);
                      if (onPilihNode) onPilihNode(node);
                    }}
                    className={`group relative w-19 h-21 sm:w-21 sm:h-23 rounded-3xl p-1 transition-all duration-200 ease-out active:scale-95 flex items-center justify-center focus-visible:ring-4 focus-visible:ring-[#E9B3FB] focus-visible:outline-none ${
                      isAktif
                        ? 'shadow-[0_12px_28px_rgba(111,0,255,0.45),0_0_20px_rgba(233,179,251,0.6)]'
                        : isSelesai
                        ? 'shadow-[0_8px_20px_rgba(5,150,105,0.3)]'
                        : 'shadow-[0_4px_12px_rgba(0,0,0,0.06)] opacity-70'
                    }`}
                    style={{
                      background: isAktif
                        ? 'linear-gradient(180deg, #9D4EDD 0%, #6F00FF 55%, #3B0270 100%)'
                        : isSelesai
                        ? 'linear-gradient(180deg, #34D399 0%, #10B981 55%, #065F46 100%)'
                        : 'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 60%, #CBD5E1 100%)',
                      border: '2px solid rgba(255, 255, 255, 0.9)',
                    }}
                  >
                    {/* Top Curved Specular Gloss Cap (Iconic Frutiger Aqua Highlight) */}
                    <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/70 via-white/30 to-transparent rounded-t-2xl pointer-events-none" />

                    {/* Diagonal Sheen Sweep on Hover */}
                    <div className="absolute -inset-full w-[200%] h-[200%] bg-gradient-to-r from-transparent via-white/50 to-transparent -rotate-45 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out pointer-events-none motion-reduce:hidden" />

                    {/* Central Icon */}
                    <div className="relative z-10 flex flex-col items-center justify-center">
                      {isTerkunci ? (
                        <Lock className="w-7 h-7 text-slate-500 drop-shadow-xs" />
                      ) : isSelesai ? (
                        <Check className="w-8 h-8 text-white stroke-[3] drop-shadow-xs" />
                      ) : node.tipe === 'kuil' ? (
                        <Trophy className="w-8 h-8 text-white drop-shadow-xs" />
                      ) : (
                        <Target className="w-8 h-8 text-white drop-shadow-xs animate-pulse" />
                      )}
                    </div>

                    {/* Pendar Halus untuk Node Aktif */}
                    {isAktif && (
                      <div className="absolute -inset-1 rounded-3xl border-2 border-white/80 animate-ping opacity-30 pointer-events-none" />
                    )}
                  </button>

                  {/* Label Nama Pos Berbalut Kaca Transparan */}
                  <div className="mt-2 text-center bg-white/90 backdrop-blur-md px-3.5 py-1 rounded-full border border-white shadow-[0_4px_12px_rgba(59,2,112,0.08)] max-w-[170px]">
                    <span className="text-[11px] font-black text-[#3B0270] line-clamp-1 block">
                      {node.judul}
                    </span>
                    <span className="text-[9px] font-bold text-[#6F00FF] block">
                      {node.kode} • {isSelesai ? 'Tuntas' : isAktif ? 'Sedang Aktif' : 'Terkunci'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5. QUICK PANEL DETAILS (Status Node Terpilih)             */}
      {/* ========================================================= */}
      <div className="relative z-20 mt-4 p-4 rounded-2xl bg-white/85 backdrop-blur-md border border-white shadow-[0_8px_20px_rgba(59,2,112,0.06)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] border border-[#E9B3FB] text-[#6F00FF] flex items-center justify-center font-black shadow-xs">
            {selectedNode.id}
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#6F00FF] block">
              {selectedNode.kode}
            </span>
            <h4 className="text-xs sm:text-sm font-bold text-[#3B0270]">
              {selectedNode.judul}
            </h4>
            <p className="text-[11px] text-[#3B0270]/80 line-clamp-1">
              {selectedNode.subjudul}
            </p>
          </div>
        </div>

        {selectedNode.status === 'terkunci' ? (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold border border-slate-200">
            <Lock className="w-3.5 h-3.5" />
            <span>Terkunci</span>
          </div>
        ) : (
          <Link
            href="/tambahan"
            className="group relative inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-white bg-gradient-to-b from-[#8A2BE2] via-[#6F00FF] to-[#3B0270] border border-white/80 shadow-[0_4px_12px_rgba(111,0,255,0.35)] overflow-hidden active:scale-95 transition-all"
          >
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/50 to-transparent rounded-t-xl pointer-events-none" />
            <span>Buka Pos</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        )}
      </div>
    </div>
  );
}

