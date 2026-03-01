"use client"

import { useTransition } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { LogOut, User } from "lucide-react"
import Image from "next/image"

interface HeaderProps {
  userEmail: string
  subscriptionStatus: string
  trialDaysLeft?: number
  storeName: string
  storeLogo?: string | null
}

export function Header({ userEmail, subscriptionStatus, trialDaysLeft, storeName, storeLogo }: HeaderProps) {
  const router = useRouter()
  const supabase = createClient()
  const [, startTransition] = useTransition()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    startTransition(() => {
      router.push("/login")
    })
  }

  const statusLabel = {
    trialing: `ทดลองใช้${trialDaysLeft !== undefined ? ` (เหลือ ${trialDaysLeft} วัน)` : ""}`,
    active: "ใช้งานอยู่",
    expired: "หมดอายุ",
    cancelled: "ยกเลิก",
  }[subscriptionStatus] || subscriptionStatus

  const statusVariant = {
    trialing: "secondary" as const,
    active: "default" as const,
    expired: "destructive" as const,
    cancelled: "destructive" as const,
  }[subscriptionStatus] || ("secondary" as const)

  return (
    <header className="h-16 border-b bg-background/80 backdrop-blur-md flex items-center justify-between px-4 md:px-6 sticky top-0 z-40">
      <div className="flex items-center gap-2.5 md:hidden">
        {storeLogo ? (
          <div className="w-8 h-8 relative rounded-lg overflow-hidden ring-1 ring-border shrink-0">
            <Image src={storeLogo} alt={storeName} fill className="object-cover" sizes="32px" />
          </div>
        ) : (
          <div className="w-8 h-8 relative rounded-lg overflow-hidden ring-1 ring-border shrink-0">
            <Image src="/logo.png" alt="Easy POS" fill className="object-contain" sizes="32px" />
          </div>
        )}
        <div className="min-w-0">
          <p className="font-semibold text-sm leading-tight truncate">{storeName}</p>
          <p className="text-[9px] text-muted-foreground/60">by Easy POS</p>
        </div>
      </div>

      <div className="hidden md:block" />

      <div className="flex items-center gap-3">
        <Badge variant={statusVariant} className="rounded-full px-3">
          {statusLabel}
        </Badge>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full w-9 h-9">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-xl">
            <div className="px-3 py-2 text-sm text-muted-foreground border-b">
              {userEmail}
            </div>
            <DropdownMenuItem onClick={handleSignOut} className="text-destructive mt-1">
              <LogOut className="w-4 h-4 mr-2" />
              ออกจากระบบ
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
