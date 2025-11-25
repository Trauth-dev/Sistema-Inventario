import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminAuthClient } from "./admin-auth-client"

export default async function AdminPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()

  if (!profile) {
    redirect("/dashboard")
  }

  const { data: users } = await supabase.from("profiles").select("*").order("nombre_completo")

  return <AdminAuthClient users={users || []} currentUserId={user.id} currentUserRole={profile.rol} />
}
