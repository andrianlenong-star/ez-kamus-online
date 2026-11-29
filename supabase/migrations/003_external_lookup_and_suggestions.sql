-- EduZone KAMUS — External Dictionary Cache & Editorial Suggestions Migration
-- Safe, incremental, and idempotent migration. Run after 001_initial_schema.sql and 002_schema_repairs.sql.

-- ============================================================================
-- 1. EXTERNAL DICTIONARY CACHE (Metadata only — never stores full copyrighted definitions)
-- ============================================================================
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

ALTER TABLE public.external_dictionary_cache ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read external cache metadata" ON public.external_dictionary_cache;
CREATE POLICY "Public read external cache metadata" ON public.external_dictionary_cache
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admin manage external cache" ON public.external_dictionary_cache;
CREATE POLICY "Admin manage external cache" ON public.external_dictionary_cache
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ============================================================================
-- 2. PROVENANCE FIELDS ON WORDS FOR FUTURE LICENSED MODE B IMPORTS
-- ============================================================================
ALTER TABLE public.words
  ADD COLUMN IF NOT EXISTS source_url TEXT,
  ADD COLUMN IF NOT EXISTS retrieved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS license_info TEXT;

-- ============================================================================
-- 3. WORD SUGGESTIONS EDITORIAL WORKFLOW (pending_review)
-- ============================================================================
ALTER TABLE public.word_suggestions
  ADD COLUMN IF NOT EXISTS part_of_speech TEXT NOT NULL DEFAULT 'Nomina (n)',
  ADD COLUMN IF NOT EXISTS source_type TEXT NOT NULL DEFAULT 'community'
    CHECK (source_type IN ('editorial', 'community')),
  ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (verification_status IN ('pending_review', 'approved', 'rejected')),
  ADD COLUMN IF NOT EXISTS admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.word_suggestions
  DROP CONSTRAINT IF EXISTS word_suggestions_status_check;

ALTER TABLE public.word_suggestions
  ADD CONSTRAINT word_suggestions_status_check
  CHECK (status IN ('pending', 'pending_review', 'approved', 'rejected'));

ALTER TABLE public.word_suggestions
  ALTER COLUMN status SET DEFAULT 'pending_review';

DROP TRIGGER IF EXISTS trg_word_suggestions_updated_at ON public.word_suggestions;
CREATE TRIGGER trg_word_suggestions_updated_at
  BEFORE UPDATE ON public.word_suggestions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Seed editorial review suggestion for 'hantam' (strictly pending_review, NOT published to words)
INSERT INTO public.word_suggestions (
  suggested_word,
  part_of_speech,
  proposed_meaning,
  example_sentence,
  source_type,
  status,
  verification_status
)
SELECT
  'hantam',
  'verb',
  'memukul dengan keras atau membenturkan sesuatu dengan keras',
  'Ia menghantam bola dengan kuat.',
  'editorial',
  'pending_review',
  'pending_review'
WHERE NOT EXISTS (
  SELECT 1 FROM public.word_suggestions
  WHERE LOWER(suggested_word) = 'hantam'
);
