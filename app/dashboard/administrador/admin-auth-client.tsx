"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, Users, Lock } from "lucide-react"

type User = {
  id: string
  nombre_completo: string
  email: string
  rol: string
}

export function AdminAuthClient({
  users,
  currentUserId,
  currentUserRole,
}: {
  users: User[]
  currentUserId: string
  currentUserRole: string
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const response = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (data.success) {
        setIsAuthenticated(true)
        setSuccess("Acceso de administrador verificado correctamente")
      } else {
        setError("Usuario o contraseña incorrectos")
      }
    } catch (err) {
      setError("Error al verificar credenciales")
    } finally {
      setLoading(false)
    }
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const response = await fetch("/api/admin/change-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, newRole }),
      })

      const data = await response.json()

      if (data.success) {
        setSuccess(`Rol actualizado correctamente para ${users.find((u) => u.id === userId)?.nombre_completo}`)
        window.location.reload()
      } else {
        setError(data.error || "Error al cambiar rol")
      }
    } catch (err) {
      setError("Error al actualizar rol")
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const response = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      })

      const data = await response.json()

      if (data.success) {
        setSuccess("Contraseña de administrador actualizada correctamente")
        setNewPassword("")
      } else {
        setError(data.error || "Error al cambiar contraseña")
      }
    } catch (err) {
      setError("Error al actualizar contraseña")
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#1a1f2e] p-4">
        <Card className="w-full max-w-md bg-[#2a3142] border-[#3d4558]">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-[#4a5568] rounded-full flex items-center justify-center mb-4">
              <Shield className="w-8 h-8 text-orange-500" />
            </div>
            <CardTitle className="text-2xl text-white">Panel de Administrador</CardTitle>
            <CardDescription className="text-gray-400">
              Ingresa las credenciales de administrador para continuar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-gray-300">
                  Usuario
                </Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-[#1a1f2e] border-[#3d4558] text-white"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300">
                  Contraseña
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-[#1a1f2e] border-[#3d4558] text-white"
                  required
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white" disabled={loading}>
                {loading ? "Verificando..." : "Acceder al Panel"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Panel de Administrador</h1>
          <p className="text-gray-400 mt-1">Gestiona roles y permisos de usuarios</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 rounded-lg border border-green-500">
          <Shield className="w-5 h-5 text-green-500" />
          <span className="text-green-500 font-medium">Admin Autenticado</span>
        </div>
      </div>

      {success && (
        <Alert className="bg-green-500/20 border-green-500 text-green-500">
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card className="bg-[#2a3142] border-[#3d4558]">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Cambiar Contraseña de Administrador
          </CardTitle>
          <CardDescription className="text-gray-400">
            Actualiza la contraseña de acceso al panel de administrador
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordChange} className="flex gap-4">
            <div className="flex-1">
              <Input
                type="password"
                placeholder="Nueva contraseña"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-[#1a1f2e] border-[#3d4558] text-white"
                required
                minLength={6}
              />
            </div>
            <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white" disabled={loading}>
              {loading ? "Actualizando..." : "Actualizar Contraseña"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-[#2a3142] border-[#3d4558]">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Users className="w-5 h-5" />
            Gestión de Roles de Usuarios
          </CardTitle>
          <CardDescription className="text-gray-400">
            Asigna roles y permisos a los usuarios del sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-4 bg-[#1a1f2e] rounded-lg border border-[#3d4558]"
              >
                <div className="flex-1">
                  <h3 className="text-white font-medium">{user.nombre_completo}</h3>
                  <p className="text-gray-400 text-sm">{user.email}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 text-sm">Rol actual:</span>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        user.rol === "administrador"
                          ? "bg-purple-500/20 text-purple-400 border border-purple-500"
                          : user.rol === "gestor"
                            ? "bg-blue-500/20 text-blue-400 border border-blue-500"
                            : "bg-gray-500/20 text-gray-400 border border-gray-500"
                      }`}
                    >
                      {user.rol === "administrador" ? "Administrador" : user.rol === "gestor" ? "Gestor" : "Usuario"}
                    </span>
                  </div>
                  {user.id !== currentUserId && (
                    <Select
                      value={user.rol}
                      onValueChange={(value) => handleRoleChange(user.id, value)}
                      disabled={loading}
                    >
                      <SelectTrigger className="w-[180px] bg-[#1a1f2e] border-[#3d4558] text-white">
                        <SelectValue placeholder="Cambiar rol" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#2a3142] border-[#3d4558]">
                        <SelectItem value="usuario" className="text-white hover:bg-[#3d4558]">
                          Usuario
                        </SelectItem>
                        <SelectItem value="gestor" className="text-white hover:bg-[#3d4558]">
                          Gestor
                        </SelectItem>
                        <SelectItem value="administrador" className="text-white hover:bg-[#3d4558]">
                          Administrador
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                  {user.id === currentUserId && <span className="text-gray-500 text-sm italic">(Tu usuario)</span>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
        <h3 className="text-blue-400 font-medium mb-2">Información sobre Roles</h3>
        <ul className="text-gray-300 text-sm space-y-1">
          <li>
            <strong>Usuario:</strong> Solo puede visualizar el inventario
          </li>
          <li>
            <strong>Gestor:</strong> Puede registrar movimientos y gestionar inventario
          </li>
          <li>
            <strong>Administrador:</strong> Control total del sistema y gestión de usuarios
          </li>
        </ul>
      </div>
    </div>
  )
}
