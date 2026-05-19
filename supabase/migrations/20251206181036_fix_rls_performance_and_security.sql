/*
  # Fix RLS Performance and Security Issues

  ## Changes Made

  1. **RLS Performance Optimization**
     - Update all RLS policies to use `(select auth.uid())` instead of `auth.uid()`
     - This evaluates the function once per query instead of once per row
     - Affects all tables: user_progress, tasks, profiles, shopping_items, writing_pages, 
       stripe_customers, stripe_subscriptions, stripe_orders, projects, project_subtasks

  2. **Remove Unused Indexes**
     - Drop indexes that are not being used to improve write performance
     - Removed indexes:
       * idx_writing_pages_user_id
       * idx_writing_pages_created_at
       * idx_shopping_items_category
       * idx_tasks_quest_date
       * idx_tasks_user_quest_date
       * idx_projects_user_id
       * idx_projects_status
       * idx_project_subtasks_project_id
       * idx_project_subtasks_user_id
       * idx_project_subtasks_position
       * idx_tasks_completed
       * idx_tasks_created_at
       * idx_shopping_items_user_id
       * idx_shopping_items_checked

  3. **Function Security Fixes**
     - Set explicit search_path for security-sensitive functions
     - Fixes handle_new_user and update_updated_at_column functions

  4. **Password Protection Note**
     - Leaked Password Protection is a Supabase Auth dashboard setting
     - Must be enabled manually in: Authentication > Settings > Password Protection
     - Enable "Check against compromised passwords (HaveIBeenPwned)"

  ## Security Impact
  
  All changes maintain or improve security while significantly enhancing performance.
  No data access patterns are altered - only query execution efficiency.
*/

-- ============================================================================
-- 1. DROP UNUSED INDEXES
-- ============================================================================

DROP INDEX IF EXISTS idx_writing_pages_user_id;
DROP INDEX IF EXISTS idx_writing_pages_created_at;
DROP INDEX IF EXISTS idx_shopping_items_category;
DROP INDEX IF EXISTS idx_tasks_quest_date;
DROP INDEX IF EXISTS idx_tasks_user_quest_date;
DROP INDEX IF EXISTS idx_projects_user_id;
DROP INDEX IF EXISTS idx_projects_status;
DROP INDEX IF EXISTS idx_project_subtasks_project_id;
DROP INDEX IF EXISTS idx_project_subtasks_user_id;
DROP INDEX IF EXISTS idx_project_subtasks_position;
DROP INDEX IF EXISTS idx_tasks_completed;
DROP INDEX IF EXISTS idx_tasks_created_at;
DROP INDEX IF EXISTS idx_shopping_items_user_id;
DROP INDEX IF EXISTS idx_shopping_items_checked;

-- ============================================================================
-- 2. FIX FUNCTION SEARCH PATHS
-- ============================================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth;

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- ============================================================================
-- 3. OPTIMIZE RLS POLICIES - USER_PROGRESS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can insert own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can update own progress" ON user_progress;

CREATE POLICY "Users can view own progress"
  ON user_progress FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own progress"
  ON user_progress FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own progress"
  ON user_progress FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================================
-- 4. OPTIMIZE RLS POLICIES - TASKS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can insert own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can update own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can delete own tasks" ON tasks;

CREATE POLICY "Users can view own tasks"
  ON tasks FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own tasks"
  ON tasks FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own tasks"
  ON tasks FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own tasks"
  ON tasks FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 5. OPTIMIZE RLS POLICIES - PROFILES TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- ============================================================================
-- 6. OPTIMIZE RLS POLICIES - SHOPPING_ITEMS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own shopping items" ON shopping_items;
DROP POLICY IF EXISTS "Users can insert own shopping items" ON shopping_items;
DROP POLICY IF EXISTS "Users can update own shopping items" ON shopping_items;
DROP POLICY IF EXISTS "Users can delete own shopping items" ON shopping_items;

CREATE POLICY "Users can view own shopping items"
  ON shopping_items FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own shopping items"
  ON shopping_items FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own shopping items"
  ON shopping_items FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own shopping items"
  ON shopping_items FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 7. OPTIMIZE RLS POLICIES - WRITING_PAGES TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own writing pages" ON writing_pages;
DROP POLICY IF EXISTS "Users can insert own writing pages" ON writing_pages;
DROP POLICY IF EXISTS "Users can update own writing pages" ON writing_pages;
DROP POLICY IF EXISTS "Users can delete own writing pages" ON writing_pages;

CREATE POLICY "Users can view own writing pages"
  ON writing_pages FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own writing pages"
  ON writing_pages FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own writing pages"
  ON writing_pages FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own writing pages"
  ON writing_pages FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 8. OPTIMIZE RLS POLICIES - STRIPE_CUSTOMERS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view their own customer data" ON stripe_customers;

CREATE POLICY "Users can view their own customer data"
  ON stripe_customers FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()) AND deleted_at IS NULL);

-- ============================================================================
-- 9. OPTIMIZE RLS POLICIES - STRIPE_SUBSCRIPTIONS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view their own subscription data" ON stripe_subscriptions;

CREATE POLICY "Users can view their own subscription data"
  ON stripe_subscriptions FOR SELECT
  TO authenticated
  USING (
    customer_id IN (
      SELECT customer_id
      FROM stripe_customers
      WHERE user_id = (select auth.uid()) AND deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

-- ============================================================================
-- 10. OPTIMIZE RLS POLICIES - STRIPE_ORDERS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view their own order data" ON stripe_orders;

CREATE POLICY "Users can view their own order data"
  ON stripe_orders FOR SELECT
  TO authenticated
  USING (
    customer_id IN (
      SELECT customer_id
      FROM stripe_customers
      WHERE user_id = (select auth.uid()) AND deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

-- ============================================================================
-- 11. OPTIMIZE RLS POLICIES - PROJECTS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own projects" ON projects;
DROP POLICY IF EXISTS "Users can insert own projects" ON projects;
DROP POLICY IF EXISTS "Users can update own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON projects;

CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own projects"
  ON projects FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 12. OPTIMIZE RLS POLICIES - PROJECT_SUBTASKS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view own project subtasks" ON project_subtasks;
DROP POLICY IF EXISTS "Users can insert own project subtasks" ON project_subtasks;
DROP POLICY IF EXISTS "Users can update own project subtasks" ON project_subtasks;
DROP POLICY IF EXISTS "Users can delete own project subtasks" ON project_subtasks;

CREATE POLICY "Users can view own project subtasks"
  ON project_subtasks FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own project subtasks"
  ON project_subtasks FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own project subtasks"
  ON project_subtasks FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own project subtasks"
  ON project_subtasks FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);
