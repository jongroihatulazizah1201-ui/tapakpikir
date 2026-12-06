'use client';

import React from 'react';
import AppLogo from './AppLogo';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'badge-blue' | 'badge-black' | 'blue' | 'white' | 'original';
}

export default function LogoTapakPikir({
  className,
  size = 'md',
}: LogoProps) {
  return <AppLogo size={size} className={className} />;
}
