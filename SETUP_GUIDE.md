# EduZone KAMUS — Panduan Konfigurasi & Deployment

## 1. Variabel Lingkungan (`.env`)
Salin `.env.example` dan isi kredensial berikut pada platform hosting (Vercel / Cloud Run / Settings > Secrets):

- `GEMINI_API_KEY`: Kunci API Google Gemini (hanya diakses di server Express `/api/ai/chat`).
- `GEMINI_MODEL`: Opsional (bawaan: `gemini-4-hydrogen`).
- `APP_URL`: URL utama aplikasi untuk `sitemap.xml`, `robots.txt`, dan canonical URL.
- `VITE_SUPABASE_URL`: URL proyek Supabase Anda.
- `VITE_SUPABASE_ANON_KEY`: Kunci anonim publik Supabase (aman untuk browser dengan RLS aktif).
- `SUPABASE_SERVICE_ROLE_KEY`: Kunci service role Supabase (**khusus server**, jangan pernah memakai awalan `VITE_`).

## 2. Migrasi Basis Data Supabase
1. Buka **SQL Editor** di dasbor Supabase Anda.
2. Jalankan isi berkas `/supabase/migrations/001_initial_schema.sql` untuk membuat seluruh 17+ tabel, indeks trigram `pg_trgm`, trigger keamanan profil, dan kebijakan Row Level Security (RLS).
3. Jalankan `/supabase/seed.sql` untuk mengisi 11 kategori awal dan pengaturan aplikasi.
4. Untuk menaikkan akun pengguna menjadi administrator di Supabase, jalankan SQL (sebagai service role / SQL Editor):
   ```sql
   UPDATE public.user_profiles SET role = 'admin' WHERE id = '<UUID_PENGGUNA>';
   ```

## 3. Daftar Periksa Deployment Produksi
- [ ] `npm run lint` lolos tanpa galat TypeScript.
- [ ] `npm run build` menghasilkan bundel `dist/` tanpa galat.
- [ ] `GEMINI_API_KEY` terpasang di environment server.
- [ ] `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY` terpasang untuk mode produksi.
- [ ] `/robots.txt` dan `/sitemap.xml` dapat diakses dan memblokir pengindeksan `/admin`, `/profil`, `/favorit`, dan `/kamus-ai`.
