-- ============================================
-- DATABASE AUDIT AND FIX - SplitEasy
-- ============================================

-- STEP 1: Check for orphaned trips (owner doesn't exist in profiles)
-- SELECT * FROM trips WHERE owner_id NOT IN (SELECT id FROM profiles);

-- STEP 2: Fix profiles - ensure all auth.users have profiles
INSERT INTO profiles (id, full_name)
SELECT id, COALESCE(raw_user_meta_data->>'full_name', 'User')
FROM auth.users
WHERE id NOT IN (SELECT id FROM profiles)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- FIX RLS POLICIES - Eliminating recursion
-- ============================================

-- Helper function to safely drop policies
DO $$
DECLARE
    p_name text;
BEGIN
    -- Drop all existing policies on trips
    FOR p_name IN SELECT policyname FROM pg_policies WHERE tablename = 'trips'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || p_name || '" ON trips';
    END LOOP;
END
$$;

DO $$
DECLARE
    p_name text;
BEGIN
    -- Drop all existing policies on trip_members
    FOR p_name IN SELECT policyname FROM pg_policies WHERE tablename = 'trip_members'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || p_name || '" ON trip_members';
    END LOOP;
END
$$;

DO $$
DECLARE
    p_name text;
BEGIN
    -- Drop all existing policies on expenses
    FOR p_name IN SELECT policyname FROM pg_policies WHERE tablename = 'expenses'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || p_name || '" ON expenses';
    END LOOP;
END
$$;

DO $$
DECLARE
    p_name text;
BEGIN
    -- Drop all existing policies on expense_splits
    FOR p_name IN SELECT policyname FROM pg_policies WHERE tablename = 'expense_splits'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || p_name || '" ON expense_splits';
    END LOOP;
END
$$;

DO $$
DECLARE
    p_name text;
BEGIN
    -- Drop all existing policies on settlements
    FOR p_name IN SELECT policyname FROM pg_policies WHERE tablename = 'settlements'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || p_name || '" ON settlements';
    END LOOP;
END
$$;

-- ============================================
-- RECREATE POLICIES - Simple, no recursion
-- ============================================

-- TRIPS policies
CREATE POLICY "Users can view own trips"
  ON trips FOR SELECT
  USING (owner_id = auth.uid());

CREATE POLICY "Users can insert own trips"
  ON trips FOR INSERT
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update own trips"
  ON trips FOR UPDATE
  USING (owner_id = auth.uid());

CREATE POLICY "Users can delete own trips"
  ON trips FOR DELETE
  USING (owner_id = auth.uid());

-- TRIP_MEMBERS policies (SIMPLE - no subqueries)
CREATE POLICY "Users can view own memberships"
  ON trip_members FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own membership"
  ON trip_members FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own membership"
  ON trip_members FOR DELETE
  USING (user_id = auth.uid());

-- EXPENSES policies (simple owner check)
CREATE POLICY "Users can view own trip expenses"
  ON expenses FOR SELECT
  USING (
    paid_by = auth.uid() OR
    EXISTS (SELECT 1 FROM trips WHERE trips.id = expenses.trip_id AND trips.owner_id = auth.uid())
  );

CREATE POLICY "Users can insert own trip expenses"
  ON expenses FOR INSERT
  WITH CHECK (
    paid_by = auth.uid() OR
    EXISTS (SELECT 1 FROM trips WHERE trips.id = expenses.trip_id AND trips.owner_id = auth.uid())
  );

CREATE POLICY "Users can update own trip expenses"
  ON expenses FOR UPDATE
  USING (
    paid_by = auth.uid() OR
    EXISTS (SELECT 1 FROM trips WHERE trips.id = expenses.trip_id AND trips.owner_id = auth.uid())
  );

CREATE POLICY "Users can delete own trip expenses"
  ON expenses FOR DELETE
  USING (
    paid_by = auth.uid() OR
    EXISTS (SELECT 1 FROM trips WHERE trips.id = expenses.trip_id AND trips.owner_id = auth.uid())
  );

-- EXPENSE_SPLITS policies
CREATE POLICY "Users can view own expense splits"
  ON expense_splits FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own expense splits"
  ON expense_splits FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own expense splits"
  ON expense_splits FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own expense splits"
  ON expense_splits FOR DELETE
  USING (user_id = auth.uid());

-- SETTLEMENTS policies
CREATE POLICY "Users can view own settlements"
  ON settlements FOR SELECT
  USING (from_user_id = auth.uid() OR to_user_id = auth.uid());

CREATE POLICY "Users can insert own settlements"
  ON settlements FOR INSERT
  WITH CHECK (from_user_id = auth.uid() OR to_user_id = auth.uid());

CREATE POLICY "Users can delete own settlements"
  ON settlements FOR DELETE
  USING (created_by = auth.uid());

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check all policies are created
-- SELECT tablename, policyname, cmd FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename, cmd;

-- Test: Try inserting a trip manually
-- INSERT INTO trips (name, currency, owner_id) VALUES ('Test Trip', 'USD', auth.uid()) RETURNING id;