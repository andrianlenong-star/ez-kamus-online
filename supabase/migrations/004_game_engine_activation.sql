-- EduZone KAMUS — Complete 8-Game Engine Activation & Schema Enhancements
-- Safe and idempotent to run after 001_initial_schema.sql, 002_schema_repairs.sql, and 003_external_lookup_and_suggestions.sql.

-- ============================================================================
-- 1. GAME CATEGORIES & SETTINGS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.game_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_type TEXT NOT NULL UNIQUE CHECK (game_type IN (
    'tebak_arti',
    'tebak_gambar',
    'sinonim_challenge',
    'antonim_challenge',
    'kata_baku',
    'susun_huruf',
    'lengkapi_kalimat',
    'tebak_paragraf'
  )),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  instructions TEXT NOT NULL,
  has_timer BOOLEAN NOT NULL DEFAULT FALSE,
  timer_seconds INTEGER NOT NULL DEFAULT 0 CHECK (timer_seconds >= 0),
  questions_per_session INTEGER NOT NULL DEFAULT 10 CHECK (questions_per_session BETWEEN 1 AND 50),
  supports_difficulty BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.game_categories (
  game_type, title, subtitle, instructions, has_timer, timer_seconds, questions_per_session, supports_difficulty, display_order
) VALUES
  (
    'tebak_arti',
    'Tebak Arti Kata',
    'Uji pemahaman makna kosakata populer dan akademik Bahasa Indonesia.',
    'Pilih definisi yang paling tepat untuk setiap kata yang muncul dalam batas waktu 90 detik.',
    TRUE, 90, 10, TRUE, 1
  ),
  (
    'tebak_gambar',
    'Tebak Kata dari Gambar',
    'Kenali kosakata Bahasa Indonesia yang tepat berdasarkan ilustrasi visual.',
    'Amati setiap ilustrasi dengan cermat, lalu pilih kosakata Bahasa Indonesia yang paling sesuai.',
    FALSE, 0, 10, FALSE, 2
  ),
  (
    'sinonim_challenge',
    'Sinonim Challenge',
    'Temukan padanan kata dengan makna yang paling tepat sesuai konteks.',
    'Pilih kata yang memiliki persamaan makna terdekat sebelum batas waktu 75 detik berakhir.',
    TRUE, 75, 10, TRUE, 3
  ),
  (
    'antonim_challenge',
    'Antonim Challenge',
    'Tentukan lawan kata yang akurat dengan memperhatikan kelas kata dan konteks.',
    'Pilih kata yang berlawanan makna secara tepat dalam waktu 75 detik.',
    TRUE, 75, 10, TRUE, 4
  ),
  (
    'kata_baku',
    'Kata Baku Challenge',
    'Bedakan ejaan standar resmi Bahasa Indonesia dari bentuk tidak baku.',
    'Pilih bentuk penulisan kata baku sesuai kaidah resmi dalam batas waktu 75 detik.',
    TRUE, 75, 10, TRUE, 5
  ),
  (
    'susun_huruf',
    'Susun Huruf',
    'Rangkai huruf acak menjadi kata Bahasa Indonesia yang utuh dan bermakna.',
    'Susun ubin huruf yang tersedia melalui klik, seret-lepas, atau papan ketik untuk membentuk kata yang tepat.',
    FALSE, 0, 10, FALSE, 6
  ),
  (
    'lengkapi_kalimat',
    'Lengkapi Kalimat',
    'Pilih diksi paling tepat untuk melengkapi bagian rumpang dalam kalimat.',
    'Baca kalimat secara menyeluruh dan pilih kata yang membuat kalimat padu, logis, dan sesuai kaidah.',
    FALSE, 0, 10, FALSE, 7
  ),
  (
    'tebak_paragraf',
    'Tebak Makna dalam Paragraf',
    'Tafsirkan arti kata yang disorot berdasarkan konteks paragraf bacaan utuh.',
    'Baca paragraf singkat dengan saksama, amati kata yang disorot, lalu pilih makna kontekstual yang paling akurat.',
    FALSE, 0, 10, FALSE, 8
  )
