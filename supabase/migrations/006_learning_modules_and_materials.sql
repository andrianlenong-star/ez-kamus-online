-- ============================================================================
-- EduZone KAMUS — Incremental Migration 006
-- Learning Modules A-L & Materials Enhancements (Idempotent, Non-Destructive)
-- ============================================================================

ALTER TABLE public.learning_contents
  ADD COLUMN IF NOT EXISTS material_code TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS learning_activity TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS related_words TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 1;

CREATE INDEX IF NOT EXISTS idx_learning_module_pub_diff
  ON public.learning_contents(module_code, is_published, difficulty, display_order);

-- Ensure RLS stays properly enforced with WITH CHECK for admin writes
ALTER TABLE public.learning_contents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published learning" ON public.learning_contents;
CREATE POLICY "Public read published learning"
  ON public.learning_contents
  FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage learning" ON public.learning_contents;
CREATE POLICY "Admin manage learning"
  ON public.learning_contents
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

ALTER TABLE public.user_learning_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own learning progress" ON public.user_learning_progress;
CREATE POLICY "Users manage own learning progress"
  ON public.user_learning_progress
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
