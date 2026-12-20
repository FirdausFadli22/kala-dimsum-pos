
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
  const method = event.httpMethod;

  if (!['GET', 'POST', 'PATCH'].includes(method)) {
    return respond(405, { error: 'Metode tidak diizinkan.' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return respond(500, {
      error: 'Konfigurasi server belum lengkap.',
    });
  }

  const token =
    event.headers?.authorization ||
    event.headers?.Authorization;

  if (!token) {
    return respond(401, {
      error: 'Silakan login terlebih dahulu.',
    });
  }

  const accessToken = token.replace(/^Bearer\s+/i, '');

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  try {
    const { data: authData, error: authError } =
      await admin.auth.getUser(accessToken);

    if (authError || !authData.user) {
      return respond(401, {
        error: 'Sesi login tidak valid.',
      });
    }

    const { data: owner, error: ownerError } = await admin
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .single();

    if (ownerError || owner?.role !== 'owner') {
      return respond(403, {
        error: 'Hanya Owner yang boleh mengakses fitur ini.',
      });
    }

    // GET: Mengambil daftar karyawan.
    if (method === 'GET') {
      const { data: employees, error } = await admin
        .from('profiles')
        .select('id, username, full_name, role, created_at, is_active')
        .eq('role', 'cashier')
        .order('created_at', { ascending: false });

      if (error) {
        return respond(500, {
          error: 'Gagal mengambil daftar karyawan.',
        });
      }

      return respond(200, {
        success: true,
        employees: employees || [],
      });
    }

    const body = JSON.parse(event.body || '{}');

    
    // PATCH: Mengaktifkan atau menonaktifkan akun karyawan.
    if (method === 'PATCH') {
      const employeeId = String(body.employee_id || '');
      const isActive = body.is_active;

      if (!employeeId || typeof isActive !== 'boolean') {
        return respond(400, {
          error: 'Data perubahan status akun tidak valid.',
        });
      }

      // Pastikan akun yang dipilih adalah karyawan.
      const { data: employeeCheck, error: checkError } = await admin
        .from('profiles')
        .select('id, username, full_name, is_active')
        .eq('id', employeeId)
        .eq('role', 'cashier')
        .maybeSingle();

      if (checkError) {
        return respond(500, {
          error: 'Gagal memeriksa akun karyawan.',
        });
      }

      if (!employeeCheck) {
        return respond(404, {
          error: 'Akun karyawan tidak ditemukan.',
        });
      }

      // Blokir atau buka kembali akses login Supabase Auth.
      const { error: authUpdateError } =
        await admin.auth.admin.updateUserById(employeeId, {
          ban_duration: isActive ? 'none' : '876000h',
        });

      if (authUpdateError) {
        return respond(500, {
          error: 'Gagal mengubah akses login: ' + authUpdateError.message,
        });
      }

      // Perbarui status pada tabel profiles.
      const { data: employee, error } = await admin
        .from('profiles')
        .update({ is_active: isActive })
        .eq('id', employeeId)
        .eq('role', 'cashier')
        .select('id, username, full_name, is_active')
        .single();

      if (error || !employee) {
        return respond(500, {
          error: 'Akses login berubah, tetapi status profil gagal diperbarui. Periksa database.',
        });
      }

      return respond(200, {
        success: true,
        message: isActive
          ? 'Akun karyawan berhasil diaktifkan.'
          : 'Akun karyawan berhasil dinonaktifkan.',
        employee,
      });
    }

    // POST: Membuat akun karyawan.
    const username = String(body.username || '')
      .trim()
      .toLowerCase();

    const fullName = String(body.full_name || '').trim();
    const password = String(body.password || '');

    if (!/^[a-z0-9._-]{2,40}$/.test(username)) {
      return respond(400, {
        error: 'Format User ID tidak valid.',
      });
    }

    if (!fullName || fullName.length > 100) {
      return respond(400, {
        error: 'Nama lengkap wajib diisi.',
      });
    }

    if (password.length < 8) {
      return respond(400, {
        error: 'Password minimal 8 karakter.',
      });
    }

    const email = `${username}@kala-login.invalid`;

    const { data: created, error: createError } =
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
        },
      });

    if (createError) {
      return respond(400, {
        error: createError.message,
      });
    }

    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .update({
        username,
        full_name: fullName,
        role: 'cashier',
        is_active: true,
      })
      .eq('id', created.user.id)
      .select('id')
      .single();

    if (profileError || !profile) {
      await admin.auth.admin.deleteUser(created.user.id);

      return respond(400, {
        error: profileError?.message || 'Profil karyawan gagal dibuat.',
      });
    }

    return respond(201, {
      success: true,
      message: 'Akun karyawan berhasil dibuat.',
      username,
      full_name: fullName,
      role: 'cashier',
    });

  } catch (error) {
    return respond(500, {
      error: 'Terjadi kesalahan pada server.',
    });
  }
};
