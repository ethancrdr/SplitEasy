-- Generalize "trips" into shared-expense groups of different kinds
-- (vacations, households, couples, events, ...). The table keeps its name;
-- group_type drives copy and iconography in the UI.
ALTER TABLE trips
  ADD COLUMN IF NOT EXISTS group_type TEXT NOT NULL DEFAULT 'trip'
  CHECK (group_type IN ('trip', 'household', 'couple', 'event', 'project', 'other'));
