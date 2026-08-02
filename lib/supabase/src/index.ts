import { createClient } from "@supabase/supabase-js";

/**
 * URL project Supabase Anda.
 * Contoh: https://abcdefghijklm.supabase.co
 * Tambahkan SUPABASE_URL ke dalam file .env di root project.
 */
const supabaseUrl = process.env.SUPABASE_URL || "";

/**
 * Service Role Key dari Supabase (untuk operasi server-side).
 * Tambahkan SUPABASE_SERVICE_ROLE_KEY ke dalam file .env di root project.
 *
 * ⚠️ PENTING: Jangan pernah ekspos kunci ini ke sisi klien (frontend)!
 *    Gunakan ANON KEY untuk frontend.
 */
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

/**
 * Anon/Public Key dari Supabase (untuk operasi sisi klien/frontend).
 * Tambahkan SUPABASE_ANON_KEY ke dalam file .env.
 */
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || supabaseServiceRoleKey;

if (!supabaseUrl) {
  console.warn(
    "[Supabase] SUPABASE_URL tidak ditemukan. " +
    "Pastikan Anda sudah menambahkannya ke file .env"
  );
}

/**
 * Client Supabase untuk SERVER (backend) — menggunakan Service Role Key.
 * Memiliki akses penuh, lewati Row Level Security (RLS).
 */
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/**
 * Client Supabase untuk CLIENT (frontend) — menggunakan Anon Key.
 * Mengikuti aturan Row Level Security (RLS).
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export { supabaseUrl };
