import React from 'react';

interface MaskotPikiProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  pose?: 'senang' | 'menunjuk' | 'kiri' | 'kanan' | 'depan' | 'mengintip';
}

/**
 * Maskot Resmi "Piki si Penjelajah Sains" - Tapak Pikir
 * Menggunakan aset render 3D PNG Transparan ultra-ringan (~20KB) untuk navigasi kilat tanpa lag
 */
export default function MaskotPiki({
  className = '',
  size = 'md',
  pose = 'senang',
}: MaskotPikiProps) {
  const sizeMap = {
    xs: 'w-10 h-10',
    sm: 'w-14 h-14',
    md: 'w-20 h-20',
    lg: 'w-28 h-28',
    xl: 'w-36 h-36',
  };

  // Pilih variasi aset PNG transparan ringan
  let imageSrc = '/images/maskot/piki-standing-right-sm.png';
  if (pose === 'kiri' || pose === 'menunjuk') {
    imageSrc = '/images/maskot/piki-standing-left-sm.png';
  } else if (pose === 'kanan') {
    imageSrc = '/images/maskot/piki-standing-right-sm.png';
  } else if (pose === 'depan') {
    imageSrc = '/images/maskot/piki-front-sm.png';
  } else if (pose === 'mengintip') {
    imageSrc = '/images/maskot/piki-peeking-sm.png';
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none transition-transform duration-200 ease-out hover:scale-105 active:scale-95 ${sizeMap[size]} ${className}`}
    >
      <img
        src={imageSrc}
        alt="Piki si Dinosaurus Penjelajah Sains"
        className="w-full h-full object-contain select-none pointer-events-none drop-shadow-sm"
        loading="lazy"
        decoding="async"
        width={100}
        height={100}
      />
    </div>
  );
}
