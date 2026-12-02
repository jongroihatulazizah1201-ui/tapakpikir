import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function run() {
  const { data: kuisSoal } = await supabase.from('kuis_soal').select('id, urutan, jenis');
  const { data: materiTambahan } = await supabase.from('materi_tambahan').select('id, judul, jenis');
  console.log('kuis_soal count:', kuisSoal?.length ?? 0);
  console.log('materi_tambahan count:', materiTambahan?.length ?? 0);
}

run();
