import type { Metadata } from 'next';
import './globals.css';
import { ambilKonteks } from '@/lib/konteks';
import BannerModeValidasi from '@/components/BannerModeValidasi';
import { Roboto } from "next/font/google";
import { cn } from "@/lib/utils";

const roboto = Roboto({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: 'Tapak Pikir — Belajar Tekanan Zat Padat Berbasis PBL & CT',
  description:
    'Aplikasi Pembelajaran PBL dengan Scaffolding untuk Computational Thinking (SMPN 24 Semarang)',
  icons: {
    icon: '/images/logo-blue.png',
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
    const konteks = await ambilKonteks();
    if (konteks?.bypassKunci) {
      modeValidasiAktif = true;
      peranAktif = konteks.profil.peran;
    }
  } catch {
    modeValidasiAktif = false;
  }

  return (
    <html lang="id" className={cn("font-sans", roboto.variable)}>
      <body className="min-h-screen bg-white text-black antialiased">
        <BannerModeValidasi aktif={modeValidasiAktif} peran={peranAktif} />
        {children}
      </body>
    </html>
  );
}
