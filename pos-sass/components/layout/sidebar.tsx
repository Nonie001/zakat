"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { NAV_ITEMS } from "@/lib/constants"
import {
  ShoppingCart,
  Package,
  BarChart3,
  Settings,
  ClipboardList,
  Users,
  UserCog,
  Building2,
} from "lucide-react"
import Image from "next/image"

const iconMap = {
  ShoppingCart,
  Package,
  BarChart3,
  Settings,
  ClipboardList,
  Users,
  UserCog,
  Building2,
} as const

interface SidebarProps {
  storeName: string
  storeLogo?: string | null
}

export function Sidebar({ storeName, storeLogo }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 bg-sidebar">
      {/* Store branding */}
      <div className="px-4 py-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          {storeLogo ? (
            <div className="w-10 h-10 relative rounded-xl overflow-hidden ring-1 ring-white/10 shrink-0">
              <Image src={storeLogo} alt={storeName} fill className="object-cover" sizes="40px" />
            </div>
          ) : (
            <div className="w-10 h-10 relative rounded-xl overflow-hidden ring-1 ring-white/10 shrink-0">
              <Image src="/logo.png" alt="Easy POS" fill className="object-contain" sizes="40px" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-sm text-sidebar-foreground leading-tight truncate">
              {storeName}
            </p>
            <p className="text-[10px] text-sidebar-foreground/40 mt-0.5">
              by Easy POS
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = iconMap[item.icon as keyof typeof iconMap]
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                  : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="w-4.5 h-4.5 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
