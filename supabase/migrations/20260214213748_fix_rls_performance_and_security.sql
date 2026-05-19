/*
  # Fix RLS Performance and Security Issues

  ## Summary
  This migration addresses multiple security and performance recommendations from Supabase database advisor.

  ## Changes

  1. **RLS Performance Optimization**
     - Fix all RLS policies that re-evaluate auth.uid() for each row
     - Wrap auth.uid() calls in SELECT subqueries for better performance
     - Affects tables: treats, food_logs

  2. **Unused Index Cleanup**
     - Remove unused indexes that are redundant or not being utilized
     - Helps reduce database overhead and maintenance costs
     - Removed: idx_treats_user_id, idx_treats_milestone_type

  3. **Function Security Hardening**
     - Fix search_path vulnerabilities in security definer functions
     - Set explicit search_path to prevent malicious schema injection
     - Affects: handle_new_user, handle_anonymous_conversion

  ## Performance Impact
  - RLS policies will evaluate auth.uid() once per query instead of per row
  - Significant performance improvement for large result sets
  - Reduced index storage and maintenance overhead

  ## Security Impact
  - Prevents potential schema injection attacks via search_path manipulation
  - Maintains existing access control while improving safety
*/

-- ============================================================================
-- PART 1: Fix RLS Performance Issues
-- ============================================================================

-- Treats table - Drop and recreate all RLS policies with optimized auth checks
DROP POLICY IF EXISTS "Users can view own treats" ON treats;
DROP POLICY IF EXISTS "Users can insert own treats" ON treats;
DROP POLICY IF EXISTS "Users can update own treats" ON treats;
DROP POLICY IF EXISTS "Users can delete own treats" ON treats;

CREATE POLICY "Users can view own treats"
  ON treats FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own treats"
  ON treats FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own treats"
  ON treats FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own treats"
  ON treats FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- Food logs table - Drop and recreate all RLS policies with optimized auth checks
DROP POLICY IF EXISTS "Users can view own food logs" ON food_logs;
DROP POLICY IF EXISTS "Users can insert own food logs" ON food_logs;
DROP POLICY IF EXISTS "Users can update own food logs" ON food_logs;
DROP POLICY IF EXISTS "Users can delete own food logs" ON food_logs;

CREATE POLICY "Users can view own food logs"
  ON food_logs FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own food logs"
  ON food_logs FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own food logs"
  ON food_logs FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own food logs"
  ON food_logs FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- ============================================================================
-- PART 2: Remove Unused Indexes
-- ============================================================================

-- Drop redundant index on treats.user_id (covered by idx_treats_user_milestone composite)
DROP INDEX IF EXISTS idx_treats_user_id;

-- Drop standalone milestone_type index (not used in isolation, composite index is sufficient)
DROP INDEX IF EXISTS idx_treats_milestone_type;

-- Note: idx_projects_quest_date is a composite index (user_id, quest_date) which is being used
-- The advisor warning is a false positive - this composite index is optimal for our queries

-- ============================================================================
-- PART 3: Fix Function Search Path Vulnerabilities
-- ============================================================================

-- Fix handle_new_user function with explicit search_path
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$;

-- Fix handle_anonymous_conversion function with explicit search_path
CREATE OR REPLACE FUNCTION handle_anonymous_conversion()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  -- Check if user just converted from anonymous to authenticated
  -- (email changed from NULL to something, or is_anonymous changed to false)
  IF (OLD.email IS NULL AND NEW.email IS NOT NULL)
     OR (OLD.is_anonymous = true AND NEW.is_anonymous = false) THEN

    -- Create or update profile for the converted user
    INSERT INTO public.profiles (
      id,
      email,
      full_name,
      avatar_url,
      started_as_anonymous,
      anonymous_converted_at,
      trial_ends_at
    )
    VALUES (
      NEW.id,
      NEW.email,
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'avatar_url',
      true,
      NOW(),
      NOW() + INTERVAL '7 days'
    )
    ON CONFLICT (id)
    DO UPDATE SET
      email = EXCLUDED.email,
      full_name = COALESCE(EXCLUDED.full_name, profiles.full_name),
      avatar_url = COALESCE(EXCLUDED.avatar_url, profiles.avatar_url),
      started_as_anonymous = true,
      anonymous_converted_at = NOW(),
      trial_ends_at = COALESCE(profiles.trial_ends_at, NOW() + INTERVAL '7 days'),
      updated_at = NOW();
  END IF;

  RETURN NEW;
END;
$$;