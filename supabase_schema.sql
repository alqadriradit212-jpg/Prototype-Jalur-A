-- =========================================================================
-- SKEMA DATABASE SUPABASE (PostgreSQL) — SOUGEN CREATIVE MANAGEMENT
-- Jalankan seluruh skrip ini di: Supabase Dashboard -> SQL Editor -> Run
-- =========================================================================

-- 1. Tabel events (Katalog Event Akan Datang & Arsip + Poster Latar)
CREATE TABLE IF NOT EXISTS public.events (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'past')),
  is_paid BOOLEAN NOT NULL DEFAULT TRUE,
  price INTEGER NOT NULL DEFAULT 0,
  price_label TEXT NOT NULL DEFAULT 'Gratis',
  badge_text TEXT NOT NULL DEFAULT 'GRATIS',
  event_date TEXT NOT NULL,
  day_num TEXT NOT NULL DEFAULT '15',
  month_year TEXT NOT NULL DEFAULT E'NOV\n2026',
  short_date TEXT NOT NULL DEFAULT '15. 11. 2026',
  event_time TEXT NOT NULL DEFAULT '10.00-21.00 WITA',
  location TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Makassar',
  poster_num TEXT NOT NULL DEFAULT '01',
  kanji TEXT NOT NULL DEFAULT '祭り',
  poster_title TEXT NOT NULL DEFAULT 'SOUGEN EVENT',
  poster_bg TEXT NOT NULL DEFAULT '#93C5FD',
  quota TEXT NOT NULL DEFAULT 'PENDAFTARAN DIBUKA',
  theme_grad TEXT NOT NULL DEFAULT 'linear-gradient(135deg, #93C5FD 0%, #38BDF8 100%)',
  poster_image TEXT DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel booth_slots (Denah Ketersediaan Slot Booth Tenant)
