-- Expense splits table
CREATE TABLE expense_splits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  expense_id UUID NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id),
  amount NUMERIC(12, 2) NOT NULL,
  split_type TEXT NOT NULL DEFAULT 'equal' CHECK (split_type IN ('equal', 'percentage', 'exact', 'shares'))
);

-- Enable RLS
ALTER TABLE expense_splits ENABLE ROW LEVEL SECURITY;

-- Trip members can view expense splits
CREATE POLICY "Members can view expense splits"
  ON expense_splits FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM expenses e
      JOIN trips t ON t.id = e.trip_id
      WHERE e.id = expense_id
      AND (
        t.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM trip_members
          WHERE trip_members.trip_id = t.id
          AND trip_members.user_id = auth.uid()
        )
      )
    )
  );

-- Trip members can insert expense splits
CREATE POLICY "Members can insert expense splits"
  ON expense_splits FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM expenses e
      JOIN trips t ON t.id = e.trip_id
      WHERE e.id = expense_id
      AND (
        t.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM trip_members
          WHERE trip_members.trip_id = t.id
          AND trip_members.user_id = auth.uid()
        )
      )
    )
  );

-- Trip members can update expense splits
CREATE POLICY "Members can update expense splits"
  ON expense_splits FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM expenses e
      JOIN trips t ON t.id = e.trip_id
      WHERE e.id = expense_id
      AND (
        t.owner_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM trip_members
          WHERE trip_members.trip_id = t.id
          AND trip_members.user_id = auth.uid()
        )
      )
    )
  );

-- Owners can delete expense splits
CREATE POLICY "Owners can delete expense splits"
  ON expense_splits FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM expenses e
      JOIN trips t ON t.id = e.trip_id
      WHERE e.id = expense_id
      AND t.owner_id = auth.uid()
    )
  );
