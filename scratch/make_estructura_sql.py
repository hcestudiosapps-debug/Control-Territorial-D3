import json
import os

WORKSPACE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
estructura_path = os.path.join(WORKSPACE, 'data', 'estructura_real.json')
sql_out = os.path.join(WORKSPACE, 'supabase', 'estructura_seed.sql')

with open(estructura_path, 'r', encoding='utf-8') as f:
    estructura = json.load(f)

sql = ["""-- =====================================================================
-- CONTROL TERRITORIAL — ESTRUCTURA TERRITORIAL & LÍDERES REALES (44 MIEMBROS)
-- Ejecuta este script en Supabase > SQL Editor
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.estructura_territorial (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    codigo_miembro VARCHAR(30) UNIQUE NOT NULL,
    nombre_completo VARCHAR(250) NOT NULL,
    nombres VARCHAR(150),
    apellido_paterno VARCHAR(80),
    apellido_materno VARCHAR(80),
    telefono VARCHAR(30),
    rol_territorial VARCHAR(80) DEFAULT 'Movilizador Territorial',
    estatus_padron VARCHAR(50) DEFAULT 'DATOS_INCOMPLETOS',
    clave_elector VARCHAR(30),
    curp VARCHAR(25),
    seccion VARCHAR(20),
    colonia VARCHAR(150),
    calle VARCHAR(150),
    num_ext VARCHAR(30),
    codigo_postal VARCHAR(10),
    ocupacion VARCHAR(100),
    notas TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.estructura_territorial DISABLE ROW LEVEL SECURITY;
GRANT ALL ON TABLE public.estructura_territorial TO anon, authenticated, service_role, postgres;
"""]

for idx, m in enumerate(estructura):
    cod = m['id']
    nom = m['nombre_oficial_ine'].replace("'", "''")
    nombres = m['nombres'].replace("'", "''")
    pat = m['paterno'].replace("'", "''")
    mat = m['materno'].replace("'", "''")
    tel = m['telefono'].replace("'", "''")
    rol = m['rol'].replace("'", "''")
    est = m['estatus_padron'].replace("'", "''")
    ce = m['clave_elector'].replace("'", "''")
    curp = m['curp'].replace("'", "''")
    sec = m['seccion'].replace("'", "''")
    col = m['colonia'].replace("'", "''")
    calle = m['calle'].replace("'", "''")
    num_ext = m['num_ext'].replace("'", "''")
    cp = m['codigo_postal'].replace("'", "''")
    ocup = m['ocupacion'].replace("'", "''")
    notes = ("Verificado con Padrón INE" if m['match_encontrado'] else "Datos incompletos / No localizado en padrón").replace("'", "''")

    sql.append(f"""INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('{cod}', '{nom}', '{nombres}', '{pat}', '{mat}', '{tel}', '{rol}', '{est}', '{ce}', '{curp}', '{sec}', '{col}', '{calle}', '{num_ext}', '{cp}', '{ocup}', '{notes}')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;""")

with open(sql_out, 'w', encoding='utf-8') as f:
    f.write('\n\n'.join(sql))

print(f"Generated {sql_out} successfully with {len(estructura)} members.")
