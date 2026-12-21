import type { SupabaseClient } from '@supabase/supabase-js';

export const DAFTAR_KELAS_SMP = [
  'IX-A',
  'IX-B',
  'IX-C',
  'IX-D',
  'IX-E',
  'IX-F',
  'IX-G',
  'IX-H',
] as const;

export function rapikanNamaLengkap(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

export async function cariAtauBuatKelas(
  supabaseAdmin: SupabaseClient,
  namaKelas: string
): Promise<{ id: string; nama: string }> {
  const { data: existing } = await supabaseAdmin
    .from('kelas')
    .select('id, nama')
    .eq('nama', namaKelas)
    .maybeSingle();

  if (existing) return existing;

  const { data: created, error } = await supabaseAdmin
    .from('kelas')
    .insert({ nama: namaKelas, tahun_ajaran: '2026/2027' })
    .select('id, nama')
    .single();

  if (error || !created) {
    throw new Error(error?.message || `Gagal menyiapkan kelas ${namaKelas}.`);
  }

  // Aktifkan sesi belajar default agar siswa baru langsung dapat belajar
  await supabaseAdmin.from('sesi_belajar').upsert({
    kelas_id: created.id,
    terbuka: true,
  });

  return created;
}

export async function cekAbsenTerpakai(
  supabaseAdmin: SupabaseClient,
  kelasId: string,
  noAbsen: number,
  excludeSiswaId?: string
): Promise<boolean> {
  let query = supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('peran', 'siswa')
    .eq('kelas_id', kelasId)
    .eq('no_absen', noAbsen)
    .limit(1);

  if (excludeSiswaId) {
    query = query.neq('id', excludeSiswaId);
  }

  const { data } = await query.maybeSingle();
  return Boolean(data);
}

export async function buatUsernameUnik(
  supabaseAdmin: SupabaseClient,
  basis: string,
  userId: string
): Promise<string> {
  let prefix = basis
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 20);

  if (prefix.length < 3) {
    prefix = `siswa${prefix}`;
  }

  const { data: existing } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('username', prefix)
    .maybeSingle();

  if (!existing) return prefix;

  const suffix = userId.replace(/[^a-z0-9]/gi, '').slice(0, 6).toLowerCase() || '01';
  return `${prefix.slice(0, 24)}_${suffix}`;
}
