import { redirect } from 'next/navigation';

export default function RootPage() {
  // Middleware akan secara otomatis mengarahkan ke /beranda, /guru, atau /admin jika sudah login,
  // atau ke /masuk jika belum login.
  redirect('/masuk');
}

