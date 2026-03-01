"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import Link from "next/link"

export default function SignupPage() {
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<{
    email?: string
    password?: string
    confirmPassword?: string
    general?: string
  }>({})
  const supabase = createClient()

  const clearErrors = () => setErrors({})

  // Password strength check
  const getPasswordStrength = (pw: string) => {
    if (!pw) return { level: 0, label: "", color: "" }
    let score = 0
    if (pw.length >= 6) score++
    if (pw.length >= 8) score++
    if (/[A-Z]/.test(pw)) score++
    if (/[0-9]/.test(pw)) score++
    if (/[^A-Za-z0-9]/.test(pw)) score++

    if (score <= 1) return { level: 1, label: "อ่อนมาก", color: "bg-red-500" }
    if (score === 2) return { level: 2, label: "อ่อน", color: "bg-orange-500" }
    if (score === 3) return { level: 3, label: "ปานกลาง", color: "bg-yellow-500" }
    if (score === 4) return { level: 4, label: "แข็งแรง", color: "bg-green-500" }
    return { level: 5, label: "แข็งแรงมาก", color: "bg-green-600" }
  }

  const passwordStrength = getPasswordStrength(password)

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {}

    if (!email.trim()) {
      newErrors.email = "กรุณากรอกอีเมล"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "รูปแบบอีเมลไม่ถูกต้อง"
    }

    if (!password) {
      newErrors.password = "กรุณากรอกรหัสผ่าน"
    } else if (password.length < 6) {
      newErrors.password = "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "กรุณายืนยันรหัสผ่าน"
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "รหัสผ่านไม่ตรงกัน"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    clearErrors()

    if (!validateForm()) return

    setLoading(true)
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        if (error.message.includes("already registered")) {
          setErrors({
            email: "อีเมลนี้ถูกใช้งานแล้ว",
            general: "อีเมลนี้มีบัญชีอยู่แล้ว ลองเข้าสู่ระบบแทน",
          })
        } else if (error.message.includes("Password should be")) {
          setErrors({ password: "รหัสผ่านไม่ตรงตามเงื่อนไข" })
        } else if (error.message.includes("rate limit")) {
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

  const handleGoogleLogin = async () => {
    setLoading(true)
    try {
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })
    } catch {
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
              เราได้ส่งลิงก์ยืนยันไปที่
              <br />
              <span className="font-medium text-foreground">{email}</span>
              <br />
              กรุณาคลิกลิงก์ในอีเมลเพื่อยืนยันบัญชี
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
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-14 h-14 relative rounded-2xl overflow-hidden">
              <Image src="/logo.png" alt="Easy POS" fill className="object-contain" sizes="56px" />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-xl font-bold text-center tracking-tight">
            สมัครบัญชี Easy POS
          </h1>
          <p className="text-muted-foreground text-sm text-center mt-2 leading-relaxed">
            สร้างบัญชีใหม่เพื่อเริ่มต้นใช้งาน
          </p>

          {/* General Error Alert */}
          {errors.general && (
            <div className="mt-5 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50">
              <div className="flex gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 dark:text-red-400">{errors.general}</p>
              </div>
              {errors.email === "อีเมลนี้ถูกใช้งานแล้ว" && (
                <div className="mt-2 ml-6">
                  <Link
                    href="/login"
                    className="text-xs text-red-600 dark:text-red-400 underline font-medium"
                  >
                    ไปหน้าเข้าสู่ระบบ →
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Signup Form */}
          <form onSubmit={handleSignup} className="mt-6 space-y-4">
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
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                รหัสผ่าน
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }))
                  }}
                  className={`h-11 rounded-xl bg-white/50 dark:bg-background/50 border-border/50 pr-10 ${
                    errors.password ? "border-red-400 focus-visible:ring-red-400" : ""
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500 flex items-center gap-1.5">
                  <AlertCircle className="w-3 h-3" />
                  {errors.password}
                </p>
              )}
              {/* Password strength bar */}
              {password && !errors.password && (
                <div className="space-y-1.5">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          i <= passwordStrength.level ? passwordStrength.color : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    ความแข็งแรง: <span className="font-medium">{passwordStrength.label}</span>
                  </p>
                </div>
              )}
              {/* Password requirements */}
              {password && (
                <div className="space-y-1 mt-1">
                  <p className={`text-[11px] flex items-center gap-1.5 ${password.length >= 6 ? "text-green-600" : "text-muted-foreground"}`}>
                    <CheckCircle2 className={`w-3 h-3 ${password.length >= 6 ? "text-green-500" : "text-muted-foreground/40"}`} />
                    อย่างน้อย 6 ตัวอักษร
                  </p>
                  <p className={`text-[11px] flex items-center gap-1.5 ${/[A-Z]/.test(password) ? "text-green-600" : "text-muted-foreground"}`}>
                    <CheckCircle2 className={`w-3 h-3 ${/[A-Z]/.test(password) ? "text-green-500" : "text-muted-foreground/40"}`} />
                    มีตัวพิมพ์ใหญ่
                  </p>
                  <p className={`text-[11px] flex items-center gap-1.5 ${/[0-9]/.test(password) ? "text-green-600" : "text-muted-foreground"}`}>
                    <CheckCircle2 className={`w-3 h-3 ${/[0-9]/.test(password) ? "text-green-500" : "text-muted-foreground/40"}`} />
                    มีตัวเลข
                  </p>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-sm font-medium">
                ยืนยันรหัสผ่าน
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="กรอกรหัสผ่านอีกครั้ง"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: undefined }))
                  }}
                  className={`h-11 rounded-xl bg-white/50 dark:bg-background/50 border-border/50 pr-10 ${
                    errors.confirmPassword ? "border-red-400 focus-visible:ring-red-400" : ""
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-red-500 flex items-center gap-1.5">
                  <AlertCircle className="w-3 h-3" />
                  {errors.confirmPassword}
                </p>
              )}
              {confirmPassword && !errors.confirmPassword && password === confirmPassword && (
                <p className="text-xs text-green-600 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  รหัสผ่านตรงกัน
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
                  กำลังสมัคร...
                </span>
              ) : (
                "สมัครบัญชี"
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative mt-6 mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-dashed border-muted-foreground/20" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white/70 dark:bg-card/70 px-3 text-[11px] text-muted-foreground">
                หรือสมัครด้วย
              </span>
            </div>
          </div>

          {/* Google */}
          <div className="flex justify-center gap-4">
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-14 h-14 rounded-2xl bg-muted/50 hover:bg-muted border border-border/50 flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            </button>
          </div>

          {/* Login link */}
          <p className="text-center text-sm text-muted-foreground mt-6">
            มีบัญชีอยู่แล้ว?{" "}
            <Link href="/login" className="text-foreground font-semibold hover:underline">
              เข้าสู่ระบบ
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
