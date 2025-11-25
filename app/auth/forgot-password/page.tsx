"use client"

import type React from "react"

import { resetPassword } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useState } from "react"

export default function ForgotPasswordPage() {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const formData = new FormData(e.currentTarget)
      const result = await resetPassword(formData)
      if (result?.error) {
        setError(result.error)
      } else {
        setSuccess(true)
      }
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Error al enviar el correo")
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#1a1f2e] p-4">
        <div className="w-full max-w-md">
          <Card className="border-[#2a3347] bg-[#1f2937]">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold text-white">Correo Enviado</CardTitle>
              <CardDescription className="text-gray-400">
                Revisa tu correo para restablecer tu contraseña
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-300 mb-4">
                Te hemos enviado un enlace para restablecer tu contraseña. Por favor, revisa tu bandeja de entrada.
              </p>
              <Link href="/auth/login" className="text-sm text-blue-400 hover:text-blue-300">
                Volver al inicio de sesión
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#1a1f2e] p-4">
      <div className="w-full max-w-md">
        <Card className="border-[#2a3347] bg-[#1f2937]">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-white">¿Olvidaste tu contraseña?</CardTitle>
            <CardDescription className="text-gray-400">
              Ingresa tu correo para recibir un enlace de recuperación
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleResetPassword} className="space-y-4">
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
              {error && (
                <div className="rounded-md bg-red-500/10 border border-red-500/20 p-3">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
                {isLoading ? "Enviando..." : "Enviar Enlace"}
              </Button>
              <div className="text-center text-sm text-gray-400">
                <Link href="/auth/login" className="text-blue-400 hover:text-blue-300">
                  Volver al inicio de sesión
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
