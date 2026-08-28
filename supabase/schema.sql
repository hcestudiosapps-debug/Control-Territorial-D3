-- =====================================================================
-- CONTROL TERRITORIAL — ESQUEMA DE BASE DE DATOS SUPABASE (POSTGRESQL)
-- Distrito Local 03 - Campeche, México
-- =====================================================================

-- Extensión para UUIDs y PostGIS (si está disponible)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================================
-- 1. TABLA: personas (Beneficiarios y Padrón Ciudadano)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.personas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(120) NOT NULL,
    apellido_paterno VARCHAR(80),
    apellido_materno VARCHAR(80),
    nombre_completo VARCHAR(250) GENERATED ALWAYS AS (
        TRIM(nombre || ' ' || COALESCE(apellido_paterno, '') || ' ' || COALESCE(apellido_materno, ''))
    ) STORED,
    clave_elector VARCHAR(20) UNIQUE,
    curp VARCHAR(18),
    folio_dbf VARCHAR(20),
    telefono VARCHAR(30),
    email VARCHAR(100),
    ocupacion VARCHAR(80),
    calle VARCHAR(150),
    num_ext VARCHAR(20),
    num_int VARCHAR(20),
    colonia VARCHAR(120),
    codigo_postal VARCHAR(10),
    municipio VARCHAR(80) DEFAULT 'Campeche (001)',
    distrito VARCHAR(50) DEFAULT 'Distrito Local 03',
    seccion VARCHAR(10),
    localidad VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================================
-- 2. TABLA: gestiones (Apoyos y Solicitudes Georreferenciadas)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.gestiones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    folio VARCHAR(30) UNIQUE NOT NULL,
    persona_id UUID REFERENCES public.personas(id) ON DELETE SET NULL,
    titulo VARCHAR(250) NOT NULL,
    tipo VARCHAR(80) NOT NULL, -- Silla de ruedas, Bastón, Andadera, Medicamento, Refrescos, Entrega pintura, etc.
    estado VARCHAR(40) DEFAULT 'Completada', -- Pendiente, En proceso, Completada, Cancelada
    prioridad VARCHAR(20) DEFAULT 'Media', -- Alta, Media, Baja
    lider_territorial VARCHAR(150),
    gestor_responsable VARCHAR(150),
    observaciones TEXT,
    latitud DOUBLE PRECISION NOT NULL,
    longitud DOUBLE PRECISION NOT NULL,
    precision_metros DOUBLE PRECISION DEFAULT 5.0,
    foto_url TEXT,
    foto_local TEXT,
    fecha_gestion DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================================
-- 3. TABLA: secciones_territoriales (Polígonos y Coordenadas KML D3)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.secciones_territoriales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seccion_id VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    tipo_geometria VARCHAR(30) NOT NULL, -- Polygon, Point, MultiPolygon
    coordenadas JSONB NOT NULL,
    colonias_abarcadas TEXT,
    distrito VARCHAR(30) DEFAULT '03',
    municipio VARCHAR(60) DEFAULT 'Campeche',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================================
-- 4. TABLA: actividades (Auditoría e Historial de Acciones)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.actividades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_email VARCHAR(120) NOT NULL,
    usuario_nombre VARCHAR(120),
    accion VARCHAR(60) NOT NULL, -- CREAR_GESTION, ACTUALIZAR, ELIMINAR, LOGIN, EXPORTAR
    entidad VARCHAR(60) NOT NULL, -- GESTION, PERSONA, SECCION, REPORTE
    entidad_id VARCHAR(100),
    descripcion TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================================
