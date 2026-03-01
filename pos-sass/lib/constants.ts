import type { SubscriptionPlan, PaymentMethod, EmployeeRole } from "./types"

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Basic",
    price: 399,
    yearlyPrice: 3990,
    description: "เหมาะสำหรับร้านค้าเริ่มต้น",
    features: [
      "จัดการสินค้าได้สูงสุด 50 รายการ",
      "ระบบขายหน้าร้าน (POS)",
      "รายงานยอดขาย",
      "ดูสต๊อกสินค้า",
    ],
    product_limit: 50,
  },
  {
    id: "pro",
    name: "Pro",
    price: 499,
    yearlyPrice: 4990,
    description: "สำหรับร้านค้าที่ต้องการฟีเจอร์เต็มรูปแบบ",
    features: [
      "จัดการสินค้าไม่จำกัด",
      "ระบบขายหน้าร้าน (POS)",
      "รายงานยอดขายละเอียด",
      "ดูสต๊อกสินค้า",
      "สินค้าขายดี",
    ],
    product_limit: null,
  },
]

export const DEFAULT_LOW_STOCK_THRESHOLD = 5

export const NAV_ITEMS = [
  { href: "/reports", label: "ภาพรวม", icon: "BarChart3" },
  { href: "/pos", label: "ขายสินค้า", icon: "ShoppingCart" },
  { href: "/transactions", label: "รายการล่าสุด", icon: "ClipboardList" },
  { href: "/products", label: "สินค้า", icon: "Package" },
  { href: "/customers", label: "ลูกค้า", icon: "Users" },
  { href: "/employees", label: "พนักงาน", icon: "UserCog" },
  { href: "/branches", label: "สาขา", icon: "Building2" },
  { href: "/settings", label: "ตั้งค่า", icon: "Settings" },
] as const

export const PAYMENT_METHODS: { value: PaymentMethod; label: string; icon: string }[] = [
  { value: "cash", label: "เงินสด", icon: "Banknote" },
  { value: "transfer", label: "โอนเงิน", icon: "ArrowRightLeft" },
]

export const CATEGORY_COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#14b8a6", // teal
  "#06b6d4", // cyan
  "#3b82f6", // blue
]

export const EMPLOYEE_ROLES: { value: EmployeeRole; label: string; description: string }[] = [
  { value: "manager", label: "ผู้จัดการ", description: "จัดการทุกอย่าง ดูรายงานทั้งหมด" },
  { value: "cashier", label: "แคชเชียร์", description: "ขายของ ดูรายงานตัวเอง" },
  { value: "inventory", label: "คลังสินค้า", description: "จัดการสต๊อก เช็คสินค้า" },
]
