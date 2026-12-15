'use client';

import React from 'react';

interface IlustrasiSoalKuisProps {
  ilustrasi?: string;
  kompak?: boolean;
}

const C = {
  bg: '#fdfbee',
  orange: '#fe4f2d',
  teal: '#015551',
  aqua: '#57b4ba',
  ink: '#1e293b',
  muted: '#64748b',
  card: '#ffffff',
};

function renderDiagram(kode: string) {
  switch (kode) {
    case 'soal_1':
      return (
        <svg viewBox="0 0 320 130" className="w-full h-auto" role="img" aria-label="Diagram palu memukul paku ke dinding">
          <rect x="235" y="10" width="75" height="110" rx="6" fill="#e2e8f0" stroke={C.ink} strokeWidth="2" />
          <text x="272" y="108" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.ink}>Tembok</text>
          {/* Paku */}
          <rect x="115" y="50" width="12" height="30" rx="2" fill={C.teal} />
          <polygon points="127,59 225,59 242,65 225,71 127,71" fill={C.aqua} stroke={C.ink} strokeWidth="1.5" />
          {/* Palu & panah F */}
          <rect x="35" y="42" width="42" height="44" rx="4" fill={C.ink} />
          <rect x="48" y="86" width="14" height="34" rx="3" fill={C.orange} />
          <line x1="82" y1="65" x2="108" y2="65" stroke={C.orange} strokeWidth="3" />
          <polygon points="108,60 116,65 108,70" fill={C.orange} />
          <text x="95" y="54" textAnchor="middle" fontSize="11" fontWeight="bold" fill={C.orange}>F</text>
          <text x="155" y="42" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.teal}>Kepala tumpul</text>
          <text x="210" y="92" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.teal}>Ujung runcing</text>
        </svg>
      );

    case 'soal_2':
      return (
        <svg viewBox="0 0 320 140" className="w-full h-auto" role="img" aria-label="Perbandingan jejak sepatu hak runcing dan sol lebar di pasir">
          <text x="80" y="20" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill={C.orange}>
            Hak Runcing
          </text>
          <text x="232" y="20" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill={C.teal}>
            Sandal Sol Lebar
          </text>

          {/* Lapisan pasir basah */}
          <rect x="10" y="82" width="300" height="46" rx="8" fill="#fde68a" stroke={C.ink} strokeWidth="1.5" />
          {/* Lekukan jejak dalam di pasir untuk hak runcing */}
          <path d="M38,82 L43,104 L53,104 L58,82 Z" fill="#f59e0b" opacity="0.45" />
          {/* Lekukan jejak dangkal untuk sol lebar */}
          <rect x="182" y="82" width="96" height="4" rx="2" fill="#f59e0b" opacity="0.35" />

          {/* Sepatu Hak Tinggi (kiri) */}
          {/* Batang hak runcing menancap ke pasir */}
          <polygon points="43,66 51,66 49,102 45,102" fill={C.ink} />
          {/* Bodi sepatu hak tinggi */}
          <path
            d="M42,35 C46,48 58,54 78,56 L116,71 C122,73 122,79 115,80 L88,80 C74,79 64,66 52,67 L42,67 Z"
            fill={C.orange}
            stroke={C.ink}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Bukaan dalam sepatu */}
          <path
            d="M46,38 C52,47 62,51 77,53 C64,53 54,48 46,38 Z"
            fill={C.bg}
          />

          {/* Sepatu / Sandal Sol Lebar (kanan) */}
          {/* Bodi atas */}
          <path
            d="M186,73 L188,53 C196,50 206,57 218,57 C228,57 235,49 242,50 L268,64 C274,67 276,70 276,73 Z"
            fill={C.teal}
            stroke={C.ink}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Aksen tali/strip */}
          <line x1="234" y1="54" x2="246" y2="62" stroke={C.aqua} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="242" y1="52" x2="254" y2="60" stroke={C.aqua} strokeWidth="2.5" strokeLinecap="round" />
          {/* Sol datar lebar */}
          <rect x="182" y="73" width="96" height="10" rx="4" fill={C.card} stroke={C.ink} strokeWidth="1.5" />

          <text x="80" y="118" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.ink}>
            Jejak dalam
          </text>
          <text x="232" y="118" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.ink}>
            Jejak dangkal
          </text>
        </svg>
      );

    case 'soal_3':
      return (
        <svg viewBox="0 0 320 130" className="w-full h-auto" role="img" aria-label="Kotak laboratorium 24 kg di atas meja dengan alas 40 cm x 30 cm">
          <rect x="25" y="88" width="270" height="12" rx="3" fill={C.teal} />
          <rect x="45" y="100" width="12" height="22" fill={C.ink} />
          <rect x="263" y="100" width="12" height="22" fill={C.ink} />
          <rect x="95" y="34" width="130" height="54" rx="6" fill={C.aqua} stroke={C.ink} strokeWidth="2" />
          <text x="160" y="58" textAnchor="middle" fontSize="12" fontWeight="bold" fill={C.card}>m = 24 kg</text>
          <text x="160" y="75" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.bg}>Alas: 40 cm × 30 cm</text>
          <line x1="255" y1="26" x2="255" y2="62" stroke={C.orange} strokeWidth="2.5" />
          <polygon points="250,60 255,69 260,60" fill={C.orange} />
          <text x="255" y="19" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.orange}>g = 10 m/s²</text>
        </svg>
      );

    case 'soal_4':
      return (
        <svg viewBox="0 0 320 120" className="w-full h-auto" role="img" aria-label="Tiga benda berujung sempit: kapak, jarum suntik, dan paku payung">
          {/* Kapak */}
          <rect x="42" y="25" width="10" height="72" rx="3" fill={C.ink} />
          <polygon points="52,28 84,22 84,54 52,46" fill={C.orange} stroke={C.ink} strokeWidth="1.5" />
          <text x="62" y="112" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.ink}>1. Mata Kapak</text>
          {/* Jarum suntik */}
          {/* Tutup & batang pendorong (plunger) */}
          <rect x="149" y="13" width="18" height="4" rx="1.5" fill={C.teal} stroke={C.ink} strokeWidth="1.2" />
          <rect x="156" y="17" width="4" height="17" fill="#cbd5e1" stroke={C.ink} strokeWidth="1.1" />
          {/* Sayap pegangan tabung (flange) */}
          <rect x="144" y="34" width="28" height="3.5" rx="1.5" fill={C.teal} stroke={C.ink} strokeWidth="1.1" />
          {/* Tabung suntik + cairan + garis ukur */}
          <rect x="150" y="37.5" width="16" height="30" rx="2" fill={C.card} stroke={C.ink} strokeWidth="1.4" />
          <rect x="151" y="49" width="14" height="17.5" fill={C.aqua} opacity="0.85" />
          <line x1="151" y1="44" x2="156" y2="44" stroke={C.ink} strokeWidth="1" />
          <line x1="151" y1="50" x2="157" y2="50" stroke={C.ink} strokeWidth="1" />
          <line x1="151" y1="56" x2="156" y2="56" stroke={C.ink} strokeWidth="1" />
          <line x1="151" y1="62" x2="157" y2="62" stroke={C.ink} strokeWidth="1" />
          {/* Leher kerucut jarum (hub) */}
          <polygon points="154,67.5 162,67.5 160,74 156,74" fill={C.orange} stroke={C.ink} strokeWidth="1.2" />
          {/* Jarum logam runcing */}
          <polygon points="157.2,74 158.8,74 158.8,94 158,98 157.2,95" fill={C.ink} />
          <text x="158" y="112" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.ink}>2. Jarum Suntik</text>
          {/* Paku payung */}
          <ellipse cx="255" cy="38" rx="22" ry="8" fill={C.teal} stroke={C.ink} strokeWidth="1.5" />
          <polygon points="251,46 259,46 255,88" fill={C.orange} stroke={C.ink} strokeWidth="1.2" />
          <text x="255" y="112" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.ink}>3. Paku Payung</text>
        </svg>
      );

    case 'soal_5':
      return (
        <svg viewBox="0 0 320 130" className="w-full h-auto" role="img" aria-label="Perbandingan empat balok P, Q, R, dan S di atas lantai">
          <line x1="10" y1="96" x2="310" y2="96" stroke={C.ink} strokeWidth="2.5" />
          {[
            { x: 18, w: 54, label: 'P', f: '120 N', a: '0,04 m²', col: C.teal },
            { x: 92, w: 40, label: 'Q', f: '120 N', a: '0,02 m²', col: C.orange },
            { x: 158, w: 54, label: 'R', f: '240 N', a: '0,04 m²', col: C.aqua },
            { x: 232, w: 72, label: 'S', f: '300 N', a: '0,10 m²', col: C.teal },
          ].map((b) => (
            <g key={b.label}>
              <rect x={b.x} y="42" width={b.w} height="54" rx="4" fill={b.col} stroke={C.ink} strokeWidth="1.5" />
              <text x={b.x + b.w / 2} y="64" textAnchor="middle" fontSize="11" fontWeight="bold" fill={C.card}>{b.label}</text>
              <text x={b.x + b.w / 2} y="80" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.bg}>{b.f}</text>
              <text x={b.x + b.w / 2} y="113" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>{b.a}</text>
            </g>
          ))}
        </svg>
      );

    case 'soal_6':
      return (
        <svg viewBox="0 0 320 130" className="w-full h-auto" role="img" aria-label="Balok kayu menekan plastisin lunak dengan gaya F dan luas alas A">
          <rect x="35" y="76" width="250" height="40" rx="8" fill="#fca5a5" stroke={C.ink} strokeWidth="1.5" />
          <text x="160" y="106" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.ink}>Plastisin Lunak</text>
          <rect x="105" y="40" width="110" height="44" rx="4" fill={C.teal} stroke={C.ink} strokeWidth="1.8" />
          <text x="160" y="66" textAnchor="middle" fontSize="11" fontWeight="bold" fill={C.card}>Balok Kayu (A)</text>
          <line x1="160" y1="12" x2="160" y2="33" stroke={C.orange} strokeWidth="3" />
          <polygon points="154,31 160,40 166,31" fill={C.orange} />
          <text x="182" y="25" fontSize="11" fontWeight="bold" fill={C.orange}>F</text>
        </svg>
      );

    case 'soal_7':
      return (
        <svg viewBox="0 0 320 130" className="w-full h-auto" role="img" aria-label="Akuarium kaca di atas meja kayu dengan label data">
          <rect x="20" y="92" width="280" height="12" rx="3" fill="#b45309" />
          <rect x="85" y="34" width="140" height="58" rx="4" fill="#e0f2fe" stroke={C.teal} strokeWidth="2" />
          <text x="155" y="57" textAnchor="middle" fontSize="11" fontWeight="bold" fill={C.teal}>F = 250 N</text>
          <text x="155" y="75" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.ink}>Alas = 0,25 m²</text>
          <text x="48" y="65" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.muted}>t = 40 cm</text>
          <circle cx="272" cy="36" r="18" fill={C.card} stroke={C.ink} strokeWidth="1.5" />
          <text x="272" y="40" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>07.30</text>
        </svg>
      );

    case 'soal_8':
      return (
        <svg viewBox="0 0 320 130" className="w-full h-auto" role="img" aria-label="Sketsa tiang jembatan dan tapak fondasi beton di tanah rawa">
          <rect x="10" y="88" width="300" height="34" rx="4" fill="#cbd5e1" stroke={C.ink} strokeWidth="1.5" />
          <text x="160" y="112" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.ink}>Tanah Rawa Lunak</text>
          <rect x="30" y="20" width="260" height="16" rx="3" fill={C.teal} />
          <rect x="138" y="36" width="44" height="36" fill={C.aqua} stroke={C.ink} strokeWidth="1.5" />
          <rect x="95" y="72" width="130" height="18" rx="3" fill={C.orange} stroke={C.ink} strokeWidth="1.5" />
          <text x="160" y="84" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.card}>Tapak Fondasi Beton (A)</text>
        </svg>
      );

    case 'soal_9':
      return (
        <svg viewBox="0 0 320 140" className="w-full h-auto" role="img" aria-label="Pendaki 500 N melintasi salju lunak batas maksimal 4000 Pa">
          {/* Lapisan salju lunak */}
          <rect x="10" y="92" width="300" height="38" rx="8" fill="#e0f2fe" stroke={C.teal} strokeWidth="1.5" />
          <text x="160" y="115" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill={C.teal}>
            Salju Lunak · Maks 4.000 Pa
          </text>

          {/* Pendaki es (ransel, topi kupluk, jaket parka, tongkat, sepatu salju) */}
          {/* Ransel */}
          <rect x="131" y="34" width="12" height="24" rx="4" fill={C.orange} stroke={C.ink} strokeWidth="1.3" />
          {/* Kepala & kupluk */}
          <circle cx="152" cy="23" r="8" fill="#fde68a" stroke={C.ink} strokeWidth="1.3" />
          <path d="M144,21 C145,13 159,13 160,21 Z" fill={C.orange} stroke={C.ink} strokeWidth="1.2" />
          <circle cx="152" cy="12" r="2.5" fill={C.card} stroke={C.ink} strokeWidth="1" />
          {/* Jaket parka */}
          <rect x="142" y="32" width="20" height="28" rx="5" fill={C.teal} stroke={C.ink} strokeWidth="1.3" />
          {/* Lengan & tongkat pendaki */}
          <line x1="158" y1="38" x2="174" y2="52" stroke={C.teal} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="174" y1="48" x2="174" y2="92" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
          <circle cx="174" cy="87" r="3.5" fill={C.aqua} stroke={C.ink} strokeWidth="1" />
          {/* Kaki & sepatu bot */}
          <rect x="144" y="60" width="7" height="19" rx="2" fill={C.ink} />
          <rect x="154" y="60" width="7" height="19" rx="2" fill={C.ink} />
          <rect x="143" y="76" width="11" height="7" rx="2" fill={C.orange} stroke={C.ink} strokeWidth="1.1" />
          <rect x="153" y="76" width="11" height="7" rx="2" fill={C.orange} stroke={C.ink} strokeWidth="1.1" />
          {/* Alas sepatu salju lebar */}
          <rect x="122" y="83" width="64" height="9" rx="4.5" fill={C.aqua} stroke={C.ink} strokeWidth="1.4" />

          {/* Panah gaya berat F = 500 N */}
          <line x1="226" y1="26" x2="226" y2="66" stroke={C.orange} strokeWidth="3" />
          <polygon points="220,64 232,64 226,74" fill={C.orange} />
          <text x="236" y="48" fontSize="10.5" fontWeight="bold" fill={C.orange}>
            F = 500 N
          </text>
          <text x="154" y="102" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill={C.ink}>
            Alas Sepatu (A)
          </text>
        </svg>
      );

    case 'soal_10':
      return (
        <svg viewBox="0 0 320 130" className="w-full h-auto" role="img" aria-label="Peti kemas 750 N di atas lantai gudang luas 2500 cm²">
          <line x1="20" y1="96" x2="300" y2="96" stroke={C.ink} strokeWidth="3" />
          <rect x="85" y="36" width="150" height="60" rx="5" fill={C.teal} stroke={C.ink} strokeWidth="2" />
          <text x="160" y="62" textAnchor="middle" fontSize="12" fontWeight="bold" fill={C.card}>F = 750 N</text>
          <text x="160" y="80" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.bg}>Luas Alas = 2.500 cm²</text>
          <text x="160" y="114" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.muted}>Lantai Gudang</text>
        </svg>
      );

    case 'soal_11':
      return (
        <svg viewBox="0 0 320 110" className="w-full h-auto" role="img" aria-label="Bagan alur 4 langkah algoritma menentukan luas alas minimal">
          {[1, 2, 3, 4].map((n, idx) => {
            const x = 18 + idx * 76;
            return (
              <g key={n}>
                <rect x={x} y="28" width="56" height="48" rx="8" fill={C.card} stroke={C.teal} strokeWidth="2" />
                <text x={x + 28} y="50" textAnchor="middle" fontSize="12" fontWeight="bold" fill={C.orange}>{n}</text>
                <text x={x + 28} y="66" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>Langkah</text>
                {idx < 3 && (
                  <text x={x + 66} y="56" textAnchor="middle" fontSize="14" fontWeight="bold" fill={C.teal}>→</text>
                )}
              </g>
            );
          })}
          <text x="160" y="96" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.muted}>Urutkan alur mencari luas minimal (A)</text>
        </svg>
      );

    case 'soal_12':
      return (
        <svg viewBox="0 0 320 130" className="w-full h-auto" role="img" aria-label="Lemari arsip besi 900 N dengan 4 kaki penyangga 25 cm²">
          <line x1="20" y1="104" x2="300" y2="104" stroke={C.ink} strokeWidth="2.5" />
          <rect x="85" y="24" width="150" height="58" rx="5" fill={C.aqua} stroke={C.ink} strokeWidth="2" />
          <text x="160" y="50" textAnchor="middle" fontSize="12" fontWeight="bold" fill={C.card}>F = 900 N</text>
          <text x="160" y="68" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.bg}>4 Kaki Penyangga</text>
          {[96, 134, 174, 212].map((kx) => (
            <rect key={kx} x={kx} y="82" width="12" height="22" fill={C.teal} stroke={C.ink} strokeWidth="1.2" />
          ))}
          <text x="160" y="120" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.orange}>Tiap kaki = 25 cm²</text>
        </svg>
      );

    case 'soal_13':
      return (
        <svg viewBox="0 0 320 125" className="w-full h-auto" role="img" aria-label="Balok F = 500 N luas 250 cm² dan catatan perhitungan siswa">
          <line x1="15" y1="95" x2="175" y2="95" stroke={C.ink} strokeWidth="2.5" />
          <rect x="45" y="42" width="100" height="53" rx="5" fill={C.teal} stroke={C.ink} strokeWidth="1.8" />
          <text x="95" y="65" textAnchor="middle" fontSize="11" fontWeight="bold" fill={C.card}>F = 500 N</text>
          <text x="95" y="82" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.bg}>A = 250 cm²</text>
          <rect x="195" y="20" width="108" height="86" rx="6" fill={C.card} stroke={C.orange} strokeWidth="2" />
          <text x="249" y="40" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.orange}>Catatan Siswa</text>
          <text x="249" y="58" textAnchor="middle" fontSize="9" fill={C.ink}>1. F = 500 N</text>
          <text x="249" y="73" textAnchor="middle" fontSize="9" fill={C.ink}>2. A = 250 ÷ ?</text>
          <text x="249" y="88" textAnchor="middle" fontSize="9" fill={C.ink}>3. P = F ÷ A</text>
        </svg>
      );

    case 'soal_14':
      return (
        <svg viewBox="0 0 320 125" className="w-full h-auto" role="img" aria-label="Meja belajar 640 N dengan luas total kaki 0,032 m²">
          <line x1="25" y1="98" x2="295" y2="98" stroke={C.ink} strokeWidth="2.5" />
          <rect x="75" y="34" width="170" height="14" rx="3" fill={C.teal} stroke={C.ink} strokeWidth="1.8" />
          <rect x="88" y="48" width="12" height="50" fill={C.aqua} stroke={C.ink} strokeWidth="1.5" />
          <rect x="220" y="48" width="12" height="50" fill={C.aqua} stroke={C.ink} strokeWidth="1.5" />
          <text x="160" y="24" textAnchor="middle" fontSize="11" fontWeight="bold" fill={C.orange}>F = 640 N</text>
          <text x="160" y="75" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.ink}>Total A = 0,032 m²</text>
          <text x="160" y="114" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.muted}>Audit 4 Langkah Rumus P = F ÷ A</text>
        </svg>
      );

    case 'soal_15':
      return (
        <svg viewBox="0 0 320 130" className="w-full h-auto" role="img" aria-label="Perbandingan Balok X 6 kg alas 30 cm² vs Balok Y 12 kg alas 120 cm²">
          <line x1="15" y1="96" x2="305" y2="96" stroke={C.ink} strokeWidth="2.5" />
          {/* Balok X */}
          <rect x="48" y="46" width="54" height="50" rx="4" fill={C.orange} stroke={C.ink} strokeWidth="1.8" />
          <text x="75" y="68" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill={C.card}>Balok X</text>
          <text x="75" y="84" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.bg}>6 kg</text>
          <text x="75" y="114" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.ink}>Alas 30 cm²</text>
          {/* Balok Y */}
          <rect x="165" y="34" width="115" height="62" rx="4" fill={C.teal} stroke={C.ink} strokeWidth="1.8" />
          <text x="222" y="60" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill={C.card}>Balok Y</text>
          <text x="222" y="78" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.bg}>12 kg</text>
          <text x="222" y="114" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.ink}>Alas 120 cm²</text>
        </svg>
      );

    default:
      return null;
  }
}

export function IlustrasiSoalKuis({ ilustrasi, kompak = false }: IlustrasiSoalKuisProps) {
  if (!ilustrasi) return null;
  const diagram = renderDiagram(ilustrasi);
  if (!diagram) return null;

  return (
    <div
      className={`w-full mx-auto rounded-xl border border-border bg-[#fdfbee] p-2.5 shadow-xs ${
        kompak ? 'max-w-[260px]' : 'max-w-[340px]'
      }`}
    >
      {diagram}
    </div>
  );
}
