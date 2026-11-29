-- ============================================================================
-- EduZone KAMUS — Migration 010: Safe Production Audit, Alignment & Hardening
--
-- Migration konsolidasi pasca-audit yang aman dijalankan pada database Supabase
-- lama (dengan data aktif) maupun database Supabase baru.
--
-- Jaminan Keamanan & Arsitektur:
-- 1. TIDAK menggunakan DROP TABLE, TRUNCATE, atau reset data.
-- 2. TIDAK membuat tabel duplikat (mendukung user_achievement / user_achievements).
-- 3. Mempertahankan arsitektur kamus online (tidak membangun kamus lokal utama
--    atau fitur usulan kata baru; tabel legacy hanya diamankan bila sudah ada).
-- 4. Memeriksa prasyarat Supabase (auth.users, storage, extensions) di awal.
-- 5. Mengunci SET search_path = public, pg_temp pada seluruh fungsi SECURITY DEFINER.
-- 6. Mengaktifkan RLS & matriks REVOKE/GRANT least-privilege di semua tabel aktif.
-- ============================================================================

-- ============================================================================
-- 0. PEMERIKSAAN PRASYARAT & EKSTENSI
-- ============================================================================
DO $$
BEGIN
  IF to_regclass('auth.users') IS NULL THEN
    RAISE EXCEPTION 'Prasyarat gagal: skema Supabase Auth (auth.users) tidak ditemukan.';
  END IF;

  IF to_regclass('storage.buckets') IS NULL OR to_regclass('storage.objects') IS NULL THEN
    RAISE EXCEPTION 'Prasyarat gagal: skema Supabase Storage (storage.buckets / storage.objects) tidak ditemukan.';
  END IF;
END $$;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================================
-- 1. FUNGSI UTILITAS & KEAMANAN (SEARCH_PATH TERKUNCI)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_updated_at() FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 2. PROFIL PENGGUNA, ROLE/ADMIN, PROTEKSI KOLOM SENSITIF, & SIGNUP TRIGGER
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Pembelajar Bahasa',
  education_level TEXT NOT NULL DEFAULT 'Umum',
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  admin TEXT,
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  streak_days INTEGER NOT NULL DEFAULT 0,
  last_active_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS display_name TEXT NOT NULL DEFAULT 'Pembelajar Bahasa',
  ADD COLUMN IF NOT EXISTS education_level TEXT NOT NULL DEFAULT 'Umum',
  ADD COLUMN IF NOT EXISTS avatar_url TEXT,
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user',
  ADD COLUMN IF NOT EXISTS admin TEXT,
  ADD COLUMN IF NOT EXISTS xp INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS level INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS streak_days INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_active_date DATE,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Constraint menggunakan NOT VALID agar data lama tidak pernah menggagalkan migrasi
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.user_profiles'::regclass
      AND conname = 'user_profiles_role_check'
  ) THEN
    ALTER TABLE public.user_profiles
      ADD CONSTRAINT user_profiles_role_check
      CHECK (role IN ('user', 'moderator', 'admin')) NOT VALID;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.user_profiles'::regclass
      AND conname = 'user_profiles_xp_non_negative'
  ) THEN
    ALTER TABLE public.user_profiles
      ADD CONSTRAINT user_profiles_xp_non_negative
      CHECK (xp >= 0) NOT VALID;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.user_profiles'::regclass
      AND conname = 'user_profiles_level_min'
  ) THEN
    ALTER TABLE public.user_profiles
      ADD CONSTRAINT user_profiles_level_min
      CHECK (level >= 1) NOT VALID;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.user_profiles'::regclass
      AND conname = 'user_profiles_streak_non_negative'
  ) THEN
    ALTER TABLE public.user_profiles
      ADD CONSTRAINT user_profiles_streak_non_negative
      CHECK (streak_days >= 0) NOT VALID;
  END IF;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid()
      AND (
        role = 'admin'
        OR LOWER(COALESCE(admin, '')) IN ('admin', 'true', '1', 'yes', 'ya', 'superadmin')
      )
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.protect_profile_privileged_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF current_user IN ('postgres', 'supabase_admin', 'service_role')
     OR COALESCE(auth.role(), '') = 'service_role'
     OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.created_at IS DISTINCT FROM OLD.created_at
     OR NEW.role IS DISTINCT FROM OLD.role
     OR NEW.admin IS DISTINCT FROM OLD.admin
     OR NEW.xp IS DISTINCT FROM OLD.xp
     OR NEW.level IS DISTINCT FROM OLD.level
     OR NEW.streak_days IS DISTINCT FROM OLD.streak_days
     OR NEW.last_active_date IS DISTINCT FROM OLD.last_active_date THEN
    RAISE EXCEPTION 'Unauthorized modification of protected user profile attributes';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.protect_profile_privileged_fields() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_protect_profile_fields ON public.user_profiles;
