import type React from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { DashboardHeader } from "@/components/dashboard-header"
import type { Profile } from "@/lib/types"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  let { data: profile, error } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile || error) {
    const { data: newProfile, error: insertError } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        nombre_completo: user.user_metadata?.full_name || user.email?.split("@")[0] || "Usuario",
        email: user.email,
        rol: "usuario",
      })
      .select()
      .single()

    if (insertError) {
      console.error("Error al crear perfil:", insertError)
      redirect("/auth/login")
    }

    profile = newProfile
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#0f1419]">
      <Sidebar userRole={profile.rol} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <DashboardHeader profile={profile as Profile} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">{children}</main>
      </div>
    </div>
  )
}
