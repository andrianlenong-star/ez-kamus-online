-- EduZone KAMUS — Live Dictionary Favorites & Search History Migration (005)
-- Safe, incremental, and idempotent. NEVER drops existing tables or user data.

-- ============================================================================
-- 1. USER FAVORITES: Support live dictionary snapshots independently of local words table
-- ============================================================================
ALTER TABLE public.user_favorites
  ALTER COLUMN word_id DROP NOT NULL;

ALTER TABLE public.user_favorites
  ADD COLUMN IF NOT EXISTS word_slug TEXT,
  ADD COLUMN IF NOT EXISTS word_text TEXT,
  ADD COLUMN IF NOT EXISTS part_of_speech TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS short_definition TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS source_name TEXT NOT NULL DEFAULT 'KamusDaring (kamusdaring.web.id)',
  ADD COLUMN IF NOT EXISTS source_url TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_user_favorites_user_slug
  ON public.user_favorites(user_id, word_slug)
  WHERE word_slug IS NOT NULL;

DROP POLICY IF EXISTS "Users manage own favorites" ON public.user_favorites;
CREATE POLICY "Users manage own favorites" ON public.user_favorites
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 2. USER SEARCH HISTORY: Persist per-user search queries cleanly with RLS
-- ============================================================================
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

ALTER TABLE public.user_search_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own search history" ON public.user_search_history;
CREATE POLICY "Users manage own search history" ON public.user_search_history
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
