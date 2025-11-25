"use client"

import { createClient } from "@/lib/supabase/client"
import type { Profile, UserRole } from "@/lib/types"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Shield, UserCheck } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"

interface UsuariosClientProps {
  initialUsuarios: Profile[]
  currentUserId: string
}

export function UsuariosClient({ initialUsuarios, currentUserId }: UsuariosClientProps) {
  const [usuarios, setUsuarios] = useState<Profile[]>(initialUsuarios)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    if (userId === currentUserId) {
      alert("No puedes cambiar tu propio rol")
      return
    }

    const supabase = createClient()
    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ rol: newRole, updated_at: new Date().toISOString() })
        .eq("id", userId)

      if (error) throw error

      const { data: updatedUsuarios } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false })

      setUsuarios(updatedUsuarios || [])
      router.refresh()
    } catch (error: unknown) {
      alert(error instanceof Error ? error.message : "Error al actualizar rol")
    } finally {
      setIsLoading(false)
    }
  }

  const getRoleIcon = (rol: UserRole) => {
    switch (rol) {
      case "administrador":
        return <Shield className="h-5 w-5 text-red-400" />
      case "gestor":
        return <UserCheck className="h-5 w-5 text-blue-400" />
      default:
        return <User className="h-5 w-5 text-gray-400" />
    }
  }

  const getRoleLabel = (rol: UserRole) => {
    switch (rol) {
      case "administrador":
        return "Administrador"
      case "gestor":
        return "Gestor"
      default:
        return "Usuario"
    }
  }

  const getRoleBadgeColor = (rol: UserRole) => {
    switch (rol) {
      case "administrador":
        return "bg-red-600/20 text-red-400 border-red-600/30"
      case "gestor":
        return "bg-blue-600/20 text-blue-400 border-blue-600/30"
      default:
        return "bg-gray-600/20 text-gray-400 border-gray-600/30"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Gestión de Usuarios</h1>
        <div className="text-sm text-gray-400">Total: {usuarios.length} usuarios</div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {usuarios.map((usuario) => (
          <Card key={usuario.id} className="border-[#2a3347] bg-[#1f2937] p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2a3347]">
                  {getRoleIcon(usuario.rol)}
                </div>
                <div>
                  <h3 className="font-semibold text-white">{usuario.nombre_completo}</h3>
                  <p className="text-sm text-gray-400">{usuario.email}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${getRoleBadgeColor(
                  usuario.rol,
                )}`}
              >
                {getRoleIcon(usuario.rol)}
                {getRoleLabel(usuario.rol)}
              </span>
            </div>

            {usuario.id !== currentUserId && (
              <div className="space-y-2 pt-2">
                <label className="text-sm text-gray-400">Cambiar Rol:</label>
                <Select
                  value={usuario.rol}
                  onValueChange={(value: UserRole) => handleRoleChange(usuario.id, value)}
                  disabled={isLoading}
                >
                  <SelectTrigger className="border-[#2a3347] bg-[#0f1419] text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1f2937] border-[#2a3347]">
                    <SelectItem value="usuario">Usuario</SelectItem>
                    <SelectItem value="gestor">Gestor</SelectItem>
                    <SelectItem value="administrador">Administrador</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {usuario.id === currentUserId && (
              <div className="rounded-md bg-blue-600/10 border border-blue-600/20 px-3 py-2">
                <p className="text-xs text-blue-400">Tu cuenta actual</p>
              </div>
            )}

            <div className="text-xs text-gray-500">Registrado: {new Date(usuario.created_at).toLocaleDateString()}</div>
          </Card>
        ))}
      </div>

      {usuarios.length === 0 && (
        <Card className="border-[#2a3347] bg-[#1f2937] p-12">
          <div className="text-center">
            <p className="text-gray-400">No hay usuarios registrados.</p>
          </div>
        </Card>
      )}
    </div>
  )
}
