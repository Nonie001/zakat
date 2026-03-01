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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { SUBSCRIPTION_PLANS } from "@/lib/constants"
import { Check, AlertTriangle, Trash2 } from "lucide-react"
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
  
  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState("")
  const [deleting, setDeleting] = useState(false)
  const CONFIRM_TEXT = "ลบข้อมูลทั้งหมด"

  const handleDeleteAllData = async () => {
    if (deleteConfirmText !== CONFIRM_TEXT) return
    
    setDeleting(true)
    try {
      // ใช้ RPC function ลบข้อมูลทั้งหมด
      const { error } = await supabase.rpc("delete_all_store_data", {
        p_store_id: store.id,
      })
      
      if (error) throw error
      
      toast.success("ลบข้อมูลทั้งหมดสำเร็จ", {
        description: "สินค้าและรายการขายถูกลบเรียบร้อยแล้ว"
      })
      
      setDeleteDialogOpen(false)
      setDeleteConfirmText("")
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("เกิดข้อผิดพลาด กรุณาลองใหม่")
    } finally {
      setDeleting(false)
    }
  }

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
          {SUBSCRIPTION_PLANS.flatMap((plan) => {
            const isCurrent = subscription?.plan === plan.id && subscription?.status === "active"
            const savings = (plan.price * 12) - plan.yearlyPrice
            const perMonth = Math.round(plan.yearlyPrice / 12)

            return [
              // รายเดือน
              <Card
                key={`${plan.id}-monthly`}
                className={`relative ${isCurrent ? "border-primary" : ""}`}
              >
                {isCurrent && (
                  <Badge className="absolute -top-2 left-4">ใช้อยู่</Badge>
                )}
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <CardTitle>{plan.name}</CardTitle>
                    <Badge variant="outline" className="text-[10px]">รายเดือน</Badge>
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <span className="text-2xl md:text-3xl font-bold">฿{plan.price.toLocaleString()}</span>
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
                      toast.info("ระบบชำระเงินกำลังเปิดให้บริการเร็ว ๆ นี้")
                    }}
                  >
                    {isCurrent ? "ใช้งานอยู่" : "สมัครแพ็กเกจ"}
                  </Button>
                </CardContent>
              </Card>,

              // รายปี
              <Card
                key={`${plan.id}-yearly`}
                className={`relative ${plan.id === "pro" ? "border-2 border-primary shadow-lg shadow-primary/10" : ""}`}
              >
                {plan.id === "pro" && (
                  <Badge className="absolute -top-2 left-4">แนะนำ</Badge>
                )}
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <CardTitle>{plan.name}</CardTitle>
                    <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200">รายปี</Badge>
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <span className="text-2xl md:text-3xl font-bold">฿{plan.yearlyPrice.toLocaleString()}</span>
                    <span className="text-muted-foreground">/ปี</span>
                  </div>

                  <div className="space-y-0.5">
                    <p className="text-sm text-muted-foreground">
                      เฉลี่ย ฿{perMonth}/เดือน
                    </p>
                    <p className="text-sm font-medium text-green-600">
                      ประหยัด ฿{savings.toLocaleString()}/ปี
                    </p>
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
                    onClick={() => {
                      toast.info("ระบบชำระเงินกำลังเปิดให้บริการเร็ว ๆ นี้")
                    }}
                  >
                    สมัครแพ็กเกจ
                  </Button>
                </CardContent>
              </Card>,
            ]
          })}
        </div>
      </div>

      <Separator />

      {/* Danger Zone */}
      <Card className="shadow-sm border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            พื้นที่อันตราย
          </CardTitle>
          <CardDescription>
            การดำเนินการในส่วนนี้ไม่สามารถกู้คืนได้ กรุณาใช้ด้วยความระมัดระวัง
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-destructive/5 border border-destructive/20 p-4 space-y-3">
            <div>
              <h4 className="font-medium text-sm">ลบข้อมูลทั้งหมด</h4>
              <p className="text-xs text-muted-foreground mt-1">
                ลบสินค้าและรายการขายทั้งหมดในร้าน ข้อมูลจะหายถาวรและไม่สามารถกู้คืนได้
              </p>
            </div>
            <Button
              variant="destructive"
              size="sm"
              className="gap-2"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="w-4 h-4" />
              ลบข้อมูลทั้งหมด
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              ยืนยันการลบข้อมูลทั้งหมด
            </DialogTitle>
            <DialogDescription className="text-left">
              <span className="font-semibold text-destructive">⚠️ คำเตือน:</span> การดำเนินการนี้จะลบข้อมูลทั้งหมดอย่างถาวร ไม่สามารถกู้คืนได้!
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="rounded-lg bg-destructive/10 border border-destructive/30 p-3 space-y-2">
              <p className="text-sm font-medium">ข้อมูลที่จะถูกลบ:</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• สินค้าทั้งหมดในร้าน</li>
                <li>• รายการขายและประวัติการขายทั้งหมด</li>
                <li>• รายงานและสถิติทั้งหมด</li>
              </ul>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmDelete">
                พิมพ์ <span className="font-mono font-bold text-destructive">{CONFIRM_TEXT}</span> เพื่อยืนยัน
              </Label>
              <Input
                id="confirmDelete"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder={CONFIRM_TEXT}
                className="font-mono"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false)
                setDeleteConfirmText("")
              }}
              disabled={deleting}
            >
              ยกเลิก
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAllData}
              disabled={deleteConfirmText !== CONFIRM_TEXT || deleting}
              className="gap-2"
            >
              {deleting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  กำลังลบ...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  ยืนยันลบทั้งหมด
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
