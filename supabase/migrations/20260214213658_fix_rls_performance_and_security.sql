/*
  # Fix RLS Performance and Security Issues

  ## Overview
  This migration addresses critical security and performance issues identified by Supabase database advisors:
  - RLS policies re-evaluating auth functions for each row (performance issue)
  - Function search path security issues
  - Unused indexes that should be cleaned up

  ## Changes

  1. RLS Performance Optimization
    - Fix all `treats` table policies to use `(select auth.uid())`
    - Fix all `food_logs` table policies to use `(select auth.uid())`
    - This prevents re-evaluation of auth functions for each row

  2. Function Security Fixes
    - Add explicit search_path to `handle_new_user()` function
    - Add explicit search_path to `handle_anonymous_conversion()` function
    - Prevents search_path injection attacks

  3. Index Cleanup
    - Remove `idx_treats_user_id` (redundant, covered by composite index)
    - Remove `idx_treats_milestone_type` (unused)
    - Remove `idx_projects_quest_date` (unused)

  ## Security Notes
  - Anonymous access policies are INTENTIONAL (app supports anonymous users)
  - Leaked password protection should be enabled in Supabase Auth Dashboard
  - Auth connection strategy percentage should be configured in Supabase Dashboard

  ## Performance Impact
  - Significant improvement in query performance for treats and food_logs tables
  - Reduced function calls in RLS evaluation
  - Cleaner index structure
*/

-- ==============================================================================
-- PART 1: FIX TREATS TABLE RLS POLICIES
-- ==============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own treats" ON treats;
DROP POLICY IF EXISTS "Users can insert own treats" ON treats;
DROP POLICY IF EXISTS "Users can update own treats" ON treats;
DROP POLICY IF EXISTS "Users can delete own treats" ON treats;

-- Recreate policies with optimized auth function calls
CREATE POLICY "Users can view own treats"
  ON treats FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own treats"
  ON treats FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own treats"
  ON treats FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own treats"
  ON treats FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ==============================================================================
-- PART 2: FIX FOOD_LOGS TABLE RLS POLICIES
-- ==============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own food logs" ON food_logs;
DROP POLICY IF EXISTS "Users can insert own food logs" ON food_logs;
DROP POLICY IF EXISTS "Users can update own food logs" ON food_logs;
DROP POLICY IF EXISTS "Users can delete own food logs" ON food_logs;

-- Recreate policies with optimized auth function calls
CREATE POLICY "Users can view own food logs"
  ON food_logs FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own food logs"
  ON food_logs FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own food logs"
  ON food_logs FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own food logs"
  ON food_logs FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ==============================================================================
-- PART 3: FIX FUNCTION SEARCH PATH SECURITY
-- ==============================================================================

-- Fix handle_new_user function with explicit search_path
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$;

-- Fix handle_anonymous_conversion function with explicit search_path
CREATE OR REPLACE FUNCTION handle_anonymous_conversion()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  -- Check if user just converted from anonymous to authenticated
  IF (OLD.email IS NULL AND NEW.email IS NOT NULL)
     OR (OLD.is_anonymous = true AND NEW.is_anonymous = false) THEN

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

-- ==============================================================================
-- PART 4: CLEAN UP UNUSED INDEXES
-- ==============================================================================

-- Remove redundant index (idx_treats_user_milestone already covers user_id queries)
DROP INDEX IF EXISTS idx_treats_user_id;

-- Remove unused milestone_type index (not used in queries)
DROP INDEX IF EXISTS idx_treats_milestone_type;

-- Remove unused projects quest_date index
DROP INDEX IF EXISTS idx_projects_quest_date;