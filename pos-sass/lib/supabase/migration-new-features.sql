-- ===========================
-- Migration: New Features
-- ===========================
-- รันใน Supabase SQL Editor

-- ===========================
-- 1. หมวดหมู่สินค้า (Categories)
-- ===========================
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#6366f1', -- สีสำหรับแสดงใน UI
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_categories_store_id ON categories(store_id);

-- เพิ่ม category_id ในตาราง products
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES categories(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);

-- RLS สำหรับ categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own categories"
  ON categories FOR SELECT
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert own categories"
  ON categories FOR INSERT
  WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update own categories"
  ON categories FOR UPDATE
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete own categories"
  ON categories FOR DELETE
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

-- ===========================
-- 2. ลูกค้า (Customers)
-- ===========================
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  points INTEGER NOT NULL DEFAULT 0,
  total_spent NUMERIC(12,2) NOT NULL DEFAULT 0,
  visit_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customers_store_id ON customers(store_id);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(store_id, phone);

-- RLS สำหรับ customers
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own customers"
  ON customers FOR SELECT
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert own customers"
  ON customers FOR INSERT
  WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update own customers"
  ON customers FOR UPDATE
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete own customers"
  ON customers FOR DELETE
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE TRIGGER customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ===========================
-- 3. เพิ่มคอลัมน์ใน sales
-- ===========================
-- วิธีชำระเงิน
ALTER TABLE sales 
ADD COLUMN IF NOT EXISTS payment_method TEXT DEFAULT 'cash' CHECK (payment_method IN ('cash', 'transfer'));

-- ส่วนลด
ALTER TABLE sales 
ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) DEFAULT 0;

ALTER TABLE sales 
ADD COLUMN IF NOT EXISTS discount_type TEXT DEFAULT 'fixed' CHECK (discount_type IN ('fixed', 'percent'));

-- เชื่อมกับลูกค้า
ALTER TABLE sales 
ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES customers(id) ON DELETE SET NULL;

-- แต้มที่ได้รับ/ใช้
ALTER TABLE sales 
ADD COLUMN IF NOT EXISTS points_earned INTEGER DEFAULT 0;

ALTER TABLE sales 
ADD COLUMN IF NOT EXISTS points_used INTEGER DEFAULT 0;

-- หมายเหตุ
ALTER TABLE sales 
ADD COLUMN IF NOT EXISTS note TEXT;

CREATE INDEX IF NOT EXISTS idx_sales_customer_id ON sales(customer_id);
CREATE INDEX IF NOT EXISTS idx_sales_payment_method ON sales(store_id, payment_method);

-- ===========================
-- 4. ตั้งค่าแต้มสะสมในร้าน
-- ===========================
ALTER TABLE stores 
ADD COLUMN IF NOT EXISTS points_per_baht NUMERIC(4,2) DEFAULT 1; -- 1 บาท = 1 แต้ม

ALTER TABLE stores 
ADD COLUMN IF NOT EXISTS points_value NUMERIC(4,2) DEFAULT 1; -- 1 แต้ม = 1 บาท

