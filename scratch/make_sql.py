import json
import os

WORKSPACE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
gestiones_path = os.path.join(WORKSPACE, 'data', 'gestiones_reales.json')
secciones_path = os.path.join(WORKSPACE, 'data', 'secciones_kml.json')
output_path = os.path.join(WORKSPACE, 'supabase', 'supabase_complete_install.sql')

with open(gestiones_path, 'r', encoding='utf-8') as f:
    gestiones = json.load(f)

with open(secciones_path, 'r', encoding='utf-8') as f:
    secciones = json.load(f)

sql = []
sql.append("""-- =====================================================================
-- CONTROL TERRITORIAL D3 CAMPECHE — INSTALACIÓN COMPLETA PARA SUPABASE
-- Pega este script en Supabase > SQL Editor y presiona 'RUN'
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABLAS
CREATE TABLE IF NOT EXISTS public.personas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(150) NOT NULL,
    apellido_paterno VARCHAR(80),
    apellido_materno VARCHAR(80),
    clave_elector VARCHAR(30) UNIQUE,
    curp VARCHAR(25),
    folio_dbf VARCHAR(30),
    telefono VARCHAR(30),
    email VARCHAR(100),
    ocupacion VARCHAR(100),
    calle VARCHAR(150),
    num_ext VARCHAR(30),
    num_int VARCHAR(30),
    colonia VARCHAR(150),
    codigo_postal VARCHAR(10),
    municipio VARCHAR(80) DEFAULT 'Campeche (001)',
    distrito VARCHAR(50) DEFAULT 'Distrito Local 03',
    seccion VARCHAR(20),
    localidad VARCHAR(30),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.gestiones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    folio VARCHAR(40) UNIQUE NOT NULL,
    persona_id UUID REFERENCES public.personas(id) ON DELETE SET NULL,
    titulo VARCHAR(250) NOT NULL,
    tipo VARCHAR(100) NOT NULL,
    estado VARCHAR(40) DEFAULT 'Completada',
    prioridad VARCHAR(20) DEFAULT 'Media',
    lider_territorial VARCHAR(200),
    gestor_responsable VARCHAR(150) DEFAULT 'Admin Territorial D3',
    observaciones TEXT,
    latitud DOUBLE PRECISION NOT NULL,
    longitud DOUBLE PRECISION NOT NULL,
    precision_metros DOUBLE PRECISION DEFAULT 3.5,
    foto_url TEXT,
    foto_local TEXT,
    foto_base64 TEXT,
    fecha_gestion DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Asegurar columnas si la tabla ya existía
ALTER TABLE public.gestiones ADD COLUMN IF NOT EXISTS foto_base64 TEXT;
ALTER TABLE public.gestiones ADD COLUMN IF NOT EXISTS foto_local TEXT;
ALTER TABLE public.gestiones ADD COLUMN IF NOT EXISTS foto_url TEXT;
ALTER TABLE public.gestiones ADD COLUMN IF NOT EXISTS precision_metros DOUBLE PRECISION DEFAULT 3.5;
ALTER TABLE public.personas ADD COLUMN IF NOT EXISTS folio_dbf VARCHAR(30);
ALTER TABLE public.personas ADD COLUMN IF NOT EXISTS seccion VARCHAR(20);

CREATE TABLE IF NOT EXISTS public.secciones_territoriales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seccion_id VARCHAR(30) UNIQUE NOT NULL,
    nombre VARCHAR(250) NOT NULL,
    tipo_geometria VARCHAR(30) NOT NULL,
    coordenadas JSONB NOT NULL,
    colonias_abarcadas TEXT,
    distrito VARCHAR(30) DEFAULT '03',
    municipio VARCHAR(60) DEFAULT 'Campeche',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.actividades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_email VARCHAR(120) NOT NULL DEFAULT 'admin@gob.mx',
    usuario_nombre VARCHAR(120) DEFAULT 'Admin Territorial D3',
    accion VARCHAR(60) NOT NULL,
    entidad VARCHAR(60) NOT NULL,
    entidad_id VARCHAR(100),
    descripcion TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. DESHABILITAR RLS PARA QUE EL CLIENTE WEB ANON PUEDA LEER Y ESCRIBIR TODO
ALTER TABLE public.personas DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.gestiones DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.secciones_territoriales DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.actividades DISABLE ROW LEVEL SECURITY;

GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role, postgres;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role, postgres;

-- 3. INSERTAR SECCIONES DEL KML (50 SECCIONES)
""")

