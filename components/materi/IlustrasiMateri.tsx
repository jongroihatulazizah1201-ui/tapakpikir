'use client';

import React from 'react';

interface IlustrasiMateriProps {
  kode: string;
  layar: number; // 1 atau 2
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

function renderDiagram(kode: string, layar: number) {
  const key = `${kode.toUpperCase()}-${layar}`;

  switch (key) {
    case 'M-01-1':
      return (
        <svg
          viewBox="0 0 340 155"
          className="w-full h-auto"
          role="img"
          aria-label="Perbandingan telapak kaki menginjak kerikil runcing dan batu pipih lebar"
        >
          {/* Kiri: Kerikil Runcing */}
          <rect x="8" y="8" width="156" height="139" rx="10" fill={C.card} stroke="#fed7aa" strokeWidth="1.5" />
          <text x="86" y="25" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.orange}>
            Kerikil Runcing
          </text>
          {/* Telapak kaki */}
          <rect x="46" y="42" width="80" height="22" rx="11" fill="#fde68a" stroke={C.ink} strokeWidth="1.5" />
          <text x="86" y="56" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>
            Berat Tubuh
          </text>
          {/* Panah tekan terpusat */}
          <line x1="86" y1="66" x2="86" y2="85" stroke={C.orange} strokeWidth="3" />
          <polygon points="81,84 91,84 86,92" fill={C.orange} />
          {/* Kerikil runcing */}
          <polygon points="74,114 86,93 98,114" fill="#94a3b8" stroke={C.ink} strokeWidth="1.5" />
          <line x1="28" y1="114" x2="144" y2="114" stroke={C.ink} strokeWidth="1.5" />
          <text x="86" y="130" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.orange}>
            Sentuh sempit → Tekanan besar
          </text>

          {/* Kanan: Batu Pipih Lebar */}
          <rect x="176" y="8" width="156" height="139" rx="10" fill={C.card} stroke="#99f6e4" strokeWidth="1.5" />
          <text x="254" y="25" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.teal}>
            Batu Pipih Lebar
          </text>
          {/* Telapak kaki */}
          <rect x="214" y="42" width="80" height="22" rx="11" fill="#fde68a" stroke={C.ink} strokeWidth="1.5" />
          <text x="254" y="56" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>
            Berat Tubuh
          </text>
          {/* Panah menyebar */}
          <line x1="226" y1="67" x2="226" y2="85" stroke={C.teal} strokeWidth="2" />
          <polygon points="222,84 230,84 226,90" fill={C.teal} />
          <line x1="254" y1="67" x2="254" y2="85" stroke={C.teal} strokeWidth="2" />
          <polygon points="250,84 258,84 254,90" fill={C.teal} />
          <line x1="282" y1="67" x2="282" y2="85" stroke={C.teal} strokeWidth="2" />
          <polygon points="278,84 286,84 282,90" fill={C.teal} />
          {/* Batu pipih */}
          <rect x="206" y="92" width="96" height="22" rx="6" fill="#cbd5e1" stroke={C.ink} strokeWidth="1.5" />
          <line x1="192" y1="114" x2="316" y2="114" stroke={C.ink} strokeWidth="1.5" />
          <text x="254" y="130" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.teal}>
            Sentuh lebar → Tekanan kecil
          </text>
        </svg>
      );

    case 'M-01-2':
      return (
        <svg
          viewBox="0 0 340 150"
          className="w-full h-auto"
          role="img"
          aria-label="Penerapan ujung paku dan mata pisau vs selaput kaki bebek di lumpur"
        >
          {/* Kiri: Paku & Pisau */}
          <rect x="8" y="8" width="156" height="134" rx="10" fill={C.card} stroke="#fed7aa" strokeWidth="1.5" />
          <text x="86" y="25" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.orange}>
            Perbesar Tekanan (Ujung Sempit)
          </text>
          {/* Paku */}
          <rect x="44" y="42" width="24" height="7" rx="2" fill={C.teal} />
          <polygon points="52,49 60,49 58,88 56,98 54,88" fill={C.aqua} stroke={C.ink} strokeWidth="1.3" />
          {/* Pisau */}
          <rect x="95" y="45" width="32" height="9" rx="3" fill={C.orange} />
          <polygon points="95,54 127,54 121,88 95,88" fill="#cbd5e1" stroke={C.ink} strokeWidth="1.3" />
          <line x1="26" y1="98" x2="146" y2="98" stroke="#92400e" strokeWidth="3" />
          <text x="86" y="116" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>
            Ujung Paku &amp; Mata Pisau
          </text>
          <text x="86" y="130" textAnchor="middle" fontSize="8.5" fill={C.muted}>
            Mudah menembus / memotong
          </text>

          {/* Kanan: Kaki Bebek */}
          <rect x="176" y="8" width="156" height="134" rx="10" fill={C.card} stroke="#99f6e4" strokeWidth="1.5" />
          <text x="254" y="25" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.teal}>
            Perkecil Tekanan (Alas Lebar)
          </text>
          {/* Kaki bebek berselaput */}
          <rect x="249" y="40" width="10" height="30" rx="3" fill="#f59e0b" stroke={C.ink} strokeWidth="1.2" />
          <path
            d="M254 68 L222 95 Q238 90 254 96 Q270 90 286 95 Z"
            fill="#fbbf24"
            stroke={C.ink}
            strokeWidth="1.5"
          />
          <rect x="194" y="96" width="120" height="12" rx="4" fill="#d6d3d1" />
          <text x="254" y="121" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>
            Selaput Kaki Bebek
          </text>
          <text x="254" y="134" textAnchor="middle" fontSize="8.5" fill={C.muted}>
            Tidak mudah amblas di lumpur
          </text>
        </svg>
      );

    case 'M-02-1':
      return (
        <svg
          viewBox="0 0 340 150"
          className="w-full h-auto"
          role="img"
          aria-label="Diagram gaya tekan tegak lurus 90 derajat vs gaya menyerong"
        >
          {/* Kiri: Tegak Lurus 90° */}
          <rect x="8" y="8" width="156" height="134" rx="10" fill={C.card} stroke="#99f6e4" strokeWidth="1.5" />
          <text x="86" y="25" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.teal}>
            Tegak Lurus (90°) · Efektif
          </text>
          {/* Panah F lurus */}
          <line x1="86" y1="36" x2="86" y2="66" stroke={C.teal} strokeWidth="3.5" />
          <polygon points="80,65 92,65 86,75" fill={C.teal} />
          <text x="104" y="54" fontSize="10" fontWeight="bold" fill={C.teal}>F</text>
          {/* Siku 90 */}
          <polyline points="86,69 94,69 94,77" fill="none" stroke={C.ink} strokeWidth="1.3" />
          {/* Paku & kayu */}
          <rect x="74" y="77" width="24" height="6" rx="1.5" fill={C.ink} />
          <polygon points="82,83 90,83 88,112 86,120 84,112" fill={C.aqua} stroke={C.ink} strokeWidth="1.3" />
          <rect x="36" y="102" width="100" height="24" rx="4" fill="#fde68a" opacity="0.7" stroke="#b45309" strokeWidth="1.2" />
          <text x="86" y="137" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill={C.teal}>
            Dorongan penuh ke bawah
          </text>

          {/* Kanan: Menyerong */}
          <rect x="176" y="8" width="156" height="134" rx="10" fill={C.card} stroke="#fed7aa" strokeWidth="1.5" />
          <text x="254" y="25" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.orange}>
            Menyerong · Tidak Efektif
          </text>
          {/* Panah miring */}
          <line x1="216" y1="42" x2="244" y2="68" stroke={C.orange} strokeWidth="3" strokeDasharray="4 2" />
          <polygon points="240,70 248,63 250,74" fill={C.orange} />
          {/* Paku miring sedikit */}
          <rect x="242" y="77" width="24" height="6" rx="1.5" fill={C.ink} />
          <polygon points="250,83 258,83 256,105 254,111 252,105" fill={C.aqua} stroke={C.ink} strokeWidth="1.3" />
          <rect x="204" y="102" width="100" height="24" rx="4" fill="#fde68a" opacity="0.7" stroke="#b45309" strokeWidth="1.2" />
          <text x="254" y="137" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill={C.orange}>
            Sebagian gaya terbuang
          </text>
        </svg>
      );

    case 'M-02-2':
      return (
        <svg
          viewBox="0 0 340 150"
          className="w-full h-auto"
          role="img"
          aria-label="Diagram konversi massa benda diam menjadi gaya berat F = m kali g"
        >
          <rect x="10" y="8" width="320" height="134" rx="10" fill={C.card} stroke="#cbd5e1" strokeWidth="1.5" />
          {/* Peti di kiri */}
          <rect x="34" y="34" width="84" height="58" rx="6" fill={C.aqua} stroke={C.teal} strokeWidth="2" />
          <text x="76" y="59" textAnchor="middle" fontSize="11" fontWeight="bold" fill={C.card}>
            Peti Diam
          </text>
          <text x="76" y="75" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.bg}>
            m = 15 kg
          </text>
          {/* Lantai */}
          <line x1="20" y1="118" x2="132" y2="118" stroke={C.ink} strokeWidth="2.5" />
          {/* Panah F */}
          <line x1="76" y1="92" x2="76" y2="111" stroke={C.orange} strokeWidth="3.5" />
          <polygon points="70,109 82,109 76,117" fill={C.orange} />
          <text x="76" y="133" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.orange}>
            Menekan lantai (F)
          </text>

          {/* Alur konversi kanan */}
          <rect x="148" y="24" width="168" height="102" rx="8" fill={C.bg} stroke={C.aqua} strokeWidth="1.5" />
          <text x="232" y="43" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.teal}>
            Hitung Gaya Berat (F)
          </text>
          <text x="232" y="61" textAnchor="middle" fontSize="10" fill={C.ink}>
            g ≈ 10 m/s² (gravitasi)
          </text>
          <rect x="166" y="71" width="132" height="24" rx="6" fill={C.teal} />
          <text x="232" y="87" textAnchor="middle" fontSize="11" fontWeight="bold" fill={C.card}>
            F = m × g
          </text>
          <text x="232" y="114" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.orange}>
            15 × 10 = 150 N
          </text>
        </svg>
      );

    case 'M-03-1':
      return (
        <svg
          viewBox="0 0 340 150"
          className="w-full h-auto"
          role="img"
          aria-label="Faktor gaya tekan berbanding lurus terhadap tekanan pada luas alas sama"
        >
          {/* Kiri: Pukulan Pelan */}
          <rect x="8" y="8" width="156" height="134" rx="10" fill={C.card} stroke="#99f6e4" strokeWidth="1.5" />
          <text x="86" y="25" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.teal}>
            Gaya Kecil (Pukulan Pelan)
          </text>
          <line x1="86" y1="36" x2="86" y2="56" stroke={C.aqua} strokeWidth="2.5" />
          <polygon points="81,55 91,55 86,62" fill={C.aqua} />
          <text x="104" y="50" fontSize="9.5" fontWeight="bold" fill={C.teal}>F kecil</text>
          {/* Kayu & Paku dangkal */}
          <rect x="34" y="92" width="104" height="30" rx="4" fill="#fde68a" stroke="#b45309" strokeWidth="1.3" />
          <rect x="76" y="64" width="20" height="5" rx="1.5" fill={C.ink} />
          <polygon points="83,69 89,69 88,97 86,102 84,97" fill={C.aqua} stroke={C.ink} strokeWidth="1.2" />
          <text x="86" y="135" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.teal}>
            Masuk dangkal (P kecil)
          </text>

          {/* Kanan: Pukulan Kuat */}
          <rect x="176" y="8" width="156" height="134" rx="10" fill={C.card} stroke="#fed7aa" strokeWidth="1.5" />
          <text x="254" y="25" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.orange}>
            Gaya Besar (Pukulan Kuat)
          </text>
          <line x1="254" y1="34" x2="254" y2="66" stroke={C.orange} strokeWidth="4.5" />
          <polygon points="247,65 261,65 254,75" fill={C.orange} />
          <text x="276" y="52" fontSize="9.5" fontWeight="bold" fill={C.orange}>F besar</text>
          {/* Kayu & Paku dalam */}
          <rect x="202" y="92" width="104" height="30" rx="4" fill="#fde68a" stroke="#b45309" strokeWidth="1.3" />
          <rect x="244" y="77" width="20" height="5" rx="1.5" fill={C.ink} />
          <polygon points="251,82 257,82 256,112 254,119 252,112" fill={C.orange} stroke={C.ink} strokeWidth="1.2" />
          <text x="254" y="135" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.orange}>
            Masuk dalam (P besar)
          </text>
        </svg>
      );

    case 'M-03-2':
      return (
        <svg
          viewBox="0 0 340 150"
          className="w-full h-auto"
          role="img"
          aria-label="Faktor luas bidang sentuh berbanding terbalik pada gaya berat sama 80 N"
        >
          {/* Kiri: Balok X Berdiri */}
          <rect x="8" y="8" width="156" height="134" rx="10" fill={C.card} stroke="#fed7aa" strokeWidth="1.5" />
          <text x="86" y="25" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.orange}>
            Balok X (Posisi Berdiri)
          </text>
          <rect x="70" y="34" width="32" height="66" rx="4" fill={C.orange} stroke={C.ink} strokeWidth="1.5" />
          <text x="86" y="70" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.card}>80 N</text>
          <line x1="28" y1="100" x2="144" y2="100" stroke={C.ink} strokeWidth="2" />
          <text x="86" y="117" textAnchor="middle" fontSize="9" fill={C.ink}>A = 0,02 m² (sempit)</text>
          <text x="86" y="132" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.orange}>
            P = 4.000 Pa (Besar)
          </text>

          {/* Kanan: Balok Y Rebah */}
          <rect x="176" y="8" width="156" height="134" rx="10" fill={C.card} stroke="#99f6e4" strokeWidth="1.5" />
          <text x="254" y="25" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.teal}>
            Balok Y (Posisi Rebah)
          </text>
          <rect x="212" y="68" width="84" height="32" rx="4" fill={C.aqua} stroke={C.ink} strokeWidth="1.5" />
          <text x="254" y="88" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.card}>80 N</text>
          <line x1="196" y1="100" x2="312" y2="100" stroke={C.ink} strokeWidth="2" />
          <text x="254" y="117" textAnchor="middle" fontSize="9" fill={C.ink}>A = 0,08 m² (lebar)</text>
          <text x="254" y="132" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.teal}>
            P = 1.000 Pa (Kecil)
          </text>
        </svg>
      );

    case 'M-04-1':
      return (
        <svg
          viewBox="0 0 340 148"
          className="w-full h-auto"
          role="img"
          aria-label="Diagram rumus tekanan zat padat P sama dengan F dibagi A beserta satuan SI"
        >
          <rect x="10" y="8" width="320" height="132" rx="10" fill={C.card} stroke="#99f6e4" strokeWidth="1.5" />
          {/* Kotak Rumus Utama */}
          <rect x="95" y="18" width="150" height="40" rx="8" fill={C.teal} />
          <text x="170" y="43" textAnchor="middle" fontSize="18" fontWeight="bold" fill={C.card}>
            P = F ÷ A
          </text>

          {/* 3 Kotak Satuan SI */}
          <rect x="20" y="70" width="94" height="58" rx="8" fill={C.bg} stroke={C.orange} strokeWidth="1.5" />
          <text x="67" y="88" textAnchor="middle" fontSize="12" fontWeight="bold" fill={C.orange}>P</text>
          <text x="67" y="103" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>Tekanan</text>
          <text x="67" y="118" textAnchor="middle" fontSize="8.5" fill={C.muted}>Pascal (Pa / N/m²)</text>

          <rect x="123" y="70" width="94" height="58" rx="8" fill={C.bg} stroke={C.teal} strokeWidth="1.5" />
          <text x="170" y="88" textAnchor="middle" fontSize="12" fontWeight="bold" fill={C.teal}>F</text>
          <text x="170" y="103" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>Gaya Tekan</text>
          <text x="170" y="118" textAnchor="middle" fontSize="8.5" fill={C.muted}>Newton (N)</text>

          <rect x="226" y="70" width="94" height="58" rx="8" fill={C.bg} stroke={C.aqua} strokeWidth="1.5" />
          <text x="273" y="88" textAnchor="middle" fontSize="12" fontWeight="bold" fill={C.teal}>A</text>
          <text x="273" y="103" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>Luas Sentuh</text>
          <text x="273" y="118" textAnchor="middle" fontSize="8.5" fill={C.muted}>meter² (m²)</text>
        </svg>
      );

    case 'M-04-2':
      return (
        <svg
          viewBox="0 0 340 150"
          className="w-full h-auto"
          role="img"
          aria-label="Diagram konversi satuan luas cm persegi ke meter persegi dan contoh perhitungan"
        >
          <rect x="10" y="8" width="320" height="134" rx="10" fill={C.card} stroke="#cbd5e1" strokeWidth="1.5" />
          {/* Header Konversi */}
          <rect x="24" y="18" width="292" height="28" rx="6" fill={C.bg} stroke={C.aqua} strokeWidth="1.5" />
          <text x="170" y="36" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill={C.teal}>
            Konversi Wajib: cm² ÷ 10.000 → m²
          </text>

          {/* Langkah 1 */}
          <rect x="24" y="58" width="132" height="68" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.3" />
          <text x="90" y="76" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.teal}>
            1. Ubah Luas (A)
          </text>
          <text x="90" y="95" textAnchor="middle" fontSize="9.5" fill={C.ink}>
            200 cm² ÷ 10.000
          </text>
          <text x="90" y="113" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill={C.orange}>
            = 0,02 m²
          </text>

          {/* Panah */}
          <line x1="160" y1="92" x2="178" y2="92" stroke={C.teal} strokeWidth="2.5" />
          <polygon points="177,87 185,92 177,97" fill={C.teal} />

          {/* Langkah 2 */}
          <rect x="188" y="58" width="128" height="68" rx="8" fill="#f0fdfa" stroke={C.teal} strokeWidth="1.5" />
          <text x="252" y="76" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.teal}>
            2. Hitung Tekanan
          </text>
          <text x="252" y="95" textAnchor="middle" fontSize="9.5" fill={C.ink}>
            400 N ÷ 0,02 m²
          </text>
          <text x="252" y="113" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill={C.teal}>
            = 20.000 Pa
          </text>
        </svg>
      );

    case 'M-05-1':
      return (
        <svg
          viewBox="0 0 340 150"
          className="w-full h-auto"
          role="img"
          aria-label="Pelurusan miskonsepsi antara jarum suntik ringan dan truk berat berban lebar"
        >
          {/* Kiri: Jarum Suntik */}
          <rect x="8" y="8" width="156" height="134" rx="10" fill={C.card} stroke="#fed7aa" strokeWidth="1.5" />
          <text x="86" y="25" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.orange}>
            Ringan ≠ Tekanan Kecil
          </text>
          {/* Jarum suntik */}
          <rect x="78" y="34" width="16" height="3.5" rx="1.5" fill={C.teal} stroke={C.ink} strokeWidth="1" />
          <rect x="84.5" y="37.5" width="3" height="8" fill="#cbd5e1" stroke={C.ink} strokeWidth="0.9" />
          <rect x="74" y="45.5" width="24" height="3" rx="1.5" fill={C.teal} stroke={C.ink} strokeWidth="0.9" />
          <rect x="79" y="48.5" width="14" height="22" rx="1.5" fill={C.card} stroke={C.ink} strokeWidth="1.2" />
          <rect x="80" y="57" width="12" height="12.5" fill={C.aqua} opacity="0.85" />
          <polygon points="83,70.5 89,70.5 87.5,76 84.5,76" fill={C.orange} stroke={C.ink} strokeWidth="1" />
          <polygon points="85.3,76 86.7,76 86.7,97 86,101 85.3,98" fill={C.ink} />
          <text x="86" y="116" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>
            Jarum Suntik
          </text>
          <text x="86" y="130" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill={C.orange}>
            Ujung sangat sempit → P tinggi
          </text>

          {/* Kanan: Truk Alat Berat */}
          <rect x="176" y="8" width="156" height="134" rx="10" fill={C.card} stroke="#99f6e4" strokeWidth="1.5" />
          <text x="254" y="25" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill={C.teal}>
            Berat ≠ Tekanan Besar
          </text>
          {/* Truk */}
          <rect x="204" y="48" width="66" height="30" rx="4" fill={C.teal} />
          <rect x="270" y="56" width="28" height="22" rx="3" fill={C.orange} />
          <circle cx="216" cy="84" r="9" fill={C.ink} />
          <circle cx="238" cy="84" r="9" fill={C.ink} />
          <circle cx="260" cy="84" r="9" fill={C.ink} />
          <circle cx="284" cy="84" r="9" fill={C.ink} />
          <line x1="194" y1="95" x2="314" y2="95" stroke={C.ink} strokeWidth="2" />
          <text x="254" y="116" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.ink}>
            Truk Banyak Ban Lebar
          </text>
          <text x="254" y="130" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill={C.teal}>
            Alas luas → Bobot tersebar
          </text>
        </svg>
      );

    case 'M-05-2':
      return (
        <div
          className="grid grid-cols-2 gap-2.5"
          role="region"
          aria-label="Dua kelompok penerapan tekanan zat padat: perkecil luas A dan perbesar luas A"
        >
          {/* Kiri: Perkecil A -> P Besar */}
          <div className="rounded-xl bg-white border border-[#fed7aa] p-2.5 flex flex-col justify-between gap-2 shadow-2xs">
            <div className="space-y-2">
              <div className="rounded-lg bg-[#fe4f2d] px-2 py-1.5 text-center">
                <p className="text-[11px] leading-tight font-extrabold text-white">
                  Perkecil Luas (A)
                </p>
                <p className="text-[10px] leading-tight font-bold text-[#fdfbee]">
                  Tekanan Besar (P↑)
                </p>
              </div>
              {/* Ikon mini: ujung runcing terpusat */}
              <svg viewBox="0 0 120 34" className="w-full h-7 mx-auto" aria-hidden="true">
                <polygon points="52,4 68,4 60,24" fill={C.orange} stroke={C.ink} strokeWidth="1.2" />
                <line x1="25" y1="26" x2="95" y2="26" stroke={C.ink} strokeWidth="1.8" />
                <line x1="60" y1="26" x2="60" y2="33" stroke={C.orange} strokeWidth="2" />
              </svg>
              <ul className="space-y-1 text-[11.5px] leading-[15px] font-semibold text-foreground/90">
                <li className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#fe4f2d] mt-[5px] shrink-0" />
                  <span>Ujung paku</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#fe4f2d] mt-[5px] shrink-0" />
                  <span>Mata kapak &amp; pisau</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#fe4f2d] mt-[5px] shrink-0" />
                  <span>Jarum jahit</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#fe4f2d] mt-[5px] shrink-0" />
                  <span>Pul sepatu bola</span>
                </li>
              </ul>
            </div>
            <div className="rounded-md bg-[#fe4f2d]/10 px-2 py-1 text-center">
              <p className="text-[10.5px] leading-tight font-bold text-[#c8371b]">
                Menembus / mencengkeram
              </p>
            </div>
          </div>

          {/* Kanan: Perbesar A -> P Kecil */}
          <div className="rounded-xl bg-white border border-[#99f6e4] p-2.5 flex flex-col justify-between gap-2 shadow-2xs">
            <div className="space-y-2">
              <div className="rounded-lg bg-[#015551] px-2 py-1.5 text-center">
                <p className="text-[11px] leading-tight font-extrabold text-white">
                  Perbesar Luas (A)
                </p>
                <p className="text-[10px] leading-tight font-bold text-[#fdfbee]">
                  Tekanan Kecil (P↓)
                </p>
              </div>
              {/* Ikon mini: alas lebar menyebar */}
              <svg viewBox="0 0 120 34" className="w-full h-7 mx-auto" aria-hidden="true">
                <rect x="26" y="8" width="68" height="14" rx="3" fill={C.aqua} stroke={C.ink} strokeWidth="1.2" />
                <line x1="16" y1="26" x2="104" y2="26" stroke={C.ink} strokeWidth="1.8" />
                <line x1="36" y1="26" x2="36" y2="32" stroke={C.teal} strokeWidth="1.5" />
                <line x1="60" y1="26" x2="60" y2="32" stroke={C.teal} strokeWidth="1.5" />
                <line x1="84" y1="26" x2="84" y2="32" stroke={C.teal} strokeWidth="1.5" />
              </svg>
              <ul className="space-y-1 text-[11.5px] leading-[15px] font-semibold text-foreground/90">
                <li className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#015551] mt-[5px] shrink-0" />
                  <span>Papan ski salju</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#015551] mt-[5px] shrink-0" />
                  <span>Tali ransel lebar</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#015551] mt-[5px] shrink-0" />
                  <span>Alas kaki furnitur</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#015551] mt-[5px] shrink-0" />
                  <span>Tapak fondasi</span>
                </li>
              </ul>
            </div>
            <div className="rounded-md bg-[#015551]/10 px-2 py-1 text-center">
              <p className="text-[10.5px] leading-tight font-bold text-[#015551]">
                Anti-amblas / lebih nyaman
              </p>
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
}

export default function IlustrasiMateri({ kode, layar }: IlustrasiMateriProps) {
  const diagram = renderDiagram(kode, layar);
  if (!diagram) return null;

  return (
    <div className="w-full max-w-[360px] mx-auto rounded-xl bg-[#fdfbee] border border-border p-2.5">
      {diagram}
    </div>
  );
}
