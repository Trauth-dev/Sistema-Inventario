# Instrucciones de Instalación del Sistema de Inventario

## Paso 1: Ejecutar Scripts SQL en Supabase

Ve a tu proyecto de Supabase → SQL Editor y ejecuta los siguientes scripts **EN ORDEN**:

### Scripts Obligatorios (en orden):

1. **`scripts/001_create_database_schema.sql`**
   - Crea las tablas principales (profiles, inventory_items, inventory_movements)
   - Configura Row Level Security (RLS)

2. **`scripts/003_fix_rls_policies.sql`**
   - Corrige políticas RLS para evitar recursión infinita
   - Crea función `get_user_role()`

3. **`scripts/004_fix_profile_creation.sql`**
   - Actualiza el trigger para crear perfiles automáticamente

4. **`scripts/005_ensure_profile_creation.sql`**
   - Crea perfiles para usuarios existentes que no tengan uno

5. **`scripts/006_add_verification_and_admin_features.sql`**
   - Agrega tabla de verificaciones de inventario
   - Agrega tabla de configuración admin

6. **`scripts/007_complete_admin_system.sql`**
   - Crea tabla de credenciales de administrador
   - Inserta credenciales: **Usuario: "Admin"**, **Contraseña: "mato2402"**

7. **`scripts/002_insert_initial_items.sql`**
   - Inserta los artículos iniciales del inventario

8. **`scripts/009_make_first_admin.sql`**
   - **IMPORTANTE:** Edita este script y pon tu email
   - Convierte tu usuario en administrador

## Paso 2: Configurar tu Usuario como Administrador

1. Abre el script `scripts/009_make_first_admin.sql`
2. Busca la línea que dice: `-- WHERE email = 'tu_email@ejemplo.com'`
3. Descomenta las líneas (quita los `--`) y pon tu email real
4. Ejecuta el script en Supabase

**Ejemplo:**
\`\`\`sql
UPDATE public.profiles
SET rol = 'administrador'
WHERE id = (
  SELECT id FROM auth.users
  WHERE email = 'matias@ejemplo.com'  -- TU EMAIL AQUÍ
);
\`\`\`

## Paso 3: Acceder al Sistema

1. **Login:** Ve a `/auth/login`
2. **Inicia sesión** con tu email y contraseña
3. Una vez dentro, verás el sidebar con la opción **"Administrador"**
4. Haz clic en "Administrador"
5. Te pedirá credenciales especiales:
   - **Usuario:** Admin
   - **Contraseña:** mato2402

## Paso 4: Gestionar Usuarios

Dentro del panel de Administrador podrás:
- Ver todos los usuarios registrados
- Cambiar sus roles (usuario, gestor, administrador)
- Cambiar la contraseña de administrador si lo deseas

## Estructura de Roles

- **Usuario:** Solo puede ver inventario e historial
- **Gestor:** Puede registrar movimientos, gestionar artículos, hacer control
- **Administrador:** Acceso completo + panel de administrador

## Configuración de Emails (Opcional pero Recomendado)

Para que funcionen los correos de verificación, consulta `SUPABASE_CONFIG.md`

## Verificar Instalación

Ejecuta esta consulta en Supabase SQL Editor para verificar:

\`\`\`sql
-- Ver todos los usuarios y sus roles
SELECT 
  p.nombre_completo,
  p.rol,
  u.email,
  p.created_at
FROM public.profiles p
JOIN auth.users u ON u.id = p.id
ORDER BY p.created_at DESC;

-- Ver credenciales de admin (para verificar que existen)
SELECT * FROM public.admin_credentials;

-- Ver artículos del inventario
SELECT * FROM public.inventory_items;
\`\`\`

## Solución de Problemas

### No veo la opción "Administrador" en el sidebar
- Verifica que tu usuario tenga rol 'administrador' en la base de datos
- Ejecuta el script `009_make_first_admin.sql` con tu email

### Los correos de verificación no llegan
- Configura un proveedor SMTP en Supabase (ver `SUPABASE_CONFIG.md`)
- Verifica las URL de redirección en Supabase

### Error al registrar movimientos
- Verifica que los scripts RLS se hayan ejecutado correctamente
- Asegúrate de tener rol 'gestor' o 'administrador'
