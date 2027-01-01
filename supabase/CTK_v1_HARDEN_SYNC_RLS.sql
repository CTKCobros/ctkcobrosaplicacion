-- =========================================================================
-- CTK COBROS v10.13.7 — PROTECCIÓN INMEDIATA DE LA TABLA CTK_SYNC CON RLS
-- =========================================================================
-- Ejecuta este script en Supabase → SQL Editor para bloquear el acceso
-- no autorizado a tu tabla actual de sincronización (ctk_sync).
--
-- ¿QUÉ HACE ESTE SCRIPT?
-- 1. Asegura que la tabla ctk_sync exista y tenga la columna sync_key.
-- 2. Habilita Row Level Security (RLS) para que nadie con la Anon Key pública
--    pueda descargar las contraseñas, licencias ni usuarios sin autorización.
-- 3. Requiere que cada petición envíe la cabecera 'x-ctk-sync-key' que coincida
--    con la sync_key configurada en tu panel (por defecto 'ctk2005' o tu clave elegida).
-- 4. No borra ni modifica tus ventas, productos ni usuarios existentes.
-- =========================================================================

-- 1. Crear tabla si no existe
CREATE TABLE IF NOT EXISTS public.ctk_sync (
  store_code TEXT PRIMARY KEY,
  sync_key TEXT DEFAULT 'ctk2005',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Asegurar que la columna sync_key exista en tablas creadas anteriormente
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'ctk_sync' AND column_name = 'sync_key'
  ) THEN
    ALTER TABLE public.ctk_sync ADD COLUMN sync_key TEXT DEFAULT 'ctk2005';
  END IF;
END $$;

-- 3. Si hay filas maestras sin sync_key definida, asignar la clave por defecto
UPDATE public.ctk_sync 
SET sync_key = 'ctk2005' 
WHERE sync_key IS NULL OR sync_key = '';

-- 4. Habilitar RLS obligatorio
ALTER TABLE public.ctk_sync ENABLE ROW LEVEL SECURITY;

-- 5. Eliminar políticas antiguas abiertas o permisivas
DROP POLICY IF EXISTS "ctk_sync_all" ON public.ctk_sync;
DROP POLICY IF EXISTS "ctk_sync_by_key" ON public.ctk_sync;
DROP POLICY IF EXISTS "ctk_sync_protected" ON public.ctk_sync;

-- 6. Crear política segura: solo quien envíe la clave en x-ctk-sync-key puede leer y escribir
CREATE POLICY "ctk_sync_protected" ON public.ctk_sync
  FOR ALL
  USING (
    sync_key = COALESCE(
      (current_setting('request.headers', true)::json)->>'x-ctk-sync-key',
      ''
    )
  )
  WITH CHECK (
    sync_key = COALESCE(
      (current_setting('request.headers', true)::json)->>'x-ctk-sync-key',
      ''
    )
  );

-- 7. Crear índice para optimizar consultas de sincronización
CREATE INDEX IF NOT EXISTS idx_ctk_sync_store_code ON public.ctk_sync (store_code);