CREATE TRIGGER trg_protect_profile_fields
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_privileged_fields();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, display_name, education_level, role)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(TRIM(NEW.raw_user_meta_data->>'display_name'), ''),
      NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
      SPLIT_PART(NEW.email, '@', 1),
      'Pembelajar Bahasa'
    ),
    COALESCE(
      NULLIF(TRIM(NEW.raw_user_meta_data->>'education_level'), ''),
      'Umum'
    ),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 3. TOPIK PEMANTIK PENCARIAN & METADATA CACHE KAMUS ONLINE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.word_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.external_dictionary_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider_name TEXT NOT NULL,
  word_slug TEXT NOT NULL,
  source_url TEXT NOT NULL,
  retrieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  cache_status TEXT NOT NULL CHECK (cache_status IN ('hit', 'not_found', 'expired', 'error')),
  license_permission TEXT NOT NULL DEFAULT 'lookup_only' CHECK (license_permission IN ('lookup_only', 'permitted_import')),
  UNIQUE (provider_name, word_slug)
);
CREATE INDEX IF NOT EXISTS idx_external_cache_lookup
  ON public.external_dictionary_cache(provider_name, word_slug);
CREATE INDEX IF NOT EXISTS idx_external_cache_expires
  ON public.external_dictionary_cache(expires_at);

-- ============================================================================
-- 4. PEMBELAJARAN A-L
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.learning_contents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  material_code TEXT UNIQUE,
  module_code TEXT NOT NULL CHECK (module_code IN ('A','B','C','D','E','F','G','H','I','J','K','L')),
  module_name TEXT NOT NULL,
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Pemula', 'Menengah', 'Lanjutan')),
  target_audience TEXT NOT NULL DEFAULT 'Umum',
  learning_objectives TEXT[] NOT NULL DEFAULT '{}',
  explanation TEXT NOT NULL,
  examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  practice_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  learning_activity TEXT NOT NULL DEFAULT '',
  related_words TEXT[] NOT NULL DEFAULT '{}',
  display_order INTEGER NOT NULL DEFAULT 1,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.learning_contents
  ADD COLUMN IF NOT EXISTS material_code TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS learning_activity TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS related_words TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 1;

CREATE INDEX IF NOT EXISTS idx_learning_module_diff
  ON public.learning_contents(module_code, difficulty);
CREATE INDEX IF NOT EXISTS idx_learning_module_pub_diff
  ON public.learning_contents(module_code, is_published, difficulty, display_order);

DROP TRIGGER IF EXISTS trg_learning_updated_at ON public.learning_contents;
CREATE TRIGGER trg_learning_updated_at
  BEFORE UPDATE ON public.learning_contents
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 5. PERMAINAN & GAMIFIKASI (8 MODE PERMAINAN)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.game_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_type TEXT NOT NULL UNIQUE CHECK (game_type IN (
    'tebak_arti', 'tebak_gambar', 'sinonim_challenge', 'antonim_challenge',
    'kata_baku', 'susun_huruf', 'lengkapi_kalimat', 'tebak_paragraf'
  )),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  instructions TEXT NOT NULL,
  has_timer BOOLEAN NOT NULL DEFAULT FALSE,
  timer_seconds INTEGER NOT NULL DEFAULT 0 CHECK (timer_seconds >= 0),
  questions_per_session INTEGER NOT NULL DEFAULT 10 CHECK (questions_per_session BETWEEN 1 AND 50),
  points_per_correct INTEGER NOT NULL DEFAULT 10,
  max_score INTEGER NOT NULL DEFAULT 100,
  supports_difficulty BOOLEAN NOT NULL DEFAULT TRUE,
  gameplay_mode TEXT NOT NULL DEFAULT 'multiple_choice',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.game_categories
  ADD COLUMN IF NOT EXISTS points_per_correct INTEGER NOT NULL DEFAULT 10,
  ADD COLUMN IF NOT EXISTS max_score INTEGER NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS gameplay_mode TEXT NOT NULL DEFAULT 'multiple_choice';

