-- =====================================================
-- SCRIPT COMPLETO Y SEGURO PARA SETUP DEL SISTEMA
-- Este script es idempotente (se puede ejecutar múltiples veces)
-- =====================================================

-- ============ PASO 1: ELIMINAR POLÍTICAS EXISTENTES ============

-- Eliminar políticas de profiles
DROP POLICY IF EXISTS "Usuarios pueden ver su propio perfil" ON public.profiles;
DROP POLICY IF EXISTS "Usuarios pueden actualizar su propio perfil" ON public.profiles;
DROP POLICY IF EXISTS "Administradores pueden ver todos los perfiles" ON public.profiles;
DROP POLICY IF EXISTS "Sistema puede insertar perfiles" ON public.profiles;
DROP POLICY IF EXISTS "Permitir inserción de perfiles para nuevos usuarios" ON public.profiles;
DROP POLICY IF EXISTS "Administradores pueden actualizar cualquier perfil" ON public.profiles;

-- Eliminar políticas de inventory_items
DROP POLICY IF EXISTS "Todos pueden ver items de inventario" ON public.inventory_items;
DROP POLICY IF EXISTS "Solo gestores y admins pueden crear items" ON public.inventory_items;
DROP POLICY IF EXISTS "Solo gestores y admins pueden actualizar items" ON public.inventory_items;
DROP POLICY IF EXISTS "Solo admins pueden eliminar items" ON public.inventory_items;

-- Eliminar políticas de inventory_movements
DROP POLICY IF EXISTS "Todos pueden ver movimientos" ON public.inventory_movements;
DROP POLICY IF EXISTS "Gestores y admins pueden crear movimientos" ON public.inventory_movements;

-- Eliminar políticas de inventory_verifications
DROP POLICY IF EXISTS "Todos pueden ver verificaciones" ON public.inventory_verifications;
DROP POLICY IF EXISTS "Solo gestores y admins pueden crear verificaciones" ON public.inventory_verifications;

-- Eliminar políticas de admin_credentials
DROP POLICY IF EXISTS "Solo admins pueden ver credenciales admin" ON public.admin_credentials;
DROP POLICY IF EXISTS "Solo admins pueden actualizar credenciales admin" ON public.admin_credentials;

-- ============ PASO 2: CREAR TABLAS SI NO EXISTEN ============

-- Tabla profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  nombre_completo text not null,
  rol text not null default 'usuario' check (rol in ('administrador', 'gestor', 'usuario')),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Tabla inventory_items
CREATE TABLE IF NOT EXISTS public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  descripcion text,
  categoria text not null check (categoria in ('educacion_financiera', 'orientacion_vocacional', 'otros')),
  tipo text not null check (tipo in ('guia_didactica', 'manual_alumno', 'libro_especial', 'otro')),
  seccion text not null check (seccion in ('fundacion', 'chacomer')),
  stock_actual integer not null default 0,
  stock_minimo integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  created_by uuid references public.profiles(id)
);

ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;

-- Tabla inventory_movements
CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.inventory_items(id) on delete cascade,
  tipo_movimiento text not null check (tipo_movimiento in ('entrada', 'salida')),
  cantidad integer not null,
  motivo text,
  responsable_id uuid not null references public.profiles(id),
  created_at timestamp with time zone default now()
);

ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;

-- Tabla inventory_verifications
CREATE TABLE IF NOT EXISTS public.inventory_verifications (
  id uuid primary key default gen_random_uuid(),
  seccion text not null check (seccion in ('fundacion', 'chacomer')),
  fecha_verificacion timestamp with time zone default now(),
  verificado_por uuid not null references public.profiles(id),
  notas text,
  created_at timestamp with time zone default now()
);

ALTER TABLE public.inventory_verifications ENABLE ROW LEVEL SECURITY;

-- Tabla admin_credentials
CREATE TABLE IF NOT EXISTS public.admin_credentials (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  password text not null,
  can_change_roles boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

ALTER TABLE public.admin_credentials ENABLE ROW LEVEL SECURITY;

-- ============ PASO 3: CREAR FUNCIONES ============

-- Función para obtener rol de usuario (evita recursión)
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT rol FROM public.profiles WHERE id = user_id LIMIT 1;
$$;

-- Función para manejar nuevos usuarios
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nombre_completo, rol)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'nombre_completo', 'Usuario'),
    'usuario'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

-- Función para actualizar stock
CREATE OR REPLACE FUNCTION update_inventory_stock()
RETURNS trigger AS $$
BEGIN
  IF new.tipo_movimiento = 'entrada' THEN
    UPDATE public.inventory_items
    SET stock_actual = stock_actual + new.cantidad,
        updated_at = now()
    WHERE id = new.item_id;
  ELSIF new.tipo_movimiento = 'salida' THEN
    UPDATE public.inventory_items
    SET stock_actual = stock_actual - new.cantidad,
        updated_at = now()
    WHERE id = new.item_id;
  END IF;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para verificar credenciales de admin
CREATE OR REPLACE FUNCTION verify_admin_credentials(username_input text, password_input text)
RETURNS boolean AS $$
DECLARE
  is_valid boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.admin_credentials
    WHERE username = username_input AND password = password_input
  ) INTO is_valid;
  
  RETURN is_valid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============ PASO 4: CREAR TRIGGERS ============

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS on_inventory_movement ON public.inventory_movements;
CREATE TRIGGER on_inventory_movement
  AFTER INSERT ON public.inventory_movements
  FOR EACH ROW
  EXECUTE FUNCTION update_inventory_stock();

-- ============ PASO 5: CREAR POLÍTICAS RLS ============

