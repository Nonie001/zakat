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
  Zap,
  Check,
  ArrowRight,
} from "lucide-react"

export default async function HomePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Zap className="w-4.5 h-4.5 text-primary-foreground" />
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

        <div className="flex justify-center gap-6 flex-wrap max-w-2xl mx-auto">
          {/* Basic */}
          <div className="flex-1 min-w-65 border rounded-2xl p-7 bg-card hover:shadow-md transition-shadow">
            <h3 className="font-semibold text-lg">Basic</h3>
            <p className="text-sm text-muted-foreground mt-1">
              เหมาะสำหรับร้านค้าเริ่มต้น
            </p>
            <div className="mt-5">
              <span className="text-4xl font-extrabold">฿399</span>
              <span className="text-muted-foreground ml-1">/เดือน</span>
            </div>
            <ul className="mt-6 space-y-3">
              {[
                "สินค้าสูงสุด 50 รายการ",
                "ระบบขายหน้าร้าน (POS)",
                "รายงานยอดขาย",
                "ดูสต๊อกสินค้า",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button asChild variant="outline" className="w-full mt-7 rounded-xl h-11">
              <Link href="/login">เริ่มใช้งาน</Link>
            </Button>
          </div>

          {/* Pro */}
          <div className="flex-1 min-w-65 border-2 border-primary rounded-2xl p-7 bg-card relative shadow-lg shadow-primary/10">
            <Badge className="absolute -top-3 left-5">แนะนำ</Badge>
            <h3 className="font-semibold text-lg">Pro</h3>
            <p className="text-sm text-muted-foreground mt-1">
              สำหรับร้านค้าที่ต้องการฟีเจอร์เต็ม
            </p>
            <div className="mt-5">
              <span className="text-4xl font-extrabold">฿499</span>
              <span className="text-muted-foreground ml-1">/เดือน</span>
            </div>
            <ul className="mt-6 space-y-3">
              {[
                "สินค้าไม่จำกัด",
                "ระบบขายหน้าร้าน (POS)",
                "รายงานยอดขายละเอียด",
                "ดูสต๊อกสินค้า",
                "สินค้าขายดี",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button asChild className="w-full mt-7 rounded-xl h-11">
              <Link href="/login">เริ่มใช้งาน</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-10">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-bold">Easy POS</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Easy POS — ระบบจัดการร้านค้าออนไลน์
          </p>
        </div>
      </footer>
    </div>
  )
}
