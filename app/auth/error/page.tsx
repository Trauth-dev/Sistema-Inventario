import Link from "next/link"

export default function AuthErrorPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0f1419]">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-[#1a1f2e] p-8 shadow-xl">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Error de Autenticación</h1>
          <p className="mt-4 text-gray-300">
            Hubo un problema al verificar tu correo electrónico o restablecer tu contraseña.
          </p>
          <p className="mt-2 text-sm text-gray-400">Por favor, intenta nuevamente o contacta con el administrador.</p>
        </div>

        <div className="mt-8">
          <Link
            href="/auth/login"
            className="block w-full rounded-md bg-blue-600 px-4 py-3 text-center text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Volver al Login
          </Link>
        </div>
      </div>
    </div>
  )
}
