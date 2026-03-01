"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff } from "lucide-react"
import Image from "next/image"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export default function ResetPasswordPage() {
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [ready, setReady] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    // Listen for password recovery event
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event) => {
        if (event === "PASSWORD_RECOVERY") {
          setReady(true)
        }
      }
    )

    // Also check if user is already in a session (e.g. from the callback redirect)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setReady(true)
      }
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      toast.error("รหัสผ่านไม่ตรงกัน")
      return
    }

    if (password.length < 6) {
      toast.error("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร")
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({
        password,
      })

      if (error) {
        toast.error(error.message)
      } else {
        toast.success("เปลี่ยนรหัสผ่านสำเร็จ!")
        router.push("/reports")
      }
    } catch {
      toast.error("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง")
    } finally {
      setLoading(false)
    }
  }

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4">
        <div className="fixed inset-0 bg-linear-to-b from-primary/10 via-primary/5 to-background" />
        <div className="relative z-10 flex flex-col items-center gap-4">
          <span className="w-8 h-8 border-3 border-foreground border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4">
      {/* Background gradient layers */}
      <div className="fixed inset-0 bg-linear-to-b from-primary/10 via-primary/5 to-background" />
      <div className="fixed inset-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-200 h-125 bg-primary/12 rounded-full blur-3xl -translate-y-1/2" />
        <div className="absolute bottom-0 left-1/4 w-100 h-75 bg-primary/6 rounded-full blur-3xl translate-y-1/2" />
        <div className="absolute bottom-0 right-1/4 w-100 h-75 bg-primary/6 rounded-full blur-3xl translate-y-1/2" />
      </div>

      {/* Glass card */}
      <div className="relative z-10 w-full max-w-sm">
        <div className="bg-white/70 dark:bg-card/70 backdrop-blur-2xl rounded-3xl shadow-xl shadow-black/5 border border-white/60 dark:border-white/10 px-8 py-10">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-14 h-14 relative rounded-2xl overflow-hidden">
              <Image src="/logo.png" alt="Easy POS" fill className="object-contain" sizes="56px" />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-xl font-bold text-center tracking-tight">
            ตั้งรหัสผ่านใหม่
          </h1>
          <p className="text-muted-foreground text-sm text-center mt-2 leading-relaxed">
            กรอกรหัสผ่านใหม่ที่ต้องการ
          </p>

          {/* Form */}
          <form onSubmit={handleUpdatePassword} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                รหัสผ่านใหม่
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 rounded-xl bg-white/50 dark:bg-background/50 border-border/50 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-sm font-medium">
                ยืนยันรหัสผ่านใหม่
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="กรอกรหัสผ่านอีกครั้ง"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="h-11 rounded-xl bg-white/50 dark:bg-background/50 border-border/50 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-sm rounded-2xl font-semibold bg-foreground text-background hover:bg-foreground/90 transition-all shadow-lg shadow-foreground/10"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2.5">
                  <span className="w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
                  กำลังบันทึก...
                </span>
              ) : (
                "บันทึกรหัสผ่านใหม่"
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