INSERT INTO public.game_categories (
  game_type, title, subtitle, instructions, has_timer, timer_seconds, questions_per_session, points_per_correct, max_score, supports_difficulty, gameplay_mode, display_order
) VALUES
  ('tebak_arti', 'Tebak Arti Kata', 'Uji pemahaman makna kosakata populer dan akademik Bahasa Indonesia.', 'Pilih definisi yang paling tepat untuk setiap kata yang muncul dalam batas waktu 90 detik.', TRUE, 90, 10, 10, 100, TRUE, 'multiple_choice', 1),
  ('tebak_gambar', 'Tebak Kata dari Gambar', 'Kenali kosakata Bahasa Indonesia yang tepat berdasarkan ilustrasi visual.', 'Amati setiap ilustrasi dengan cermat, lalu pilih kosakata Bahasa Indonesia yang paling sesuai.', FALSE, 0, 10, 10, 100, FALSE, 'image_choice', 2),
  ('sinonim_challenge', 'Sinonim Challenge', 'Temukan padanan kata dengan makna yang paling tepat sesuai konteks.', 'Pilih kata yang memiliki persamaan makna terdekat sebelum batas waktu 75 detik berakhir.', TRUE, 75, 10, 10, 100, TRUE, 'multiple_choice', 3),
  ('antonim_challenge', 'Antonim Challenge', 'Tentukan lawan kata yang akurat dengan memperhatikan kelas kata dan konteks.', 'Pilih kata yang berlawanan makna secara tepat dalam waktu 75 detik.', TRUE, 75, 10, 10, 100, TRUE, 'multiple_choice', 4),
  ('kata_baku', 'Kata Baku Challenge', 'Bedakan ejaan standar resmi Bahasa Indonesia dari bentuk tidak baku.', 'Pilih bentuk penulisan kata baku sesuai kaidah resmi dalam batas waktu 75 detik.', TRUE, 75, 10, 10, 100, TRUE, 'multiple_choice', 5),
  ('susun_huruf', 'Susun Huruf', 'Rangkai huruf acak menjadi kata Bahasa Indonesia yang utuh dan bermakna.', 'Susun ubin huruf yang tersedia melalui klik, seret-lepas, atau papan ketik untuk membentuk kata yang tepat.', FALSE, 0, 10, 10, 100, FALSE, 'word_builder', 6),
  ('lengkapi_kalimat', 'Lengkapi Kalimat', 'Pilih diksi paling tepat untuk melengkapi bagian rumpang dalam kalimat.', 'Baca kalimat secara menyeluruh dan pilih kata yang membuat kalimat padu, logis, dan sesuai kaidah.', FALSE, 0, 10, 10, 100, FALSE, 'context_cloze', 7),
  ('tebak_paragraf', 'Tebak Makna dalam Paragraf', 'Tafsirkan arti kata yang disorot berdasarkan konteks paragraf bacaan utuh.', 'Baca paragraf singkat dengan saksama, amati kata yang disorot, lalu pilih makna kontekstual yang paling akurat.', FALSE, 0, 10, 10, 100, FALSE, 'paragraph_highlight', 8)
ON CONFLICT (game_type) DO UPDATE SET
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  instructions = EXCLUDED.instructions,
  has_timer = EXCLUDED.has_timer,
  timer_seconds = EXCLUDED.timer_seconds,
  questions_per_session = EXCLUDED.questions_per_session,
  points_per_correct = EXCLUDED.points_per_correct,
  max_score = EXCLUDED.max_score,
  supports_difficulty = EXCLUDED.supports_difficulty,
  gameplay_mode = EXCLUDED.gameplay_mode,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

DROP TRIGGER IF EXISTS trg_game_categories_updated_at ON public.game_categories;
CREATE TRIGGER trg_game_categories_updated_at
  BEFORE UPDATE ON public.game_categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.game_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.game_settings (key, value)
VALUES (
  'gameplay_config',
  '{"questionsPerSession": 10, "pointsPerCorrect": 10, "maxScore": 100, "allowGuestPlay": true}'::jsonb
)
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.game_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_code TEXT UNIQUE,
  game_type TEXT NOT NULL CHECK (game_type IN (
    'tebak_arti', 'tebak_gambar', 'sinonim_challenge', 'antonim_challenge',
    'kata_baku', 'susun_huruf', 'lengkapi_kalimat', 'tebak_paragraf'
  )),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Pemula', 'Menengah', 'Lanjutan')),
  prompt TEXT NOT NULL,
  context_text TEXT,
  image_url TEXT,
  storage_path TEXT,
  image_alt_text TEXT,
  source_provenance TEXT NOT NULL DEFAULT 'Tim Redaksi EduZone KAMUS',
  hint_text TEXT,
  highlighted_word TEXT,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer TEXT NOT NULL,
  explanation TEXT NOT NULL,
  xp_reward INTEGER NOT NULL DEFAULT 15 CHECK (xp_reward BETWEEN 5 AND 100),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  complexity_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.game_questions
  ADD COLUMN IF NOT EXISTS question_code TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS storage_path TEXT,
  ADD COLUMN IF NOT EXISTS image_alt_text TEXT,
  ADD COLUMN IF NOT EXISTS source_provenance TEXT NOT NULL DEFAULT 'Tim Redaksi EduZone KAMUS',
  ADD COLUMN IF NOT EXISTS hint_text TEXT,
  ADD COLUMN IF NOT EXISTS highlighted_word TEXT,
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS complexity_order INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_game_questions_type_diff
  ON public.game_questions(game_type, difficulty);
