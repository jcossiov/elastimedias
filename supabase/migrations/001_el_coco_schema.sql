-- ============================================================================
-- ELASTIMEDIAS LTDA. — BASE "EL COCO" (FASE 1 + ARQUITECTURA POR CAPAS)
-- Cumplimiento Ley 1581 de 2012 (Protección de Datos Personales)
-- Entidades independientes relacionadas por ID único para evitar alucinaciones
-- en futuras integraciones (SaaS Fase 2, Agente IA Fase 3, Facturación/RIPS Fase 4).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. CLIENTES & SEGMENTO (Ley 1581)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  documento TEXT UNIQUE, -- Cédula o NIT
  nombre_completo TEXT NOT NULL,
  telefono TEXT NOT NULL,
  email TEXT,
  direccion TEXT,
  ciudad TEXT DEFAULT 'Medellín',
  segmento TEXT NOT NULL DEFAULT 'particular'
    CHECK (segmento IN ('particular', 'fomag_magisterio', 'udea', 'compensar', 'b2b_eps', 'otro')),
  consentimiento_ley_1581 BOOLEAN NOT NULL DEFAULT false,
  consentimiento_fecha TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 2. CATÁLOGO DUAL AUTOGESTIONABLE (Línea A Medida vs. Línea Genérica)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT UNIQUE NOT NULL,
  nombre TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  linea TEXT NOT NULL CHECK (linea IN ('a_medida', 'generica')),
  categoria TEXT NOT NULL CHECK (categoria IN ('medias_compresion', 'fajas', 'ortesis', 'descanso_comercial')),
  compresion TEXT, -- Ej: 'Baja (15-20 mmHg)', 'Media (20-30 mmHg)', 'Alta (30-40 mmHg)'
  material TEXT DEFAULT 'Lycra Powernet (Poliamida y Elastano)',
  descripcion_corta TEXT NOT NULL,
  descripcion_clinica TEXT,
  precio_cop INTEGER NOT NULL CHECK (precio_cop >= 0),
  tallas_disponibles TEXT[] DEFAULT ARRAY['S', 'M', 'L', 'XL'],
  imagen_url TEXT,
  tiempo_entrega TEXT NOT NULL DEFAULT '5 a 8 días hábiles',
  destacado BOOLEAN NOT NULL DEFAULT false,
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo TEXT NOT NULL,
  subtitulo TEXT,
  cta_texto TEXT DEFAULT 'Ver catálogo',
  cta_href TEXT DEFAULT '#catalogo',
  imagen_url TEXT,
  activo BOOLEAN NOT NULL DEFAULT true,
  orden INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3. PEDIDOS & PAGOS (Fase 1 + Bold API)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo_pedido TEXT UNIQUE NOT NULL, -- Ej: ELM-2026-0001
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE RESTRICT,
  linea TEXT NOT NULL CHECK (linea IN ('a_medida', 'generica', 'mixto')),
  modalidad_medidas TEXT CHECK (modalidad_medidas IN ('consultorio_comedal', 'domicilio', 'videollamada', 'no_aplica')),
  fecha_cita_preferida TIMESTAMPTZ,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal_cop INTEGER NOT NULL DEFAULT 0,
  total_cop INTEGER NOT NULL DEFAULT 0,
  estado_pedido TEXT NOT NULL DEFAULT 'pendiente_contacto'
    CHECK (estado_pedido IN ('pendiente_contacto', 'cita_agendada', 'pagado', 'en_confeccion', 'listo_entrega', 'entregado', 'cancelado')),
  notas_cliente TEXT,
  origen TEXT NOT NULL DEFAULT 'web',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pagos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL REFERENCES public.pedidos(id) ON DELETE CASCADE,
  pasarela TEXT NOT NULL DEFAULT 'bold',
  referencia_bold TEXT UNIQUE,
  link_pago_url TEXT,
  monto_cop INTEGER NOT NULL CHECK (monto_cop > 0),
  estado_pago TEXT NOT NULL DEFAULT 'pendiente'
    CHECK (estado_pago IN ('pendiente', 'aprobado', 'rechazado', 'expirado')),
  payload_webhook JSONB,
  pagado_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 4. CAPAS PREPARADAS PARA FASE 2 (SaaS Medidas & Producción)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.medidas_clinicas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  pedido_id UUID REFERENCES public.pedidos(id) ON DELETE SET NULL,
  modalidad TEXT NOT NULL CHECK (modalidad IN ('consultorio_comedal', 'domicilio', 'videollamada')),
  medidas_antropometricas JSONB NOT NULL DEFAULT '{}'::jsonb, -- tobillo, pantorrilla, rodilla, muslo, cadera, cintura
  formula_medica_url TEXT,
  observaciones TEXT,
  tomada_por TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.orden_produccion (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL REFERENCES public.pedidos(id) ON DELETE CASCADE,
  operario TEXT,
  estado_taller TEXT NOT NULL DEFAULT 'en_medidas'
    CHECK (estado_taller IN ('en_medidas', 'corte_confeccion', 'control_calidad', 'listo_entrega', 'despachado')),
  fecha_estimada_entrega DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) — Ley 1581 de 2012
