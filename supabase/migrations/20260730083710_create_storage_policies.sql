/*
# Storage policies for plant-photos bucket

1. Purpose
- Public-readable bucket `plant-photos` stores volunteer-uploaded plant photos.
- Anyone (anon + authenticated) can upload and read, matching the no-auth model.

2. Policies
- SELECT (read) — public.
- INSERT (upload) — public.
- UPDATE — public (allow corrections).
- DELETE — public (allow removal of a sighting's photo).
*/

DROP POLICY IF EXISTS "anon_read_plant_photos" ON storage.objects;
CREATE POLICY "anon_read_plant_photos" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'plant-photos');

DROP POLICY IF EXISTS "anon_insert_plant_photos" ON storage.objects;
CREATE POLICY "anon_insert_plant_photos" ON storage.objects
  FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'plant-photos');

DROP POLICY IF EXISTS "anon_update_plant_photos" ON storage.objects;
CREATE POLICY "anon_update_plant_photos" ON storage.objects
  FOR UPDATE TO anon, authenticated USING (bucket_id = 'plant-photos') WITH CHECK (bucket_id = 'plant-photos');

DROP POLICY IF EXISTS "anon_delete_plant_photos" ON storage.objects;
CREATE POLICY "anon_delete_plant_photos" ON storage.objects
  FOR DELETE TO anon, authenticated USING (bucket_id = 'plant-photos');
