"use client"

import type React from "react"

import { signIn } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useState } from "react"

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const formData = new FormData(e.currentTarget)
      const result = await signIn(formData)
      if (result?.error) {
        setError(result.error)
        setIsLoading(false)
      }
      // Si no hay error, la redirección se maneja en el server action
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Error al iniciar sesión")
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#1a1f2e] p-4">
      <div className="w-full max-w-md">
        <Card className="border-[#2a3347] bg-[#1f2937]">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-white">INVENTARIO</CardTitle>
            <CardDescription className="text-gray-400">
              Ingresa tus credenciales para acceder al sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300">
                  Correo Electrónico
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  required
                  className="border-[#2a3347] bg-[#0f1419] text-white placeholder:text-gray-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300">
                  Contraseña
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="border-[#2a3347] bg-[#0f1419] text-white placeholder:text-gray-500"
                />
              </div>
              {error && (
                <div className="rounded-md bg-red-500/10 border border-red-500/20 p-3">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
                {isLoading ? "Iniciando sesión..." : "Iniciar Sesión"}
              </Button>
              <div className="text-center space-y-2">
                <Link href="/auth/forgot-password" className="text-sm text-blue-400 hover:text-blue-300 block">
                  ¿Olvidaste tu contraseña?
                </Link>
                <div className="text-sm text-gray-400">
                  ¿No tienes cuenta?{" "}
                  <Link href="/auth/register" className="text-blue-400 hover:text-blue-300">
                    Regístrate
                  </Link>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
