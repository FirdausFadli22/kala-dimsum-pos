
import { createClient } from '@supabase/supabase-js';

const headers = {
  'Content-Type': 'application/json',
};

const respond = (statusCode, data) => ({
  statusCode,
  headers,
  body: JSON.stringify(data),
});

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return respond(405, { error: 'Metode tidak diizinkan.' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return respond(500, { error: 'Konfigurasi server belum lengkap.' });
  }

  const token = event.headers.authorization?.replace(/^Bearer\s+/i, '');

  if (!token) {
    return respond(401, { error: 'Silakan login terlebih dahulu.' });
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  try {
    // Verifikasi identitas pengguna yang sedang login.
    const { data: authData, error: authError } =
      await admin.auth.getUser(token);

    if (authError || !authData.user) {
      return respond(401, { error: 'Sesi login tidak valid.' });
    }

    // Pastikan pembuat akun benar-benar Owner.
    const { data: owner, error: ownerError } = await admin
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .single();

    if (ownerError || owner?.role !== 'owner') {
      return respond(403, { error: 'Hanya Owner yang boleh membuat akun.' });
    }

    const body = JSON.parse(event.body || '{}');
    const username = String(body.username || '').trim().toLowerCase();
    const fullName = String(body.full_name || '').trim();
    const password = String(body.password || '');

    if (!/^[a-z0-9._-]{2,40}$/.test(username)) {
      return respond(400, { error: 'Format User ID tidak valid.' });
    }

    if (!fullName || fullName.length > 100) {
      return respond(400, { error: 'Nama lengkap wajib diisi.' });
    }

    if (password.length < 8) {
      return respond(400, { error: 'Password minimal 8 karakter.' });
    }

    // Role akun baru selalu cashier.
    // Owner tidak dapat membuat Owner tambahan melalui endpoint ini.
    const email = `${username}@kala-login.invalid`;

    const { data: created, error: createError } =
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (createError) {
      return respond(400, { error: createError.message });
    }

    const { error: profileError } = await admin
      .from('profiles')
      .update({
        username,
        full_name: fullName,
        role: 'cashier',
      })
      .eq('id', created.user.id);
    
    if (profileError) {
      // Hapus akun Auth jika profil gagal dibuat.
      await admin.auth.admin.deleteUser(created.user.id);
      return respond(400, { error: profileError.message });
    }

    return respond(201, {
      success: true,
      message: 'Akun karyawan berhasil dibuat.',
      username,
      full_name: fullName,
      role: 'cashier',
    });
  } catch {
    return respond(500, { error: 'Terjadi kesalahan pada server.' });
  }
};

