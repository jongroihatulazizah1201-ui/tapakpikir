'use client';

import React from 'react';
import SplashScreen from '@/components/SplashScreen';

export default function SplashPage() {
  return (
    <div className="w-full min-h-screen bg-[#FFF1F1]">
      <SplashScreen hrefTujuan="/beranda" />
    </div>
  );
}

