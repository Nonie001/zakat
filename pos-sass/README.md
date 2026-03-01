# Easy POS — ระบบจัดการร้านค้าออนไลน์

ระบบ POS ออนไลน์ ใช้งานง่าย จัดการสินค้า ขายของ ดูรายงานยอดขาย

## Tech Stack

- **Next.js 16** (App Router, Turbopack)
- **Supabase** — Auth, Database (PostgreSQL), Storage
- **Tailwind CSS 4** + **shadcn/ui**
- **Zustand** — Cart state management
- **Recharts** — Charts & reports
- **Omise** — Payment gateway
- **Zod** — Form validation

## Getting Started

```bash
npm install
cp .env.example .env.local
# แก้ไขค่าใน .env.local ให้ตรงกับ Supabase project
npm run dev
```

## Database Setup

รัน SQL files ใน Supabase SQL Editor ตามลำดับ:

1. `lib/supabase/schema.sql` — สร้างตาราง, RLS policies, Storage bucket
2. `lib/supabase/migration-cost.sql` — เพิ่มคอลัมน์ต้นทุนสินค้า (สำหรับ DB ที่มีอยู่แล้ว)

## Features

- ระบบขายหน้าร้าน (POS)
- จัดการสินค้า + รูปภาพ + ต้นทุน
- รายงานยอดขาย & กำไร
- ระบบสมาชิก (Google OAuth / Email)
- Subscription management (Omise)
