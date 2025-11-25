# Scripts SQL del Sistema de Inventario

## Scripts Disponibles

### 1. `002_insert_initial_items.sql`
**Propósito:** Inserta los artículos iniciales del inventario
- Artículos de Educación Financiera
- Artículos de Orientación Vocacional
- Para ambas ubicaciones (Fundación y Chacomer)

**Cuándo usar:** Solo si necesitas reinsertar los artículos base del sistema

---

### 2. `010_safe_complete_setup.sql` ⭐ PRINCIPAL
**Propósito:** Setup completo y seguro del sistema
- Crea todas las tablas necesarias
- Configura políticas RLS
- Crea funciones y triggers
- Inserta credenciales de Admin (Admin/mato2402)
- Es idempotente (se puede ejecutar múltiples veces sin errores)

**Cuándo usar:** 
- Primera instalación del sistema
- Si necesitas resetear la estructura completa
- Para asegurar que todo está configurado correctamente

**Importante:** Este script elimina políticas existentes antes de crearlas, por eso es seguro

---

### 3. `011_make_me_admin.sql` ⭐ IMPORTANTE
**Propósito:** Convierte tu usuario en administrador

**Instrucciones:**
1. Abre el archivo
2. Reemplaza `'tu-email@ejemplo.com'` con tu email real
3. Ejecuta el script en Supabase SQL Editor
4. Cierra sesión y vuelve a entrar
5. Ahora verás la opción "Administrador" en el sidebar

---

## Orden de Ejecución Recomendado

### Para instalación nueva:
\`\`\`
1. Ejecutar: 010_safe_complete_setup.sql
2. Ejecutar: 002_insert_initial_items.sql (si quieres datos de ejemplo)
3. Editar y ejecutar: 011_make_me_admin.sql (con tu email)
\`\`\`

### Si el sistema ya está funcionando:
\`\`\`
Solo ejecutar: 011_make_me_admin.sql (si necesitas acceso admin)
\`\`\`

---

## Notas Importantes

- ✅ Todos los scripts son seguros de ejecutar
- ✅ El script 010 es idempotente (no da errores si se ejecuta múltiples veces)
- ⚠️ Edita 011 con tu email antes de ejecutar
- 📧 Asegúrate de usar el mismo email con el que te registraste en el sistema

---

## Credenciales del Panel Administrador

Una vez que seas administrador y accedas a la sección "Administrador":

- **Usuario:** Admin
- **Contraseña:** mato2402

Estas credenciales son para el panel de gestión avanzada donde puedes cambiar roles de otros usuarios.
