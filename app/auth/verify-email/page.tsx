import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Mail } from "lucide-react"
import Link from "next/link"

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#1a1f2e] p-4">
      <div className="w-full max-w-md">
        <Card className="border-[#2a3347] bg-[#1f2937]">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-600/20">
              <Mail className="h-8 w-8 text-blue-400" />
            </div>
            <CardTitle className="text-2xl font-bold text-white">Verifica tu correo</CardTitle>
            <CardDescription className="text-gray-400">Te hemos enviado un enlace de verificación</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-sm text-gray-300">
              Revisa tu bandeja de entrada y haz clic en el enlace que te enviamos para activar tu cuenta.
            </p>
            <p className="text-center text-xs text-gray-500">Si no ves el correo, revisa tu carpeta de spam.</p>
            <div className="text-center">
              <Link href="/auth/login" className="text-sm text-blue-400 hover:text-blue-300">
                Volver al inicio de sesión
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
