'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface IlustrasiTantanganMisiProps {
  nomorMisi: number;
  kompak?: boolean;
}

export function IlustrasiTantanganMisi({
  nomorMisi,
  kompak = false,
}: IlustrasiTantanganMisiProps) {
  const [modeSolusi, setModeSolusi] = useState(false);

  const config =
    nomorMisi === 1
      ? {
          labelAwal: 'Sepatu Biasa',
          labelSolusi: 'Alas Diperlebar',
          statusAwal: 'Alas sempit membuat tekanan besar dan sepatu amblas ke lumpur.',
          statusSolusi: 'Alas lebih lebar menyebar gaya berat sehingga sepatu tidak amblas.',
          infoGaya: 'F = 400 N',
        }
      : nomorMisi === 2
      ? {
          labelAwal: 'Sepatu Bot (0,04 m²)',
          labelSolusi: 'Pakai Papan Salju',
          statusAwal: 'Tekanan 15.000 Pa melebihi batas salju 2.000 Pa (amblas 25 cm).',
          statusSolusi: 'Papan salju memperluas pijakan agar tekanan turun ≤ 2.000 Pa.',
          infoGaya: 'F = 600 N',
        }
      : {
          labelAwal: 'Tapak 80×80 cm',
          labelSolusi: 'Tapak Diperlebar',
          statusAwal: 'Tekanan melebihi batas tanah 25.000 Pa sehingga muncul retakan.',
          statusSolusi: 'Tapak lebih lebar menurunkan tekanan hingga aman ≤ 25.000 Pa.',
          infoGaya: '16.000 + 4.000 N',
        };

  return (
    <div className="rounded-2xl border-2 border-black/10 bg-white p-3 space-y-2.5 text-slate-900 shadow-sm">
      {/* Toggle Kondisi Masalah vs Gambaran Solusi */}
      <div
        className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200"
        role="group"
        aria-label="Perbandingan kondisi masalah dan solusi"
      >
        <button
          type="button"
          onClick={() => setModeSolusi(false)}
          className={`px-2.5 py-2 rounded-lg text-[12px] font-extrabold transition-all cursor-pointer ${
            !modeSolusi
              ? 'bg-[#FE4F2D] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {config.labelAwal}
        </button>
        <button
          type="button"
          onClick={() => setModeSolusi(true)}
          className={`px-2.5 py-2 rounded-lg text-[12px] font-extrabold transition-all cursor-pointer ${
            modeSolusi
              ? 'bg-[#015551] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {config.labelSolusi}
        </button>
      </div>

      {/* Kanvas Ilustrasi SVG Animasi per Misi */}
      <div
        className={`relative w-full overflow-hidden rounded-xl border border-slate-200 ${
          kompak ? 'h-34' : 'h-40'
        }`}
      >
        {nomorMisi === 1 && <SvgMisiLumpur modeSolusi={modeSolusi} infoGaya={config.infoGaya} />}
        {nomorMisi === 2 && <SvgMisiSalju modeSolusi={modeSolusi} infoGaya={config.infoGaya} />}
        {nomorMisi !== 1 && nomorMisi !== 2 && (
          <SvgMisiFondasi modeSolusi={modeSolusi} infoGaya={config.infoGaya} />
        )}
      </div>

      {/* Keterangan Status Ringkas & Rapi */}
      <div
        className={`px-3 py-2 rounded-xl border flex items-start gap-2 text-[12px] leading-[17px] font-bold ${
          modeSolusi
            ? 'bg-[#EBF6FA] border-[#57B4BA] text-[#015551]'
            : 'bg-[#FFF3EE] border-[#FE4F2D]/40 text-[#9F2B14]'
        }`}
      >
        {modeSolusi ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#015551]" aria-hidden="true" />
        ) : (
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#FE4F2D]" aria-hidden="true" />
        )}
        <span>{modeSolusi ? config.statusSolusi : config.statusAwal}</span>
      </div>
    </div>
  );
}

function SvgMisiLumpur({
  modeSolusi,
  infoGaya,
}: {
  modeSolusi: boolean;
  infoGaya: string;
}) {
  return (
    <svg viewBox="0 0 320 140" className="w-full h-full bg-[#EBF7F8]">
      {/* Langit & Semak Sepulang Sekolah */}
      <rect x="0" y="0" width="320" height="88" fill="#EBF7F8" />
      <ellipse cx="42" cy="88" rx="34" ry="12" fill="#86C596" opacity="0.6" />
      <ellipse cx="280" cy="88" rx="38" ry="14" fill="#86C596" opacity="0.6" />

      {/* Lapisan Tanah Becek Berlumpur */}
      <path d="M 0 88 Q 80 82 160 88 T 320 88 L 320 140 L 0 140 Z" fill="#8B6343" />
      <path d="M 0 98 Q 80 93 160 98 T 320 98 L 320 140 L 0 140 Z" fill="#6E4B30" />

      {/* Panah Gaya Berat */}
      <motion.g
        animate={{ y: modeSolusi ? [0, 2, 0] : [0, 5, 0] }}
        transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
      >
        <line x1="160" y1="8" x2="160" y2="30" stroke="#FE4F2D" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="153,27 167,27 160,36" fill="#FE4F2D" />
        <rect x="174" y="9" width="64" height="18" rx="9" fill="#FFFFFF" stroke="#FE4F2D" strokeWidth="1.2" />
        <text x="206" y="21" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#C8371B">
          {infoGaya}
        </text>
      </motion.g>

      {/* Kaki Siswa + Sepatu Sekolah + Alas */}
      <motion.g
        animate={{ y: modeSolusi ? 0 : 18 }}
        transition={{ type: 'spring', stiffness: 180, damping: 16 }}
      >
        {/* Celana / Kaki */}
        <rect x="145" y="38" width="18" height="20" rx="2" fill="#1E3A5F" />
        {/* Alas / Papan Penahan */}
        <motion.rect
          animate={{
            width: modeSolusi ? 116 : 48,
            x: modeSolusi ? 102 : 136,
            fill: modeSolusi ? '#015551' : '#334155',
          }}
          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
          y="81"
          height="9"
          rx="4"
        />
        {/* Sepatu */}
        <path
          d="M 140 54 L 164 54 L 166 70 L 184 74 Q 188 76 186 81 L 138 81 Z"
          fill="#FE4F2D"
          stroke="#1E293B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="144" y="59" width="14" height="4" rx="2" fill="#FDFBEE" opacity="0.9" />
      </motion.g>

      {/* Cipratan Lumpur */}
      {!modeSolusi && (
        <motion.g
          animate={{ opacity: [0.5, 1, 0.5], scale: [0.95, 1.05, 0.95] }}
          transition={{ repeat: Infinity, duration: 1.6 }}
          fill="#6E4B30"
        >
          <ellipse cx="122" cy="90" rx="8" ry="3" />
          <ellipse cx="198" cy="90" rx="8" ry="3" />
          <circle cx="114" cy="80" r="2.5" />
          <circle cx="205" cy="78" r="2.5" />
        </motion.g>
      )}
    </svg>
  );
}

function SvgMisiSalju({
  modeSolusi,
  infoGaya,
}: {
  modeSolusi: boolean;
  infoGaya: string;
}) {
  return (
    <svg viewBox="0 0 320 140" className="w-full h-full bg-[#EBF6FA]">
      {/* Gunung Salju Latar */}
      <polygon points="0,90 55,36 115,90" fill="#D5ECF4" />
      <polygon points="210,90 268,40 320,90" fill="#D5ECF4" />

      {/* Butiran Salju */}
      <motion.g
        animate={{ y: [0, 12, 0] }}
        transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
        fill="#FFFFFF"
        opacity="0.9"
      >
        <circle cx="38" cy="24" r="2.5" />
        <circle cx="92" cy="18" r="2" />
        <circle cx="236" cy="22" r="2.5" />
        <circle cx="286" cy="30" r="2" />
      </motion.g>

      {/* Lapisan Salju Lunak */}
      <path d="M 0 88 Q 80 83 160 88 T 320 88 L 320 140 L 0 140 Z" fill="#FFFFFF" />
      <path d="M 0 88 Q 80 83 160 88 T 320 88" fill="none" stroke="#57B4BA" strokeWidth="2.2" />
      <path d="M 0 105 Q 90 100 180 105 T 320 105 L 320 140 L 0 140 Z" fill="#DFF1F3" />

      {/* Panah Gaya Berat */}
      <motion.g
        animate={{ y: modeSolusi ? [0, 2, 0] : [0, 4, 0] }}
        transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
      >
        <line x1="112" y1="14" x2="112" y2="38" stroke="#FE4F2D" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="105,35 119,35 112,44" fill="#FE4F2D" />
        <rect x="26" y="14" width="66" height="18" rx="9" fill="#FFFFFF" stroke="#57B4BA" strokeWidth="1.2" />
        <text x="59" y="26" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#015551">
          {infoGaya}
        </text>
      </motion.g>

      {/* Karakter Raka + Ransel Ekspedisi + Sepatu Bot + Papan Salju */}
      <motion.g
        animate={{ y: modeSolusi ? 0 : 18 }}
        transition={{ type: 'spring', stiffness: 170, damping: 16 }}
      >
        {/* Ransel Ekspedisi di punggung */}
        <rect x="136" y="34" width="14" height="22" rx="4" fill="#FE4F2D" stroke="#015551" strokeWidth="1.5" />
        {/* Kepala & Jaket Raka */}
        <circle cx="158" cy="24" r="8" fill="#FCD9B6" stroke="#015551" strokeWidth="1.5" />
        <path d="M 150 21 Q 158 14 166 21 Z" fill="#015551" />
        <rect x="148" y="33" width="20" height="24" rx="5" fill="#015551" />
        {/* Kaki */}
        <rect x="150" y="57" width="7" height="14" fill="#1E293B" />
        <rect x="159" y="57" width="7" height="14" fill="#1E293B" />

        {/* Papan Salju */}
        <motion.path
          animate={{ scaleX: modeSolusi ? 1 : 0.42 }}
          style={{ originX: '160px' }}
          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
          d="M 88 83 L 228 83 Q 240 83 244 75 L 236 75 Q 232 79 224 79 L 92 79 Z"
          fill={modeSolusi ? '#015551' : '#475569'}
        />
        {/* Sepatu Bot */}
        <path
          d="M 148 69 L 167 69 L 169 77 L 177 79 L 147 79 Z"
          fill="#57B4BA"
          stroke="#015551"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </motion.g>

      {/* Label Batas Salju & Kedalaman Amblas 25 cm */}
      {!modeSolusi ? (
        <g stroke="#FE4F2D" strokeWidth="1.4" strokeDasharray="3 2">
          <line x1="214" y1="88" x2="214" y2="112" />
          <text x="220" y="103" textAnchor="start" fontSize="8.5" fontWeight="800" fill="#C8371B" stroke="none">
            Amblas 25 cm
          </text>
        </g>
      ) : (
        <text x="296" y="124" textAnchor="end" fontSize="8.5" fontWeight="800" fill="#015551">
          Batas salju: 2.000 Pa
        </text>
      )}
    </svg>
  );
}

function SvgMisiFondasi({
  modeSolusi,
  infoGaya,
}: {
  modeSolusi: boolean;
  infoGaya: string;
}) {
  return (
    <svg viewBox="0 0 320 140" className="w-full h-full bg-[#FDF6EE]">
      {/* Lapisan Tanah Lempung Lunak */}
      <rect x="0" y="90" width="320" height="50" fill="#C98A63" />
      <line x1="0" y1="90" x2="320" y2="90" stroke="#8C5332" strokeWidth="2.5" />
      <path d="M 0 110 Q 80 105 160 110 T 320 110 L 320 140 L 0 140 Z" fill="#A66A46" />

      {/* Panah Beban Total */}
      <motion.g
        animate={{ y: modeSolusi ? [0, 2, 0] : [0, 4, 0] }}
        transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
      >
        <line x1="96" y1="14" x2="96" y2="38" stroke="#FE4F2D" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="89,35 103,35 96,44" fill="#FE4F2D" />
        <rect x="10" y="14" width="76" height="18" rx="9" fill="#FFFFFF" stroke="#FE4F2D" strokeWidth="1.2" />
        <text x="48" y="26" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#C8371B">
          {infoGaya}
        </text>
      </motion.g>

      {/* Gedung Sekolah + Tiang Utama + Pelat Fondasi Beton */}
      <motion.g
        animate={{
          y: modeSolusi ? 0 : 8,
          rotate: modeSolusi ? 0 : -2,
        }}
        style={{ originX: '160px', originY: '84px' }}
        transition={{ type: 'spring', stiffness: 170, damping: 16 }}
      >
        {/* Atap & Dinding Sekolah */}
        <polygon points="122,36 160,14 198,36" fill="#FE4F2D" stroke="#1E293B" strokeWidth="1.5" />
        <rect x="128" y="36" width="64" height="32" fill="#FDFBEE" stroke="#1E293B" strokeWidth="1.5" />
        <rect x="136" y="44" width="12" height="12" rx="1.5" fill="#57B4BA" />
        <rect x="172" y="44" width="12" height="12" rx="1.5" fill="#57B4BA" />
        <rect x="154" y="47" width="12" height="21" fill="#015551" />

        {/* Tiang Utama */}
        <rect x="151" y="68" width="18" height="12" fill="#94A3B8" stroke="#1E293B" strokeWidth="1.5" />

        {/* Pelat Tapak Fondasi Beton */}
        <motion.rect
          animate={{
            width: modeSolusi ? 124 : 74,
            x: modeSolusi ? 98 : 123,
            fill: modeSolusi ? '#015551' : '#64748B',
          }}
          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
          y="80"
          height="11"
          rx="2.5"
          stroke="#1E293B"
          strokeWidth="1.5"
        />

        {/* Retakan pada Dinding Sekolah saat Tapak Terlalu Sempit */}
        {!modeSolusi && (
          <path
            d="M 134 40 L 139 47 L 135 54 L 140 61"
            fill="none"
            stroke="#FE4F2D"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        )}
      </motion.g>

      {/* Info Batas Tanah */}
      <text x="262" y="114" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FDFBEE">
        Batas: 25.000 Pa
      </text>
    </svg>
  );
}
