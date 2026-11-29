-- ============================================================================
-- EduZone KAMUS — Incremental Migration 007
-- Bank Kosakata & Ungkapan (vocabulary_entries, vocabulary_relations,
-- vocabulary_favorites, vocabulary_learning_progress) + Auth/Role Audit
-- Safe, idempotent, non-destructive. NEVER drops existing tables or data.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================================
-- 1. ROLE & PROFILE SECURITY AUDIT (Safe, Idempotent)
-- ============================================================================
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Ensure role stays constrained cleanly to user | moderator | admin
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'user_profiles_role_check'
  ) THEN
    ALTER TABLE public.user_profiles
      ADD CONSTRAINT user_profiles_role_check
      CHECK (role IN ('user', 'moderator', 'admin'));
  END IF;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;

-- Re-verify helper function for RLS admin checks
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Re-verify trigger preventing non-admin self-escalation of role, xp, level, streak
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_fields()
RETURNS TRIGGER AS $$
BEGIN
  IF NOT public.is_admin() AND auth.role() <> 'service_role' THEN
    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.xp IS DISTINCT FROM OLD.xp
       OR NEW.level IS DISTINCT FROM OLD.level
       OR NEW.streak_days IS DISTINCT FROM OLD.streak_days
       OR NEW.last_active_date IS DISTINCT FROM OLD.last_active_date THEN
      RAISE EXCEPTION 'Unauthorized modification of protected user profile attributes';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_protect_profile_fields ON public.user_profiles;
CREATE TRIGGER trg_protect_profile_fields
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_privileged_fields();

-- ============================================================================
-- 2. BANK KOSAKATA & UNGKAPAN TABLES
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
-- 3. ROW LEVEL SECURITY (RLS) FOR BANK KOSAKATA
-- ============================================================================
ALTER TABLE public.vocabulary_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_learning_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published vocabulary entries" ON public.vocabulary_entries;
CREATE POLICY "Public read published vocabulary entries"
  ON public.vocabulary_entries
  FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage vocabulary entries" ON public.vocabulary_entries;
CREATE POLICY "Admin manage vocabulary entries"
  ON public.vocabulary_entries
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read relations of published vocabulary" ON public.vocabulary_relations;
CREATE POLICY "Public read relations of published vocabulary"
  ON public.vocabulary_relations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.vocabulary_entries ve
      WHERE ve.id = entry_id AND (ve.is_published = TRUE OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "Admin manage vocabulary relations" ON public.vocabulary_relations;
CREATE POLICY "Admin manage vocabulary relations"
  ON public.vocabulary_relations
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Users manage own vocabulary favorites" ON public.vocabulary_favorites;
CREATE POLICY "Users manage own vocabulary favorites"
  ON public.vocabulary_favorites
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own vocabulary progress" ON public.vocabulary_learning_progress;
CREATE POLICY "Users manage own vocabulary progress"
  ON public.vocabulary_learning_progress
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
