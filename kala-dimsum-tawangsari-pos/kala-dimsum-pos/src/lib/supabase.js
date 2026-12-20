import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

// Supabase Auth tetap memakai identitas email internal. Pengguna hanya melihat
// dan mengetik User ID; alamat internal ini bukan alamat email untuk dihubungi.
export const usernameToAuthEmail = (username) =>
  `${username.trim().toLowerCase()}@kala-login.invalid`;