CREATE INDEX IF NOT EXISTS idx_game_questions_active_pub
  ON public.game_questions(game_type, difficulty, is_active, is_published);

DROP TRIGGER IF EXISTS trg_game_questions_updated_at ON public.game_questions;
CREATE TRIGGER trg_game_questions_updated_at
  BEFORE UPDATE ON public.game_questions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.game_question_options (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID NOT NULL REFERENCES public.game_questions(id) ON DELETE CASCADE,
  option_order INTEGER NOT NULL CHECK (option_order BETWEEN 1 AND 8),
  option_text TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(question_id, option_order)
);
CREATE INDEX IF NOT EXISTS idx_game_question_options_qid
  ON public.game_question_options(question_id);

CREATE TABLE IF NOT EXISTS public.game_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  submission_token TEXT NOT NULL UNIQUE,
  game_type TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
  total_questions INTEGER NOT NULL CHECK (total_questions > 0),
  correct_count INTEGER NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
  wrong_count INTEGER NOT NULL DEFAULT 0,
  xp_earned INTEGER NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('active', 'completed', 'expired')),
  question_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.game_sessions
  ADD COLUMN IF NOT EXISTS wrong_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'completed',
  ADD COLUMN IF NOT EXISTS question_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

UPDATE public.game_sessions
SET wrong_count = GREATEST(0, COALESCE(total_questions, 0) - COALESCE(correct_count, 0))
WHERE wrong_count = 0
  AND COALESCE(total_questions, 0) > COALESCE(correct_count, 0);

CREATE INDEX IF NOT EXISTS idx_game_sessions_user
  ON public.game_sessions(user_id, completed_at DESC);

CREATE TABLE IF NOT EXISTS public.game_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES public.game_sessions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.game_questions(id) ON DELETE CASCADE,
  submitted_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(session_id, question_id)
);

CREATE TABLE IF NOT EXISTS public.game_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL UNIQUE REFERENCES public.game_sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  game_type TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0 CHECK (score BETWEEN 0 AND 100),
  max_score INTEGER NOT NULL DEFAULT 100,
  accuracy_percent INTEGER NOT NULL DEFAULT 0 CHECK (accuracy_percent BETWEEN 0 AND 100),
  correct_count INTEGER NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
  total_questions INTEGER NOT NULL CHECK (total_questions > 0),
  xp_earned INTEGER NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  summary_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.game_results
  ADD COLUMN IF NOT EXISTS summary_json JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_game_results_user_created
  ON public.game_results(user_id, created_at DESC);

-- ============================================================================
-- 6. FAVORIT, RIWAYAT, PROGRES, LENCANA, AI, & PENGATURAN
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  word_id UUID,
  word_slug TEXT,
  word_text TEXT,
  part_of_speech TEXT NOT NULL DEFAULT '',
  short_definition TEXT NOT NULL DEFAULT '',
  source_name TEXT NOT NULL DEFAULT 'KamusDaring (kamusdaring.web.id)',
  source_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DO $$
BEGIN
  ALTER TABLE public.user_favorites ALTER COLUMN word_id DROP NOT NULL;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

ALTER TABLE public.user_favorites
  ADD COLUMN IF NOT EXISTS word_slug TEXT,
  ADD COLUMN IF NOT EXISTS word_text TEXT,
  ADD COLUMN IF NOT EXISTS part_of_speech TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS short_definition TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS source_name TEXT NOT NULL DEFAULT 'KamusDaring (kamusdaring.web.id)',
  ADD COLUMN IF NOT EXISTS source_url TEXT;

CREATE INDEX IF NOT EXISTS idx_user_favorites_user ON public.user_favorites(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_favorites_user_slug
  ON public.user_favorites(user_id, word_slug)
  WHERE word_slug IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.user_learning_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  learning_content_id UUID NOT NULL REFERENCES public.learning_contents(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  quiz_score INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, learning_content_id)
);

CREATE TABLE IF NOT EXISTS public.user_search_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  query_text TEXT NOT NULL,
  word_slug TEXT,
  searched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, query_text)
);
CREATE INDEX IF NOT EXISTS idx_user_search_history_user
  ON public.user_search_history(user_id, searched_at DESC);

