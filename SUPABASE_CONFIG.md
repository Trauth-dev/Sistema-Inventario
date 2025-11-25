# Configuración de Supabase para el Sistema de Inventario

## URLs de Redirección (Redirect URLs)

Para que los correos de verificación y recuperación de contraseña funcionen correctamente, debes configurar las URLs de redirección en tu dashboard de Supabase:

1. Ve a tu proyecto en [Supabase Dashboard](https://supabase.com/dashboard)
2. Navega a **Authentication** → **URL Configuration**
3. Agrega las siguientes URLs en **Redirect URLs**:

### Para Desarrollo Local:
\`\`\`
http://localhost:3000/auth/callback
http://localhost:3000/auth/callback?next=/auth/reset-password
\`\`\`

### Para Producción (reemplaza con tu dominio):
\`\`\`
https://tu-dominio.com/auth/callback
https://tu-dominio.com/auth/callback?next=/auth/reset-password
https://*.vercel.app/auth/callback
https://*.vercel.app/auth/callback?next=/auth/reset-password
\`\`\`

## Configuración de SMTP (Recomendado)

**IMPORTANTE**: El servicio de email por defecto de Supabase tiene límites muy bajos y es solo para pruebas. Para producción, debes configurar un proveedor SMTP:

1. Ve a **Authentication** → **Email Templates** → **Settings**
2. Configura un proveedor SMTP como:
   - **Gmail** (para desarrollo)
   - **SendGrid** (recomendado para producción)
   - **AWS SES**
   - **Mailgun**
   - **Resend**

### Ejemplo con Gmail (solo para desarrollo):
- SMTP Host: `smtp.gmail.com`
- SMTP Port: `587`
- SMTP User: `tu-email@gmail.com`
- SMTP Password: Contraseña de aplicación (no tu contraseña normal)

## Variables de Entorno Necesarias

Asegúrate de tener estas variables configuradas:

\`\`\`env
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/callback
\`\`\`

## Scripts SQL a Ejecutar

Ejecuta estos scripts en orden en el **SQL Editor** de Supabase:

### 1. Schema Base
\`\`\`sql
-- Ver: scripts/001_create_database_schema.sql
-- Crea las tablas principales: profiles, inventory_items, inventory_movements
\`\`\`

### 2. Datos Iniciales
\`\`\`sql
-- Ver: scripts/002_insert_initial_items.sql
-- Inserta los items iniciales del inventario
\`\`\`

### 3. Corrección de Políticas RLS
\`\`\`sql
-- Ver: scripts/003_fix_rls_policies.sql
-- Corrige problemas de recursión en las políticas
\`\`\`

### 4. Corrección de Creación de Perfiles
\`\`\`sql
-- Ver: scripts/004_fix_profile_creation.sql
-- Asegura que los perfiles se creen correctamente
\`\`\`

### 5. Asegurar Perfiles para Usuarios Existentes
\`\`\`sql
-- Ver: scripts/005_ensure_profile_creation.sql
-- Crea perfiles para usuarios que no los tienen
\`\`\`

### 6. Sistema de Verificación y Admin
\`\`\`sql
-- Ver: scripts/006_add_verification_and_admin_features.sql
-- Agrega tablas de verificación y configuración de admin
\`\`\`

### 7. Sistema Completo de Administrador
\`\`\`sql
-- Ver: scripts/007_complete_admin_system.sql
-- Configura las credenciales de administrador (Admin/mato2402)
\`\`\`

## Credenciales de Administrador

Para acceder al panel de administrador en `/dashboard/administrador`:

- **Usuario:** Admin
- **Contraseña:** mato2402

Estas credenciales se pueden cambiar desde el panel después de autenticarse.

## Permisos y Roles

El sistema tiene 3 roles:

### Usuario Básico
- ✅ Ver inventario
- ❌ Registrar movimientos
- ❌ Verificar inventario
- ❌ Gestionar usuarios

### Gestor
- ✅ Ver inventario
- ✅ Registrar movimientos (entrada/salida)
- ✅ Verificar inventario
- ✅ Agregar nuevos artículos
- ❌ Gestionar usuarios

### Administrador
- ✅ Acceso completo
- ✅ Gestionar roles de usuarios (desde panel Admin)
- ✅ Todas las funcionalidades del sistema

## Verificar que los Correos se Envíen

1. Registra un nuevo usuario
2. Ve a **Authentication** → **Logs** en el dashboard de Supabase
3. Verifica que no haya errores en el envío del correo
4. Si hay errores, probablemente necesites configurar SMTP

## Solución de Problemas

### Los correos no llegan:
- ✅ Verifica que las URLs de redirección estén configuradas
- ✅ Revisa los logs de autenticación en Supabase
- ✅ Configura un proveedor SMTP personalizado
- ✅ Verifica la carpeta de spam

### Error "Multiple GoTrueClient instances":
- ✅ Ya está solucionado con el patrón singleton en `lib/supabase/client.ts`

### Usuario creado pero perfil no existe:
- ✅ Ejecuta todos los scripts SQL en orden (001, 002, 003, 004, 005)
- ✅ El sistema ahora crea perfiles automáticamente si no existen

## Verificar Instalación

### 1. Verificar Tablas
\`\`\`sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
\`\`\`

Deberías ver:
- admin_credentials
- inventory_items
- inventory_movements
- inventory_verifications
- profiles

### 2. Verificar Políticas RLS
\`\`\`sql
SELECT tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
\`\`\`

### 3. Verificar Triggers
\`\`\`sql
SELECT trigger_name, event_manipulation, event_object_table 
FROM information_schema.triggers 
WHERE trigger_schema = 'public';
\`\`\`

Deberías ver:
- handle_new_user (en auth.users)
- update_inventory_stock (en inventory_movements)
