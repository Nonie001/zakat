"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { SUBSCRIPTION_PLANS } from "@/lib/constants"
import { Check } from "lucide-react"
import { ImageUpload } from "@/components/ui/image-upload"
import type { Subscription } from "@/lib/types"

interface SettingsClientProps {
  store: { id: string; name: string; logo_url: string | null }
  subscription: Subscription | null
  trialDaysLeft?: number
  userEmail: string
}

export function SettingsClient({
  store,
  subscription,
  trialDaysLeft,
  userEmail,
}: SettingsClientProps) {
  const router = useRouter()
  const supabase = createClient()
  const [storeName, setStoreName] = useState(store.name)
  const [logoUrl, setLogoUrl] = useState<string | null>(store.logo_url)
  const [saving, setSaving] = useState(false)

  const handleUpdateStore = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!storeName.trim()) {
      toast.error("กรุณากรอกชื่อร้าน")
      return
    }
    setSaving(true)
    try {
      const { error } = await supabase
        .from("stores")
        .update({ name: storeName.trim(), logo_url: logoUrl })
        .eq("id", store.id)

      if (error) throw error
      toast.success("บันทึกชื่อร้านสำเร็จ")
      router.refresh()
    } catch {
      toast.error("เกิดข้อผิดพลาด กรุณาลองใหม่")
    } finally {
      setSaving(false)
    }
  }

  const statusLabel = {
    trialing: "ทดลองใช้งาน",
    active: "ใช้งานอยู่",
    expired: "หมดอายุ",
    cancelled: "ยกเลิกแล้ว",
  }[subscription?.status ?? "expired"]

  const statusVariant = {
    trialing: "secondary" as const,
    active: "default" as const,
    expired: "destructive" as const,
    cancelled: "destructive" as const,
  }[subscription?.status ?? "expired"]

  return (
    <div className="space-y-6 max-w-2xl mx-auto md:mx-0">
      <h1 className="text-xl md:text-2xl font-bold tracking-tight">ตั้งค่า</h1>

      {/* Store Info */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>ข้อมูลร้านค้า</CardTitle>
          <CardDescription>จัดการข้อมูลร้านค้าของคุณ</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateStore} className="space-y-4">
            <div className="space-y-2">
              <Label>อีเมล</Label>
              <Input value={userEmail} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="storeName">ชื่อร้าน</Label>
              <Input
                id="storeName"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>โลโก้ร้าน</Label>
              <ImageUpload
                value={logoUrl}
                onChange={setLogoUrl}
                folder="logos"
                size="md"
              />
            </div>
            <Button type="submit" disabled={saving} className="rounded-xl">
              {saving ? "กำลังบันทึก..." : "บันทึก"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Subscription Status */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>แพ็กเกจปัจจุบัน</CardTitle>
          <CardDescription>สถานะการสมัครสมาชิกของคุณ</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge variant={statusVariant}>{statusLabel}</Badge>
            {subscription?.plan && (
              <span className="text-sm font-medium capitalize">
                แพ็กเกจ {subscription.plan}
              </span>
            )}
          </div>

          {subscription?.status === "trialing" && trialDaysLeft !== undefined && (
            <p className="text-sm text-muted-foreground">
              เหลือเวลาทดลองใช้งานอีก{" "}
              <span className="font-semibold text-foreground">
                {trialDaysLeft} วัน
              </span>
            </p>
          )}

          {subscription?.status === "active" && subscription.current_period_end && (
            <p className="text-sm text-muted-foreground">
              ต่ออายุอัตโนมัติวันที่{" "}
              {new Date(subscription.current_period_end).toLocaleDateString("th-TH")}
            </p>
          )}

          {subscription?.status === "expired" && (
            <p className="text-sm text-destructive">
              แพ็กเกจของคุณหมดอายุแล้ว กรุณาสมัครแพ็กเกจเพื่อใช้งานระบบขายต่อ
            </p>
          )}
        </CardContent>
      </Card>

      <Separator />

      {/* Subscription Plans */}
      <div>
        <h2 className="text-lg md:text-xl font-bold mb-4">เลือกแพ็กเกจ</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = subscription?.plan === plan.id && subscription?.status === "active"

            return (
              <Card
                key={plan.id}
                className={`relative ${isCurrent ? "border-primary" : ""}`}
              >
                {isCurrent && (
                  <Badge className="absolute -top-2 left-4">ใช้อยู่</Badge>
                )}
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <span className="text-2xl md:text-3xl font-bold">฿{plan.price}</span>
                    <span className="text-muted-foreground">/เดือน</span>
                  </div>

                  <ul className="space-y-2">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-primary shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Button
                    className="w-full rounded-xl"
                    variant={plan.id === "pro" ? "default" : "outline"}
                    disabled={isCurrent}
                    onClick={() => {
                      // TODO: เชื่อม Omise Checkout
                      toast.info("ระบบชำระเงินกำลังเปิดให้บริการเร็ว ๆ นี้")
                    }}
                  >
                    {isCurrent ? "ใช้งานอยู่" : "สมัครแพ็กเกจ"}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
