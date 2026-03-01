-- ===========================
-- Migration: เพิ่มฟีเจอร์ยกเลิกรายการขาย
-- ===========================

-- 1. เพิ่มคอลัมน์ status ให้ตาราง sales
ALTER TABLE sales ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'completed'
  CHECK (status IN ('completed', 'cancelled'));

-- 2. เพิ่มคอลัมน์ cancelled_at ให้ตาราง sales
ALTER TABLE sales ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;

-- 3. เพิ่ม index สำหรับ filter ตาม status
CREATE INDEX IF NOT EXISTS idx_sales_store_status ON sales(store_id, status);

-- 4. RPC สำหรับยกเลิกรายการขาย (คืน stock)
CREATE OR REPLACE FUNCTION cancel_sale(p_sale_id UUID, p_store_id UUID)
RETURNS VOID AS $$
DECLARE
  sale_record RECORD;
  item RECORD;
BEGIN
  -- ดึงข้อมูล sale + lock row
  SELECT id, store_id, status INTO sale_record
  FROM sales
  WHERE id = p_sale_id AND store_id = p_store_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ไม่พบรายการขายนี้';
  END IF;

  IF sale_record.status = 'cancelled' THEN
    RAISE EXCEPTION 'รายการนี้ถูกยกเลิกไปแล้ว';
  END IF;

  -- คืน stock สินค้าทุกรายการ
  FOR item IN
    SELECT product_id, quantity FROM sale_items WHERE sale_id = p_sale_id
  LOOP
    UPDATE products
    SET stock = stock + item.quantity
    WHERE id = item.product_id AND store_id = p_store_id;
  END LOOP;

  -- อัปเดตสถานะ sale
  UPDATE sales
  SET status = 'cancelled', cancelled_at = now()
  WHERE id = p_sale_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Policy สำหรับ update sales (เพื่อให้ cancel ได้)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can update own sales' AND tablename = 'sales'
  ) THEN
    CREATE POLICY "Users can update own sales"
      ON sales FOR UPDATE
      USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));
  END IF;
END $$;
