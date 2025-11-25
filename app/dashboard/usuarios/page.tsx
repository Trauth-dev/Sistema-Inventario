import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { UsuariosClient } from "./usuarios-client"

export default async function UsuariosPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile || profile.rol !== "administrador") {
    redirect("/dashboard")
  }

  const { data: usuarios } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })

  return <UsuariosClient initialUsuarios={usuarios || []} currentUserId={user.id} />
}
