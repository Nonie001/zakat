// ===========================
// Database Types
// ===========================

export interface Store {
  id: string
  owner_id: string
  name: string
  logo_url: string | null
  points_per_baht: number // 1 บาท = กี่แต้ม
  points_value: number // 1 แต้ม = กี่บาท
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  store_id: string
  name: string
  color: string
  sort_order: number
  created_at: string
}

export interface Product {
  id: string
  store_id: string
  category_id: string | null
  name: string
  price: number
  cost: number
  stock: number
  low_stock_threshold: number
  image_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  category?: Category // joined
}

export interface Customer {
  id: string
  store_id: string
  name: string
  phone: string | null
  email: string | null
  points: number
  total_spent: number
  visit_count: number
  created_at: string
  updated_at: string
}

export interface Branch {
  id: string
  store_id: string
  name: string
  address: string | null
  phone: string | null
  is_main: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export type EmployeeRole = "manager" | "cashier" | "inventory"

export interface Employee {
  id: string
  store_id: string
  branch_id: string | null
  name: string
  phone: string | null
  email: string | null
  pin_code: string | null
  role: EmployeeRole
  is_active: boolean
  total_sales: number
  sales_count: number
  created_at: string
  updated_at: string
  branch?: Branch // joined
}

export interface BranchStock {
  id: string
  branch_id: string
  product_id: string
  stock: number
  created_at: string
  updated_at: string
}

export type PaymentMethod = "cash" | "transfer"
export type DiscountType = "fixed" | "percent"
export type SaleStatus = "completed" | "cancelled" | "refunded"

export interface Sale {
  id: string
  store_id: string
  branch_id: string | null
  employee_id: string | null
  customer_id: string | null
  total_amount: number
  items_count: number
  payment_method: PaymentMethod
  discount_amount: number
  discount_type: DiscountType
  points_earned: number
  points_used: number
  note: string | null
  status: SaleStatus
  cancelled_at: string | null
  created_at: string
  customer?: Customer // joined
  branch?: Branch // joined
  employee?: Employee // joined
}

export interface SaleItem {
  id: string
  sale_id: string
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  unit_cost: number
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
  yearlyPrice: number
  description: string
  features: string[]
  product_limit: number | null // null = unlimited
}
