import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Tapak Pikir — Tekanan Zat Padat',
    short_name: 'Tapak Pikir',
    description:
      'Aplikasi Pembelajaran IPA Berbasis Problem Based Learning (PBL) dengan Strategi Scaffolding untuk Memfasilitasi Computational Thinking Siswa SMP Kelas IX.',
    start_url: '/masuk',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#fdfbee',
    theme_color: '#015551',
    lang: 'id',
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/images/logo-tapak-pikir.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}
