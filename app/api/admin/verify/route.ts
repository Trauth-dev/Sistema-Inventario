import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ success: false, error: "Faltan credenciales" }, { status: 400 })
    }

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("admin_credentials")
      .select("*")
      .eq("username", username)
      .eq("password", password)
      .maybeSingle()

    if (error || !data) {
      return NextResponse.json({ success: false, error: "Credenciales incorrectas" }, { status: 401 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error verifying admin:", error)
    return NextResponse.json({ success: false, error: "Error del servidor" }, { status: 500 })
  }
}
