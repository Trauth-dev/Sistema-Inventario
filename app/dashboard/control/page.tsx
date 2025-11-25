import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import ControlClient from "./control-client"

export default async function ControlPage() {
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

  // Obtener items de inventario para verificación
  const { data: itemsFundacion } = await supabase
    .from("inventory_items")
    .select("*")
    .eq("seccion", "fundacion")
    .order("categoria", { ascending: true })

  const { data: itemsChacomer } = await supabase
    .from("inventory_items")
    .select("*")
    .eq("seccion", "chacomer")
    .order("categoria", { ascending: true })

  return <ControlClient itemsFundacion={itemsFundacion || []} itemsChacomer={itemsChacomer || []} userId={user.id} />
}
