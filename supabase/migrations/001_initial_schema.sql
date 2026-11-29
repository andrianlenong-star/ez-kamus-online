-- EduZone KAMUS — Supabase PostgreSQL Initial Schema & RLS Migration
-- Supports full Indonesian dictionary, learning modules, 8 games, user progress, AI conversations, and admin governance.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================================
-- 1. CORE DICTIONARY TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.word_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.words (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  word TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  pronunciation TEXT NOT NULL DEFAULT '',
  syllables TEXT NOT NULL DEFAULT '',
  audio_url TEXT,
  part_of_speech TEXT NOT NULL,
  root_word TEXT,
  derived_words TEXT[] NOT NULL DEFAULT '{}',
  idioms TEXT[] NOT NULL DEFAULT '{}',
  figurative_meanings TEXT[] NOT NULL DEFAULT '{}',
  category_id UUID REFERENCES public.word_categories(id) ON DELETE SET NULL,
  category_name TEXT NOT NULL DEFAULT 'Umum',
  source_name TEXT NOT NULL DEFAULT 'Tim Redaksi EduZone KAMUS',
  source_type TEXT NOT NULL CHECK (source_type IN ('verified_dictionary', 'editorial', 'community_reviewed')),
  verification_status TEXT NOT NULL DEFAULT 'draft' CHECK (verification_status IN ('draft', 'review', 'verified', 'published')),
  is_standard BOOLEAN NOT NULL DEFAULT TRUE,
  non_standard_forms TEXT[] NOT NULL DEFAULT '{}',
  search_count INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_words_slug ON public.words(slug);
CREATE INDEX IF NOT EXISTS idx_words_word_lower ON public.words(LOWER(word));
CREATE INDEX IF NOT EXISTS idx_words_trgm ON public.words USING gin (word gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_words_status ON public.words(verification_status);
CREATE INDEX IF NOT EXISTS idx_words_category ON public.words(category_name);

CREATE TABLE IF NOT EXISTS public.word_definitions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  word_id UUID NOT NULL REFERENCES public.words(id) ON DELETE CASCADE,
  definition_order INTEGER NOT NULL DEFAULT 1,
  part_of_speech TEXT NOT NULL,
  definition_text TEXT NOT NULL,
  usage_label TEXT, -- e.g. 'formal', 'sastra', 'ilmiah', 'cakapan', 'arkais'
  source_attribution TEXT NOT NULL DEFAULT 'Tim Redaksi EduZone KAMUS',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_word_definitions_word_id ON public.word_definitions(word_id);

CREATE TABLE IF NOT EXISTS public.word_relations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  word_id UUID NOT NULL REFERENCES public.words(id) ON DELETE CASCADE,
  relation_type TEXT NOT NULL CHECK (relation_type IN ('synonym', 'antonym', 'related', 'derived')),
  target_word TEXT NOT NULL,
  target_slug TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(word_id, relation_type, target_word)
);

CREATE INDEX IF NOT EXISTS idx_word_relations_word_id ON public.word_relations(word_id);

CREATE TABLE IF NOT EXISTS public.word_examples (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  word_id UUID NOT NULL REFERENCES public.words(id) ON DELETE CASCADE,
  sentence TEXT NOT NULL,
  context_label TEXT NOT NULL DEFAULT 'Umum',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_word_examples_word_id ON public.word_examples(word_id);

CREATE TABLE IF NOT EXISTS public.word_etymologies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  word_id UUID NOT NULL UNIQUE REFERENCES public.words(id) ON DELETE CASCADE,
  origin_language TEXT NOT NULL,
  root_form TEXT NOT NULL,
  historical_note TEXT NOT NULL,
  source_note TEXT NOT NULL DEFAULT 'Catatan Etimologi EduZone',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. LEARNING & DAILY WORD TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.learning_contents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_code TEXT NOT NULL CHECK (module_code IN ('A','B','C','D','E','F','G','H','I','J','K','L')),
  module_name TEXT NOT NULL,
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Pemula', 'Menengah', 'Lanjutan')),
  target_audience TEXT NOT NULL DEFAULT 'Umum',
  learning_objectives TEXT[] NOT NULL DEFAULT '{}',
  explanation TEXT NOT NULL,
  examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  practice_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_learning_module_diff ON public.learning_contents(module_code, difficulty);

CREATE TABLE IF NOT EXISTS public.daily_words (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  word_id UUID NOT NULL REFERENCES public.words(id) ON DELETE CASCADE,
  featured_date DATE NOT NULL UNIQUE,
  editorial_highlight TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. GAMES & GAMIFICATION TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.game_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_type TEXT NOT NULL CHECK (game_type IN (
    'tebak_arti',
    'tebak_gambar',
    'sinonim_challenge',
    'antonim_challenge',
    'kata_baku',
    'susun_huruf',
    'lengkapi_kalimat',
    'tebak_paragraf'
  )),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Pemula', 'Menengah', 'Lanjutan')),
  prompt TEXT NOT NULL,
  context_text TEXT,
  image_url TEXT,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer TEXT NOT NULL,
  explanation TEXT NOT NULL,
  xp_reward INTEGER NOT NULL DEFAULT 15 CHECK (xp_reward BETWEEN 5 AND 100),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_game_questions_type_diff ON public.game_questions(game_type, difficulty);

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Pembelajar Bahasa',
  education_level TEXT NOT NULL DEFAULT 'Umum',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'moderator', 'admin')),
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
  streak_days INTEGER NOT NULL DEFAULT 0 CHECK (streak_days >= 0),
  last_active_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.game_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  submission_token TEXT NOT NULL UNIQUE,
  game_type TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0),
  total_questions INTEGER NOT NULL CHECK (total_questions > 0),
  correct_count INTEGER NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
  xp_earned INTEGER NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_game_sessions_user ON public.game_sessions(user_id, completed_at DESC);