CREATE TABLE IF NOT EXISTS public.booth_slots (
  code TEXT PRIMARY KEY,
  area TEXT NOT NULL,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel tickets (Transaksi Tiket Presale, Gratis & Sewa Tenant)
CREATE TABLE IF NOT EXISTS public.tickets (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  owner_email TEXT DEFAULT '',
  event_title TEXT NOT NULL,
  event_date TEXT NOT NULL,
  location TEXT NOT NULL,
  holder TEXT NOT NULL,
  contact TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Tiket Presale',
  ticket_type TEXT NOT NULL,
  booth_slot TEXT DEFAULT NULL REFERENCES public.booth_slots(code) ON DELETE SET NULL,
  amount INTEGER NOT NULL DEFAULT 0,
  method TEXT NOT NULL DEFAULT 'QRIS',
  status TEXT NOT NULL DEFAULT 'LUNAS · QRIS',
  order_time TEXT NOT NULL,
  checked_in BOOLEAN NOT NULL DEFAULT FALSE,
  check_in_time TEXT DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel gallery_items (Dokumentasi Event & Tenant UMKM)
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id BIGSERIAL PRIMARY KEY,
  cat TEXT NOT NULL DEFAULT 'event' CHECK (cat IN ('event', 'tenant')),
  title TEXT NOT NULL,
  meta TEXT NOT NULL,
  glyph TEXT NOT NULL DEFAULT '祭',
  tone TEXT NOT NULL DEFAULT '',
  image TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel partners (Mitra, Komunitas & Sponsor)
CREATE TABLE IF NOT EXISTS public.partners (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  ini TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Tabel team_members (Foto & Profil Panitia Sougen Creative)
CREATE TABLE IF NOT EXISTS public.team_members (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  division TEXT NOT NULL DEFAULT 'Panitia Inti',
  photo TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Tabel site_settings (Pengaturan QRIS Asli & Kredensial Portal Admin)
CREATE TABLE IF NOT EXISTS public.site_settings (
  setting_key TEXT PRIMARY KEY,
  setting_value TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) & POLICIES
-- =========================================================================
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booth_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['events','booth_slots','tickets','gallery_items','partners','team_members','site_settings']
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "public_all_%s" ON public.%I', t, t);
    EXECUTE format('CREATE POLICY "public_all_%s" ON public.%I FOR ALL USING (true) WITH CHECK (true)', t, t);
  END LOOP;
END $$;

-- =========================================================================
-- STORAGE BUCKET UNTUK FOTO (Event, Gallery, Panitia, QRIS)
-- =========================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('sougen-media', 'sougen-media', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "sougen_media_public_read" ON storage.objects;
CREATE POLICY "sougen_media_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'sougen-media');

DROP POLICY IF EXISTS "sougen_media_public_write" ON storage.objects;
CREATE POLICY "sougen_media_public_write" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'sougen-media');

DROP POLICY IF EXISTS "sougen_media_public_update" ON storage.objects;
CREATE POLICY "sougen_media_public_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'sougen-media');

-- =========================================================================
-- SEED DATA AWAL
-- =========================================================================
INSERT INTO public.events
  (slug, title, status, is_paid, price, price_label, badge_text, event_date, day_num, month_year, short_date, event_time, location, city, poster_num, kanji, poster_title, poster_bg, quota, theme_grad, description)
VALUES
  ('sakura-night-market', 'Sakura Night Market', 'upcoming', FALSE, 0, 'Gratis', 'GRATIS', 'Min, 6 Des 2026', '06', E'DES\n2026', '06. 12. 2026', '15.00–22.00 WIB', 'Lapangan Sabuga, Bandung', 'Bandung', '02', 'さくら', E'SAKURA\nNIGHT', '#BAE6FD', 'PENDAFTARAN DIBUKA', 'linear-gradient(135deg, #BAE6FD 0%, #7DD3FC 100%)', 'Pasar malam bertema sakura dengan lampu gantung, stan jajanan Jepang, dan area foto. Masuk gratis, tetapi pengunjung tetap mengambil e-ticket agar antrean check-in lebih cepat.'),
  ('matsuri-sougen-vol-4', 'Matsuri Sougen Vol. 4 · 1st Anniversary', 'upcoming', TRUE, 35000, 'Rp 35.000', 'BERBAYAR · Rp 35.000', 'Min, 15 Nov 2026', '15', E'NOV\n2026', '15. 11. 2026', '10.00–21.30 WITA', 'Phinisi Point Mall, Makassar', 'Makassar', '01', '祭り', E'MATSURI\nSOUGEN', '#93C5FD', '375 / 500 Tiket Presale', 'linear-gradient(135deg, #93C5FD 0%, #38BDF8 100%)', 'Festival ulang tahun pertama Sougen Creative dengan panggung musik Jepang, dekorasi lentera matsuri, dan 45+ booth tenant kuliner serta merchandise.'),
  ('sougen-anisong-night-2026', 'Sougen Year-End Anisong Party', 'upcoming', TRUE, 45000, 'Rp 45.000', 'BERBAYAR · Rp 45.000', 'Min, 20 Des 2026', '20', E'DES\n2026', '20. 12. 2026', '16.00–22.30 WITA', 'UpperHills Convention Hall', 'Makassar', '03', '音楽', E'ANISONG\nPARTY', '#A5F3FC', '210 / 400 Tiket Presale', 'linear-gradient(135deg, #A5F3FC 0%, #38BDF8 100%)', 'Konser penutup tahun bersama band komunitas Jepang, DJ Anisong, dan bazar kuliner malam.'),
  ('matsuri-sougen-vol-3', 'Matsuri Sougen Vol. 3 · Summer Fest', 'past', TRUE, 30000, 'Rp 30.000 (Selesai)', 'SUDAH LEWAT · BERBAYAR', '16 Agustus 2026', '16', E'AGU\n2026', '16. 08. 2026', '10.00–21.00 WITA', 'Trans Studio Mall (1.250 Pengunjung)', 'Makassar', '00', '夏祭', E'SUMMER\nFEST', '#BFDBFE', 'Selesai Terlaksana', 'linear-gradient(135deg, #E2E8F0 0%, #BAE6FD 100%)', 'Event sudah lewat (Berbayar): Festival musim panas yang dihadiri 1.250+ pengunjung dan 38 booth UMKM.'),
  ('sougen-ramadhan-fest-2026', 'Sougen Ramadhan Charity Matsuri', 'past', FALSE, 0, 'Gratis (Selesai)', 'SUDAH LEWAT · GRATIS', '15 Maret 2026', '15', E'MAR\n2026', '15. 03. 2026', '15.30–21.00 WITA', 'Public Space Courtyard (640 Pengunjung)', 'Makassar', '00', '春祭', E'CHARITY\nMATSURI', '#E0F2FE', 'Selesai Terlaksana', 'linear-gradient(135deg, #E2E8F0 0%, #CBD5E1 100%)', 'Event sudah lewat (Tidak Berbayar / Gratis): Buka puasa bersama komunitas dan bazar amal kreatif.')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.booth_slots (code, area, available) VALUES
  ('A-01', 'Zona Kuliner', TRUE),
  ('A-02', 'Zona Kuliner', FALSE),
  ('A-03', 'Zona Kuliner', TRUE),
  ('A-04', 'Zona Kuliner', TRUE),
  ('B-01', 'Hall Merch', TRUE),
  ('B-02', 'Hall Merch', TRUE),
  ('B-03', 'Hall Merch', FALSE),
  ('B-04', 'Hall Merch', TRUE),
  ('VIP-1', 'Depan Stage', TRUE),
  ('VIP-2', 'Depan Stage', TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.tickets
  (code, owner_email, event_title, event_date, location, holder, contact, category, ticket_type, booth_slot, amount, method, status, order_time, checked_in, check_in_time)
VALUES
  ('SG-2026-8841', 'user@gmail.com', 'Matsuri Sougen Vol. 4 · 1st Anniversary', '15 November 2026', 'Phinisi Point Mall, Makassar', 'Pengunjung Sougen', '081234567890', 'Tiket Presale', 'Tiket Presale (x1)', NULL, 35000, 'QRIS', 'LUNAS · QRIS', '04 Nov 2026 · 19:20 WITA', FALSE, NULL),
  ('TNT-2026-502', 'takoyaki.tenant@gmail.com', 'Matsuri Sougen Vol. 4 · Booth Tenant', '15 November 2026', 'Phinisi Point Mall, Makassar', 'Takoyaki Matsuri Makassar', '081355667788', 'Sewa Tenant', 'Stand Kuliner F&B (Rp 350.000) [Slot A-02]', 'A-02', 350000, 'Transfer VA', 'LUNAS · Transfer VA', '04 Nov 2026 · 18:45 WITA', TRUE, '18:55 WITA'),
  ('SG-2026-7719', 'alya.nabila@gmail.com', 'Matsuri Sougen Vol. 4 · 1st Anniversary', '15 November 2026', 'Phinisi Point Mall, Makassar', 'Alya Nabila', '082199887766', 'Tiket Presale', 'Tiket Presale (x2)', NULL, 70000, 'E-wallet', 'LUNAS · E-wallet', '04 Nov 2026 · 17:10 WITA', FALSE, NULL),
  ('FREE-2026-309', 'rizky.pratama@gmail.com', 'Sakura Night Market', 'Min, 6 Des 2026', 'Lapangan Sabuga, Bandung', 'Rizky Pratama', '085244332211', 'Tiket Gratis', 'Free Entry Pass (x1)', NULL, 0, 'Gratis (Rp 0)', 'FREE PASS · GRATIS', '04 Nov 2026 · 16:05 WITA', FALSE, NULL)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.gallery_items (cat, title, meta, glyph, tone)
SELECT cat, title, meta, glyph, tone FROM (VALUES
  ('event',  'Matsuri Sougen Vol. 3 · Summer Fest', 'Trans Studio Mall · 16 Agustus 2026', '祭', ''),
  ('event',  'Sougen Ramadhan Charity Matsuri', 'Public Space Courtyard · 15 Maret 2026', '桜', 'v2'),
  ('event',  'Panggung Band & DJ Anisong', 'Dokumentasi pertunjukan musik', '音', 'v3'),
  ('event',  'Kompetisi Cosplay', 'Dokumentasi lomba komunitas', '衣', 'v2'),
  ('tenant', 'Stand Kuliner Jepang', 'Tenant UMKM kuliner', '食', 'v3'),
  ('tenant', 'Booth Merchandise & Ilustrator', 'Tenant komunitas kreatif', '絵', '')
) AS v(cat, title, meta, glyph, tone)
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_items LIMIT 1);

INSERT INTO public.partners (name, type, ini)
SELECT name, type, ini FROM (VALUES
  ('Komunitas Cosplay', 'Komunitas', 'KC'),
  ('Anisong Community', 'Komunitas', 'AC'),
  ('UMKM Kuliner', 'Tenant', 'UK'),
  ('Studio Ilustrator', 'Tenant', 'SI'),
  ('Sponsor Utama', 'Sponsor', 'SU'),
  ('Media Partner', 'Media', 'MP'),
  ('Kampus Mitra', 'Pendidikan', 'KM'),
  ('Hobby Store', 'Sponsor', 'HS')
) AS v(name, type, ini)
WHERE NOT EXISTS (SELECT 1 FROM public.partners LIMIT 1);

INSERT INTO public.team_members (name, role, division, photo)
SELECT name, role, division, photo FROM (VALUES
  ('Owner Sougen', 'Founder & Event Director', 'Manajemen EO', ''),
  ('Koordinator Coswalk', 'Penanggung Jawab Lomba & Juri', 'Divisi Acara', ''),
  ('Koordinator Tenant', 'Manajemen Booth & UMKM', 'Divisi Tenant', ''),
  ('Tim Media & Gate', 'Dokumentasi & Check-in QR', 'Divisi Operasional', '')
) AS v(name, role, division, photo)
WHERE NOT EXISTS (SELECT 1 FROM public.team_members LIMIT 1);

INSERT INTO public.site_settings (setting_key, setting_value) VALUES
  ('qris_merchant_name', 'Sougen Creative Management'),
  ('qris_image', '')
ON CONFLICT (setting_key) DO NOTHING;
