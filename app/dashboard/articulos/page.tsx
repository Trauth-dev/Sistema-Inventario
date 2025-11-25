import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ArticulosClient } from "./articulos-client"

export default async function ArticulosPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile || (profile.rol !== "administrador" && profile.rol !== "gestor")) {
    redirect("/dashboard")
  }

  const { data: items } = await supabase.from("inventory_items").select("*").order("nombre")

  return <ArticulosClient initialItems={items || []} userId={user.id} />
}