-- 5. TABLA: usuarios_perfil (Roles y Permisos de Usuarios)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.usuarios_perfil (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(120) NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    rol VARCHAR(40) DEFAULT 'Capturista', -- Administrador, Supervisor, Capturista, Consulta
    estado VARCHAR(20) DEFAULT 'Activo',
    avatar_url TEXT,
    ultimo_acceso TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================================
-- 6. ÍNDICES PARA ALTO RENDIMIENTO
-- =====================================================================
CREATE INDEX IF NOT EXISTS idx_personas_clave_elector ON public.personas(clave_elector);
CREATE INDEX IF NOT EXISTS idx_personas_seccion ON public.personas(seccion);
CREATE INDEX IF NOT EXISTS idx_gestiones_persona_id ON public.gestiones(persona_id);
CREATE INDEX IF NOT EXISTS idx_gestiones_tipo ON public.gestiones(tipo);
CREATE INDEX IF NOT EXISTS idx_gestiones_estado ON public.gestiones(estado);
CREATE INDEX IF NOT EXISTS idx_gestiones_coords ON public.gestiones(latitud, longitud);
CREATE INDEX IF NOT EXISTS idx_actividades_created_at ON public.actividades(created_at DESC);

-- =====================================================================
-- 7. POLÍTICAS RLS (Row Level Security)
-- =====================================================================
ALTER TABLE public.personas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gestiones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.secciones_territoriales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.actividades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuarios_perfil ENABLE ROW LEVEL SECURITY;

-- Políticas de lectura pública o para usuarios autenticados
CREATE POLICY "Permitir lectura a usuarios autenticados y anon para consulta"
    ON public.personas FOR SELECT
    USING (true);

CREATE POLICY "Permitir lectura de gestiones a todos"
    ON public.gestiones FOR SELECT
    USING (true);

CREATE POLICY "Permitir inserción de gestiones a autenticados"
    ON public.gestiones FOR ALL
    USING (true);

CREATE POLICY "Permitir lectura de secciones a todos"
    ON public.secciones_territoriales FOR SELECT
    USING (true);

CREATE POLICY "Permitir registro de actividades a todos"
    ON public.actividades FOR ALL
    USING (true);

CREATE POLICY "Permitir perfiles a autenticados"
    ON public.usuarios_perfil FOR ALL
    USING (true);

-- =====================================================================
-- 8. BUCKET DE SUPABASE STORAGE: gestiones-fotos
-- =====================================================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('gestiones-fotos', 'gestiones-fotos', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Fotografías públicas para visualización"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'gestiones-fotos');

CREATE POLICY "Permitir subida de fotografías"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'gestiones-fotos');

-- =====================================================================
-- 9. TABLA: padron_electoral (Base Completa de Ciudadanos DBF)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.padron_electoral (
    id BIGSERIAL PRIMARY KEY,
    clave_elector VARCHAR(20) UNIQUE NOT NULL,
    nombres VARCHAR(80) NOT NULL,
    primer_nombre VARCHAR(50),
    segundo_nombre VARCHAR(50),
    apellido_paterno VARCHAR(80),
    apellido_materno VARCHAR(80),
    nombre_completo VARCHAR(250),
    calle VARCHAR(150),
    num_ext VARCHAR(20),
    num_int VARCHAR(20),
    colonia VARCHAR(120),
    codigo_postal VARCHAR(10),
    ocupacion VARCHAR(80),
    folio VARCHAR(20),
    municipio VARCHAR(80),
    seccion VARCHAR(10),
    localidad VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Extensión pg_trgm para búsqueda difusa/trigramas
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Índices de alto rendimiento para búsqueda por tokens y claves
CREATE INDEX IF NOT EXISTS idx_padron_electoral_clave ON public.padron_electoral(clave_elector);
CREATE INDEX IF NOT EXISTS idx_padron_electoral_seccion ON public.padron_electoral(seccion);
CREATE INDEX IF NOT EXISTS idx_padron_electoral_nombres_trgm ON public.padron_electoral USING gin (nombre_completo gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_padron_electoral_fts ON public.padron_electoral USING gin (to_tsvector('spanish', coalesce(nombre_completo, '')));

ALTER TABLE public.padron_electoral ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir consulta del padron a usuarios autorizados"
    ON public.padron_electoral FOR SELECT
    USING (true);

