# Sougen Creative Management — Versi Supabase (GitHub Pages Ready)

Paket ini dirancang untuk berjalan 100% gratis, cepat, dan sinkron ke semua HP menggunakan **GitHub Pages** (Frontend) + **Supabase** (Database PostgreSQL, Storage Foto, & Google OAuth).

## Langkah Pemasangan (5 Menit)
1. Buat akun gratis & project baru di https://supabase.com
2. Buka **SQL Editor** di Dashboard Supabase → klik **New query** → salin seluruh isi file `sql/supabase_schema.sql` → klik **Run**.
3. Buka **Project Settings → API**, lalu salin **Project URL** dan **anon public key**.
4. Buka file `js/supabase-config.js`, tempelkan URL dan Anon Key tersebut:
   ```javascript
   window.SOUGEN_SUPABASE_URL = 'https://xxxx.supabase.co';
   window.SOUGEN_SUPABASE_ANON_KEY = 'eyJhbGci...';
   ```
5. Unggah seluruh isi folder ini (`index.html`, `css/`, `js/`, `sql/`) ke repositori GitHub Anda dan aktifkan **GitHub Pages**.
6. (Opsional untuk Login Google asli) Di Supabase Dashboard buka **Authentication → Providers → Google**, aktifkan, dan masukkan Google Client ID & Secret, lalu tambahkan URL GitHub Pages Anda di **Authentication → URL Configuration → Site URL & Redirect URLs**.

## Akun Portal Admin (`#/admin`)
- Email: `admin@sougen.com`
- Password: `admin123`
