"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { History, Search, ArrowUpCircle, ArrowDownCircle, Filter } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"

interface HistorialClientProps {
  movimientos: any[]
}

export default function HistorialClient({ movimientos }: HistorialClientProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [tipoFiltro, setTipoFiltro] = useState<string>("todos")
  const [fechaDesde, setFechaDesde] = useState("")
  const [fechaHasta, setFechaHasta] = useState("")

  const filteredMovimientos = movimientos.filter((mov) => {
    const searchLower = searchTerm.toLowerCase()
    const matchSearch =
      searchTerm === "" ||
      mov.inventory_items?.nombre?.toLowerCase().includes(searchLower) ||
      mov.profiles?.nombre_completo?.toLowerCase().includes(searchLower) ||
      mov.motivo?.toLowerCase().includes(searchLower)

    const matchTipo = tipoFiltro === "todos" || mov.tipo_movimiento === tipoFiltro

    const fechaMov = new Date(mov.created_at)
    const matchFechaDesde = !fechaDesde || fechaMov >= new Date(fechaDesde)
    const matchFechaHasta = !fechaHasta || fechaMov <= new Date(fechaHasta + "T23:59:59")

    return matchSearch && matchTipo && matchFechaDesde && matchFechaHasta
  })

  const limpiarFiltros = () => {
    setSearchTerm("")
    setTipoFiltro("todos")
    setFechaDesde("")
    setFechaHasta("")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <History className="h-8 w-8 text-blue-500" />
        <h1 className="text-3xl font-bold text-white">Historial de Movimientos</h1>
      </div>

      <Card className="border-gray-700 bg-[#1a1f2e]">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-white">
            <Filter className="h-5 w-5" />
            Filtros de Búsqueda
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Buscar</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <Input
                type="text"
                placeholder="Buscar por artículo, usuario o motivo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border-gray-600 bg-[#2a3347] pl-10 text-white placeholder:text-gray-500"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Tipo de Movimiento</label>
              <Select value={tipoFiltro} onValueChange={setTipoFiltro}>
                <SelectTrigger className="border-gray-600 bg-[#2a3347] text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="entrada">Entrada</SelectItem>
                  <SelectItem value="salida">Salida</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Fecha Desde</label>
              <Input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                className="border-gray-600 bg-[#2a3347] text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Fecha Hasta</label>
              <Input
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
                className="border-gray-600 bg-[#2a3347] text-white"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-2">
            <p className="text-sm text-gray-400">
              Mostrando {filteredMovimientos.length} de {movimientos.length} movimientos
            </p>
            <Button
              onClick={limpiarFiltros}
              variant="outline"
              size="sm"
              className="border-gray-600 bg-[#2a3347] text-white hover:bg-[#323c52]"
            >
              Limpiar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-gray-700 bg-[#1a1f2e]">
        <CardContent className="p-0">
          <div className="rounded-lg border border-gray-700 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700 bg-[#2a3347] hover:bg-[#2a3347]">
                  <TableHead className="text-gray-300">Tipo</TableHead>
                  <TableHead className="text-gray-300">Artículo</TableHead>
                  <TableHead className="text-gray-300">Cantidad</TableHead>
                  <TableHead className="text-gray-300">Sección</TableHead>
                  <TableHead className="text-gray-300">Motivo</TableHead>
                  <TableHead className="text-gray-300">Usuario</TableHead>
                  <TableHead className="text-gray-300">Fecha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMovimientos.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                      No se encontraron movimientos con los filtros aplicados
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredMovimientos.map((mov) => (
                    <TableRow key={mov.id} className="border-gray-700">
                      <TableCell>
                        {mov.tipo_movimiento === "entrada" ? (
                          <div className="flex items-center gap-2 text-green-500">
                            <ArrowUpCircle className="h-5 w-5" />
                            <span className="font-medium">Entrada</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-red-500">
                            <ArrowDownCircle className="h-5 w-5" />
                            <span className="font-medium">Salida</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-gray-300">{mov.inventory_items?.nombre || "N/A"}</TableCell>
                      <TableCell className="text-white font-semibold">{mov.cantidad}</TableCell>
                      <TableCell className="text-gray-300">
                        {mov.inventory_items?.seccion === "fundacion" ? "Fundación" : "Chacomer"}
                      </TableCell>
                      <TableCell className="text-gray-300">{mov.motivo || "-"}</TableCell>
                      <TableCell className="text-gray-300">{mov.profiles?.nombre_completo || "N/A"}</TableCell>
                      <TableCell className="text-gray-300">
                        {new Date(mov.created_at).toLocaleString("es-ES")}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
