"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import type { InventoryItem } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Textarea } from "@/components/ui/textarea"

interface ArticulosClientProps {
  initialItems: InventoryItem[]
  userId: string
}

export function ArticulosClient({ initialItems, userId }: ArticulosClientProps) {
  const [items, setItems] = useState<InventoryItem[]>(initialItems)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    categoria: "educacion_financiera",
    tipo: "guia_didactica",
    seccion: "fundacion",
    stock_actual: 0,
    stock_minimo: 0,
  })

  const resetForm = () => {
    setFormData({
      nombre: "",
      descripcion: "",
      categoria: "educacion_financiera",
      tipo: "guia_didactica",
      seccion: "fundacion",
      stock_actual: 0,
      stock_minimo: 0,
    })
    setEditingItem(null)
    setError(null)
  }

  const handleOpenDialog = (item?: InventoryItem) => {
    if (item) {
      setEditingItem(item)
      setFormData({
        nombre: item.nombre,
        descripcion: item.descripcion || "",
        categoria: item.categoria,
        tipo: item.tipo,
        seccion: item.seccion,
        stock_actual: item.stock_actual,
        stock_minimo: item.stock_minimo,
      })
    } else {
      resetForm()
    }
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    resetForm()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      if (editingItem) {
        const { error } = await supabase
          .from("inventory_items")
          .update({
            ...formData,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingItem.id)

        if (error) throw error
      } else {
        const { error } = await supabase.from("inventory_items").insert({
          ...formData,
          created_by: userId,
        })

        if (error) throw error
      }

      const { data: updatedItems } = await supabase.from("inventory_items").select("*").order("nombre")

      setItems(updatedItems || [])
      handleCloseDialog()
      router.refresh()
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Error al guardar")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este artículo?")) return

    const supabase = createClient()
    setIsLoading(true)

    try {
      const { error } = await supabase.from("inventory_items").delete().eq("id", id)

      if (error) throw error

      const { data: updatedItems } = await supabase.from("inventory_items").select("*").order("nombre")

      setItems(updatedItems || [])
      router.refresh()
    } catch (error: unknown) {
      alert(error instanceof Error ? error.message : "Error al eliminar")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Gestión de Artículos</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Artículo
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1f2937] border-[#2a3347] max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-white">{editingItem ? "Editar Artículo" : "Nuevo Artículo"}</DialogTitle>
              <DialogDescription className="text-gray-400">
                {editingItem ? "Modifica los datos del artículo" : "Completa la información del nuevo artículo"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre" className="text-gray-300">
                  Nombre del Artículo
                </Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="border-[#2a3347] bg-[#0f1419] text-white"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="descripcion" className="text-gray-300">
                  Descripción
                </Label>
                <Textarea
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  className="border-[#2a3347] bg-[#0f1419] text-white"
                  rows={3}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="categoria" className="text-gray-300">
                    Categoría
                  </Label>
                  <Select
                    value={formData.categoria}
                    onValueChange={(value) => setFormData({ ...formData, categoria: value as any })}
                  >
                    <SelectTrigger className="border-[#2a3347] bg-[#0f1419] text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1f2937] border-[#2a3347]">
                      <SelectItem value="educacion_financiera">Educación Financiera</SelectItem>
                      <SelectItem value="orientacion_vocacional">Orientación Vocacional</SelectItem>
                      <SelectItem value="otros">Otros</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tipo" className="text-gray-300">
                    Tipo
                  </Label>
                  <Select
                    value={formData.tipo}
                    onValueChange={(value) => setFormData({ ...formData, tipo: value as any })}
                  >
                    <SelectTrigger className="border-[#2a3347] bg-[#0f1419] text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1f2937] border-[#2a3347]">
                      <SelectItem value="guia_didactica">Guía Didáctica</SelectItem>
                      <SelectItem value="manual_alumno">Manual Alumno</SelectItem>
                      <SelectItem value="libro_especial">Libro Especial</SelectItem>
                      <SelectItem value="otro">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="seccion" className="text-gray-300">
                  Sección
                </Label>
                <Select
                  value={formData.seccion}
                  onValueChange={(value) => setFormData({ ...formData, seccion: value as any })}
                >
                  <SelectTrigger className="border-[#2a3347] bg-[#0f1419] text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1f2937] border-[#2a3347]">
                    <SelectItem value="fundacion">Fundación</SelectItem>
                    <SelectItem value="chacomer">Chacomer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="stock_actual" className="text-gray-300">
                    Stock Actual
                  </Label>
                  <Input
                    id="stock_actual"
                    type="number"
                    value={formData.stock_actual}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        stock_actual: Number.parseInt(e.target.value) || 0,
                      })
                    }
                    className="border-[#2a3347] bg-[#0f1419] text-white"
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stock_minimo" className="text-gray-300">
                    Stock Mínimo
                  </Label>
                  <Input
                    id="stock_minimo"
                    type="number"
                    value={formData.stock_minimo}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        stock_minimo: Number.parseInt(e.target.value) || 0,
                      })
                    }
                    className="border-[#2a3347] bg-[#0f1419] text-white"
                    min="0"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-md bg-red-500/10 border border-red-500/20 p-3">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseDialog}
                  className="flex-1 bg-transparent"
                  disabled={isLoading}
                >
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
                  {isLoading ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id} className="border-[#2a3347] bg-[#1f2937] p-6 space-y-4">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-white">{item.nombre}</h3>
              {item.descripcion && <p className="text-sm text-gray-400">{item.descripcion}</p>}
            </div>

            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Categoría:</span>
                <span className="text-white">
                  {item.categoria === "educacion_financiera"
                    ? "Educación Financiera"
                    : item.categoria === "orientacion_vocacional"
                      ? "Orientación Vocacional"
                      : "Otros"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Tipo:</span>
                <span className="text-white">
                  {item.tipo === "guia_didactica"
                    ? "Guía Didáctica"
                    : item.tipo === "manual_alumno"
                      ? "Manual Alumno"
                      : item.tipo === "libro_especial"
                        ? "Libro Especial"
                        : "Otro"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Sección:</span>
                <span className="text-white capitalize">{item.seccion}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Stock:</span>
                <span
                  className={`font-semibold ${
                    item.stock_actual <= item.stock_minimo ? "text-red-400" : "text-green-400"
                  }`}
                >
                  {item.stock_actual} unidades
                </span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button onClick={() => handleOpenDialog(item)} variant="outline" size="sm" className="flex-1">
                <Pencil className="mr-2 h-4 w-4" />
                Editar
              </Button>
              <Button onClick={() => handleDelete(item.id)} variant="destructive" size="sm" disabled={isLoading}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {items.length === 0 && (
        <Card className="border-[#2a3347] bg-[#1f2937] p-12">
          <div className="text-center">
            <p className="text-gray-400">
              No hay artículos registrados. Haz clic en "Nuevo Artículo" para agregar uno.
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}