CREATE TABLE IF NOT EXISTS public.game_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES public.game_sessions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.game_questions(id) ON DELETE CASCADE,
  submitted_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(session_id, question_id)
);

-- ============================================================================
-- 4. USER PERSONAL DATA & AI TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  word_id UUID NOT NULL REFERENCES public.words(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, word_id)
);

CREATE INDEX IF NOT EXISTS idx_user_favorites_user ON public.user_favorites(user_id);

CREATE TABLE IF NOT EXISTS public.user_learning_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  learning_content_id UUID NOT NULL REFERENCES public.learning_contents(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  quiz_score INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, learning_content_id)
);

CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_code TEXT NOT NULL,
  badge_title TEXT NOT NULL,
  badge_description TEXT NOT NULL,
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, badge_code)
);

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

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON public.ai_conversations(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.word_suggestions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  suggested_word TEXT NOT NULL,
  proposed_meaning TEXT NOT NULL,
  example_sentence TEXT,
  submitted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 5. SECURITY HELPERS & TRIGGERS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_words_updated_at
  BEFORE UPDATE ON public.words
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_learning_updated_at
  BEFORE UPDATE ON public.learning_contents
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Prevent non-admin users from escalating role, XP, level, or streak directly from browser
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_fields()
RETURNS TRIGGER AS $$
BEGIN
  IF NOT public.is_admin() AND auth.role() <> 'service_role' THEN
    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.xp IS DISTINCT FROM OLD.xp
       OR NEW.level IS DISTINCT FROM OLD.level
       OR NEW.streak_days IS DISTINCT FROM OLD.streak_days THEN
      RAISE EXCEPTION 'Unauthorized modification of protected user profile attributes';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_protect_profile_fields
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_privileged_fields();

-- Auto-create user_profiles row on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, display_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', SPLIT_PART(NEW.email, '@', 1)),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.word_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.words ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.word_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.word_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.word_examples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.word_etymologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_contents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.word_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Public dictionary read policies (only published/verified words)
CREATE POLICY "Public read categories" ON public.word_categories FOR SELECT USING (TRUE);
CREATE POLICY "Admin write categories" ON public.word_categories FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published words" ON public.words
  FOR SELECT USING (verification_status IN ('verified', 'published') OR public.is_admin());
CREATE POLICY "Admin manage words" ON public.words
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read definitions of published words" ON public.word_definitions
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.words w WHERE w.id = word_id AND w.verification_status IN ('verified', 'published'))
    OR public.is_admin()
  );
CREATE POLICY "Admin manage definitions" ON public.word_definitions FOR ALL USING (public.is_admin());

CREATE POLICY "Public read relations of published words" ON public.word_relations
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.words w WHERE w.id = word_id AND w.verification_status IN ('verified', 'published'))
    OR public.is_admin()
  );
CREATE POLICY "Admin manage relations" ON public.word_relations FOR ALL USING (public.is_admin());

CREATE POLICY "Public read examples of published words" ON public.word_examples
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.words w WHERE w.id = word_id AND w.verification_status IN ('verified', 'published'))
    OR public.is_admin()
  );
CREATE POLICY "Admin manage examples" ON public.word_examples FOR ALL USING (public.is_admin());

CREATE POLICY "Public read etymologies of published words" ON public.word_etymologies
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.words w WHERE w.id = word_id AND w.verification_status IN ('verified', 'published'))
    OR public.is_admin()
  );
CREATE POLICY "Admin manage etymologies" ON public.word_etymologies FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published learning" ON public.learning_contents
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin manage learning" ON public.learning_contents FOR ALL USING (public.is_admin());

CREATE POLICY "Public read daily words" ON public.daily_words FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage daily words" ON public.daily_words FOR ALL USING (public.is_admin());

-- Game questions: Admins manage; server service_role evaluates answers safely
CREATE POLICY "Admin manage game questions" ON public.game_questions FOR ALL USING (public.is_admin());

-- User profiles & private learning data
CREATE POLICY "Users read own profile or public leaderboard fields" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own non-privileged profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users read own game sessions" ON public.game_sessions
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users read own game answers" ON public.game_answers
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.game_sessions gs WHERE gs.id = session_id AND gs.user_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY "Users manage own favorites" ON public.user_favorites
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users manage own learning progress" ON public.user_learning_progress
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users read own achievements" ON public.user_achievements
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users manage own AI conversations" ON public.ai_conversations
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can submit word suggestions" ON public.word_suggestions
  FOR INSERT WITH CHECK (auth.uid() = submitted_by OR submitted_by IS NULL);
CREATE POLICY "Admin manage word suggestions" ON public.word_suggestions
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read non-secret app settings" ON public.app_settings
  FOR SELECT USING (key NOT LIKE 'secret_%');
CREATE POLICY "Admin manage app settings" ON public.app_settings
  FOR ALL USING (public.is_admin());
