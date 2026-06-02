-- Settlements table
CREATE TABLE settlements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  from_user_id UUID NOT NULL REFERENCES profiles(id),
  to_user_id UUID NOT NULL REFERENCES profiles(id),
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  settled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  stripe_payment_id TEXT,
  created_by UUID NOT NULL REFERENCES profiles(id)
);

-- Enable RLS
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;

-- Trip members can view settlements
CREATE POLICY "Members can view settlements"
  ON settlements FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_id
      AND (
        trips.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM trip_members
          WHERE trip_members.trip_id = trips.id
          AND trip_members.user_id = auth.uid()
        )
      )
    )
  );

-- Trip members can insert settlements
CREATE POLICY "Members can insert settlements"
  ON settlements FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_id
      AND (
        trips.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM trip_members
          WHERE trip_members.trip_id = trips.id
          AND trip_members.user_id = auth.uid()
        )
      )
    )
  );
