import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'badge-blue' | 'badge-black' | 'blue' | 'white' | 'original';
}

/**
 * Komponen Logo Resmi "Tapak Pikir"
 * Menggunakan lambang otak & graf jaringan berpikir komputasional berbentuk balon bicara
 * Dioptimalkan dengan aset ringan (2KB) untuk navigasi instan tanpa lag
 */
export default function LogoTapakPikir({
  className = '',
  size = 'md',
  variant = 'badge-blue',
}: LogoProps) {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  if (variant === 'original') {
    return (
      <div
        className={`rounded-xl overflow-hidden bg-black flex items-center justify-center shadow-sm flex-shrink-0 transition-transform duration-200 hover:scale-105 ${sizeMap[size]} ${className}`}
      >
        <img
          src="/images/logo-sm.png"
          alt="Logo Tapak Pikir"
          width={48}
          height={48}
          className="w-full h-full object-cover pointer-events-none select-none"
        />
      </div>
    );
  }

  if (variant === 'badge-blue') {
    return (
      <div
        className={`rounded-xl bg-neutral-900 flex items-center justify-center p-1.5 shadow-sm flex-shrink-0 transition-transform duration-200 hover:scale-105 ${sizeMap[size]} ${className}`}
      >
        <img
          src="/images/logo-white-sm.png"
          alt="Logo Tapak Pikir"
          width={40}
          height={40}
          className="w-full h-full object-contain pointer-events-none select-none"
        />
      </div>
    );
  }

  if (variant === 'badge-black') {
    return (
      <div
        className={`rounded-xl bg-black flex items-center justify-center p-1.5 shadow-sm flex-shrink-0 transition-transform duration-200 hover:scale-105 ${sizeMap[size]} ${className}`}
      >
        <img
          src="/images/logo-white-sm.png"
          alt="Logo Tapak Pikir"
          width={40}
          height={40}
          className="w-full h-full object-contain pointer-events-none select-none"
        />
      </div>
    );
  }

  if (variant === 'blue') {
    return (
      <div className={`inline-flex items-center justify-center flex-shrink-0 ${sizeMap[size]} ${className}`}>
        <img
          src="/images/logo-blue-sm.png"
          alt="Logo Tapak Pikir"
          width={40}
          height={40}
          className="w-full h-full object-contain pointer-events-none select-none"
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center justify-center flex-shrink-0 ${sizeMap[size]} ${className}`}>
      <img
        src="/images/logo-white-sm.png"
        alt="Logo Tapak Pikir"
        width={40}
        height={40}
        className="w-full h-full object-contain pointer-events-none select-none"
      />
    </div>
  );
}
