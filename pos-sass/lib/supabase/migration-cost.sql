-- ===========================
-- Migration: เพิ่มต้นทุนสินค้า (cost) + คำนวณกำไร
-- รันใน Supabase SQL Editor
-- ===========================

-- 1. เพิ่มคอลัมน์ cost ในตาราง products
ALTER TABLE products
ADD COLUMN IF NOT EXISTS cost NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (cost >= 0);

-- 2. เพิ่มคอลัมน์ unit_cost ในตาราง sale_items (snapshot ต้นทุนตอนขาย)
ALTER TABLE sale_items
ADD COLUMN IF NOT EXISTS unit_cost NUMERIC(10,2) NOT NULL DEFAULT 0;

-- 3. อัปเดต create_sale RPC ให้บันทึก unit_cost
CREATE OR REPLACE FUNCTION create_sale(
  p_store_id UUID,
  p_items JSONB -- [{"product_id": "uuid", "quantity": 1}, ...]
)
RETURNS UUID AS $$
DECLARE
  new_sale_id UUID;
  total NUMERIC(10,2) := 0;
  item_count INTEGER := 0;
  item JSONB;
  prod RECORD;
BEGIN
  -- วนลูปสินค้าแต่ละชิ้น
  FOR item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    -- ดึงข้อมูลสินค้า + lock row
    SELECT id, name, price, cost, stock INTO prod
    FROM products
    WHERE id = (item->>'product_id')::UUID
      AND store_id = p_store_id
      AND is_active = true
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'ไม่พบสินค้า: %', item->>'product_id';
    END IF;

    IF prod.stock < (item->>'quantity')::INTEGER THEN
      RAISE EXCEPTION 'สินค้า "%" สต๊อกไม่เพียงพอ (เหลือ %)', prod.name, prod.stock;
    END IF;

    total := total + (prod.price * (item->>'quantity')::INTEGER);
    item_count := item_count + (item->>'quantity')::INTEGER;
  END LOOP;

  -- สร้าง sale record
  INSERT INTO sales (store_id, total_amount, items_count)
  VALUES (p_store_id, total, item_count)
  RETURNING id INTO new_sale_id;

  -- สร้าง sale_items + ตัด stock
  FOR item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    SELECT id, name, price, cost INTO prod
    FROM products
    WHERE id = (item->>'product_id')::UUID AND store_id = p_store_id;

    INSERT INTO sale_items (sale_id, product_id, product_name, quantity, unit_price, unit_cost, subtotal)
    VALUES (
      new_sale_id,
      prod.id,
      prod.name,
      (item->>'quantity')::INTEGER,
      prod.price,
      prod.cost,
      prod.price * (item->>'quantity')::INTEGER
    );

    UPDATE products
    SET stock = stock - (item->>'quantity')::INTEGER
    WHERE id = (item->>'product_id')::UUID;
  END LOOP;

  RETURN new_sale_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
