-- ===========================
-- Migration: Employees & Multi-Branch System
-- ===========================
-- รันใน Supabase SQL Editor

-- ===========================
-- 1. สาขา (Branches)
-- ===========================
CREATE TABLE IF NOT EXISTS branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  is_main BOOLEAN DEFAULT false, -- สาขาหลัก
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_branches_store_id ON branches(store_id);

-- RLS สำหรับ branches
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own branches"
  ON branches FOR SELECT
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert own branches"
  ON branches FOR INSERT
  WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update own branches"
  ON branches FOR UPDATE
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete own branches"
  ON branches FOR DELETE
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE TRIGGER branches_updated_at
  BEFORE UPDATE ON branches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ===========================
-- 2. พนักงาน (Employees)
-- ===========================
CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  pin_code TEXT, -- รหัส PIN สำหรับเข้า POS (4-6 ตัว)
  role TEXT NOT NULL DEFAULT 'cashier' CHECK (role IN ('manager', 'cashier', 'inventory')),
  -- manager = จัดการทุกอย่าง
  -- cashier = ขายของ, ดูรายงานตัวเอง
  -- inventory = จัดการสต๊อก
  is_active BOOLEAN DEFAULT true,
  total_sales NUMERIC(12,2) DEFAULT 0, -- ยอดขายรวม
  sales_count INTEGER DEFAULT 0, -- จำนวนบิล
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_employees_store_id ON employees(store_id);
CREATE INDEX IF NOT EXISTS idx_employees_branch_id ON employees(branch_id);
CREATE INDEX IF NOT EXISTS idx_employees_pin ON employees(store_id, pin_code);

-- RLS สำหรับ employees
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own employees"
  ON employees FOR SELECT
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert own employees"
  ON employees FOR INSERT
  WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update own employees"
  ON employees FOR UPDATE
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete own employees"
  ON employees FOR DELETE
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE TRIGGER employees_updated_at
  BEFORE UPDATE ON employees
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ===========================
-- 3. เพิ่มคอลัมน์ใน sales
-- ===========================
-- เชื่อมกับสาขา
ALTER TABLE sales 
ADD COLUMN IF NOT EXISTS branch_id UUID REFERENCES branches(id) ON DELETE SET NULL;

