"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, AlertCircle } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import Link from "next/link"

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; general?: string }>({})
  const supabase = createClient()

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {}

    if (!email.trim()) {
      newErrors.email = "กรุณากรอกอีเมล"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "รูปแบบอีเมลไม่ถูกต้อง"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    if (!validateForm()) return

    setLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      })

      if (error) {
        if (error.message.includes("rate limit")) {
          setErrors({ general: "ส่งคำขอบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่" })
        } else {
          setErrors({ general: error.message })
        }
      } else {
        setSuccess(true)
      }
    } catch {
      setErrors({ general: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบอินเทอร์เน็ต" })
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4">
        <div className="fixed inset-0 bg-linear-to-b from-primary/10 via-primary/5 to-background" />
        <div className="fixed inset-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-200 h-125 bg-primary/12 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 left-1/4 w-100 h-75 bg-primary/6 rounded-full blur-3xl translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-100 h-75 bg-primary/6 rounded-full blur-3xl translate-y-1/2" />
        </div>

        <div className="relative z-10 w-full max-w-sm">
          <div className="bg-white/70 dark:bg-card/70 backdrop-blur-2xl rounded-3xl shadow-xl shadow-black/5 border border-white/60 dark:border-white/10 px-8 py-10 text-center">
            <div className="flex justify-center mb-6">
              <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <h1 className="text-xl font-bold tracking-tight">ตรวจสอบอีเมลของคุณ</h1>
            <p className="text-muted-foreground text-sm mt-3 leading-relaxed">
              เราได้ส่งลิงก์รีเซ็ตรหัสผ่านไปที่
              <br />
              <span className="font-medium text-foreground">{email}</span>
              <br />
              กรุณาคลิกลิงก์ในอีเมลเพื่อตั้งรหัสผ่านใหม่
            </p>
            <Link href="/login">
              <Button variant="outline" className="mt-6 rounded-2xl">
                <ArrowLeft className="w-4 h-4 mr-2" />
                กลับไปหน้าเข้าสู่ระบบ
              </Button>
            </Link>
          </div>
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
          {/* Back link */}
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            กลับ
          </Link>

          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-14 h-14 relative rounded-2xl overflow-hidden">
              <Image src="/logo.png" alt="Easy POS" fill className="object-contain" sizes="56px" />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-xl font-bold text-center tracking-tight">
            ลืมรหัสผ่าน
          </h1>
          <p className="text-muted-foreground text-sm text-center mt-2 leading-relaxed">
            กรอกอีเมลที่ใช้สมัคร
            <br />
            เราจะส่งลิงก์รีเซ็ตรหัสผ่านให้คุณ
          </p>

          {/* General Error Alert */}
          {errors.general && (
            <div className="mt-5 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50">
              <div className="flex gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 dark:text-red-400">{errors.general}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                อีเมล
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
                }}
                className={`h-11 rounded-xl bg-white/50 dark:bg-background/50 border-border/50 ${
                  errors.email ? "border-red-400 focus-visible:ring-red-400" : ""
                }`}
              />
              {errors.email && (
                <p className="text-xs text-red-500 flex items-center gap-1.5">
                  <AlertCircle className="w-3 h-3" />
                  {errors.email}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-sm rounded-2xl font-semibold bg-foreground text-background hover:bg-foreground/90 transition-all shadow-lg shadow-foreground/10"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2.5">
                  <span className="w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
                  กำลังส่ง...
                </span>
              ) : (
                "ส่งลิงก์รีเซ็ตรหัสผ่าน"
              )}
            </Button>
          </form>

          {/* Login link */}
          <p className="text-center text-sm text-muted-foreground mt-6">
            จำรหัสผ่านได้แล้ว?{" "}
            <Link href="/login" className="text-foreground font-semibold hover:underline">
              เข้าสู่ระบบ
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
