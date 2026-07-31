/*
# Create plants table for Campus Biodiversity Mapper

1. New Tables
- `plants`
  - `id` (uuid, primary key, auto-generated)
  - `common_name` (text, not null) — e.g. "Neem"
  - `scientific_name` (text, not null) — e.g. "Azadirachta indica"
  - `confidence` (double precision, not null) — identification score 0–1
  - `image_url` (text, not null) — public URL of the uploaded plant photo
  - `description` (text) — AI-generated plain-text description
  - `lat` (double precision, not null) — latitude of the sighting
  - `lng` (double precision, not null) — longitude of the sighting
  - `added_at` (timestamptz, defaults to now()) — when the record was created

2. Security
- Enable RLS on `plants`.
- This is a single-tenant, no-auth app (volunteers contribute without signing in).
- All CRUD is open to `anon, authenticated` because the data is intentionally
  shared/public — anyone can log a sighting and anyone can view the map.
- `USING (true)` / `WITH CHECK (true)` is documented as intentional public data.

3. Indexes
- `plants_added_at_idx` on `added_at DESC` for the "recently added" list.
- `plants_scientific_name_idx` on `scientific_name` for species-frequency queries.
*/

CREATE TABLE IF NOT EXISTS plants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  common_name text NOT NULL,
  scientific_name text NOT NULL,
  confidence double precision NOT NULL,
  image_url text NOT NULL,
  description text,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  added_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS plants_added_at_idx ON plants (added_at DESC);
CREATE INDEX IF NOT EXISTS plants_scientific_name_idx ON plants (scientific_name);

ALTER TABLE plants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_plants" ON plants;
CREATE POLICY "anon_select_plants" ON plants FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_plants" ON plants;
CREATE POLICY "anon_insert_plants" ON plants FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_plants" ON plants;
CREATE POLICY "anon_update_plants" ON plants FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_plants" ON plants;
CREATE POLICY "anon_delete_plants" ON plants FOR DELETE
  TO anon, authenticated USING (true);