-- ===========================
-- 5. อัปเดต create_sale ให้รองรับฟีเจอร์ใหม่
-- ===========================
CREATE OR REPLACE FUNCTION create_sale(
  p_store_id UUID,
  p_items JSONB, -- [{"product_id": "uuid", "quantity": 1}, ...]
  p_payment_method TEXT DEFAULT 'cash',
  p_discount_amount NUMERIC DEFAULT 0,
  p_discount_type TEXT DEFAULT 'fixed',
  p_customer_id UUID DEFAULT NULL,
  p_points_used INTEGER DEFAULT 0,
  p_note TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  new_sale_id UUID;
  subtotal NUMERIC(10,2) := 0;
  discount NUMERIC(10,2) := 0;
  final_total NUMERIC(10,2) := 0;
  item_count INTEGER := 0;
  item JSONB;
  prod RECORD;
  customer_record RECORD;
  points_to_earn INTEGER := 0;
  store_record RECORD;
BEGIN
  -- ดึงข้อมูลร้าน
  SELECT points_per_baht, points_value INTO store_record
  FROM stores WHERE id = p_store_id;

  -- ถ้ามีลูกค้า ดึงข้อมูลแต้ม
  IF p_customer_id IS NOT NULL THEN
    SELECT * INTO customer_record FROM customers WHERE id = p_customer_id FOR UPDATE;
    IF customer_record.points < p_points_used THEN
      RAISE EXCEPTION 'แต้มไม่เพียงพอ (มี % แต้ม)', customer_record.points;
    END IF;
  END IF;

  -- วนลูปสินค้าแต่ละชิ้น คำนวณยอดรวม
  FOR item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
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

    subtotal := subtotal + (prod.price * (item->>'quantity')::INTEGER);
    item_count := item_count + (item->>'quantity')::INTEGER;
  END LOOP;

  -- คำนวณส่วนลด
  IF p_discount_type = 'percent' THEN
    discount := subtotal * (p_discount_amount / 100);
  ELSE
    discount := p_discount_amount;
  END IF;

  -- หักแต้มที่ใช้ (ถ้ามี)
  final_total := subtotal - discount - (p_points_used * COALESCE(store_record.points_value, 1));
  IF final_total < 0 THEN final_total := 0; END IF;

  -- คำนวณแต้มที่ได้รับ
  points_to_earn := FLOOR(final_total * COALESCE(store_record.points_per_baht, 1));

  -- สร้าง sale record
  INSERT INTO sales (
    store_id, total_amount, items_count, payment_method, 
    discount_amount, discount_type, customer_id, 
    points_earned, points_used, note, status
  )
  VALUES (
    p_store_id, final_total, item_count, p_payment_method,
    discount, p_discount_type, p_customer_id,
    points_to_earn, p_points_used, p_note, 'completed'
  )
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

  -- อัปเดตข้อมูลลูกค้า (ถ้ามี)
  IF p_customer_id IS NOT NULL THEN
    UPDATE customers
    SET 
      points = points - p_points_used + points_to_earn,
      total_spent = total_spent + final_total,
      visit_count = visit_count + 1,
      updated_at = now()
    WHERE id = p_customer_id;
  END IF;

  RETURN new_sale_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===========================
-- 6. Refund/คืนสินค้า
-- ===========================
CREATE OR REPLACE FUNCTION refund_sale(
  p_sale_id UUID,
  p_reason TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  sale_record RECORD;
  item_record RECORD;
BEGIN
  -- ดึงข้อมูล sale
  SELECT * INTO sale_record FROM sales WHERE id = p_sale_id FOR UPDATE;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ไม่พบรายการขาย';
  END IF;

  IF sale_record.status = 'cancelled' THEN
    RAISE EXCEPTION 'รายการนี้ถูกยกเลิกไปแล้ว';
  END IF;

  IF sale_record.status = 'refunded' THEN
    RAISE EXCEPTION 'รายการนี้ถูกคืนเงินไปแล้ว';
  END IF;

  -- คืน stock สินค้า
  FOR item_record IN SELECT * FROM sale_items WHERE sale_id = p_sale_id
  LOOP
    UPDATE products
    SET stock = stock + item_record.quantity
    WHERE id = item_record.product_id;
  END LOOP;

  -- คืนแต้มลูกค้า (ถ้ามี)
  IF sale_record.customer_id IS NOT NULL THEN
    UPDATE customers
    SET 
      points = points + sale_record.points_used - sale_record.points_earned,
      total_spent = total_spent - sale_record.total_amount,
      visit_count = GREATEST(0, visit_count - 1),
      updated_at = now()
    WHERE id = sale_record.customer_id;
  END IF;

  -- อัปเดตสถานะ
  UPDATE sales
  SET 
    status = 'refunded',
    cancelled_at = now(),
    note = COALESCE(p_reason, note)
  WHERE id = p_sale_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- เพิ่มสถานะ refunded ในตาราง sales (ถ้ายังไม่มี)
-- อาจต้องลบ constraint เดิมก่อน
ALTER TABLE sales DROP CONSTRAINT IF EXISTS sales_status_check;
ALTER TABLE sales ADD CONSTRAINT sales_status_check 
  CHECK (status IN ('completed', 'cancelled', 'refunded'));
