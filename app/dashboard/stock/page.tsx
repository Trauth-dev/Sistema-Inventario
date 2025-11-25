import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { StockClient } from "./stock-client"

export default async function StockPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: items } = await supabase.from("inventory_items").select("*").order("stock_actual", { ascending: true })

  return <StockClient initialItems={items || []} />
}