for idx, s in enumerate(secciones):
    sec_id = f"sec_{idx+1:02d}"
    name = s['name'].replace("'", "''")
    tipo = s['type']
    coords_json = json.dumps(s['coordinates']).replace("'", "''")
    sql.append(f"INSERT INTO public.secciones_territoriales (seccion_id, nombre, tipo_geometria, coordenadas) VALUES ('{sec_id}', '{name}', '{tipo}', '{coords_json}'::jsonb) ON CONFLICT (seccion_id) DO UPDATE SET nombre = EXCLUDED.nombre, coordenadas = EXCLUDED.coordenadas;")

sql.append("\n-- 4. INSERTAR 25 GESTIONES REALES CON PERSONAS Y COORDENADAS\n")

for idx, g in enumerate(gestiones):
    b = g.get('beneficiario', {})
    geo = g.get('georreferencia', {})
    foto = g.get('fotografia', {})
    
    nombre = (b.get('nombre_completo') or 'Ciudadano').replace("'", "''")
    clave = b.get('clave_elector') or f"CE-D3-{idx+1:04d}"
    if clave == 'NO_DISPONIBLE' or not clave:
        clave = f"CE-D3-{idx+1:04d}"
    
    curp = (b.get('curp') or '').replace("'", "''")
    folio_dbf = (g.get('folio') or '').replace("'", "''")
    tel = (b.get('telefono') or '').replace("'", "''")
    ocup = (b.get('ocupacion') or 'Ciudadano').replace("'", "''")
    calle = (b.get('calle') or '').replace("'", "''")
    num_ext = (b.get('num_ext') or '').replace("'", "''")
    colonia = (b.get('colonia') or 'Centro').replace("'", "''")
    cp = (b.get('cp') or '24000').replace("'", "''")
    seccion = (b.get('seccion') or '43').replace("'", "''")
    
    titulo = (g.get('titulo') or 'Apoyo Social').replace("'", "''")
    tipo = (g.get('tipo') or 'Apoyo social').replace("'", "''")
    estado = (g.get('estado') or 'Completada').replace("'", "''")
    lider = (g.get('lider_territorial') or 'Comité Territorial D3').replace("'", "''")
    obs = (g.get('observaciones') or '').replace("'", "''")
    lat = geo.get('latitud', 19.835)
    lng = geo.get('longitud', -90.505)
    prec = geo.get('precision_m', 3.5)
    foto_local = foto.get('ruta_local', f"assets/fotos/gestion_{idx+1:02d}.jpg")
    foto_b64 = foto.get('base64', '')
    fecha = g.get('fecha_gestion', '2026-08-10')

    block = f"""DO $$
DECLARE
    v_pid UUID;
BEGIN
    INSERT INTO public.personas (nombre, clave_elector, curp, folio_dbf, telefono, ocupacion, calle, num_ext, colonia, codigo_postal, seccion)
    VALUES ('{nombre}', '{clave}', '{curp}', '{folio_dbf}', '{tel}', '{ocup}', '{calle}', '{num_ext}', '{colonia}', '{cp}', '{seccion}')
    ON CONFLICT (clave_elector) DO UPDATE SET nombre = EXCLUDED.nombre, telefono = EXCLUDED.telefono, ocupacion = EXCLUDED.ocupacion, calle = EXCLUDED.calle, num_ext = EXCLUDED.num_ext, colonia = EXCLUDED.colonia, seccion = EXCLUDED.seccion
    RETURNING id INTO v_pid;

    INSERT INTO public.gestiones (folio, persona_id, titulo, tipo, estado, lider_territorial, gestor_responsable, observaciones, latitud, longitud, precision_metros, foto_local, foto_base64, fecha_gestion)
    VALUES ('{folio_dbf}', v_pid, '{titulo}', '{tipo}', '{estado}', '{lider}', 'Admin Territorial D3', '{obs}', {lat}, {lng}, {prec}, '{foto_local}', '{foto_b64}', '{fecha}')
    ON CONFLICT (folio) DO UPDATE SET titulo = EXCLUDED.titulo, tipo = EXCLUDED.tipo, persona_id = v_pid, latitud = EXCLUDED.latitud, longitud = EXCLUDED.longitud, foto_local = EXCLUDED.foto_local, foto_base64 = EXCLUDED.foto_base64;
END $$;"""
    sql.append(block)

with open(output_path, 'w', encoding='utf-8') as out:
    out.write('\n\n'.join(sql))

print(f"Generated {output_path} successfully. Total lines: {len(sql)}")
