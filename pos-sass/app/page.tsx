import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  ShoppingCart,
  BarChart3,
  Package,
  Smartphone,
  ArrowRight,
} from "lucide-react"
import Image from "next/image"
import { PricingSection } from "@/components/pricing-section"

export default async function HomePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect("/reports")
  }

  return (
    <div className="min-h-screen bg-background" suppressHydrationWarning>
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 relative rounded-lg overflow-hidden shrink-0">
              <Image src="/logo.png" alt="Easy POS" fill className="object-contain" sizes="32px" />
            </div>
            <span className="font-bold text-xl tracking-tight">Easy POS</span>
          </div>
          <Button asChild size="sm" className="rounded-full px-5">
            <Link href="/login">เข้าสู่ระบบ</Link>
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="container mx-auto px-4 pt-20 pb-24 md:pt-32 md:pb-32">
        <div className="text-center max-w-3xl mx-auto">
          <Badge variant="secondary" className="mb-6 px-4 py-1.5 text-sm font-medium">
            ทดลองใช้ฟรี 1 เดือน — ไม่ต้องใส่บัตรเครดิต
          </Badge>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1]">
            จัดการร้านค้าง่ายๆ
            <br />
            <span className="text-primary">ด้วย Easy POS</span>
          </h1>

          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-xl mx-auto leading-relaxed">
            ระบบขายหน้าร้านออนไลน์ ใช้งานง่าย ไม่ต้องซื้อเครื่อง
            <br className="hidden md:block" />
            เปิดร้าน ขายของ ดูรายงาน จบในที่เดียว
          </p>

          <div className="mt-10 flex gap-4 justify-center">
            <Button asChild size="lg" className="rounded-full px-8 h-12 text-base font-semibold shadow-lg shadow-primary/25">
              <Link href="/login">
                เริ่มใช้งานฟรี
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-muted/30">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold">ทำไมต้อง Easy POS?</h2>
            <p className="text-muted-foreground mt-3 text-lg">
              ครบทุกฟีเจอร์ที่ร้านค้าต้องการ
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: ShoppingCart,
                title: "ขายของง่าย",
                desc: "เลือกสินค้า กดขาย เสร็จ ระบบคิดเงินและตัดสต๊อกอัตโนมัติ",
                color: "bg-primary/10 text-primary",
              },
              {
                icon: Package,
                title: "จัดการสต๊อก",
                desc: "รู้สต๊อกคงเหลือแบบเรียลไทม์ แจ้งเตือนเมื่อใกล้หมด",
                color: "bg-emerald-100 text-emerald-600",
              },
              {
                icon: BarChart3,
                title: "ดูรายงาน",
                desc: "ยอดขายรายวัน รายเดือน สินค้าขายดี ดูได้ทันที",
                color: "bg-blue-100 text-blue-600",
              },
              {
                icon: Smartphone,
                title: "ใช้มือถือได้",
                desc: "ใช้ผ่านเว็บบราวเซอร์ ไม่ต้องดาวน์โหลดแอป",
                color: "bg-purple-100 text-purple-600",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="bg-card border rounded-2xl p-6 hover:shadow-md transition-shadow"
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${f.color}`}
                >
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-base">{f.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="container mx-auto px-4 py-20 md:py-28">
        <div className="text-center mb-14">
          <h2 className="text-2xl md:text-3xl font-bold">ราคาสุดคุ้ม</h2>
          <p className="text-muted-foreground mt-3 text-lg">
            เริ่มต้นง่ายๆ ไม่ถึง 15 บาทต่อวัน
          </p>
        </div>

        <PricingSection />
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-10">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="w-6 h-6 relative rounded-md overflow-hidden shrink-0">
              <Image src="/logo.png" alt="Easy POS" fill className="object-contain" sizes="24px" />
            </div>
            <span className="font-bold">Easy POS</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 Easy POS — ระบบจัดการร้านค้าออนไลน์
          </p>
        </div>
      </footer>
    </div>
  )
}
