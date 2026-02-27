// ===========================
// Database Types
// ===========================

export interface Store {
  id: string
  owner_id: string
  name: string
  logo_url: string | null
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  store_id: string
  name: string
  price: number
  stock: number
  image_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Sale {
  id: string
  store_id: string
  total_amount: number
  items_count: number
  created_at: string
}

export interface SaleItem {
  id: string
  sale_id: string
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  subtotal: number
}

export interface Subscription {
  id: string
  store_id: string
  plan: "basic" | "pro"
  status: "trialing" | "active" | "expired" | "cancelled"
  omise_customer_id: string | null
  omise_subscription_id: string | null
  trial_ends_at: string
  current_period_end: string | null
  created_at: string
  updated_at: string
}

// ===========================
// Application Types
// ===========================

export interface CartItem {
  product_id: string
  name: string
  price: number
  quantity: number
  stock: number // สต๊อกปัจจุบัน (ไว้ validate ไม่ให้ขายเกิน)
}

// ===========================
// Subscription Plan Types
// ===========================

export interface SubscriptionPlan {
  id: "basic" | "pro"
  name: string
  price: number
  description: string
  features: string[]
  product_limit: number | null // null = unlimited
}
