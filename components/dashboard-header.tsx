"use client"

import { User } from "lucide-react"
import type { Profile } from "@/lib/types"

interface DashboardHeaderProps {
  profile: Profile
}

export function DashboardHeader({ profile }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#2a3347] bg-[#1a1f2e] px-4 py-4 md:px-8">
      <div className="flex items-center justify-between">
        <div className="flex-1 md:hidden" />
        <h1 className="text-xl font-bold text-white md:hidden">INVENTARIO</h1>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-gray-300 md:inline">{profile.nombre_completo}</span>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600">
            <User className="h-5 w-5 text-white" />
          </div>
        </div>
      </div>
    </header>
  )
}
