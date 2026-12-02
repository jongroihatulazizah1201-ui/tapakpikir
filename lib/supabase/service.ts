import { createClient as createSupabaseClient } from '@supabase/supabase-js';

// Klien ini HANYA boleh dipanggil di sisi server untuk keperluan evaluasi kunci,
// admin, dan penulisan aman yang tidak membocorkan kunci ke klien browser.
export function createServiceClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY belum disetel di file environment server.');
  }

  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

