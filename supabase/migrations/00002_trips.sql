-- Trips table
CREATE TABLE trips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'EUR', 'GBP', 'CRC', 'MXN', 'COP')),
  cover_url TEXT,
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;

-- Only owners can update trips
CREATE POLICY "Owners can update trips"
  ON trips FOR UPDATE
  USING (owner_id = auth.uid());

-- Only owners can delete trips
CREATE POLICY "Owners can delete trips"
  ON trips FOR DELETE
  USING (owner_id = auth.uid());

-- Anyone can create trips
CREATE POLICY "Users can create trips"
  ON trips FOR INSERT
  WITH CHECK (owner_id = auth.uid());
