import type { SubscriptionPlan } from "./types"

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Basic",
    price: 399,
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

export const LOW_STOCK_THRESHOLD = 5

export const NAV_ITEMS = [
  { href: "/dashboard", label: "แดชบอร์ด", icon: "LayoutDashboard" },
  { href: "/pos", label: "ขายสินค้า", icon: "ShoppingCart" },
  { href: "/products", label: "สินค้า", icon: "Package" },
  { href: "/reports", label: "รายงาน", icon: "BarChart3" },
  { href: "/settings", label: "ตั้งค่า", icon: "Settings" },
] as const
