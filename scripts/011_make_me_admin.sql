-- =====================================================
-- SCRIPT PARA CONVERTIRTE EN ADMINISTRADOR
-- INSTRUCCIONES:
-- 1. Reemplaza 'TU_EMAIL_AQUI@ejemplo.com' con tu email real
-- 2. Ejecuta este script en Supabase SQL Editor
-- =====================================================

-- PASO 1: Reemplaza este email con el tuyo
DO $$
DECLARE
  mi_email text := 'TU_EMAIL_AQUI@ejemplo.com'; -- <-- CAMBIA ESTO
  mi_user_id uuid;
BEGIN
  -- Buscar tu ID de usuario por email
  SELECT id INTO mi_user_id
  FROM auth.users
  WHERE email = mi_email;

  -- Si existe el usuario, actualizarlo a administrador
  IF mi_user_id IS NOT NULL THEN
    UPDATE public.profiles
    SET rol = 'administrador'
    WHERE id = mi_user_id;
    
    RAISE NOTICE 'Usuario % convertido en administrador correctamente', mi_email;
  ELSE
    RAISE NOTICE 'No se encontró usuario con email: %', mi_email;
  END IF;
END $$;

-- Verificar el cambio
SELECT u.email, p.nombre_completo, p.rol
FROM public.profiles p
JOIN auth.users u ON u.id = p.id
WHERE p.rol = 'administrador';
