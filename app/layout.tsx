import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import { ambilKonteks } from '@/lib/konteks';
import BannerKoneksi from '@/components/BannerKoneksi';
import BannerModeValidasi from '@/components/BannerModeValidasi';
import SplashScreen from '@/components/SplashScreen';
import PwaRegister from '@/components/PwaRegister';
import { AmbientBackground } from '@/components/ui/AmbientBackground';
import { Roboto } from "next/font/google";
import { cn } from "@/lib/utils";

const roboto = Roboto({subsets:['latin'],variable:'--font-sans'});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#015551',
};

export const metadata: Metadata = {
  title: 'Tapak Pikir — Belajar Tekanan Zat Padat Berbasis PBL & CT',
  description:
    'Aplikasi Pembelajaran PBL dengan Scaffolding untuk Computational Thinking (SMPN 24 Semarang)',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Tapak Pikir',
  },
  icons: {
    icon: [
      { url: '/images/logo-tapak-pikir.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let modeValidasiAktif = false;
  let peranAktif: string | undefined;
  try {
    const cookieStore = await cookies();
    const punyaSesi = cookieStore
      .getAll()
      .some((c) => c.name === 'tp_e2e_session' || c.name.startsWith('sb-'));
    if (punyaSesi) {
      const konteks = await ambilKonteks();
      if (konteks?.bypassKunci) {
        modeValidasiAktif = true;
        peranAktif = konteks.profil.peran;
      }
    }
  } catch {
    modeValidasiAktif = false;
  }

  return (
    <html lang="id" className={cn("font-sans", roboto.variable)}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <AmbientBackground />
        <PwaRegister />
        <SplashScreen />
        <BannerKoneksi />
        <BannerModeValidasi aktif={modeValidasiAktif} peran={peranAktif} />
        {children}
      </body>
    </html>
  );
}
