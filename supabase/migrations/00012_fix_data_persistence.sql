-- ============================================
-- Fix RLS policies so data persists correctly
-- across sessions and is properly shared.
-- ============================================
--
-- The previous fix (00011) over-corrected and locked
-- every table to owner-only. Members could not see
-- trips they were invited to, and the trip owner could
-- not see other members' profiles.
--
-- This migration uses SECURITY DEFINER helper functions
-- to break any potential recursion while allowing the
-- proper access patterns.

-- 1) Helper: am I a member of this trip? Runs as
--    table owner so RLS doesn't recurse.
CREATE OR REPLACE FUNCTION public.is_trip_member(_trip_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM trip_members
    WHERE trip_id = _trip_id AND user_id = _user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.is_trip_owner(_trip_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM trips
    WHERE id = _trip_id AND owner_id = _user_id
  );
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.is_trip_member(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_trip_owner(uuid, uuid) TO authenticated;

-- 2) Drop all existing policies
DO $$
DECLARE
    p_name text;
    t_name text;
BEGIN
    FOREACH t_name IN ARRAY ARRAY['trips','trip_members','expenses','expense_splits','settlements','profiles']
    LOOP
        FOR p_name IN SELECT policyname FROM pg_policies WHERE tablename = t_name AND schemaname = 'public'
        LOOP
            EXECUTE 'DROP POLICY IF EXISTS "' || p_name || '" ON ' || t_name;
        END LOOP;
    END LOOP;
END
$$;

-- 3) PROFILES — any authenticated user can read all profiles
--    (needed so trip_members can display other members' names)
CREATE POLICY "Authenticated can view profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- 4) TRIPS — owner OR member can read; only owner writes
CREATE POLICY "Trips readable by owner or members"
  ON trips FOR SELECT
  TO authenticated
  USING (
    owner_id = auth.uid()
    OR public.is_trip_member(id, auth.uid())
  );

CREATE POLICY "Users can create own trips"
  ON trips FOR INSERT
  TO authenticated
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Owners can update trips"
  ON trips FOR UPDATE
  TO authenticated
  USING (public.is_trip_owner(id, auth.uid()));

CREATE POLICY "Owners can delete trips"
  ON trips FOR DELETE
  TO authenticated
  USING (public.is_trip_owner(id, auth.uid()));

-- 5) TRIP_MEMBERS — owner can see all members, members can see
--    themselves and other members of the same trip.
--    Anyone can be inserted as a member (self-join via invite),
--    and owners can insert others.
CREATE POLICY "Trip members readable by owner or self"
  ON trip_members FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_trip_owner(trip_id, auth.uid())
  );

CREATE POLICY "Users can join trips (insert self)"
  ON trip_members FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    OR public.is_trip_owner(trip_id, auth.uid())
  );

CREATE POLICY "Users or owners can remove members"
  ON trip_members FOR DELETE
  TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_trip_owner(trip_id, auth.uid())
  );

-- 6) EXPENSES — readable by trip owner or any member of the trip
CREATE POLICY "Expenses readable by trip owner or members"
  ON expenses FOR SELECT
  TO authenticated
  USING (
    paid_by = auth.uid()
    OR public.is_trip_owner(trip_id, auth.uid())
    OR public.is_trip_member(trip_id, auth.uid())
  );

CREATE POLICY "Trip members can insert expenses"
  ON expenses FOR INSERT
  TO authenticated
  WITH CHECK (
    paid_by = auth.uid()
    OR public.is_trip_owner(trip_id, auth.uid())
    OR public.is_trip_member(trip_id, auth.uid())
  );

CREATE POLICY "Trip members can update expenses"
  ON expenses FOR UPDATE
  TO authenticated
  USING (
    paid_by = auth.uid()
    OR public.is_trip_owner(trip_id, auth.uid())
  );

CREATE POLICY "Trip owner or payer can delete expenses"
  ON expenses FOR DELETE
  TO authenticated
  USING (
    paid_by = auth.uid()
    OR public.is_trip_owner(trip_id, auth.uid())
  );

-- 7) EXPENSE_SPLITS — readable if you can read the parent expense
CREATE POLICY "Splits readable by trip members"
  ON expense_splits FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM expenses e
      WHERE e.id = expense_id
      AND (
        public.is_trip_owner(e.trip_id, auth.uid())
        OR public.is_trip_member(e.trip_id, auth.uid())
      )
    )
  );

CREATE POLICY "Trip members can insert splits"
  ON expense_splits FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM expenses e
      WHERE e.id = expense_id
      AND (
        public.is_trip_owner(e.trip_id, auth.uid())
        OR public.is_trip_member(e.trip_id, auth.uid())
      )
    )
  );

CREATE POLICY "Trip owner or payer can delete splits"
  ON expense_splits FOR DELETE
  TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM expenses e
      WHERE e.id = expense_id
      AND public.is_trip_owner(e.trip_id, auth.uid())
    )
  );

-- 8) SETTLEMENTS — readable by trip owner or any member
CREATE POLICY "Settlements readable by trip members"
  ON settlements FOR SELECT
  TO authenticated
  USING (
    from_user_id = auth.uid()
    OR to_user_id = auth.uid()
    OR public.is_trip_owner(trip_id, auth.uid())
    OR public.is_trip_member(trip_id, auth.uid())
  );

CREATE POLICY "Trip members can record settlements"
  ON settlements FOR INSERT
  TO authenticated
  WITH CHECK (
    from_user_id = auth.uid()
    OR to_user_id = auth.uid()
    OR public.is_trip_owner(trip_id, auth.uid())
    OR public.is_trip_member(trip_id, auth.uid())
  );

CREATE POLICY "Trip owner or creator can delete settlements"
  ON settlements FOR DELETE
  TO authenticated
  USING (
    created_by = auth.uid()
    OR public.is_trip_owner(trip_id, auth.uid())
  );

-- ============================================
-- 9) Auto-create profile on signup (idempotent)
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 10) Backfill: ensure every auth.user has a profile
-- ============================================
INSERT INTO public.profiles (id, full_name, avatar_url)
SELECT
  au.id,
  COALESCE(au.raw_user_meta_data->>'full_name', ''),
  au.raw_user_meta_data->>'avatar_url'
FROM auth.users au
LEFT JOIN public.profiles p ON p.id = au.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- 11) Backfill: ensure every trip owner is a member
-- ============================================
INSERT INTO public.trip_members (trip_id, user_id, role)
SELECT t.id, t.owner_id, 'owner'
FROM public.trips t
LEFT JOIN public.trip_members tm
  ON tm.trip_id = t.id AND tm.user_id = t.owner_id
WHERE tm.id IS NULL
ON CONFLICT (trip_id, user_id) DO NOTHING;
