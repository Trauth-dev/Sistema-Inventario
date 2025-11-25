# 📋 GUÍA DE INSTALACIÓN COMPLETA DEL SISTEMA DE INVENTARIO

## ⚠️ IMPORTANTE: Sigue estos pasos EN ORDEN

### PASO 1: Ejecutar el Script Principal

1. Ve a tu proyecto de Supabase
2. Abre el **SQL Editor**
3. Copia y pega TODO el contenido del archivo `scripts/010_safe_complete_setup.sql`
4. Haz clic en **"Run"**
5. ✅ Deberías ver: "Success. No rows returned"

**Este script es seguro de ejecutar múltiples veces** porque elimina y recrea todo limpiamente.

---

### PASO 2: Convertirte en Administrador

1. Abre el archivo `scripts/011_make_me_admin.sql`
2. **REEMPLAZA** `'TU_EMAIL_AQUI@ejemplo.com'` con tu email real (el que usaste para registrarte)
3. Copia el script modificado
4. Pégalo en el SQL Editor de Supabase
5. Haz clic en **"Run"**
6. ✅ Deberías ver un mensaje: "Usuario [tu-email] convertido en administrador correctamente"

---

### PASO 3: Verificar que Funcionó

1. **Cierra sesión** en la aplicación
2. **Vuelve a iniciar sesión** con tu cuenta
3. Ahora deberías ver en el sidebar una nueva opción: **"Administrador"**
4. Haz clic en **"Administrador"**
5. Te pedirá credenciales especiales:
   - **Usuario:** `Admin`
   - **Contraseña:** `mato2402`
6. ✅ Deberías ver el panel de administración

---

### PASO 4: Configurar Verificación de Email (Opcional pero Recomendado)

Para que los correos de verificación funcionen:

1. Ve a **Supabase Dashboard → Authentication → URL Configuration**
2. Agrega estas URLs de redirección:
   \`\`\`
   https://tu-proyecto.vercel.app/auth/callback
   http://localhost:3000/auth/callback
   \`\`\`
3. Ve a **Project Settings → Auth → Email Templates**
4. Personaliza los templates de email si lo deseas

**IMPORTANTE:** Los correos por defecto de Supabase tienen límites muy bajos. Para producción, configura un proveedor SMTP personalizado.

---

## ✅ VERIFICACIÓN FINAL

Después de completar todos los pasos, verifica que:

- [ ] Puedes iniciar sesión con tu cuenta
- [ ] Ves la opción "Administrador" en el sidebar
- [ ] Puedes acceder al panel de Admin con las credenciales especiales
- [ ] Puedes ver y cambiar roles de otros usuarios
- [ ] Las secciones de Registro, Stock, Control e Historial funcionan
- [ ] El inventario muestra los materiales correctamente

---

## 🔧 TROUBLESHOOTING

### "No veo la opción Administrador en el sidebar"
➡️ Ejecuta nuevamente el script `011_make_me_admin.sql` con tu email correcto

### "Las credenciales Admin/mato2402 no funcionan"
➡️ Ejecuta nuevamente el script `010_safe_complete_setup.sql`

### "Error: policy already exists"
➡️ El script `010_safe_complete_setup.sql` está diseñado para NO dar este error. Si lo ves, copia el error completo y revisa.

### "No puedo ver otros usuarios en la sección de Usuarios"
➡️ Asegúrate de que tu rol sea "administrador" ejecutando:
\`\`\`sql
SELECT email, rol FROM public.profiles 
JOIN auth.users ON auth.users.id = profiles.id 
WHERE email = 'tu-email@ejemplo.com';
\`\`\`

---

## 📊 ESTRUCTURA DEL SISTEMA

### Roles de Usuario:
- **usuario**: Solo puede ver el inventario
- **gestor**: Puede registrar entrada/salida, verificar inventario
- **administrador**: Control total, puede cambiar roles

### Credenciales Especiales de Admin:
- **Usuario:** Admin
- **Contraseña:** mato2402
- **Función:** Dar permisos a otros usuarios

### Secciones del Sistema:
1. **Inventario** - Dashboard principal (todos)
2. **Registro Entrada, Salida** - Movimientos de stock (gestor/admin)
3. **Stock** - Vista general (todos)
4. **Control** - Verificación periódica (gestor/admin)
5. **Historial** - Trazabilidad completa (todos)
6. **Artículos** - Gestión de catálogo (gestor/admin)
7. **Usuarios** - Gestión de usuarios (admin)
8. **Administrador** - Panel de roles (solo con contraseña especial)

---

## 🎯 PRÓXIMOS PASOS

Una vez completada la instalación:

1. Crea algunos usuarios de prueba desde "Registrarse"
2. Como Admin, asigna roles de "gestor" a usuarios de confianza
3. Registra movimientos de entrada para agregar stock
4. Verifica el inventario desde la sección "Control"
5. Revisa el historial de cambios

---

¿Necesitas ayuda? Revisa los logs de errores en la consola del navegador (F12) y en el SQL Editor de Supabase.
