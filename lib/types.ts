export type UserRole = "administrador" | "gestor" | "usuario"

export interface Profile {
  id: string
  email: string
  nombre_completo: string
  rol: UserRole
  created_at: string
  updated_at: string
}

export interface InventoryItem {
  id: string
  nombre: string
  descripcion: string | null
  categoria: "educacion_financiera" | "orientacion_vocacional" | "otros"
  tipo: "guia_didactica" | "manual_alumno" | "libro_especial" | "otro"
  seccion: "fundacion" | "chacomer"
  stock_actual: number
  stock_minimo: number
  created_at: string
  updated_at: string
  created_by: string | null
}

export interface InventoryMovement {
  id: string
  item_id: string
  tipo_movimiento: "entrada" | "salida"
  cantidad: number
  motivo: string | null
  responsable_id: string
  created_at: string
}

export interface InventoryVerification {
  id: string
  seccion: "fundacion" | "chacomer"
  fecha_verificacion: string
  verificado_por: string
  notas: string | null
  created_at: string
}

export interface AdminConfig {
  id: string
  password_hash: string
  updated_at: string
  updated_by: string | null
}

export interface VerificationInfo {
  fecha_verificacion: string
  verificado_por_nombre: string
}
