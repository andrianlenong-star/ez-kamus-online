-- EduZone KAMUS — Schema Repairs & Enhancements Migration
-- Safe to run after 001_initial_schema.sql (idempotent).

-- 1. Allow 'ai_generated' alongside editorial/verified source types if needed for metadata tracking
ALTER TABLE public.words
  DROP CONSTRAINT IF EXISTS words_source_type_check;

ALTER TABLE public.words
  ADD CONSTRAINT words_source_type_check
  CHECK (source_type IN ('verified_dictionary', 'editorial', 'community_reviewed', 'ai_generated'));

-- 2. Atomic RPC to increment word search_count safely
CREATE OR REPLACE FUNCTION public.increment_word_search_count(target_word_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.words
  SET search_count = search_count + 1
  WHERE id = target_word_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Protect last_active_date alongside role, xp, level, streak_days from client-side tampering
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

-- 4. Ensure WITH CHECK is present on user-managed RLS policies
DROP POLICY IF EXISTS "Users manage own favorites" ON public.user_favorites;
CREATE POLICY "Users manage own favorites" ON public.user_favorites
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own learning progress" ON public.user_learning_progress;
CREATE POLICY "Users manage own learning progress" ON public.user_learning_progress
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own AI conversations" ON public.ai_conversations;
CREATE POLICY "Users manage own AI conversations" ON public.ai_conversations
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own non-privileged profile" ON public.user_profiles;
CREATE POLICY "Users update own non-privileged profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
