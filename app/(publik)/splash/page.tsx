'use client';

import React from 'react';
import SplashScreen from '@/components/SplashScreen';

export default function SplashPage() {
  return (
    <div className="w-full min-h-screen bg-neutral-900">
      <SplashScreen hrefTujuan="/beranda" />
    </div>
  );
}

