-- =====================================================================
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


INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-001', 'ALBA MARGARITA RAMIREZ KU', 'ALBA MARGARITA', 'RAMIREZ', 'KU', '9811920976', 'Coordinador General D3', 'COMPLETO_VERIFICADO', 'RMKUAL78091304M600', '', '67', 'COL AVIACION', 'PRIV PRINCIPE NEGRO', '245', '24070', 'EMPLEADO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-002', 'JUAN ALBERTO ARGUELLES CAMACHO', 'ALBERTO CAMACHO', 'CAMACHO', 'MESEROS', '9811025279', 'Coordinador General D3', 'COMPLETO_VERIFICADO', 'ARCMJN74122804H700', '', '329', 'LOC HOOL', 'C 1 DE  NOVIEMBRE', '69', '24440', 'OBRERO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-003', 'ANGELICA MARIA DZID EC', 'ANGELICA MARIA', 'DZID', 'EC', '9811590468', 'Coordinador General D3', 'DATOS_INCOMPLETOS', 'NO DISPONIBLE / INCOMPLETO', '', 'D3', 'Distrito 03', '—', 'S/N', '24000', 'Ciudadano', 'Datos incompletos / No localizado en padrón')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-004', 'BRIESEIDA ATENEA PANTI MOO', 'BRIESEIDA ATENEA', 'PANTI', 'MOO', '9817506219', 'Coordinador General D3', 'DATOS_INCOMPLETOS', 'NO DISPONIBLE / INCOMPLETO', '', 'D3', 'Distrito 03', '—', 'S/N', '24000', 'Ciudadano', 'Datos incompletos / No localizado en padrón')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-005', 'CANDELARIA GUADALUPE CU MENDEZ', 'CANDELARIA GUADALUPE', 'CU', 'MENDEZ', '9811355778', 'Coordinador General D3', 'COMPLETO_VERIFICADO', 'CUMNCN85031304M800', '', '43', 'COL SAN JOAQUIN', 'C 14 A', '16', '24020', 'ESTUDIANTE', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-006', 'LUIS ENRIQUE ORTIZ JIMENEZ', 'ENRIQUE ALBERTO', 'JIMENEZ', 'CASTILLO', '9811866938', 'Enlace Seccional', 'COMPLETO_VERIFICADO', 'ORJMLS74083188H800', '', '139', 'LOC LOS LAURELES', 'LOS LAURELES', '41', '00000', 'JORNALERO O PEON', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-007', 'MARY GUADALUPE UC MASS', 'GUADALUPE', 'MASS', 'TAMAYO', '9811863917', 'Enlace Seccional', 'COMPLETO_VERIFICADO', 'UCMSMR60062004M500', '', '9', 'INF FIDEL VELAZQUEZ', 'AND ZACATECAS MZ 82', 'LT 110', '24023', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-008', 'EDGAR GUADALUPE CAJUN CANUL', 'GUADALUPE', 'CANUL', 'CAJUN', '9811087314', 'Enlace Seccional', 'COMPLETO_VERIFICADO', 'CJCNED84030104H300', '', '71', 'BARRIO SAN JOSE', 'C PEDRO MORENO', '77 A', '24040', 'ESTUDIANTE', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-009', 'GUILLERMO ENRIQUE MAGAÑA ACEVEDO', 'GUILLERMO ENRIQUE', 'MAGAÑA', 'ACEVEDO', '9811361758', 'Enlace Seccional', 'COMPLETO_VERIFICADO', 'MGACGL77021004H800', '', '67', 'COL AVIACION', 'C 105', 'S/N', '24070', 'ESTUDIANTE', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-010', 'ILCE VIANEY EUAN VERA', 'ILCE VIANEY', 'EUAN', 'VERA', '9811234576', 'Enlace Seccional', 'DATOS_INCOMPLETOS', 'NO DISPONIBLE / INCOMPLETO', '', 'D3', 'Distrito 03', '—', 'S/N', '24000', 'Ciudadano', 'Datos incompletos / No localizado en padrón')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-011', 'IVAN MANUEL SUAREZ RODRIGUEZ', 'IVAN MANUEL', 'SUAREZ', 'RODRIGUEZ', '9813697877', 'Enlace Seccional', 'COMPLETO_VERIFICADO', 'SRRDIV75081304H000', '', '45', 'BARR SANTA LUCIA', 'C 106', '38', '24020', 'BUSCADOR DE TRABAJO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-012', 'JESUS ORLANDO DOMINGUEZ CHAN', 'JESUS ORLANDO', 'DOMINGUEZ', 'CHAN', '9811011375', 'Enlace Seccional', 'COMPLETO_VERIFICADO', 'DMCHJS67092104H800', '', '110', 'LERMA', 'C 20 SEPTIMA ZONA NAVAL', 'S/N', '24500', 'TRABAJADOR POR SU CUENTA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-013', 'JORGE ALEJANDRO PACHECO CANTUN', 'JORGE ALBERTO', 'CANTUN', 'CANUL', '9811356896', 'Enlace Seccional', 'COMPLETO_VERIFICADO', 'PCCNJR78072704H900', '', '9', 'COL PRESIDENTES DE MEXICO', 'C JOSE MARIA IGLESIAS MZA 41', 'LT 30', '00000', 'EMPLEADO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-014', 'JOSE DE LOS ANGELES MOO SIMA', 'JOSE RAMON', 'RICO', 'DE RITA', '9811030534', 'Enlace Seccional', 'COMPLETO_VERIFICADO', 'MOSMAN76113004H700', '', '124', 'CASTAMAY', 'CASTAMAY', 'S/N', '24570', 'OBRERO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-015', 'JUAN SANTIAGO TALANGO CHAN', 'JUAN SANTIAGO', 'TALANGO', 'CHAN', '9811680265', 'Enlace Seccional', 'COMPLETO_VERIFICADO', 'TLCHJN81072604H700', '', '73', 'CAMPO MILITAR', 'AVE JUAN ESCUTIA', 'S/N', '24030', 'EMPLEADO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-016', 'KARINA DE JESUS MENDEZ VASCONCELOS', 'KARINA', 'MENDEZ', 'VASCONCELOS', '9818146698', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'MNVSKR85101327M400', '', '9', 'FRACC INDEPENDENCIA', 'C MANUEL DE LA PE\A Y PE\A MZ 10', 'LT 14', '24088', 'EMPLEADO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-017', 'LAURA HERRERA LOPEZ', 'LAURA', 'HERRERA', 'LOPEZ', '9811363236', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'HRLPLR83060627M600', '', '83', 'FRACC COLONIA MEXICO', 'C 1RO DE MAYO', '27', '24070', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-018', 'LIDIA DEL CARMEN CHAVEZ BAAS', 'LIDIA DEL CARMEN', 'CHAVEZ', 'BAAS', '9812035793', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'CHBSLD66060604M000', '', '39', 'COL AMPL ESPERANZA', 'C TAMARINDO', '165', '24080', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-019', 'LIDIA JESUS NOVELO AVILA', 'LIDIA JESUS', 'NOVELO', 'AVILA', '9811750402', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'NVAVLD59122404M600', '', '44', 'COL SANTA LUCIA', 'C 16', '90 B', '24020', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-020', 'PAULINA MEX NAAL', 'LINA ARELY DE MONSERRAT', 'MEX', 'CANO', '9811143260', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'MXNLPL61062904M100', '', '379', 'BARR BENITO JUAREZ', 'C 14', 'S/N', '24810', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-021', 'LISZET BEATRYZ PENICHE ORTEGON', 'LISZET BEATRYZ', 'PENICHE', 'ORTEGON', '9811589819', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'PNORLS83040404M500', '', '83', 'COL CARMELO', 'C 2 MZ 30', 'LT 14', '24070', 'ESTUDIANTE', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-022', 'MAGDALENA MELLADO ROMERO', 'MAGDALENA', 'MELLADO', 'ROMERO', '9811325327', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'MLRMMG83072204M200', '', '57', 'BARR SANTA ANA', 'C NICARAGUA', '41', '24050', 'ESTUDIANTE', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-023', 'MARIA ESTHER TUN DZIB', 'MARIA ESTHER', 'DZIB', '', '9811082308', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'TNDZES69010604M200', '', '172', '', 'DOMICILIO CONOCIDO', 'S/N', '24920', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-024', 'MARIA FIDELINA CHAN RAMIREZ', 'MARIA FIDELINA', 'CHAN', 'RAMIREZ', '9811223482', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'CHRMFD68052804M500', '', '39', 'COL AMPL ESPERANZA', 'C PAPAYA MZ 1', 'LT 9', '24080', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-025', 'MARIA GUILLERMINA REYES BELTRAN', 'MARIA GUILLERMINA', 'REYES', 'BELTRAN', '9812048879', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'RYBLGL69090804M800', '', '65', 'COL ESPERANZA', 'C 9', '114', '24080', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-026', 'MARIA TRINIDAD CONTRERAS CANTUN', 'MARIA TRINIDAD', 'CONTRERAS', 'CANTUN', '9811337314', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'CNCNTR67011426M700', '', '63', 'COL ESPERANZA', 'C 1', '39', '24080', 'EMPLEADO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-027', 'MARIA VERONICA FERNANDEZ ESCAMILLA', 'MARIA VERONICA', 'FERNANDEZ', 'ESCAMILLA', '9817514176', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'FRESVR72123004M701', '', '83', 'AMPL ESPERANZA', 'C PERA', '22', '24080', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-028', 'MATILDE DEL JESUS BORGES HEREDIA', 'MATILDE DEL JESUS', 'BORGES', 'HEREDIA', '9811384261', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'BRHRMT67010604M500', '', '83', 'FRACC HDA SANTA MARIA', 'C HUAYAMON MZ-A', 'LT39', '24085', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-029', 'MOISES BACELIS POOT', 'MOISES', 'POOT', '', '9811705622', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'BCPTMS85030204H100', '', '180', 'LOC BACABCHEN', 'C SIN NOMBRE', 'S/N', '00000', 'JORNALERO O PEON', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-030', 'OSCAR GABRIEL XX CHI', 'OSCAR ALEJANDRO', 'CHI', 'SULUB', '9811055410', 'Movilizador Territorial', 'COMPLETO_VERIFICADO', 'XXCHOS84092904H500', '', '167', 'BARR SAN ROMAN NUNKINI', 'C 15', '53', '24910', 'EMPLEADO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-031', 'PATRICIA ARACELI MEZQUITA US', 'PATRICIA', 'MEZQUITA', 'US', '9813478781', 'Promotor Comunitario', 'COMPLETO_VERIFICADO', 'MZUSPT82041804M200', '', '44', 'COL STA LUCIA', 'C NICTE HA', '4', '24020', 'ESTUDIANTE', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-032', 'ROBINSON HERNANDEZ ROSADO', 'ROBINSON', 'HERNANDEZ', 'ROSADO', '9817367813', 'Promotor Comunitario', 'COMPLETO_VERIFICADO', 'HRRSRB81051004H800', '', '39', 'COL AMPL ESPERANZA', 'C AMAPOLA MZA 6 LT', '106', '24080', 'ESTUDIANTE', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-033', 'ROGER JAVIER PASCACIO MENDEZ', 'ROGER JAVIER', 'PASCACIO', 'MENDEZ', '—', 'Promotor Comunitario', 'COMPLETO_VERIFICADO', 'PSMNRG86070604H400', '', '84', 'COL AMPL 4 CAMINOS', 'AV HEROE DE NACOZARI', '242', '24070', 'EMPLEADO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-034', 'RUBEN ALBERTO PEREZ COYOC', 'RUBEN ALBERTO', 'PEREZ', 'COYOC', '9812050930', 'Promotor Comunitario', 'COMPLETO_VERIFICADO', 'PRCYRB75011504H500', '', '83', 'AMPL ESPERANZA', 'C COLOSIO', '9', '24080', 'EMPLEADO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-035', 'RUBI ALEJANDRINA TELLO QUINTANA', 'RUBI ALEJANDRINA', 'TELLO', 'QUINTANA', '9811291759', 'Promotor Comunitario', 'COMPLETO_VERIFICADO', 'TLQNRB75092904M300', '', '80', 'INFONAVIT J SIERRA MENDEZ', 'CALLE 14 MZA 3', 'LT 10', '24070', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-036', 'TERESA DE JESUS GUEVARA MARTINEZ', 'TERESA DE JESUS', 'GUEVARA', 'MARTINEZ', '9811006573', 'Promotor Comunitario', 'DATOS_INCOMPLETOS', 'NO DISPONIBLE / INCOMPLETO', '', 'D3', 'Distrito 03', '—', 'S/N', '24000', 'Ciudadano', 'Datos incompletos / No localizado en padrón')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-037', 'YAMILE EUNICE CRUZ DORANTES', 'YAMILE EUNICE', 'CRUZ', 'DORANTES', '9812061987', 'Promotor Comunitario', 'COMPLETO_VERIFICADO', 'CRDRYM85020204M600', '', '81', 'INF KALA', 'C CHANCALA', '54', '24085', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-038', 'ZORAYDA PEREZ HEREDIA', 'ZORAYDA', 'PEREZ', 'HEREDIA', '9811295196', 'Promotor Comunitario', 'DATOS_INCOMPLETOS', 'NO DISPONIBLE / INCOMPLETO', '', 'D3', 'Distrito 03', '—', 'S/N', '24000', 'Ciudadano', 'Datos incompletos / No localizado en padrón')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-039', 'GILBERTO ROMAN TORRES VALLEJOS', 'GILBERTO ROMAN', 'TORRES', 'VALLEJOS', '9811813923', 'Promotor Comunitario', 'COMPLETO_VERIFICADO', 'TRVLGL70091404H600', '', '459', 'COL MORELOS', 'C 24 X 39', '138', '24350', 'TRABAJADOR POR SU CUENTA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-040', 'MARIANA GUADALUPE PACHECO BARRERA', 'MARIANA', 'PACHECO', 'BARRERA', '9811477022', 'Promotor Comunitario', 'COMPLETO_VERIFICADO', 'PCBRMR86072604M300', '', '79', 'COL HEROE DE NACOZARI', 'C JESUS GARCIA CORONA', '1', '24070', 'AMA DE CASA', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-041', 'FABIOLA', 'FABIOLA', '', '', '—', 'Promotor Comunitario', 'DATOS_INCOMPLETOS', 'NO DISPONIBLE / INCOMPLETO', '', 'D3', 'Distrito 03', '—', 'S/N', '24000', 'Ciudadano', 'Datos incompletos / No localizado en padrón')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-042', 'ARELY', 'ARELY', '', '', '—', 'Promotor Comunitario', 'DATOS_INCOMPLETOS', 'NO DISPONIBLE / INCOMPLETO', '', 'D3', 'Distrito 03', '—', 'S/N', '24000', 'Ciudadano', 'Datos incompletos / No localizado en padrón')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-043', 'ESPERANZA ESTRADA BALAN', 'ESPERANZA', 'ESTRADA', '', '—', 'Promotor Comunitario', 'COMPLETO_VERIFICADO', 'ESBLES57070604M100', '', '79', 'FRACC SIGLO XXI', 'C APUS', '56', '24070', 'EMPLEADO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;

INSERT INTO public.estructura_territorial (codigo_miembro, nombre_completo, nombres, apellido_paterno, apellido_materno, telefono, rol_territorial, estatus_padron, clave_elector, curp, seccion, colonia, calle, num_ext, codigo_postal, ocupacion, notas)
VALUES ('lid-044', 'ROCIO ZULMA ALCOCER ESPINOZA', 'ROCIO ZULMA', 'ALCOCER', '', '9811043733', 'Promotor Comunitario', 'COMPLETO_VERIFICADO', 'ALESRC73050504M001', '', '79', 'FRACC SIGLO XXI', 'C PRIMERA MZ XCIII', 'LT 119', '24085', 'EMPLEADO', 'Verificado con Padrón INE')
ON CONFLICT (codigo_miembro) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo, telefono = EXCLUDED.telefono, rol_territorial = EXCLUDED.rol_territorial, estatus_padron = EXCLUDED.estatus_padron, clave_elector = EXCLUDED.clave_elector, seccion = EXCLUDED.seccion, colonia = EXCLUDED.colonia;