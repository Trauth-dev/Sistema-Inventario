import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { data: profile } = await supabase.from("profiles").select("rol").eq("id", user.id).maybeSingle()

    if (!profile || (profile.rol !== "administrador" && profile.rol !== "gestor")) {
      return NextResponse.json({ error: "No tiene permisos para verificar inventario" }, { status: 403 })
    }

    const { seccion, notas } = await request.json()

    if (!seccion || !["fundacion", "chacomer"].includes(seccion)) {
      return NextResponse.json({ error: "Sección inválida" }, { status: 400 })
    }

    const { error } = await supabase.from("inventory_verifications").insert({
      seccion,
      verificado_por: user.id,
      notas: notas || null,
    })

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error al crear verificación:", error)
    return NextResponse.json({ error: "Error al crear verificación" }, { status: 500 })
  }
}
