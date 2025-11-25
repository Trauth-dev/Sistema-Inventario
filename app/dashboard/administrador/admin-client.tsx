"use client"

import type React from "react"
import { useState } from "react"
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
import { Shield, Key, Users, Lock } from "lucide-react"
import { useRouter } from "next/navigation"
import type { UserRole } from "@/lib/types"

interface Profile {
  id: string
  nombre_completo: string
  email: string
  rol: UserRole
  created_at: string
}

interface AdminClientProps {
  users: Profile[]
  currentUserId: string
}

export function AdminClient({ users, currentUserId }: AdminClientProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [authError, setAuthError] = useState("")
  const [isAuthLoading, setIsAuthLoading] = useState(false)

  const [selectedUser, setSelectedUser] = useState<Profile | null>(null)
  const [newRole, setNewRole] = useState<UserRole>("usuario")
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false)
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false)
  const [newPassword, setNewPassword] = useState("")
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isChangingRole, setIsChangingRole] = useState(false)

  const router = useRouter()

  const handleAuthenticate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsAuthLoading(true)
    setAuthError("")

    try {
      // Verificar credenciales directamente
      if (username === "Admin" && password === "mato2402") {
        setIsAuthenticated(true)
        setAuthError("")
      } else {
        setAuthError("Usuario o contraseña incorrectos")
      }
    } catch (error) {
      setAuthError("Error al verificar credenciales")
    } finally {
      setIsAuthLoading(false)
    }
  }

  const handleChangeRole = async () => {
    if (!selectedUser) return
    setIsChangingRole(true)

    try {
      const response = await fetch("/api/admin/change-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUser.id,
          newRole: newRole,
        }),
      })

      if (!response.ok) throw new Error("Error al cambiar rol")

      router.refresh()
      setIsRoleDialogOpen(false)
      setSelectedUser(null)
    } catch (error) {
      alert("Error al cambiar rol del usuario")
    } finally {
      setIsChangingRole(false)
    }
  }

  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      alert("La contraseña debe tener al menos 6 caracteres")
      return
    }
    setIsChangingPassword(true)

    try {
      const response = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newPassword: newPassword,
        }),
      })

      if (!response.ok) throw new Error("Error al cambiar contraseña")

      alert("Contraseña actualizada correctamente")
      setIsChangePasswordOpen(false)
      setNewPassword("")
    } catch (error) {
      alert("Error al cambiar contraseña")
    } finally {
      setIsChangingPassword(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Card className="w-full max-w-md border-[#2a3347] bg-[#1f2937] p-8">
          <div className="mb-6 flex flex-col items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600/20">
              <Shield className="h-8 w-8 text-blue-400" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-white">Panel de Administrador</h1>
              <p className="text-sm text-gray-400 mt-2">Ingresa tus credenciales para continuar</p>
            </div>
          </div>

          <form onSubmit={handleAuthenticate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-gray-300">
                Usuario
              </Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="border-[#2a3347] bg-[#0f1419] text-white"
                placeholder="Admin"
                required
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-300">
                Contraseña
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-[#2a3347] bg-[#0f1419] text-white"
                placeholder="••••••••"
                required
              />
            </div>

            {authError && (
              <div className="rounded-md bg-red-500/10 border border-red-500/20 p-3">
                <p className="text-sm text-red-400">{authError}</p>
              </div>
            )}

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isAuthLoading}>
              {isAuthLoading ? "Verificando..." : "Ingresar"}
            </Button>
          </form>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Panel de Administrador</h1>
        <Dialog open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="bg-[#1f2937] border-[#2a3347]">
              <Key className="mr-2 h-4 w-4" />
              Cambiar Contraseña
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1f2937] border-[#2a3347]">
            <DialogHeader>
              <DialogTitle className="text-white">Cambiar Contraseña de Administrador</DialogTitle>
              <DialogDescription className="text-gray-400">
                Ingresa la nueva contraseña para el usuario Admin
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword" className="text-gray-300">
                  Nueva Contraseña
                </Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="border-[#2a3347] bg-[#0f1419] text-white"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setIsChangePasswordOpen(false)}
                  className="flex-1 bg-transparent"
                  disabled={isChangingPassword}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleChangePassword}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  disabled={isChangingPassword}
                >
                  {isChangingPassword ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-[#2a3347] bg-[#1f2937] p-6">
        <div className="flex items-center gap-3 mb-6">
          <Users className="h-5 w-5 text-blue-400" />
          <h2 className="text-xl font-semibold text-white">Gestión de Usuarios y Permisos</h2>
        </div>

        <div className="space-y-3">
          {users.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between rounded-lg border border-[#2a3347] bg-[#0f1419] p-4"
            >
              <div className="flex-1">
                <h3 className="font-medium text-white">{user.nombre_completo}</h3>
                <p className="text-sm text-gray-400">{user.email}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      user.rol === "administrador"
                        ? "bg-red-600/20 text-red-400"
                        : user.rol === "gestor"
                          ? "bg-blue-600/20 text-blue-400"
                          : "bg-gray-600/20 text-gray-400"
                    }`}
                  >
                    {user.rol === "administrador" ? "Administrador" : user.rol === "gestor" ? "Gestor" : "Usuario"}
                  </span>
                </div>
                {user.id !== currentUserId && (
                  <Dialog open={isRoleDialogOpen && selectedUser?.id === user.id} onOpenChange={setIsRoleDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedUser(user)
                          setNewRole(user.rol)
                          setIsRoleDialogOpen(true)
                        }}
                        className="bg-transparent border-[#2a3347]"
                      >
                        <Lock className="mr-2 h-3 w-3" />
                        Cambiar Rol
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-[#1f2937] border-[#2a3347]">
                      <DialogHeader>
                        <DialogTitle className="text-white">Cambiar Rol de Usuario</DialogTitle>
                        <DialogDescription className="text-gray-400">
                          Selecciona el nuevo rol para {selectedUser?.nombre_completo}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-gray-300">Rol</Label>
                          <Select value={newRole} onValueChange={(value: UserRole) => setNewRole(value)}>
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
                        <div className="rounded-md bg-blue-500/10 border border-blue-500/20 p-3">
                          <p className="text-xs text-blue-400">
                            <strong>Usuario:</strong> Solo visualización
                            <br />
                            <strong>Gestor:</strong> Puede registrar movimientos y gestionar artículos
                            <br />
                            <strong>Administrador:</strong> Acceso total al sistema
                          </p>
                        </div>
                        <div className="flex gap-3">
                          <Button
                            variant="outline"
                            onClick={() => setIsRoleDialogOpen(false)}
                            className="flex-1 bg-transparent"
                            disabled={isChangingRole}
                          >
                            Cancelar
                          </Button>
                          <Button
                            onClick={handleChangeRole}
                            className="flex-1 bg-blue-600 hover:bg-blue-700"
                            disabled={isChangingRole}
                          >
                            {isChangingRole ? "Guardando..." : "Guardar Cambio"}
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
