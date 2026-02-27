-- ===========================
-- เพิ่มคอลัมน์รูปภาพ + สร้าง Storage Bucket
-- รันใน Supabase SQL Editor
-- ===========================

-- 1. เพิ่ม image_url ให้ products
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 2. เพิ่ม logo_url ให้ stores
ALTER TABLE stores ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- 3. สร้าง Storage Bucket สำหรับรูปภาพ
INSERT INTO storage.buckets (id, name, public) VALUES ('images', 'images', true)
ON CONFLICT (id) DO NOTHING;

-- 4. RLS สำหรับ storage — อนุญาตให้ user ที่ login แล้วอัปโหลดได้
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'images');

CREATE POLICY "Authenticated users can update their images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'images');

CREATE POLICY "Anyone can view images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'images');

CREATE POLICY "Authenticated users can delete their images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'images');