DO $$
BEGIN
  IF to_regclass('public.user_achievement') IS NULL
     AND to_regclass('public.user_achievements') IS NULL THEN
    CREATE TABLE public.user_achievement (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      badge_code TEXT NOT NULL,
      badge_title TEXT NOT NULL,
      badge_description TEXT NOT NULL,
      awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(user_id, badge_code)
    );
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.ai_conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_key TEXT NOT NULL,
  explanation_mode TEXT NOT NULL,
  user_message TEXT NOT NULL,
  assistant_response TEXT NOT NULL,
  feedback TEXT CHECK (feedback IN ('helpful', 'needs_improvement')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user
  ON public.ai_conversations(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 7. BANK KOSAKATA & UNGKAPAN (SINONIM, ANTONIM, PERIBAHASA, IDIOM)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.vocabulary_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entry_type TEXT NOT NULL CHECK (entry_type IN ('synonym', 'antonym', 'proverb', 'idiom')),
  headword TEXT NOT NULL,
  normalized_headword TEXT NOT NULL,
  meaning TEXT NOT NULL,
  explanation TEXT NOT NULL DEFAULT '',
  example_sentence TEXT NOT NULL DEFAULT '',
  literal_meaning TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL DEFAULT 'Pemula' CHECK (difficulty IN ('Pemula', 'Menengah', 'Lanjutan')),
  category TEXT NOT NULL DEFAULT 'Umum',
  theme TEXT NOT NULL DEFAULT 'Umum',
  source_name TEXT NOT NULL DEFAULT 'Tim Redaksi EduZone KAMUS',
  source_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (entry_type, normalized_headword)
);

CREATE INDEX IF NOT EXISTS idx_vocab_entries_type_pub
  ON public.vocabulary_entries(entry_type, is_published, difficulty);
CREATE INDEX IF NOT EXISTS idx_vocab_entries_norm
  ON public.vocabulary_entries(normalized_headword);
CREATE INDEX IF NOT EXISTS idx_vocab_entries_category
  ON public.vocabulary_entries(category);
CREATE INDEX IF NOT EXISTS idx_vocab_entries_theme
  ON public.vocabulary_entries(theme);
CREATE INDEX IF NOT EXISTS idx_vocab_entries_headword_trgm
  ON public.vocabulary_entries USING gin (headword gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_vocab_entries_meaning_trgm
  ON public.vocabulary_entries USING gin (meaning gin_trgm_ops);

DROP TRIGGER IF EXISTS trg_vocabulary_entries_updated_at ON public.vocabulary_entries;
CREATE TRIGGER trg_vocabulary_entries_updated_at
  BEFORE UPDATE ON public.vocabulary_entries
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.vocabulary_relations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entry_id UUID NOT NULL REFERENCES public.vocabulary_entries(id) ON DELETE CASCADE,
  related_word TEXT NOT NULL,
  relation_type TEXT NOT NULL CHECK (relation_type IN ('synonym', 'antonym')),
  explanation TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (entry_id, relation_type, related_word)
);
CREATE INDEX IF NOT EXISTS idx_vocab_relations_entry_id
  ON public.vocabulary_relations(entry_id);
CREATE INDEX IF NOT EXISTS idx_vocab_relations_word_lower
  ON public.vocabulary_relations(LOWER(related_word));

CREATE TABLE IF NOT EXISTS public.vocabulary_favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_id UUID NOT NULL REFERENCES public.vocabulary_entries(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, entry_id)
);
CREATE INDEX IF NOT EXISTS idx_vocab_favorites_user
  ON public.vocabulary_favorites(user_id);

CREATE TABLE IF NOT EXISTS public.vocabulary_learning_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_id UUID NOT NULL REFERENCES public.vocabulary_entries(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'learning' CHECK (status IN ('new', 'learning', 'mastered')),
  mastery_level INTEGER NOT NULL DEFAULT 0 CHECK (mastery_level BETWEEN 0 AND 100),
  last_reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, entry_id)
);
CREATE INDEX IF NOT EXISTS idx_vocab_progress_user
  ON public.vocabulary_learning_progress(user_id, last_reviewed_at DESC);

