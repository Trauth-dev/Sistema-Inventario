import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { data: profile } = await supabase.from("profiles").select("rol").eq("id", user.id).maybeSingle()

    if (!profile || profile.rol !== "administrador") {
      return NextResponse.json({ error: "Solo administradores pueden cambiar roles" }, { status: 403 })
    }

    const { userId, newRole } = await request.json()

    if (!userId || !newRole) {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 })
    }

    if (!["usuario", "gestor", "administrador"].includes(newRole)) {
      return NextResponse.json({ error: "Rol inválido" }, { status: 400 })
    }

    const { error } = await supabase.from("profiles").update({ rol: newRole }).eq("id", userId)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error al cambiar rol:", error)
    return NextResponse.json({ error: "Error al cambiar rol" }, { status: 500 })
  }
}
