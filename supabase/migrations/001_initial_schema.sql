-- ============================================================
-- SIPAS Database Schema Migration
-- Tabel: Mahasiswa, Admin, pengajuan_surat, master_template
-- ============================================================

-- 1. Tabel master_template (harus dibuat duluan karena di-referensi)
CREATE TABLE IF NOT EXISTS master_template (
  id TEXT PRIMARY KEY,
  nama_surat TEXT NOT NULL,
  template_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Mahasiswa
CREATE TABLE IF NOT EXISTS "Mahasiswa" (
  id INT8 GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  email VARCHAR NOT NULL UNIQUE
);

-- 3. Tabel Admin
CREATE TABLE IF NOT EXISTS "Admin" (
  id INT8 GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  email VARCHAR NOT NULL UNIQUE
);

-- 4. Tabel pengajuan_surat
CREATE TABLE IF NOT EXISTS pengajuan_surat (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nim_nip TEXT NOT NULL,
  template_id TEXT REFERENCES master_template(id),
  payload_data JSONB DEFAULT '{}'::jsonb,
  status TEXT DEFAULT 'DIKIRIM' CHECK (status IN ('DIKIRIM', 'DIKERJAKAN', 'SELESAI')),
  pdf_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk query yang sering dipakai
CREATE INDEX IF NOT EXISTS idx_pengajuan_nim ON pengajuan_surat(nim_nip);
CREATE INDEX IF NOT EXISTS idx_pengajuan_status ON pengajuan_surat(status);
CREATE INDEX IF NOT EXISTS idx_pengajuan_template ON pengajuan_surat(template_id);

-- ============================================================
-- Row Level Security (RLS) Policies
-- ============================================================

ALTER TABLE pengajuan_surat ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_template ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Mahasiswa" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Admin" ENABLE ROW LEVEL SECURITY;

-- master_template: semua authenticated user bisa baca
CREATE POLICY "master_template_read" ON master_template
  FOR SELECT TO authenticated USING (true);

-- pengajuan_surat: semua authenticated user bisa baca & insert
CREATE POLICY "pengajuan_surat_read" ON pengajuan_surat
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "pengajuan_surat_insert" ON pengajuan_surat
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "pengajuan_surat_update" ON pengajuan_surat
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Mahasiswa: authenticated bisa baca
CREATE POLICY "mahasiswa_read" ON "Mahasiswa"
  FOR SELECT TO authenticated USING (true);

-- Admin: semua role (termasuk anon) bisa baca untuk verifikasi sebelum login
CREATE POLICY "admin_read" ON "Admin"
  FOR SELECT USING (true);

-- ============================================================
-- Seed Data: master_template (Jenis Surat)
-- ============================================================

INSERT INTO master_template (id, nama_surat, template_url) VALUES
  ('surat-aktif-kuliah', 'Surat Keterangan Aktif Kuliah', ''),
  ('surat-pengantar-penelitian', 'Surat Pengantar Penelitian/Skripsi', ''),
  ('surat-rekomendasi', 'Surat Rekomendasi', ''),
  ('surat-keterangan-lulus', 'Surat Keterangan Lulus', ''),
  ('surat-izin-penelitian', 'Surat Izin Penelitian', ''),
  ('surat-lainnya', 'Lainnya', '')
ON CONFLICT (id) DO NOTHING;
