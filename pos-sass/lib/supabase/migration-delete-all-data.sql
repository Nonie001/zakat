-- ===========================
-- Migration: เพิ่ม RPC สำหรับลบข้อมูลทั้งหมดในร้าน
-- ===========================

-- RPC สำหรับลบข้อมูลทั้งหมด (products + sales + sale_items)
CREATE OR REPLACE FUNCTION delete_all_store_data(p_store_id UUID)
RETURNS VOID AS $$
BEGIN
  -- 1. ลบ sale_items ทั้งหมด (FK ไป sales)
  DELETE FROM sale_items
  WHERE sale_id IN (SELECT id FROM sales WHERE store_id = p_store_id);

  -- 2. ลบ sales ทั้งหมด
  DELETE FROM sales WHERE store_id = p_store_id;

  -- 3. ลบ products ทั้งหมด
  DELETE FROM products WHERE store_id = p_store_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