-- PROFILES
CREATE POLICY "Usuarios pueden ver su propio perfil"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Usuarios pueden actualizar su propio perfil"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Administradores pueden ver todos los perfiles"
  ON public.profiles FOR SELECT
  USING (public.get_user_role(auth.uid()) = 'administrador');

CREATE POLICY "Administradores pueden actualizar cualquier perfil"
  ON public.profiles FOR UPDATE
  USING (public.get_user_role(auth.uid()) = 'administrador');

CREATE POLICY "Permitir inserción de perfiles para nuevos usuarios"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id OR auth.role() = 'authenticated');

-- INVENTORY_ITEMS
CREATE POLICY "Todos pueden ver items de inventario"
  ON public.inventory_items FOR SELECT
  USING (true);

CREATE POLICY "Solo gestores y admins pueden crear items"
  ON public.inventory_items FOR INSERT
  WITH CHECK (public.get_user_role(auth.uid()) IN ('administrador', 'gestor'));

CREATE POLICY "Solo gestores y admins pueden actualizar items"
  ON public.inventory_items FOR UPDATE
  USING (public.get_user_role(auth.uid()) IN ('administrador', 'gestor'));

CREATE POLICY "Solo admins pueden eliminar items"
  ON public.inventory_items FOR DELETE
  USING (public.get_user_role(auth.uid()) = 'administrador');

-- INVENTORY_MOVEMENTS
CREATE POLICY "Todos pueden ver movimientos"
  ON public.inventory_movements FOR SELECT
  USING (true);

CREATE POLICY "Gestores y admins pueden crear movimientos"
  ON public.inventory_movements FOR INSERT
  WITH CHECK (public.get_user_role(auth.uid()) IN ('administrador', 'gestor'));

-- INVENTORY_VERIFICATIONS
CREATE POLICY "Todos pueden ver verificaciones"
  ON public.inventory_verifications FOR SELECT
  USING (true);

CREATE POLICY "Solo gestores y admins pueden crear verificaciones"
  ON public.inventory_verifications FOR INSERT
  WITH CHECK (public.get_user_role(auth.uid()) IN ('administrador', 'gestor'));

-- ADMIN_CREDENTIALS
CREATE POLICY "Solo admins pueden ver credenciales admin"
  ON public.admin_credentials FOR SELECT
  USING (public.get_user_role(auth.uid()) = 'administrador');

CREATE POLICY "Solo admins pueden actualizar credenciales admin"
  ON public.admin_credentials FOR UPDATE
  USING (public.get_user_role(auth.uid()) = 'administrador');

-- ============ PASO 6: INSERTAR DATOS INICIALES ============

-- Insertar credenciales de Admin
INSERT INTO public.admin_credentials (username, password, can_change_roles)
VALUES ('Admin', 'mato2402', true)
ON CONFLICT (username) DO UPDATE SET password = 'mato2402';

-- Insertar artículos de inventario básicos
INSERT INTO public.inventory_items (nombre, descripcion, categoria, tipo, seccion, stock_actual)
VALUES 
  -- Educación Financiera - Fundación
  ('Guía Didáctica EF', 'Libros para Docente - Educación Financiera', 'educacion_financiera', 'guia_didactica', 'fundacion', 0),
  ('Manual Alumno EF', 'Manual para Alumno - Educación Financiera', 'educacion_financiera', 'manual_alumno', 'fundacion', 0),
  ('Libro Cómo Llego a Fin de Mes', 'Libro especial de Educación Financiera', 'educacion_financiera', 'libro_especial', 'fundacion', 0),
  ('Manual EEF Venta', 'Manual de Educación Financiera para venta', 'educacion_financiera', 'otro', 'fundacion', 0),
  
  -- Orientación Vocacional - Fundación
  ('Guía Didáctica OV', 'Libros para Docente - Orientación Vocacional', 'orientacion_vocacional', 'guia_didactica', 'fundacion', 0),
  ('Manual Alumno OV', 'Manual para Alumno - Orientación Vocacional', 'orientacion_vocacional', 'manual_alumno', 'fundacion', 0),
  ('Manual OV Venta', 'Manual de Orientación Vocacional para venta', 'orientacion_vocacional', 'otro', 'fundacion', 0),
  
  -- Educación Financiera - Chacomer
  ('Guía Didáctica EF - Chacomer', 'Libros para Docente - Educación Financiera', 'educacion_financiera', 'guia_didactica', 'chacomer', 500),
  ('Manual Alumno EF - Chacomer', 'Manual para Alumno - Educación Financiera', 'educacion_financiera', 'manual_alumno', 'chacomer', 800),
  ('Libro Cómo Llego a Fin de Mes - Chacomer', 'Libro especial de Educación Financiera', 'educacion_financiera', 'libro_especial', 'chacomer', 0),
  ('Manual EEF Venta - Chacomer', 'Manual de Educación Financiera para venta', 'educacion_financiera', 'otro', 'chacomer', 0),
  
  -- Orientación Vocacional - Chacomer
  ('Guía Didáctica OV - Chacomer', 'Libros para Docente - Orientación Vocacional', 'orientacion_vocacional', 'guia_didactica', 'chacomer', 1900),
  ('Manual Alumno OV - Chacomer', 'Manual para Alumno - Orientación Vocacional', 'orientacion_vocacional', 'manual_alumno', 'chacomer', 0),
  ('Manual OV Venta - Chacomer', 'Manual de Orientación Vocacional para venta', 'orientacion_vocacional', 'otro', 'chacomer', 0)
ON CONFLICT DO NOTHING;

-- ============ FIN DEL SCRIPT ============
-- Ejecutar este script completo en Supabase SQL Editor