DROP TRIGGER IF EXISTS trg_vocab_progress_updated_at ON public.vocabulary_learning_progress;
CREATE TRIGGER trg_vocab_progress_updated_at
  BEFORE UPDATE ON public.vocabulary_learning_progress
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 8. PENGAMANAN TABEL LEGACY JIKA SUDAH ADA (TIDAK MEMBUAT/MENGHAPUS TABEL)
-- ============================================================================
DO $$
BEGIN
  IF to_regclass('public.words') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.words ADD COLUMN IF NOT EXISTS source_url TEXT, ADD COLUMN IF NOT EXISTS retrieved_at TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS license_info TEXT';
    EXECUTE 'ALTER TABLE public.words ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Public read published words" ON public.words';
    EXECUTE 'CREATE POLICY "Public read published words" ON public.words FOR SELECT USING (verification_status IN (''verified'', ''published'') OR public.is_admin())';
    EXECUTE 'DROP POLICY IF EXISTS "Admin manage words" ON public.words';
    EXECUTE 'CREATE POLICY "Admin manage words" ON public.words FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin())';

    EXECUTE $fn$
      CREATE OR REPLACE FUNCTION public.increment_word_search_count(target_word_id UUID)
      RETURNS VOID
      LANGUAGE plpgsql
      SECURITY DEFINER
      SET search_path = public, pg_temp
      AS $inner$
      BEGIN
        UPDATE public.words
        SET search_count = search_count + 1
        WHERE id = target_word_id;
      END;
      $inner$;
    $fn$;
    EXECUTE 'REVOKE ALL ON FUNCTION public.increment_word_search_count(UUID) FROM PUBLIC, anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.increment_word_search_count(UUID) TO authenticated, service_role';
  END IF;

  IF to_regclass('public.word_definitions') IS NOT NULL AND to_regclass('public.words') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.word_definitions ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Public read definitions of published words" ON public.word_definitions';
    EXECUTE 'CREATE POLICY "Public read definitions of published words" ON public.word_definitions FOR SELECT USING (EXISTS (SELECT 1 FROM public.words w WHERE w.id = word_id AND w.verification_status IN (''verified'', ''published'')) OR public.is_admin())';
    EXECUTE 'DROP POLICY IF EXISTS "Admin manage definitions" ON public.word_definitions';
    EXECUTE 'CREATE POLICY "Admin manage definitions" ON public.word_definitions FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin())';
  END IF;

  IF to_regclass('public.word_relations') IS NOT NULL AND to_regclass('public.words') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.word_relations ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Public read relations of published words" ON public.word_relations';
    EXECUTE 'CREATE POLICY "Public read relations of published words" ON public.word_relations FOR SELECT USING (EXISTS (SELECT 1 FROM public.words w WHERE w.id = word_id AND w.verification_status IN (''verified'', ''published'')) OR public.is_admin())';
    EXECUTE 'DROP POLICY IF EXISTS "Admin manage relations" ON public.word_relations';
    EXECUTE 'CREATE POLICY "Admin manage relations" ON public.word_relations FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin())';
  END IF;

  IF to_regclass('public.word_examples') IS NOT NULL AND to_regclass('public.words') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.word_examples ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Public read examples of published words" ON public.word_examples';
    EXECUTE 'CREATE POLICY "Public read examples of published words" ON public.word_examples FOR SELECT USING (EXISTS (SELECT 1 FROM public.words w WHERE w.id = word_id AND w.verification_status IN (''verified'', ''published'')) OR public.is_admin())';
    EXECUTE 'DROP POLICY IF EXISTS "Admin manage examples" ON public.word_examples';
    EXECUTE 'CREATE POLICY "Admin manage examples" ON public.word_examples FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin())';
  END IF;

  IF to_regclass('public.word_etymologies') IS NOT NULL AND to_regclass('public.words') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.word_etymologies ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Public read etymologies of published words" ON public.word_etymologies';
    EXECUTE 'CREATE POLICY "Public read etymologies of published words" ON public.word_etymologies FOR SELECT USING (EXISTS (SELECT 1 FROM public.words w WHERE w.id = word_id AND w.verification_status IN (''verified'', ''published'')) OR public.is_admin())';
    EXECUTE 'DROP POLICY IF EXISTS "Admin manage etymologies" ON public.word_etymologies';
    EXECUTE 'CREATE POLICY "Admin manage etymologies" ON public.word_etymologies FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin())';
  END IF;

  IF to_regclass('public.daily_words') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.daily_words ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Public read daily words" ON public.daily_words';
    EXECUTE 'CREATE POLICY "Public read daily words" ON public.daily_words FOR SELECT USING (TRUE)';
    EXECUTE 'DROP POLICY IF EXISTS "Admin manage daily words" ON public.daily_words';
    EXECUTE 'CREATE POLICY "Admin manage daily words" ON public.daily_words FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin())';
  END IF;

  IF to_regclass('public.word_suggestions') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.word_suggestions ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Authenticated users can submit word suggestions" ON public.word_suggestions';
    EXECUTE 'DROP POLICY IF EXISTS "Admin manage word suggestions" ON public.word_suggestions';
    EXECUTE 'CREATE POLICY "Admin manage word suggestions" ON public.word_suggestions FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin())';
    EXECUTE 'REVOKE ALL ON public.word_suggestions FROM anon';
    EXECUTE 'GRANT ALL ON public.word_suggestions TO service_role';
  END IF;
END $$;

-- ============================================================================
-- 9. ROW LEVEL SECURITY (RLS) & MATRIKS HAK AKSES PERAN
-- ============================================================================
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.word_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.external_dictionary_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_contents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_learning_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own profile or public leaderboard fields" ON public.user_profiles;
CREATE POLICY "Users read own profile or public leaderboard fields"
  ON public.user_profiles FOR SELECT USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users update own non-privileged profile" ON public.user_profiles;
