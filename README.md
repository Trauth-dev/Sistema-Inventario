# Sistema de Gestión de Inventario

Sistema completo de gestión de inventario educativo desarrollado con Next.js 16 y Supabase, diseñado para administrar materiales de programas educativos con control de stock, movimientos y verificaciones.

## 📋 Descripción

Aplicación web full-stack para la gestión integral de inventario de materiales educativos. Permite el control de stock en múltiples ubicaciones, registro de movimientos (entradas/salidas), sistema de verificaciones periódicas y gestión de usuarios con diferentes niveles de permisos.

## ✨ Características Principales

### Gestión de Inventario
- **Visualización en tiempo real** del stock disponible en dos ubicaciones (Fundación y Chacomer)
- **Múltiples programas educativos**: Educación Financiera y Orientación Vocacional
- **Alertas automáticas** de stock bajo
- **Última verificación registrada** con fecha y usuario

### Control de Movimientos
- **Registro de entradas**: Agregar nuevos artículos o aumentar stock existente
- **Registro de salidas**: Control de salida con verificación de stock disponible
- **Historial completo**: Trazabilidad de todos los movimientos con fecha, usuario y cantidades
- **Validación de permisos**: Restricción de accesos según rol del usuario

### Sistema de Verificaciones
- **Control periódico** del inventario físico vs sistema
- **Registro de verificaciones** con fecha y usuario responsable
- Solo accesible para administradores y gestores

### Gestión de Usuarios
- **Sistema de roles**: Usuario, Gestor y Administrador
- **Panel de administración**: Gestión de permisos y roles
- **Autenticación segura** con verificación de email
- **Recuperación de contraseña**

## 🛠️ Tecnologías

- **Frontend**: Next.js 16 (App Router), React, TypeScript
- **Estilos**: Tailwind CSS v3
- **Backend**: Next.js API Routes, Server Actions
- **Base de datos**: PostgreSQL (Supabase)
- **Autenticación**: Supabase Auth
- **Seguridad**: Row Level Security (RLS)

## 🚀 Demo en Vivo

**Credenciales de Prueba:**
- **Email**: trauthdemo@gmail.com
- **Contraseña**: demo123

## 📦 Instalación Local

### Prerrequisitos
- Node.js 18+ o Bun
- Cuenta de Supabase

### Pasos de Instalación

1. **Clonar el repositorio**
\`\`\`bash
git clone [tu-repositorio]
cd inventario-system
\`\`\`

2. **Instalar dependencias**
\`\`\`bash
npm install
# o
bun install
\`\`\`

3. **Configurar variables de entorno**

Crea un archivo `.env.local` con las siguientes variables:

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=tu_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
\`\`\`

4. **Configurar la base de datos**

Ejecuta los scripts SQL en tu proyecto de Supabase en el siguiente orden:

\`\`\`bash
# 1. Configuración completa del sistema
scripts/010_safe_complete_setup.sql

# 2. Crear tu usuario administrador (opcional)
scripts/011_make_me_admin.sql
# (Edita el email en el script antes de ejecutar)
\`\`\`

5. **Ejecutar el proyecto**
\`\`\`bash
npm run dev
# o
bun dev
\`\`\`

La aplicación estará disponible en `http://localhost:3000`

## 📁 Estructura del Proyecto

\`\`\`
├── app/
│   ├── auth/              # Páginas de autenticación
│   ├── dashboard/         # Panel principal y secciones
│   │   ├── articulos/     # Gestión de artículos
│   │   ├── administrador/ # Panel de administración
│   │   ├── control/       # Verificaciones de inventario
│   │   ├── historial/     # Historial de movimientos
│   │   ├── registro/      # Entrada y salida de stock
│   │   ├── stock/         # Vista general del stock
│   │   └── usuarios/      # Gestión de usuarios
│   └── api/               # API Routes
├── components/            # Componentes reutilizables
│   ├── ui/               # Componentes de interfaz
│   └── sidebar.tsx       # Navegación principal
├── lib/
│   ├── actions/          # Server Actions
│   ├── supabase/         # Clientes de Supabase
│   └── types.ts          # Definiciones de TypeScript
└── scripts/              # Scripts SQL para la base de datos
\`\`\`

## 🔐 Roles y Permisos

### Usuario
- Ver inventario y stock disponible
- Consultar historial de movimientos

### Gestor
- Todos los permisos de Usuario
- Registrar entradas y salidas
- Realizar verificaciones de inventario
- Agregar nuevos artículos

### Administrador
- Todos los permisos de Gestor
- Gestionar usuarios y asignar roles
- Acceso al panel de administración
- Ver y modificar toda la información

## 📊 Funcionalidades Detalladas

### Dashboard Principal
- Vista general de todos los materiales disponibles
- Organización por programa educativo y ubicación
- Indicadores visuales de stock por color
- Información de última verificación

### Registro de Movimientos
- **Entrada**: Agregar stock nuevo o existente con cantidad, fecha y usuario
- **Salida**: Reducir stock con validación de disponibilidad
- Todos los movimientos quedan registrados en el historial

### Control y Verificación
- Verificación periódica del inventario físico
- Actualización de fecha y usuario verificador
- Solo disponible para roles con permisos

### Historial Completo
- Registro detallado de todos los movimientos
- Información de artículo, cantidad, tipo, fecha y usuario
- Trazabilidad completa del inventario

## 🎨 Diseño

- **Interfaz oscura** profesional con acentos en naranja
- **Responsive design** optimizado para dispositivos móviles
- **Código de colores** por programa educativo:
  - Verde: Educación Financiera
  - Azul: Orientación Vocacional
- **Tipografía clara** y jerarquía visual consistente

## 🔒 Seguridad

- **Row Level Security (RLS)** implementado en todas las tablas
- **Validación de permisos** en servidor y cliente
- **Autenticación segura** con tokens JWT
- **Protección de rutas** mediante middleware
- **Sanitización de entradas** en todos los formularios

## 📝 Licencia

Este proyecto es de código privado desarrollado para fines educativos y de portafolio.

## 👤 Autor

Desarrollado como proyecto de portafolio profesional.

---

**Nota**: Este es un sistema de gestión de inventario diseñado específicamente para organizaciones educativas que necesitan control preciso de sus materiales y recursos.
