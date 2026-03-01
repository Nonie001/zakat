-- ===========================
-- POS SaaS Database Schema
-- ===========================
-- รันใน Supabase SQL Editor

-- 1. ตาราง stores
CREATE TABLE stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'ร้านค้าของฉัน',
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(owner_id) -- 1 user = 1 store ในเวอร์ชันแรก
);

-- 2. ตาราง products
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  cost NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (cost >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. ตาราง sales
CREATE TABLE sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  total_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  items_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. ตาราง sale_items
CREATE TABLE sale_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  product_name TEXT NOT NULL, -- snapshot ชื่อตอนขาย
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL,
  unit_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
  subtotal NUMERIC(10,2) NOT NULL
);

-- 5. ตาราง subscriptions
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'basic' CHECK (plan IN ('basic', 'pro')),
  status TEXT NOT NULL DEFAULT 'trialing' CHECK (status IN ('trialing', 'active', 'expired', 'cancelled')),
  omise_customer_id TEXT,
  omise_subscription_id TEXT,
  trial_ends_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '30 days'),
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(store_id) -- 1 store = 1 subscription
);

-- ===========================
-- Indexes
-- ===========================
CREATE INDEX idx_products_store_id ON products(store_id);
CREATE INDEX idx_products_store_active ON products(store_id, is_active);
CREATE INDEX idx_sales_store_id ON sales(store_id);
CREATE INDEX idx_sales_store_created ON sales(store_id, created_at DESC);
CREATE INDEX idx_sale_items_sale_id ON sale_items(sale_id);
CREATE INDEX idx_subscriptions_store_id ON subscriptions(store_id);

-- ===========================
-- Updated_at trigger function
-- ===========================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER stores_updated_at
  BEFORE UPDATE ON stores
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ===========================
-- Auto-create store + subscription on signup
-- ===========================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  new_store_id UUID;
BEGIN
  -- สร้างร้านค้าให้ user ใหม่
  INSERT INTO stores (owner_id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', 'ร้านค้าของฉัน'))
  RETURNING id INTO new_store_id;

  -- สร้าง subscription แบบ trial 30 วัน
  INSERT INTO subscriptions (store_id, plan, status, trial_ends_at)
  VALUES (new_store_id, 'basic', 'trialing', now() + INTERVAL '30 days');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ===========================
-- create_sale RPC function (transaction)
-- ===========================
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

-- ===========================
-- Row Level Security (RLS)
-- ===========================

-- stores
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own store"
  ON stores FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can update own store"
  ON stores FOR UPDATE
  USING (auth.uid() = owner_id);

-- products
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own products"
  ON products FOR SELECT
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert own products"
  ON products FOR INSERT
  WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update own products"
  ON products FOR UPDATE
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete own products"
  ON products FOR DELETE
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

-- sales
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sales"
  ON sales FOR SELECT
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert own sales"
  ON sales FOR INSERT
  WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

-- sale_items
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sale_items"
  ON sale_items FOR SELECT
  USING (sale_id IN (
    SELECT id FROM sales WHERE store_id IN (
      SELECT id FROM stores WHERE owner_id = auth.uid()
    )
  ));

CREATE POLICY "Users can insert own sale_items"
  ON sale_items FOR INSERT
  WITH CHECK (sale_id IN (
    SELECT id FROM sales WHERE store_id IN (
      SELECT id FROM stores WHERE owner_id = auth.uid()
    )
  ));

-- subscriptions
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscription"
  ON subscriptions FOR SELECT
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update own subscription"
  ON subscriptions FOR UPDATE
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

-- ===========================
-- 8. Storage Bucket สำหรับรูปภาพ
-- ===========================
INSERT INTO storage.buckets (id, name, public) VALUES ('images', 'images', true)
ON CONFLICT (id) DO NOTHING;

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