CREATE POLICY "Users update own non-privileged profile"
  ON public.user_profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Public read categories" ON public.word_categories;
CREATE POLICY "Public read categories" ON public.word_categories FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin write categories" ON public.word_categories;
CREATE POLICY "Admin write categories" ON public.word_categories FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read published learning" ON public.learning_contents;
CREATE POLICY "Public read published learning" ON public.learning_contents FOR SELECT USING (is_published = TRUE OR public.is_admin());
DROP POLICY IF EXISTS "Admin manage learning" ON public.learning_contents;
CREATE POLICY "Admin manage learning" ON public.learning_contents FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read active game categories" ON public.game_categories;
CREATE POLICY "Public read active game categories" ON public.game_categories FOR SELECT USING (is_active = TRUE OR public.is_admin());
DROP POLICY IF EXISTS "Admin manage game categories" ON public.game_categories;
CREATE POLICY "Admin manage game categories" ON public.game_categories FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read non-secret game settings" ON public.game_settings;
CREATE POLICY "Public read non-secret game settings" ON public.game_settings FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin manage game settings" ON public.game_settings;
CREATE POLICY "Admin manage game settings" ON public.game_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin manage game questions" ON public.game_questions;
CREATE POLICY "Admin manage game questions" ON public.game_questions FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Admin manage game question options" ON public.game_question_options;
CREATE POLICY "Admin manage game question options" ON public.game_question_options FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Users read own game sessions" ON public.game_sessions;
CREATE POLICY "Users read own game sessions" ON public.game_sessions FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
DROP POLICY IF EXISTS "Users read own game answers" ON public.game_answers;
CREATE POLICY "Users read own game answers" ON public.game_answers FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.game_sessions gs WHERE gs.id = session_id AND gs.user_id = auth.uid()) OR public.is_admin()
);
DROP POLICY IF EXISTS "Users read own game results" ON public.game_results;
CREATE POLICY "Users read own game results" ON public.game_results FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
DROP POLICY IF EXISTS "Admin manage game results" ON public.game_results;
CREATE POLICY "Admin manage game results" ON public.game_results FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Users manage own favorites" ON public.user_favorites;
CREATE POLICY "Users manage own favorites" ON public.user_favorites FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users manage own learning progress" ON public.user_learning_progress;
CREATE POLICY "Users manage own learning progress" ON public.user_learning_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users manage own search history" ON public.user_search_history;
CREATE POLICY "Users manage own search history" ON public.user_search_history FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DO $$
BEGIN
  IF to_regclass('public.user_achievement') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.user_achievement ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Users read own user_achievement" ON public.user_achievement';
    EXECUTE 'CREATE POLICY "Users read own user_achievement" ON public.user_achievement FOR SELECT USING (auth.uid() = user_id OR public.is_admin())';
    EXECUTE 'CREATE INDEX IF NOT EXISTS idx_user_achievement_user ON public.user_achievement(user_id, awarded_at DESC)';
    EXECUTE 'REVOKE ALL ON public.user_achievement FROM anon';
    EXECUTE 'GRANT SELECT ON public.user_achievement TO authenticated';
    EXECUTE 'GRANT ALL ON public.user_achievement TO service_role';
  END IF;
  IF to_regclass('public.user_achievements') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Users read own user_achievements" ON public.user_achievements';
    EXECUTE 'DROP POLICY IF EXISTS "Users read own achievements" ON public.user_achievements';
    EXECUTE 'CREATE POLICY "Users read own achievements" ON public.user_achievements FOR SELECT USING (auth.uid() = user_id OR public.is_admin())';
    EXECUTE 'REVOKE ALL ON public.user_achievements FROM anon';
    EXECUTE 'GRANT SELECT ON public.user_achievements TO authenticated';
    EXECUTE 'GRANT ALL ON public.user_achievements TO service_role';
  END IF;
END $$;

