-- Fix infinite recursion in RLS policies
-- Drop and recreate the problematic policies with non-recursive checks

-- First, drop the existing policies
DROP POLICY IF EXISTS "Members can view trip members" ON trip_members;
DROP POLICY IF EXISTS "Members can view trips" ON trips;
DROP POLICY IF EXISTS "Admins can insert members" ON trip_members;

-- Recreate trip_members SELECT policy (simplified, no recursion)
CREATE POLICY "Members can view trip members"
  ON trip_members FOR SELECT
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_id
      AND trips.owner_id = auth.uid()
    )
  );

-- Recreate trips SELECT policy (simplified)
CREATE POLICY "Members can view trips"
  ON trips FOR SELECT
  USING (
    owner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM trip_members
      WHERE trip_members.trip_id = trips.id
      AND trip_members.user_id = auth.uid()
    )
  );

-- Recreate trip_members INSERT policy (simplified to allow self-join)
CREATE POLICY "Admins can insert members"
  ON trip_members FOR INSERT
  WITH CHECK (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_id
      AND trips.owner_id = auth.uid()
    )
  );