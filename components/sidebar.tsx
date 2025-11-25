"use client"

import { signOut } from "@/lib/actions/auth"
import type { UserRole } from "@/lib/types"
import { Menu, Users, Package, BookOpen, PlusCircle, ClipboardCheck, Shield, History } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

interface SidebarProps {
  userRole: UserRole
}

export function Sidebar({ userRole }: SidebarProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await signOut()
  }

  const navItems = [
    {
      name: "Usuarios",
      href: "/dashboard/usuarios",
      icon: Users,
      show: userRole === "administrador",
    },
    {
      name: "Registro\nEntrada, Salida",
      href: "/dashboard/registro",
      icon: BookOpen,
      show: true,
    },
    {
      name: "Stock",
      href: "/dashboard/stock",
      icon: Package,
      show: true,
    },
    {
      name: "Inventario",
      href: "/dashboard",
      icon: BookOpen,
      show: true,
    },
    {
      name: "Artículos",
      href: "/dashboard/articulos",
      icon: PlusCircle,
      show: userRole === "administrador" || userRole === "gestor",
    },
    {
      name: "Control",
      href: "/dashboard/control",
      icon: ClipboardCheck,
      show: userRole === "administrador" || userRole === "gestor",
    },
    {
      name: "Historial",
      href: "/dashboard/historial",
      icon: History,
      show: true,
    },
    {
      name: "Administrador",
      href: "/dashboard/administrador",
      icon: Shield,
      show: userRole === "administrador",
    },
  ]

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#1a1f2e] border-r border-[#2a3347]">
      <div className="flex items-center gap-3 border-b border-[#2a3347] p-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2a3347]">
          <Menu className="h-6 w-6 text-gray-400" />
        </div>
        <h1 className="text-xl font-bold text-white">INVENTARIO</h1>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems
          .filter((item) => item.show)
          .map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive ? "bg-blue-600 text-white" : "text-gray-400 hover:bg-[#2a3347] hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="whitespace-pre-line">{item.name}</span>
              </Link>
            )
          })}
      </nav>

      <div className="border-t border-[#2a3347] p-4">
        <Button
          onClick={handleLogout}
          variant="ghost"
          className="w-full justify-start text-gray-400 hover:bg-[#2a3347] hover:text-white"
        >
          Cerrar Sesión
        </Button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-72 md:flex-col">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild className="md:hidden">
          <Button variant="ghost" size="icon" className="fixed left-4 top-4 z-40 text-white">
            <Menu className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SidebarContent />
        </SheetContent>
      </Sheet>
    </>
  )
}
