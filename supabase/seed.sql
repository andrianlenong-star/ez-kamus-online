-- EduZone KAMUS — Development & Editorial Seed Data
-- Note: Editorial definitions written specifically for EduZone KAMUS (no copyrighted KBBI bulk import).

INSERT INTO public.word_categories (slug, name, description, display_order) VALUES
  ('pendidikan', 'Pendidikan', 'Kosakata akademik, pedagogi, literasi, dan dunia belajar.', 1),
  ('sains', 'Sains', 'Istilah ilmu pengetahuan alam, metode ilmiah, dan penelitian.', 2),
  ('teknologi', 'Teknologi', 'Kosakata komputasi, kecerdasan buatan, dan rekayasa digital.', 3),
  ('lingkungan', 'Lingkungan', 'Istilah ekologi, konservasi alam, dan keberlanjutan.', 4),
  ('budaya-indonesia', 'Budaya Indonesia', 'Warisan tradisi, seni, aksara, dan kearifan lokal Nusantara.', 5),
  ('kesehatan', 'Kesehatan', 'Kosakata medis umum, kebugaran, gizi, dan kesehatan mental.', 6),
  ('sastra', 'Sastra', 'Istilah kesusastraan, majas, puisi, prosa, dan kritik sastra.', 7),
  ('sejarah', 'Sejarah', 'Peristiwa, kronologi, peradaban, dan catatan masa lampau.', 8),
  ('profesi', 'Profesi', 'Kosakata dunia kerja, keahlian, etika profesi, dan kepemimpinan.', 9),
  ('kehidupan-sehari-hari', 'Kehidupan sehari-hari', 'Ungkapan dan kata yang akrab dipakai dalam komunikasi harian.', 10),
  ('emosi-dan-karakter', 'Emosi dan karakter', 'Kosakata watak, nilai moral, perasaan, dan sikap manusia.', 11)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.app_settings (key, value) VALUES
  ('site_config', '{"siteName": "EduZone KAMUS", "tagline": "Kenali Kata. Pahami Makna. Kuasai Bahasa.", "aiDailyLimit": 40, "allowPublicWordSuggestions": true}'::jsonb)
ON CONFLICT (key) DO NOTHING;
