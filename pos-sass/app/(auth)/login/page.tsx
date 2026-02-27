"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { ShoppingBag } from "lucide-react"
import { useState } from "react"

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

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
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
              <ShoppingBag className="w-7 h-7 text-primary" />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-xl font-bold text-center tracking-tight">
            เข้าสู่ระบบ Easy POS
          </h1>
          <p className="text-muted-foreground text-sm text-center mt-2 leading-relaxed">
            ระบบจัดการร้านค้าออนไลน์
            <br />
            ใช้งานง่าย เริ่มต้นได้ทันที ฟรี
          </p>

          {/* Google Button */}
          <Button
            className="w-full h-12 text-sm rounded-2xl font-semibold mt-8 bg-foreground text-background hover:bg-foreground/90 transition-all shadow-lg shadow-foreground/10"
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2.5">
                <span className="w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
                กำลังเข้าสู่ระบบ...
              </span>
            ) : (
              <span className="flex items-center gap-3">
                เริ่มต้นใช้งาน
              </span>
            )}
          </Button>

          {/* Divider */}
          <div className="relative mt-6 mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-dashed border-muted-foreground/20" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white/70 dark:bg-card/70 px-3 text-[11px] text-muted-foreground">
                เข้าสู่ระบบด้วย
              </span>
            </div>
          </div>

          {/* Social login */}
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

          {/* Footer note */}
          <p className="text-center text-[11px] text-muted-foreground/60 mt-6">
            ทดลองใช้ฟรี 30 วัน · สร้างร้านค้าให้อัตโนมัติ
          </p>
        </div>
      </div>
    </div>
  )
}
