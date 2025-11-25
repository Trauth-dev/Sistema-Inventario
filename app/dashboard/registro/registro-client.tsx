"use client"

import type React from "react"
import { createClient } from "@/lib/supabase/client"
import type { InventoryItem, UserRole } from "@/lib/types"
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
import { ArrowDownCircle, ArrowUpCircle, Plus, Package } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

interface Movement {
  id: string
  item_id: string
  tipo_movimiento: "entrada" | "salida"
  cantidad: number
  motivo: string | null
  responsable_id: string
  created_at: string
  item: { nombre: string }
  responsable: { nombre_completo: string }
}

interface RegistroClientProps {
  initialItems: InventoryItem[]
  initialMovements: Movement[]
  userId: string
  userRole: UserRole
}

export function RegistroClient({ initialItems, initialMovements, userId, userRole }: RegistroClientProps) {
  const [items, setItems] = useState<InventoryItem[]>(initialItems)
  const [movements, setMovements] = useState<Movement[]>(initialMovements)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isNewItemDialogOpen, setIsNewItemDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const [formData, setFormData] = useState({
    item_id: "",
    tipo_movimiento: "entrada" as "entrada" | "salida",
    cantidad: 1,
    motivo: "",
  })

  const [newItemData, setNewItemData] = useState({
    nombre: "",
    categoria: "guia_didactica" as string,
    programa: "educacion_financiera" as string,
    seccion: "fundacion" as string,
    cantidad: 1,
  })

  const canCreateMovement = userRole === "administrador" || userRole === "gestor"

  const selectedItem = items.find((i) => i.id === formData.item_id)

  const resetForm = () => {
    setFormData({
      item_id: "",
      tipo_movimiento: "entrada",
      cantidad: 1,
      motivo: "",
    })
  }

  const resetNewItemForm = () => {
    setNewItemData({
      nombre: "",
      categoria: "guia_didactica",
      programa: "educacion_financiera",
      seccion: "fundacion",
      cantidad: 1,
    })
  }

  const handleOpenDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    resetForm()
  }

  const handleOpenNewItemDialog = () => {
    resetNewItemForm()
    setIsNewItemDialogOpen(true)
  }

  const handleCloseNewItemDialog = () => {
    setIsNewItemDialogOpen(false)
    resetNewItemForm()
  }

  const handleCreateNewItem = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)

    if (!newItemData.nombre.trim()) {
      toast.error("El nombre del artículo es requerido")
      setIsLoading(false)
      return
    }

    try {
      const { data: newItem, error: itemError } = await supabase
        .from("inventory_items")
        .insert({
          nombre: newItemData.nombre,
          categoria: newItemData.categoria,
          programa: newItemData.programa,
          seccion: newItemData.seccion,
          stock_actual: newItemData.cantidad,
          stock_minimo: 10,
        })
        .select()
        .single()

      if (itemError) throw itemError

      const { error: movementError } = await supabase.from("inventory_movements").insert({
        item_id: newItem.id,
        tipo_movimiento: "entrada",
        cantidad: newItemData.cantidad,
        motivo: "Carga inicial de artículo",
        responsable_id: userId,
      })

      if (movementError) throw movementError

      const { data: updatedItems } = await supabase.from("inventory_items").select("*").order("nombre")

      const { data: updatedMovements } = await supabase
        .from("inventory_movements")
        .select(`
          *,
          item:inventory_items(nombre),
          responsable:profiles(nombre_completo)
        `)
        .order("created_at", { ascending: false })
        .limit(50)

      setItems(updatedItems || [])
      setMovements(updatedMovements || [])
      handleCloseNewItemDialog()
      toast.success(`Artículo "${newItemData.nombre}" creado exitosamente`, {
        description: `Stock inicial: ${newItemData.cantidad} unidades`,
      })
      router.refresh()
    } catch (error: unknown) {
      toast.error("Error al crear artículo", {
        description: error instanceof Error ? error.message : "Ocurrió un error inesperado",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)

    if (!formData.item_id) {
      toast.error("Selecciona un artículo")
      setIsLoading(false)
      return
    }

    if (formData.cantidad <= 0) {
      toast.error("La cantidad debe ser mayor a 0")
      setIsLoading(false)
      return
    }

    if (formData.tipo_movimiento === "salida") {
      const item = items.find((i) => i.id === formData.item_id)
      if (item && item.stock_actual < formData.cantidad) {
        toast.warning("Stock insuficiente", {
          description: `Disponible: ${item.stock_actual} unidades`,
        })
        setIsLoading(false)
        return
      }
    }

    try {
      const { error } = await supabase.from("inventory_movements").insert({
        item_id: formData.item_id,
        tipo_movimiento: formData.tipo_movimiento,
        cantidad: formData.cantidad,
        motivo: formData.motivo || null,
        responsable_id: userId,
      })

      if (error) throw error

      const { data: updatedMovements } = await supabase
        .from("inventory_movements")
        .select(`
          *,
          item:inventory_items(nombre),
          responsable:profiles(nombre_completo)
        `)
        .order("created_at", { ascending: false })
        .limit(50)

      setMovements(updatedMovements || [])
      handleCloseDialog()

      const item = items.find((i) => i.id === formData.item_id)
      toast.success(`${formData.tipo_movimiento === "entrada" ? "Entrada" : "Salida"} registrada`, {
        description: `${item?.nombre}: ${formData.cantidad} unidades`,
      })
      router.refresh()
    } catch (error: unknown) {
      toast.error("Error al registrar movimiento", {
        description: error instanceof Error ? error.message : "Ocurrió un error inesperado",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Registro de Entrada/Salida</h1>
        {canCreateMovement && (
          <div className="flex gap-3">
            <Dialog open={isNewItemDialogOpen} onOpenChange={setIsNewItemDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={handleOpenNewItemDialog} variant="outline" className="bg-[#1f2937] border-[#2a3347]">
                  <Package className="mr-2 h-4 w-4" />
                  Agregar Artículo
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-[#1f2937] border-[#2a3347]">
                <DialogHeader>
                  <DialogTitle className="text-white">Agregar Nuevo Artículo</DialogTitle>
                  <DialogDescription className="text-gray-400">
                    Crea un nuevo artículo en el inventario con su cantidad inicial
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateNewItem} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombre" className="text-gray-300">
                      Nombre del Artículo
                    </Label>
                    <Input
                      id="nombre"
                      type="text"
                      value={newItemData.nombre}
                      onChange={(e) => setNewItemData({ ...newItemData, nombre: e.target.value })}
                      className="border-[#2a3347] bg-[#0f1419] text-white"
                      placeholder="Ej: Manual Alumno EF"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="programa" className="text-gray-300">
                        Programa
                      </Label>
                      <Select
                        value={newItemData.programa}
                        onValueChange={(value) => setNewItemData({ ...newItemData, programa: value })}
                      >
                        <SelectTrigger className="border-[#2a3347] bg-[#0f1419] text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#1f2937] border-[#2a3347]">
                          <SelectItem value="educacion_financiera">Educación Financiera</SelectItem>
                          <SelectItem value="orientacion_vocacional">Orientación Vocacional</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="seccion" className="text-gray-300">
                        Sección
                      </Label>
                      <Select
                        value={newItemData.seccion}
                        onValueChange={(value) => setNewItemData({ ...newItemData, seccion: value })}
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
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="categoria" className="text-gray-300">
                      Categoría
                    </Label>
                    <Select
                      value={newItemData.categoria}
                      onValueChange={(value) => setNewItemData({ ...newItemData, categoria: value })}
                    >
                      <SelectTrigger className="border-[#2a3347] bg-[#0f1419] text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1f2937] border-[#2a3347]">
                        <SelectItem value="guia_didactica">Guía Didáctica</SelectItem>
                        <SelectItem value="manual_alumno">Manual Alumno</SelectItem>
                        <SelectItem value="libro_fin_mes">Libro Cómo Llego a Fin de Mes</SelectItem>
                        <SelectItem value="manual_venta">Manual de Venta</SelectItem>
                        <SelectItem value="otro">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cantidad_inicial" className="text-gray-300">
                      Cantidad Inicial
                    </Label>
                    <Input
                      id="cantidad_inicial"
                      type="number"
                      value={newItemData.cantidad}
                      onChange={(e) =>
                        setNewItemData({
                          ...newItemData,
                          cantidad: Number.parseInt(e.target.value) || 1,
                        })
                      }
                      className="border-[#2a3347] bg-[#0f1419] text-white"
                      min="0"
                      required
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCloseNewItemDialog}
                      className="flex-1 bg-transparent"
                      disabled={isLoading}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
                      {isLoading ? "Creando..." : "Crear Artículo"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={handleOpenDialog} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Movimiento
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-[#1f2937] border-[#2a3347]">
                <DialogHeader>
                  <DialogTitle className="text-white">Registrar Movimiento</DialogTitle>
                  <DialogDescription className="text-gray-400">
                    Registra una entrada o salida de inventario
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="item" className="text-gray-300">
                      Artículo
                    </Label>
                    <Select
                      value={formData.item_id}
                      onValueChange={(value) => setFormData({ ...formData, item_id: value })}
                    >
                      <SelectTrigger className="border-[#2a3347] bg-[#0f1419] text-white">
                        <SelectValue placeholder="Selecciona un artículo" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1f2937] border-[#2a3347]">
                        {items.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.nombre} (Stock: {item.stock_actual})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedItem && (
                    <Card className="border-blue-600/20 bg-blue-600/10 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">Stock Actual:</span>
                        <span className="text-lg font-bold text-blue-400">{selectedItem.stock_actual} unidades</span>
                      </div>
                    </Card>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="tipo" className="text-gray-300">
                      Tipo de Movimiento
                    </Label>
                    <Select
                      value={formData.tipo_movimiento}
                      onValueChange={(value: "entrada" | "salida") =>
                        setFormData({ ...formData, tipo_movimiento: value })
                      }
                    >
                      <SelectTrigger className="border-[#2a3347] bg-[#0f1419] text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1f2937] border-[#2a3347]">
                        <SelectItem value="entrada">Entrada</SelectItem>
                        <SelectItem value="salida">Salida</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cantidad" className="text-gray-300">
                      Cantidad
                    </Label>
                    <Input
                      id="cantidad"
                      type="number"
                      value={formData.cantidad}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          cantidad: Number.parseInt(e.target.value) || 1,
                        })
                      }
                      className="border-[#2a3347] bg-[#0f1419] text-white"
                      min="1"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="motivo" className="text-gray-300">
                      Motivo (opcional)
                    </Label>
                    <Textarea
                      id="motivo"
                      value={formData.motivo}
                      onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                      className="border-[#2a3347] bg-[#0f1419] text-white"
                      rows={3}
                      placeholder="Descripción del movimiento..."
                    />
                  </div>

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
                      {isLoading ? "Registrando..." : "Registrar"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      {!canCreateMovement && (
        <Card className="border-[#2a3347] bg-blue-600/10 border-blue-600/20 p-4">
          <p className="text-sm text-blue-400">Solo los administradores y gestores pueden registrar movimientos.</p>
        </Card>
      )}

      <div className="space-y-4">
        {movements.map((movement) => (
          <Card key={movement.id} className="border-[#2a3347] bg-[#1f2937] p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${
                    movement.tipo_movimiento === "entrada" ? "bg-green-600/20" : "bg-red-600/20"
                  }`}
                >
                  {movement.tipo_movimiento === "entrada" ? (
                    <ArrowDownCircle className="h-6 w-6 text-green-400" />
                  ) : (
                    <ArrowUpCircle className="h-6 w-6 text-red-400" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-white">{movement.item.nombre}</h3>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        movement.tipo_movimiento === "entrada"
                          ? "bg-green-600/20 text-green-400"
                          : "bg-red-600/20 text-red-400"
                      }`}
                    >
                      {movement.tipo_movimiento === "entrada" ? "Entrada" : "Salida"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                    <div>
                      <span className="font-medium">Cantidad:</span>{" "}
                      <span className="text-white">{movement.cantidad} unidades</span>
                    </div>
                    <div>
                      <span className="font-medium">Responsable:</span>{" "}
                      <span className="text-white">{movement.responsable.nombre_completo}</span>
                    </div>
                    <div>
                      <span className="font-medium">Fecha:</span>{" "}
                      <span className="text-white">
                        {new Date(movement.created_at).toLocaleString("es", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                  </div>
                  {movement.motivo && (
                    <p className="text-sm text-gray-400 mt-2">
                      <span className="font-medium">Motivo:</span> {movement.motivo}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {movements.length === 0 && (
        <Card className="border-[#2a3347] bg-[#1f2937] p-12">
          <div className="text-center">
            <p className="text-gray-400">
              No hay movimientos registrados.
              {canCreateMovement && ' Haz clic en "Nuevo Movimiento" para registrar uno.'}
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}
