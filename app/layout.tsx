import type { Metadata } from 'next';
import { Baloo_2, Nunito } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { ambilKonteks } from '@/lib/konteks';
import BannerModeValidasi from '@/components/BannerModeValidasi';

const baloo2 = Baloo_2({
  weight: ['700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
});

const nunito = Nunito({
  weight: ['600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
});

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
    <html lang="id" className={cn(baloo2.variable, nunito.variable)}>
      <body className="min-h-screen font-body bg-bg text-ink antialiased">
        <BannerModeValidasi aktif={modeValidasiAktif} peran={peranAktif} />
        {children}
      </body>
    </html>
  );
}
