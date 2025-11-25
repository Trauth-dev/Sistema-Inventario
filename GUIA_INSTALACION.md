# 🚀 Guía de Instalación del Sistema de Inventario

## Paso 1: Ejecutar el Script Principal

1. Ve a tu proyecto de Supabase
2. Abre el **SQL Editor**
3. Copia y pega el contenido del archivo `scripts/000_setup_completo.sql`
4. Haz clic en **Run**
5. Deberías ver: "Configuración completada exitosamente"

## Paso 2: Convertirte en Administrador

1. Abre el archivo `scripts/010_hacer_primer_admin.sql`
2. **IMPORTANTE:** Reemplaza `'TU_EMAIL_AQUI'` con el email que usaste para registrarte
   \`\`\`sql
   -- Ejemplo:
   WHERE email = 'matias@ejemplo.com';
   \`\`\`
3. Ejecuta este script en el SQL Editor de Supabase
4. Verifica que tu rol cambió a 'administrador'

## Paso 3: Acceder al Panel de Administrador

1. Cierra sesión y vuelve a iniciar sesión
2. Ahora verás la opción **"Administrador"** en el sidebar
3. Haz clic en "Administrador"
4. Inicia sesión con las credenciales especiales:
   - **Usuario:** `Admin`
   - **Contraseña:** `mato2402`
5. Desde aquí podrás:
   - Cambiar roles de otros usuarios
   - Cambiar la contraseña de administrador
   - Gestionar permisos del sistema

## Verificación

Para verificar que todo funciona:

1. ✅ Puedes iniciar sesión con tu cuenta
2. ✅ Ves la sección "Administrador" en el sidebar
3. ✅ Puedes acceder con Admin/mato2402 en esa sección
4. ✅ El dashboard muestra los materiales disponibles
5. ✅ Puedes registrar movimientos de entrada/salida

## ⚠️ Importante sobre los Correos

Los correos de verificación requieren configuración adicional en Supabase:

1. Ve a **Authentication → Email Templates**
2. Configura un proveedor SMTP personalizado (Gmail, SendGrid, etc.)
3. Agrega las URLs de redirección permitidas:
   - `http://localhost:3000/**`
   - `https://*.vercel.app/**`
   - Tu dominio de producción

## Problemas Comunes

**No veo la sección "Administrador":**
- Verifica que ejecutaste el script 010 con tu email correcto
- Cierra sesión y vuelve a iniciar sesión
- Verifica tu rol en la tabla `profiles` de Supabase

**Errores al ejecutar scripts:**
- Si ves "already exists", ignóralo. El script 000 ya maneja esto.
- Si persiste, ejecuta solo el script 000 que limpia todo antes de crear

**No puedo cambiar roles:**
- Verifica que iniciaste sesión en la sección Admin con Admin/mato2402
- Verifica que tu usuario tiene rol 'administrador' en la base de datos