ON CONFLICT (game_type) DO UPDATE SET
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  instructions = EXCLUDED.instructions,
  has_timer = EXCLUDED.has_timer,
  timer_seconds = EXCLUDED.timer_seconds,
  questions_per_session = EXCLUDED.questions_per_session,
  supports_difficulty = EXCLUDED.supports_difficulty,
  display_order = EXCLUDED.display_order,
  updated_at = NOW();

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

-- ============================================================================
-- 2. EXTEND GAME QUESTIONS + NORMALIZED OPTIONS TABLE
-- ============================================================================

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

CREATE INDEX IF NOT EXISTS idx_game_questions_active_pub
  ON public.game_questions(game_type, difficulty, is_active, is_published);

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

-- ============================================================================
-- 3. EXTEND GAME SESSIONS + CREATE GAME RESULTS TABLE
-- ============================================================================

ALTER TABLE public.game_sessions
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('active', 'completed', 'expired')),
  ADD COLUMN IF NOT EXISTS question_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_game_results_user_created
  ON public.game_results(user_id, created_at DESC);

-- ============================================================================
-- 4. TRIGGERS & RLS POLICIES (PROTECT ANSWER KEYS & USER PRIVACY)
-- ============================================================================

DROP TRIGGER IF EXISTS trg_game_categories_updated_at ON public.game_categories;
CREATE TRIGGER trg_game_categories_updated_at
  BEFORE UPDATE ON public.game_categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_game_questions_updated_at ON public.game_questions;
CREATE TRIGGER trg_game_questions_updated_at
  BEFORE UPDATE ON public.game_questions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.game_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_results ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active game categories" ON public.game_categories;
CREATE POLICY "Public read active game categories" ON public.game_categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage game categories" ON public.game_categories;
CREATE POLICY "Admin manage game categories" ON public.game_categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read non-secret game settings" ON public.game_settings;
CREATE POLICY "Public read non-secret game settings" ON public.game_settings
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admin manage game settings" ON public.game_settings;
CREATE POLICY "Admin manage game settings" ON public.game_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Keep game_questions & game_question_options answer keys hidden from direct anon/user SELECT;
-- Server routes (service_role) fetch sanitized questions & validate answers securely.
DROP POLICY IF EXISTS "Admin manage game questions" ON public.game_questions;
CREATE POLICY "Admin manage game questions" ON public.game_questions
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin manage game question options" ON public.game_question_options;
CREATE POLICY "Admin manage game question options" ON public.game_question_options
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Users read own game results" ON public.game_results;
CREATE POLICY "Users read own game results" ON public.game_results
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage game results" ON public.game_results;
CREATE POLICY "Admin manage game results" ON public.game_results
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Ensure users can read their own game sessions & answers, never others'
DROP POLICY IF EXISTS "Users read own game sessions" ON public.game_sessions;
CREATE POLICY "Users read own game sessions" ON public.game_sessions
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users read own game answers" ON public.game_answers;
CREATE POLICY "Users read own game answers" ON public.game_answers
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.game_sessions gs WHERE gs.id = session_id AND gs.user_id = auth.uid())
    OR public.is_admin()
  );

-- ============================================================================
-- 5. SUPABASE STORAGE BUCKET FOR GAME IMAGES (game-images)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'game-images',
  'game-images',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET
  public = TRUE,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];

DROP POLICY IF EXISTS "Public read game images" ON storage.objects;
CREATE POLICY "Public read game images" ON storage.objects
  FOR SELECT USING (bucket_id = 'game-images');

DROP POLICY IF EXISTS "Admin manage game images" ON storage.objects;
CREATE POLICY "Admin manage game images" ON storage.objects
  FOR ALL USING (bucket_id = 'game-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'game-images' AND public.is_admin());
