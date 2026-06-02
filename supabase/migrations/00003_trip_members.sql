-- Trip members table
CREATE TABLE trip_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(trip_id, user_id)
);

-- Enable RLS
ALTER TABLE trip_members ENABLE ROW LEVEL SECURITY;

-- Members can view trip members
CREATE POLICY "Members can view trip members"
  ON trip_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_id
      AND (
        trips.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM trip_members AS tm
          WHERE tm.trip_id = trips.id
          AND tm.user_id = auth.uid()
        )
      )
    )
  );

-- Admins and owners can insert members
CREATE POLICY "Admins can insert members"
  ON trip_members FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_id
      AND (
        trips.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM trip_members AS tm
          WHERE tm.trip_id = trips.id
          AND tm.user_id = auth.uid()
          AND tm.role IN ('owner', 'admin')
        )
      )
    )
  );

-- Owners can delete members
CREATE POLICY "Owners can delete members"
  ON trip_members FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_id
      AND trips.owner_id = auth.uid()
    )
  );

-- Users can view trips they are members of (depends on trip_members existing)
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