DROP POLICY IF EXISTS "Users read own AI conversations" ON public.ai_conversations;
CREATE POLICY "Users read own AI conversations" ON public.ai_conversations FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
DROP POLICY IF EXISTS "Users manage own AI conversations" ON public.ai_conversations;
CREATE POLICY "Users manage own AI conversations" ON public.ai_conversations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Public read non-secret app settings" ON public.app_settings;
CREATE POLICY "Public read non-secret app settings" ON public.app_settings FOR SELECT USING (key NOT LIKE 'secret_%');
DROP POLICY IF EXISTS "Admin manage app settings" ON public.app_settings;
CREATE POLICY "Admin manage app settings" ON public.app_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read external cache metadata" ON public.external_dictionary_cache;
CREATE POLICY "Public read external cache metadata" ON public.external_dictionary_cache FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin manage external cache" ON public.external_dictionary_cache;
CREATE POLICY "Admin manage external cache" ON public.external_dictionary_cache FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read published vocabulary entries" ON public.vocabulary_entries;
CREATE POLICY "Public read published vocabulary entries" ON public.vocabulary_entries FOR SELECT USING (is_published = TRUE OR public.is_admin());
DROP POLICY IF EXISTS "Admin manage vocabulary entries" ON public.vocabulary_entries;
CREATE POLICY "Admin manage vocabulary entries" ON public.vocabulary_entries FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read relations of published vocabulary" ON public.vocabulary_relations;
CREATE POLICY "Public read relations of published vocabulary" ON public.vocabulary_relations FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.vocabulary_entries ve WHERE ve.id = entry_id AND (ve.is_published = TRUE OR public.is_admin()))
);
DROP POLICY IF EXISTS "Admin manage vocabulary relations" ON public.vocabulary_relations;
CREATE POLICY "Admin manage vocabulary relations" ON public.vocabulary_relations FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Users manage own vocabulary favorites" ON public.vocabulary_favorites;
CREATE POLICY "Users manage own vocabulary favorites" ON public.vocabulary_favorites FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users manage own vocabulary progress" ON public.vocabulary_learning_progress;
CREATE POLICY "Users manage own vocabulary progress" ON public.vocabulary_learning_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

REVOKE ALL ON public.user_profiles FROM anon;
REVOKE ALL ON public.game_questions FROM anon;
REVOKE ALL ON public.game_question_options FROM anon;
REVOKE ALL ON public.game_sessions FROM anon;
REVOKE ALL ON public.game_answers FROM anon;
REVOKE ALL ON public.game_results FROM anon;
REVOKE ALL ON public.user_favorites FROM anon;
REVOKE ALL ON public.user_learning_progress FROM anon;
REVOKE ALL ON public.user_search_history FROM anon;
REVOKE ALL ON public.ai_conversations FROM anon;
REVOKE ALL ON public.vocabulary_favorites FROM anon;
REVOKE ALL ON public.vocabulary_learning_progress FROM anon;

GRANT SELECT ON public.word_categories, public.learning_contents, public.game_categories,
  public.game_settings, public.app_settings, public.external_dictionary_cache,
  public.vocabulary_entries, public.vocabulary_relations TO anon, authenticated;

GRANT SELECT, UPDATE ON public.user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_favorites, public.user_learning_progress,
  public.user_search_history, public.ai_conversations, public.vocabulary_favorites,
  public.vocabulary_learning_progress TO authenticated;
GRANT SELECT ON public.game_sessions, public.game_answers, public.game_results TO authenticated;

GRANT ALL ON public.user_profiles, public.word_categories, public.external_dictionary_cache,
  public.learning_contents, public.game_categories, public.game_settings, public.game_questions,
  public.game_question_options, public.game_sessions, public.game_answers, public.game_results,
  public.user_favorites, public.user_learning_progress, public.user_search_history,
  public.ai_conversations, public.app_settings, public.vocabulary_entries,
  public.vocabulary_relations, public.vocabulary_favorites, public.vocabulary_learning_progress
  TO service_role;

-- ============================================================================
-- 10. STORAGE BUCKETS (avatars & game-images)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('avatars', 'avatars', TRUE, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = TRUE,
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('game-images', 'game-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
ON CONFLICT (id) DO UPDATE SET
  public = TRUE,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];

DROP POLICY IF EXISTS "Public read avatars bucket" ON storage.objects;
CREATE POLICY "Public read avatars bucket" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
DROP POLICY IF EXISTS "Users upload own avatar" ON storage.objects;
CREATE POLICY "Users upload own avatar" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'avatars'
  AND auth.role() = 'authenticated'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
DROP POLICY IF EXISTS "Users update own avatar" ON storage.objects;
CREATE POLICY "Users update own avatar" ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND auth.uid()::text = (storage.foldername(name))[1]
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
DROP POLICY IF EXISTS "Users delete own avatar" ON storage.objects;
CREATE POLICY "Users delete own avatar" ON storage.objects FOR DELETE USING (
  bucket_id = 'avatars'
  AND auth.role() = 'authenticated'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Public read game images" ON storage.objects;
CREATE POLICY "Public read game images" ON storage.objects FOR SELECT USING (bucket_id = 'game-images');
DROP POLICY IF EXISTS "Admin manage game images" ON storage.objects;
CREATE POLICY "Admin manage game images" ON storage.objects FOR ALL
  USING (bucket_id = 'game-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'game-images' AND public.is_admin());
