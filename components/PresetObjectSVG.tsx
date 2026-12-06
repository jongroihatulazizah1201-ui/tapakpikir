import React from "react";

export type PresetType =
  | "balok_uji"
  | "ujung_paku"
  | "kepala_paku"
  | "kaki_ayam"
  | "kaki_bebek";

interface PresetObjectSVGProps {
  preset: PresetType;
  areaCm2: number;
  className?: string;
  x?: number;
  y?: number;
  width?: number | string;
  height?: number | string;
}

export function hitungLebarKontak(areaCm2: number): number {
  const ratio = Math.max(0, Math.min(1, (areaCm2 - 50) / 450));
  return 16 + ratio * (110 - 16);
}

export const PresetObjectSVG: React.FC<PresetObjectSVGProps> = ({
  preset,
  areaCm2,
  className,
  x,
  y,
  width,
  height,
}) => {
  const contactWidth = hitungLebarKontak(areaCm2);
  const halfW = contactWidth / 2;

  // Lebar beban atas balok proporsional dengan lebar balok
  const weightW = Math.min(48, Math.max(12, contactWidth * 0.6));
  const capW = Math.min(30, Math.max(8, weightW * 0.65));

  // Lebar ujung paku: sangat runcing (2px halfW) saat 50 cm², melebar saat A besar
  const nailTipHalf = Math.max(2, halfW * 0.72);

  // Rentang cakar ayam (min 14px per sisi agar 3 jari terpisah jelas)
  const clawHalf = Math.max(14, halfW);
  const leftClawX = 70 - clawHalf;
  const rightClawX = 70 + clawHalf;

  // Rentang selaput bebek (min 15px per sisi agar selaput cekung tetap proporsional)
  const webHalf = Math.max(15, halfW);
  const leftWebX = 70 - webHalf;
  const rightWebX = 70 + webHalf;
  const midWebLeftX = (leftWebX + 70) / 2;
  const midWebRightX = (70 + rightWebX) / 2;

  return (
    <svg
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox="0 0 140 95"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="gradKakiBebekTungkai" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="60%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="gradKakiBebekSelaput" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FED7AA" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
        <linearGradient id="gradKakiAyam" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* 1. BALOK UJI */}
      {preset === "balok_uji" && (
        <g>
          <rect
            x={70 - weightW / 2}
            y="18"
            width={weightW}
            height="14"
            rx="3"
            fill="#475569"
            stroke="#1E293B"
            strokeWidth="2"
          />
          <rect
            x={70 - capW / 2}
            y="12"
            width={capW}
            height="6"
            rx="2"
            fill="#64748B"
          />
          <rect
            x={70 - halfW}
            y="32"
            width={contactWidth}
            height="58"
            rx="5"
            fill="#2563EB"
            stroke="#1E3A8A"
            strokeWidth="2.5"
          />
          {contactWidth >= 56 && (
            <text
              x="70"
              y="65"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11"
              fontWeight="700"
            >
              A = {areaCm2} cm²
            </text>
          )}
        </g>
      )}

      {/* 2. UJUNG PAKU */}
      {preset === "ujung_paku" && (
        <g>
          <rect x="44" y="10" width="52" height="10" rx="3" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
          <rect x="62" y="20" width="16" height="44" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
          <line x1="66" y1="22" x2="66" y2="62" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
          <polygon
            points={`62,64 78,64 ${70 + nailTipHalf},90 ${70 - nailTipHalf},90`}
            fill="#94A3B8"
            stroke="#334155"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* 3. KEPALA PAKU */}
      {preset === "kepala_paku" && (
        <g>
          <polygon points="62,34 78,34 70,10" fill="#94A3B8" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
          <rect x="62" y="34" width="16" height="44" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
          <line x1="66" y1="36" x2="66" y2="76" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
          <rect
            x={70 - halfW}
            y="78"
            width={contactWidth}
            height="12"
            rx="3"
            fill="#94A3B8"
            stroke="#334155"
            strokeWidth="2"
          />
        </g>
      )}

      {/* 4. KAKI AYAM (Tungkai ramping + taji belakang + 3 jari terpisah & cakar runcing) */}
      {preset === "kaki_ayam" && (
        <g>
          {/* Jari kecil belakang (taji/hallux) */}
          <path
            d="M 65 48 Q 57 49 53 53 Q 55 56 65 54 Z"
            fill="url(#gradKakiAyam)"
            stroke="#78350F"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M 53 53 L 49 55 L 54 55.5 Z" fill="#451A03" />

          {/* Tungkai ramping dengan lekukan pergelangan 3/4 */}
          <path
            d="M 65 10 Q 67 32 65 52 Q 64 58 66 63 L 75 63 Q 76 57 75 51 Q 73 32 74 10 Z"
            fill="url(#gradKakiAyam)"
            stroke="#78350F"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Tekstur sisik halus pada tungkai */}
          <path d="M 66 20 Q 70 22 74 20" stroke="#92400E" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M 66 28 Q 70 30 74 28" stroke="#92400E" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M 65.5 36 Q 70 38 74 36" stroke="#92400E" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M 65.5 44 Q 70 46 74.5 44" stroke="#92400E" strokeWidth="1.2" strokeLinecap="round" />

          {/* Jari Kiri (terpisah, beruas, cakar runcing) */}
          <path
            d={`M 67 61 Q ${67 - clawHalf * 0.45} 71 ${leftClawX} 84`}
            stroke="#78350F"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d={`M 67 61 Q ${67 - clawHalf * 0.45} 71 ${leftClawX} 84`}
            stroke="url(#gradKakiAyam)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d={`M ${leftClawX - 1.5} 83 L ${leftClawX - 4} 89.5 L ${leftClawX + 2} 85 Z`}
            fill="#451A03"
          />

          {/* Jari Tengah (beruas, cakar runcing ke y=90) */}
          <path d="M 70.5 62 Q 71 74 70 85" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
          <path d="M 70.5 62 Q 71 74 70 85" stroke="url(#gradKakiAyam)" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="69" y1="73" x2="72" y2="73" stroke="#92400E" strokeWidth="1.1" />
          <path d="M 68.5 84 L 70 90.5 L 72 84 Z" fill="#451A03" />

          {/* Jari Kanan (terpisah, beruas, cakar runcing) */}
          <path
            d={`M 73.5 61 Q ${73.5 + clawHalf * 0.45} 71 ${rightClawX} 84`}
            stroke="#78350F"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d={`M 73.5 61 Q ${73.5 + clawHalf * 0.45} 71 ${rightClawX} 84`}
            stroke="url(#gradKakiAyam)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d={`M ${rightClawX + 1.5} 83 L ${rightClawX + 4} 89.5 L ${rightClawX - 2} 85 Z`}
            fill="#451A03"
          />
        </g>
      )}

      {/* 5. KAKI BEBEK (Tungkai 3/4 melengkung + 3 jari membulat + selaput cekung organik) */}
      {preset === "kaki_bebek" && (
        <g>
          {/* Selaput renang melengkung cekung ke dalam antar ujung jari */}
          <path
            d={`M 64 53 Q ${67 - webHalf * 0.48} 67 ${leftWebX} 83 Q ${midWebLeftX} 75 70 88 Q ${midWebRightX} 75 ${rightWebX} 83 Q ${73 + webHalf * 0.48} 67 76 53 Z`}
            fill="url(#gradKakiBebekSelaput)"
            stroke="#9A3412"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Tungkai 3/4 dengan lengkungan pergelangan halus */}
          <path
            d="M 63 10 Q 65 32 63 48 Q 62.5 53 65 56 L 76 56 Q 78 52 77 47 Q 75 31 76 10 Z"
            fill="url(#gradKakiBebekTungkai)"
            stroke="#9A3412"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M 64.5 24 Q 70 26 75 24" stroke="#C2410C" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
          <path d="M 64 38 Q 70 40 75.5 38" stroke="#C2410C" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />

          {/* Garis tulang jari halus & ujung jari membulat + kuku kecil */}
          {/* Jari Kiri */}
          <path
            d={`M 66 55 Q ${66 - webHalf * 0.4} 68 ${leftWebX + 1} 83`}
            stroke="#EA580C"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d={`M 66 55 Q ${66 - webHalf * 0.4} 68 ${leftWebX + 1} 83`}
            stroke="#FDBA74"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse cx={leftWebX} cy="84" rx="2.4" ry="1.8" fill="#7C2D12" />

          {/* Jari Tengah (menyentuh y=90) */}
          <path d="M 70 55 Q 70.5 70 70 87.5" stroke="#EA580C" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M 70 55 Q 70.5 70 70 87.5" stroke="#FDBA74" strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="70" cy="88.5" rx="2.5" ry="1.8" fill="#7C2D12" />

          {/* Jari Kanan */}
          <path
            d={`M 74 55 Q ${74 + webHalf * 0.4} 68 ${rightWebX - 1} 83`}
            stroke="#EA580C"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d={`M 74 55 Q ${74 + webHalf * 0.4} 68 ${rightWebX - 1} 83`}
            stroke="#FDBA74"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse cx={rightWebX} cy="84" rx="2.4" ry="1.8" fill="#7C2D12" />
        </g>
      )}
    </svg>
  );
};