-- เชื่อมกับพนักงาน
ALTER TABLE sales 
ADD COLUMN IF NOT EXISTS employee_id UUID REFERENCES employees(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_sales_branch_id ON sales(branch_id);
CREATE INDEX IF NOT EXISTS idx_sales_employee_id ON sales(employee_id);

-- ===========================
-- 4. เพิ่มคอลัมน์ใน products (สต๊อกแยกสาขา)
-- ===========================
-- สร้างตาราง branch_stocks สำหรับเก็บสต๊อกแยกสาขา
CREATE TABLE IF NOT EXISTS branch_stocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(branch_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_branch_stocks_branch ON branch_stocks(branch_id);
CREATE INDEX IF NOT EXISTS idx_branch_stocks_product ON branch_stocks(product_id);

-- RLS สำหรับ branch_stocks
ALTER TABLE branch_stocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own branch_stocks"
  ON branch_stocks FOR SELECT
  USING (branch_id IN (
    SELECT b.id FROM branches b 
    JOIN stores s ON b.store_id = s.id 
    WHERE s.owner_id = auth.uid()
  ));

CREATE POLICY "Users can insert own branch_stocks"
  ON branch_stocks FOR INSERT
  WITH CHECK (branch_id IN (
    SELECT b.id FROM branches b 
    JOIN stores s ON b.store_id = s.id 
    WHERE s.owner_id = auth.uid()
  ));

CREATE POLICY "Users can update own branch_stocks"
  ON branch_stocks FOR UPDATE
  USING (branch_id IN (
    SELECT b.id FROM branches b 
    JOIN stores s ON b.store_id = s.id 
    WHERE s.owner_id = auth.uid()
  ));

CREATE POLICY "Users can delete own branch_stocks"
  ON branch_stocks FOR DELETE
  USING (branch_id IN (
    SELECT b.id FROM branches b 
    JOIN stores s ON b.store_id = s.id 
    WHERE s.owner_id = auth.uid()
  ));

CREATE TRIGGER branch_stocks_updated_at
  BEFORE UPDATE ON branch_stocks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ===========================
-- 5. Function ตรวจสอบ PIN พนักงาน
-- ===========================
CREATE OR REPLACE FUNCTION verify_employee_pin(
  p_store_id UUID,
  p_pin_code TEXT
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  role TEXT,
  branch_id UUID,
  branch_name TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.id,
    e.name,
    e.role,
    e.branch_id,
    b.name as branch_name
  FROM employees e
  LEFT JOIN branches b ON e.branch_id = b.id
  WHERE e.store_id = p_store_id
    AND e.pin_code = p_pin_code
    AND e.is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===========================
-- 6. อัปเดต create_sale ให้รองรับสาขาและพนักงาน
-- ===========================
CREATE OR REPLACE FUNCTION create_sale(
  p_store_id UUID,
  p_items JSONB, -- [{"product_id": "uuid", "quantity": 1}, ...]
  p_payment_method TEXT DEFAULT 'cash',
  p_discount_amount NUMERIC DEFAULT 0,
  p_discount_type TEXT DEFAULT 'fixed',
  p_customer_id UUID DEFAULT NULL,
  p_points_used INTEGER DEFAULT 0,
  p_note TEXT DEFAULT NULL,
  p_branch_id UUID DEFAULT NULL,
  p_employee_id UUID DEFAULT NULL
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
  current_stock INTEGER;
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

    -- เช็คสต๊อก (ถ้ามีสาขา ใช้สต๊อกสาขา ถ้าไม่มีใช้สต๊อกรวม)
    IF p_branch_id IS NOT NULL THEN
      SELECT stock INTO current_stock 
      FROM branch_stocks 
      WHERE branch_id = p_branch_id AND product_id = prod.id;
      
      IF current_stock IS NULL THEN
        current_stock := 0;
      END IF;
    ELSE
      current_stock := prod.stock;
    END IF;

    IF current_stock < (item->>'quantity')::INTEGER THEN
      RAISE EXCEPTION 'สินค้า "%" สต๊อกไม่เพียงพอ (เหลือ %)', prod.name, current_stock;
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
    points_earned, points_used, note, status,
    branch_id, employee_id
  )
  VALUES (
    p_store_id, final_total, item_count, p_payment_method,
    discount, p_discount_type, p_customer_id,
    points_to_earn, p_points_used, p_note, 'completed',
    p_branch_id, p_employee_id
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

    -- ตัดสต๊อก (ถ้ามีสาขา ตัดจากสต๊อกสาขา ถ้าไม่มีตัดจากสต๊อกรวม)
    IF p_branch_id IS NOT NULL THEN
      UPDATE branch_stocks
      SET stock = stock - (item->>'quantity')::INTEGER
      WHERE branch_id = p_branch_id AND product_id = (item->>'product_id')::UUID;
    ELSE
      UPDATE products
      SET stock = stock - (item->>'quantity')::INTEGER
      WHERE id = (item->>'product_id')::UUID;
    END IF;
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

  -- อัปเดตยอดขายพนักงาน (ถ้ามี)
  IF p_employee_id IS NOT NULL THEN
    UPDATE employees
    SET
      total_sales = total_sales + final_total,
      sales_count = sales_count + 1,
      updated_at = now()
    WHERE id = p_employee_id;
  END IF;

  RETURN new_sale_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===========================
-- 7. Function สร้างสาขาหลักอัตโนมัติ (สำหรับร้านเดิมที่ยังไม่มีสาขา)
-- ===========================
-- รันเพื่อสร้างสาขาหลักให้ร้านที่มีอยู่แล้ว
INSERT INTO branches (store_id, name, is_main, is_active)
SELECT id, 'สาขาหลัก', true, true
FROM stores
WHERE id NOT IN (SELECT DISTINCT store_id FROM branches)
ON CONFLICT DO NOTHING;

-- ===========================
-- 8. สรุป Role ของพนักงาน
-- ===========================
-- manager: ดูรายงานทั้งหมด, จัดการพนักงาน, จัดการสินค้า, ขายของ
-- cashier: ขายของ, ดูรายงานตัวเอง
-- inventory: จัดการสต๊อก, เช็คสินค้า

COMMENT ON TABLE employees IS 'ตารางพนักงาน - role: manager/cashier/inventory';
COMMENT ON TABLE branches IS 'ตารางสาขา - is_main: สาขาหลัก';
COMMENT ON TABLE branch_stocks IS 'สต๊อกแยกตามสาขา';
