"use client"

import type { InventoryItem } from "@/lib/types"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { AlertCircle, Package, TrendingDown, TrendingUp } from "lucide-react"
import { useState, useMemo } from "react"

interface StockClientProps {
  initialItems: InventoryItem[]
}

export function StockClient({ initialItems }: StockClientProps) {
  const [items] = useState<InventoryItem[]>(initialItems)
  const [searchTerm, setSearchTerm] = useState("")

  const filteredItems = useMemo(() => {
    return items.filter((item) => item.nombre.toLowerCase().includes(searchTerm.toLowerCase()))
  }, [items, searchTerm])

  const stockStats = useMemo(() => {
    const totalItems = items.length
    const lowStock = items.filter((item) => item.stock_actual <= item.stock_minimo && item.stock_minimo > 0).length
    const outOfStock = items.filter((item) => item.stock_actual === 0).length
    const totalStock = items.reduce((sum, item) => sum + item.stock_actual, 0)

    return { totalItems, lowStock, outOfStock, totalStock }
  }, [items])

  const getStockStatus = (item: InventoryItem) => {
    if (item.stock_actual === 0) {
      return { status: "Sin stock", color: "text-red-400", icon: AlertCircle }
    }
    if (item.stock_actual <= item.stock_minimo && item.stock_minimo > 0) {
      return { status: "Stock bajo", color: "text-yellow-400", icon: TrendingDown }
    }
    return { status: "Stock normal", color: "text-green-400", icon: TrendingUp }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Control de Stock</h1>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-[#2a3347] bg-[#1f2937] p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600/20">
              <Package className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Artículos</p>
              <p className="text-2xl font-bold text-white">{stockStats.totalItems}</p>
            </div>
          </div>
        </Card>

        <Card className="border-[#2a3347] bg-[#1f2937] p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600/20">
              <TrendingUp className="h-6 w-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Unidades</p>
              <p className="text-2xl font-bold text-white">{stockStats.totalStock}</p>
            </div>
          </div>
        </Card>

        <Card className="border-[#2a3347] bg-[#1f2937] p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-600/20">
              <TrendingDown className="h-6 w-6 text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Stock Bajo</p>
              <p className="text-2xl font-bold text-white">{stockStats.lowStock}</p>
            </div>
          </div>
        </Card>

        <Card className="border-[#2a3347] bg-[#1f2937] p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600/20">
              <AlertCircle className="h-6 w-6 text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Sin Stock</p>
              <p className="text-2xl font-bold text-white">{stockStats.outOfStock}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <Input
          placeholder="Buscar artículos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md border-[#2a3347] bg-[#1f2937] text-white placeholder:text-gray-500"
        />
      </div>

      {/* Items List */}
      <div className="space-y-3">
        {filteredItems.map((item) => {
          const stockStatus = getStockStatus(item)
          const StatusIcon = stockStatus.icon

          return (
            <Card key={item.id} className="border-[#2a3347] bg-[#1f2937] p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2a3347]">
                    <Package className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white">{item.nombre}</h3>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-400 mt-1">
                      <span>
                        {item.categoria === "educacion_financiera"
                          ? "Educación Financiera"
                          : item.categoria === "orientacion_vocacional"
                            ? "Orientación Vocacional"
                            : "Otros"}
                      </span>
                      <span>•</span>
                      <span className="capitalize">{item.seccion}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm text-gray-400">Stock Actual</p>
                    <p className="text-2xl font-bold text-white">{item.stock_actual}</p>
                  </div>

                  {item.stock_minimo > 0 && (
                    <div className="text-right">
                      <p className="text-sm text-gray-400">Stock Mínimo</p>
                      <p className="text-lg font-semibold text-gray-300">{item.stock_minimo}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <StatusIcon className={`h-5 w-5 ${stockStatus.color}`} />
                    <span className={`text-sm font-medium ${stockStatus.color}`}>{stockStatus.status}</span>
                  </div>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {filteredItems.length === 0 && (
        <Card className="border-[#2a3347] bg-[#1f2937] p-12">
          <div className="text-center">
            <p className="text-gray-400">
              {searchTerm ? "No se encontraron artículos con ese nombre." : "No hay artículos en el inventario."}
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}
