import { createClient } from "@/lib/supabase/server"
import { BookOpen, DollarSign, GraduationCap, AlertTriangle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: verificacionFundacion } = await supabase
    .from("inventory_verifications")
    .select(`
      fecha_verificacion,
      profiles!inventory_verifications_verificado_por_fkey (nombre_completo)
    `)
    .eq("seccion", "fundacion")
    .order("fecha_verificacion", { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data: verificacionChacomer } = await supabase
    .from("inventory_verifications")
    .select(`
      fecha_verificacion,
      profiles!inventory_verifications_verificado_por_fkey (nombre_completo)
    `)
    .eq("seccion", "chacomer")
    .order("fecha_verificacion", { ascending: false })
    .limit(1)
    .maybeSingle()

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

  const { data: allItems } = await supabase.from("inventory_items").select("*")

  // Filtrar en JavaScript los items con stock bajo
  const stockBajo = allItems?.filter((item) => item.stock_actual < item.stock_minimo) || []

  const getItemStock = (items: any[] | null, categoria: string, nombre: string) => {
    const item = items?.find((i) => i.categoria === categoria && i.nombre.includes(nombre))
    return item?.stock_actual || 0
  }

  const isStockBajo = (items: any[] | null, categoria: string, nombre: string) => {
    const item = items?.find((i) => i.categoria === categoria && i.nombre.includes(nombre))
    if (!item) return false
    return item.stock_actual < item.stock_minimo
  }

  const getStockColor = (items: any[] | null, categoria: string, nombre: string) => {
    if (isStockBajo(items, categoria, nombre)) {
      return "text-red-500 font-bold"
    }
    return "font-semibold text-gray-900"
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-white">MATERIALES DISPONIBLES</h1>

      {stockBajo && stockBajo.length > 0 && (
        <Alert className="border-red-500/50 bg-red-950/20">
          <AlertTriangle className="h-5 w-5 text-red-500" />
          <AlertTitle className="text-red-400 font-semibold">Alerta: Stock Bajo Detectado</AlertTitle>
          <AlertDescription className="text-gray-300">
            Hay {stockBajo.length} artículo(s) con stock por debajo del mínimo recomendado:
            <ul className="mt-2 space-y-1">
              {stockBajo.slice(0, 5).map((item) => (
                <li key={item.id} className="text-sm">
                  <span className="font-medium text-red-400">{item.nombre}</span> - Stock actual: {item.stock_actual},
                  Mínimo: {item.stock_minimo}
                </li>
              ))}
              {stockBajo.length > 5 && <li className="text-sm text-gray-400">...y {stockBajo.length - 5} más</li>}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Inventario Fundación */}
      <section className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-gray-200">
            Inventario Fundación
            {verificacionFundacion && (
              <span className="ml-4 text-base font-normal text-gray-400">
                - Fecha Verificación: {new Date(verificacionFundacion.fecha_verificacion).toLocaleDateString("es-ES")} -
                Verificado por: {(verificacionFundacion.profiles as any)?.nombre_completo || "Usuario"}
              </span>
            )}
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {/* Educación Financiera */}
          <div className="overflow-hidden rounded-xl border-t-4 border-[#FF6B35] bg-[#1a5c44]">
            <div className="flex items-center gap-4 p-6 pb-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#2d7a5f]">
                <DollarSign className="h-7 w-7 text-white" strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-bold text-white">Educación Financiera</h3>
            </div>

            <div className="bg-[#e8f5f1] p-6 pt-4">
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Guía Didáctica</span>
                  {isStockBajo(itemsFundacion, "educacion_financiera", "Guía Didáctica") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsFundacion, "educacion_financiera", "Guía Didáctica")}>
                  {getItemStock(itemsFundacion, "educacion_financiera", "Guía Didáctica")} Un
                </span>
              </div>

              <div className="border-t-2 border-[#0055A4]" />

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Manual Alumno</span>
                  {isStockBajo(itemsFundacion, "educacion_financiera", "Manual Alumno") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsFundacion, "educacion_financiera", "Manual Alumno")}>
                  {getItemStock(itemsFundacion, "educacion_financiera", "Manual Alumno")} Un
                </span>
              </div>

              <div className="border-t-2 border-[#0055A4]" />

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Libro Cómo Llego a Fin de Mes</span>
                  {isStockBajo(itemsFundacion, "educacion_financiera", "Fin de Mes") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsFundacion, "educacion_financiera", "Fin de Mes")}>
                  {getItemStock(itemsFundacion, "educacion_financiera", "Fin de Mes")} Un
                </span>
              </div>

              <div className="border-t-2 border-[#0055A4]" />

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Manual EEF Venta</span>
                  {isStockBajo(itemsFundacion, "educacion_financiera", "EEF Venta") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsFundacion, "educacion_financiera", "EEF Venta")}>
                  {getItemStock(itemsFundacion, "educacion_financiera", "EEF Venta")} Un
                </span>
              </div>
            </div>
          </div>

          {/* Orientación Vocacional */}
          <div className="overflow-hidden rounded-xl border-t-4 border-[#FF6B35] bg-[#1e2d5f]">
            <div className="flex items-center gap-4 p-6 pb-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FF6B35]">
                <GraduationCap className="h-7 w-7 text-white" strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-bold text-white">Orientación Vocacional</h3>
            </div>

            <div className="bg-[#e8f5f1] p-6 pt-4">
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Guía Didáctica</span>
                  {isStockBajo(itemsFundacion, "orientacion_vocacional", "Guía Didáctica") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsFundacion, "orientacion_vocacional", "Guía Didáctica")}>
                  {getItemStock(itemsFundacion, "orientacion_vocacional", "Guía Didáctica")} Un
                </span>
              </div>

              <div className="border-t-2 border-[#FF6B35]" />

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Manual Alumno</span>
                  {isStockBajo(itemsFundacion, "orientacion_vocacional", "Manual Alumno") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsFundacion, "orientacion_vocacional", "Manual Alumno")}>
                  {getItemStock(itemsFundacion, "orientacion_vocacional", "Manual Alumno")} Un
                </span>
              </div>

              <div className="border-t-2 border-[#FF6B35]" />

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Manual OV Venta</span>
                  {isStockBajo(itemsFundacion, "orientacion_vocacional", "OV Venta") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsFundacion, "orientacion_vocacional", "OV Venta")}>
                  {getItemStock(itemsFundacion, "orientacion_vocacional", "OV Venta")} Un
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Inventario Chacomer */}
      <section className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-gray-200">
            Inventario Chacomer
            {verificacionChacomer && (
              <span className="ml-4 text-base font-normal text-gray-400">
                - Fecha Verificación: {new Date(verificacionChacomer.fecha_verificacion).toLocaleDateString("es-ES")} -
                Verificado por: {(verificacionChacomer.profiles as any)?.nombre_completo || "Usuario"}
              </span>
            )}
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {/* Educación Financiera */}
          <div className="overflow-hidden rounded-xl border-t-4 border-[#FF6B35] bg-[#1a5c44]">
            <div className="flex items-center gap-4 p-6 pb-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#2d7a5f]">
                <DollarSign className="h-7 w-7 text-white" strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-bold text-white">Educación Financiera</h3>
            </div>

            <div className="bg-[#e8f5f1] p-6 pt-4">
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Guía Didáctica</span>
                  {isStockBajo(itemsChacomer, "educacion_financiera", "Guía Didáctica") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsChacomer, "educacion_financiera", "Guía Didáctica")}>
                  {getItemStock(itemsChacomer, "educacion_financiera", "Guía Didáctica")} Un
                </span>
              </div>

              <div className="border-t-2 border-[#0055A4]" />

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Manual Alumno</span>
                  {isStockBajo(itemsChacomer, "educacion_financiera", "Manual Alumno") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsChacomer, "educacion_financiera", "Manual Alumno")}>
                  {getItemStock(itemsChacomer, "educacion_financiera", "Manual Alumno")} Un
                </span>
              </div>

              <div className="border-t-2 border-[#0055A4]" />

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Libro Cómo Llego a Fin de Mes</span>
                  {isStockBajo(itemsChacomer, "educacion_financiera", "Fin de Mes") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsChacomer, "educacion_financiera", "Fin de Mes")}>
                  {getItemStock(itemsChacomer, "educacion_financiera", "Fin de Mes")} Un
                </span>
              </div>

              <div className="border-t-2 border-[#0055A4]" />

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Manual EEF Venta</span>
                  {isStockBajo(itemsChacomer, "educacion_financiera", "EEF Venta") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsChacomer, "educacion_financiera", "EEF Venta")}>
                  {getItemStock(itemsChacomer, "educacion_financiera", "EEF Venta")} Un
                </span>
              </div>
            </div>
          </div>

          {/* Orientación Vocacional */}
          <div className="overflow-hidden rounded-xl border-t-4 border-[#FF6B35] bg-[#1e2d5f]">
            <div className="flex items-center gap-4 p-6 pb-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FF6B35]">
                <GraduationCap className="h-7 w-7 text-white" strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-bold text-white">Orientación Vocacional</h3>
            </div>

            <div className="bg-[#e8f5f1] p-6 pt-4">
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Guía Didáctica</span>
                  {isStockBajo(itemsChacomer, "orientacion_vocacional", "Guía Didáctica") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsChacomer, "orientacion_vocacional", "Guía Didáctica")}>
                  {getItemStock(itemsChacomer, "orientacion_vocacional", "Guía Didáctica")} Un
                </span>
              </div>

              <div className="border-t-2 border-[#FF6B35]" />

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Manual Alumno</span>
                  {isStockBajo(itemsChacomer, "orientacion_vocacional", "Manual Alumno") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsChacomer, "orientacion_vocacional", "Manual Alumno")}>
                  {getItemStock(itemsChacomer, "orientacion_vocacional", "Manual Alumno")} Un
                </span>
              </div>

              <div className="border-t-2 border-[#FF6B35]" />

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-700" />
                  <span className="font-medium text-gray-900">Manual OV Venta</span>
                  {isStockBajo(itemsChacomer, "orientacion_vocacional", "OV Venta") && (
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <span className={getStockColor(itemsChacomer, "orientacion_vocacional", "OV Venta")}>
                  {getItemStock(itemsChacomer, "orientacion_vocacional", "OV Venta")} Un
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
