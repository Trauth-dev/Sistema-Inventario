"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Check, ClipboardCheck } from "lucide-react"
import type { InventoryItem } from "@/lib/types"

interface ControlClientProps {
  itemsFundacion: InventoryItem[]
  itemsChacomer: InventoryItem[]
  userId: string
}

export default function ControlClient({ itemsFundacion, itemsChacomer, userId }: ControlClientProps) {
  const router = useRouter()
  const [notasFundacion, setNotasFundacion] = useState("")
  const [notasChacomer, setNotasChacomer] = useState("")
  const [loading, setLoading] = useState<"fundacion" | "chacomer" | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleVerification = async (seccion: "fundacion" | "chacomer") => {
    setLoading(seccion)
    setError(null)

    const notas = seccion === "fundacion" ? notasFundacion : notasChacomer

    try {
      const response = await fetch("/api/control/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seccion, notas }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Error al guardar verificación")
      }

      alert(`Verificación de ${seccion === "fundacion" ? "Fundación" : "Chacomer"} guardada exitosamente`)

      if (seccion === "fundacion") {
        setNotasFundacion("")
      } else {
        setNotasChacomer("")
      }

      router.refresh()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error desconocido"
      setError(errorMessage)
      alert(`Error: ${errorMessage}`)
    } finally {
      setLoading(null)
    }
  }

  const renderItems = (items: InventoryItem[]) => {
    const educacionFinanciera = items.filter((i) => i.categoria === "educacion_financiera")
    const orientacionVocacional = items.filter((i) => i.categoria === "orientacion_vocacional")

    return (
      <div className="space-y-6">
        {educacionFinanciera.length > 0 && (
          <div>
            <h4 className="mb-3 text-lg font-semibold text-green-400 flex items-center gap-2">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              Educación Financiera
            </h4>
            <div className="space-y-2">
              {educacionFinanciera.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg bg-[#2a3347] p-3 border-l-4 border-green-500"
                >
                  <span className="text-gray-300">{item.nombre}</span>
                  <span className="font-semibold text-white">{item.stock_actual} Un</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {orientacionVocacional.length > 0 && (
          <div>
            <h4 className="mb-3 text-lg font-semibold text-blue-400 flex items-center gap-2">
              <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
              Orientación Vocacional
            </h4>
            <div className="space-y-2">
              {orientacionVocacional.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg bg-[#2a3347] p-3 border-l-4 border-blue-500"
                >
                  <span className="text-gray-300">{item.nombre}</span>
                  <span className="font-semibold text-white">{item.stock_actual} Un</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ClipboardCheck className="h-8 w-8 text-blue-500" />
        <div>
          <h1 className="text-3xl font-bold text-white">Control de Inventario</h1>
          <p className="text-gray-400 text-sm">Verifica las cantidades actuales y aprueba el inventario</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
        <p className="text-blue-400 text-sm">
          Al dar check de aprobado, se guardará la fecha actual y tu usuario como verificador. Esta información
          aparecerá en el dashboard principal de inventario.
        </p>
      </div>

      <Card className="border-gray-700 bg-[#1a1f2e]">
        <CardHeader>
          <CardTitle className="text-2xl text-white flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Inventario Fundación
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {renderItems(itemsFundacion)}

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Notas de Verificación</label>
            <Textarea
              value={notasFundacion}
              onChange={(e) => setNotasFundacion(e.target.value)}
              placeholder="Agregar notas u observaciones (opcional)"
              className="border-gray-600 bg-[#2a3347] text-white placeholder:text-gray-500"
              rows={3}
            />
          </div>

          <Button
            onClick={() => handleVerification("fundacion")}
            disabled={loading !== null}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            <Check className="mr-2 h-5 w-5" />
            {loading === "fundacion" ? "Guardando..." : "Aprobar Verificación Fundación"}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-gray-700 bg-[#1a1f2e]">
        <CardHeader>
          <CardTitle className="text-2xl text-white flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            Inventario Chacomer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {renderItems(itemsChacomer)}

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Notas de Verificación</label>
            <Textarea
              value={notasChacomer}
              onChange={(e) => setNotasChacomer(e.target.value)}
              placeholder="Agregar notas u observaciones (opcional)"
              className="border-gray-600 bg-[#2a3347] text-white placeholder:text-gray-500"
              rows={3}
            />
          </div>

          <Button
            onClick={() => handleVerification("chacomer")}
            disabled={loading !== null}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            <Check className="mr-2 h-5 w-5" />
            {loading === "chacomer" ? "Guardando..." : "Aprobar Verificación Chacomer"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