-- ----------------------------------------------------------------------------
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medidas_clinicas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orden_produccion ENABLE ROW LEVEL SECURITY;

-- Lectura pública solo de catálogo y banners activos
CREATE POLICY "Public read active productos"
  ON public.productos FOR SELECT
  USING (activo = true);

CREATE POLICY "Public read active banners"
  ON public.banners FOR SELECT
  USING (activo = true);

-- Staff autenticado (Admin / Recepción) tiene acceso completo
CREATE POLICY "Authenticated full access clientes"
  ON public.clientes FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access productos"
  ON public.productos FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access banners"
  ON public.banners FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access pedidos"
  ON public.pedidos FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access pagos"
  ON public.pagos FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access medidas"
  ON public.medidas_clinicas FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access produccion"
  ON public.orden_produccion FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

-- Función pública segura (SECURITY DEFINER) para registrar pedidos desde la web
-- sin exponer lectura de datos sensibles de otros pacientes.
CREATE OR REPLACE FUNCTION public.registrar_solicitud_web(
  p_nombre TEXT,
  p_telefono TEXT,
  p_email TEXT,
  p_documento TEXT,
  p_direccion TEXT,
  p_segmento TEXT,
  p_consentimiento BOOLEAN,
  p_linea TEXT,
  p_modalidad_medidas TEXT,
  p_items JSONB,
  p_total_cop INTEGER,
  p_notas TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_cliente_id UUID;
  v_pedido_id UUID;
  v_codigo TEXT;
BEGIN
  IF p_consentimiento IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Debe aceptar la política de tratamiento de datos (Ley 1581 de 2012).';
  END IF;

  INSERT INTO public.clientes (documento, nombre_completo, telefono, email, direccion, segmento, consentimiento_ley_1581, consentimiento_fecha)
  VALUES (NULLIF(p_documento, ''), p_nombre, p_telefono, NULLIF(p_email, ''), NULLIF(p_direccion, ''), COALESCE(p_segmento, 'particular'), true, now())
  ON CONFLICT (documento) DO UPDATE SET
    nombre_completo = EXCLUDED.nombre_completo,
    telefono = EXCLUDED.telefono,
    email = COALESCE(EXCLUDED.email, public.clientes.email),
    direccion = COALESCE(EXCLUDED.direccion, public.clientes.direccion),
    updated_at = now()
  RETURNING id INTO v_cliente_id;

  v_codigo := 'ELM-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  INSERT INTO public.pedidos (codigo_pedido, cliente_id, linea, modalidad_medidas, items, subtotal_cop, total_cop, notas_cliente, origen)
  VALUES (v_codigo, v_cliente_id, p_linea, COALESCE(p_modalidad_medidas, 'no_aplica'), p_items, p_total_cop, p_total_cop, p_notas, 'web')
  RETURNING id INTO v_pedido_id;

  RETURN jsonb_build_object(
    'cliente_id', v_cliente_id,
    'pedido_id', v_pedido_id,
    'codigo_pedido', v_codigo
  );
END;
$$;

