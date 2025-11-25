import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import HistorialClient from "./historial-client"

export default async function HistorialPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Obtener todos los movimientos con información del item y usuario
  const { data: movimientos } = await supabase
    .from("inventory_movements")
    .select(
      `
      *,
      inventory_items(nombre, categoria, seccion),
      profiles(nombre_completo)
    `,
    )
    .order("created_at", { ascending: false })

  return <HistorialClient movimientos={movimientos || []} />
}
