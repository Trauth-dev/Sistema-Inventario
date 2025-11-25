import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { RegistroClient } from "./registro-client"

export default async function RegistroPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile) {
    redirect("/auth/login")
  }

  const { data: items } = await supabase.from("inventory_items").select("*").order("nombre")

  const { data: movements } = await supabase
    .from("inventory_movements")
    .select(`
      *,
      item:inventory_items(nombre),
      responsable:profiles(nombre_completo)
    `)
    .order("created_at", { ascending: false })
    .limit(50)

  return (
    <RegistroClient
      initialItems={items || []}
      initialMovements={movements || []}
      userId={user.id}
      userRole={profile.rol}
    />
  )
}
