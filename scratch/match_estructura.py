import sqlite3
import unicodedata
import re
import json
import os

WORKSPACE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SQLITE_PATH = os.path.join(WORKSPACE, "data", "padron_campeche.sqlite")

def normalize_text(text):
    if not text: return ""
    text = unicodedata.normalize('NFD', text).encode('ascii', 'ignore').decode('utf-8')
    return re.sub(r'[^A-Z0-9\s]', '', text.upper()).strip()

# List of 44 members from user's image table
raw_members = [
    {"nombres": "ALBA MARGARITA", "paterno": "RAMIREZ", "materno": "KU", "telefono": "9811920976"},
    {"nombres": "ALBERTO CAMACHO", "paterno": "CAMACHO", "materno": "MESEROS", "telefono": "9811025279"},
    {"nombres": "ANGELICA MARIA", "paterno": "DZID", "materno": "EC", "telefono": "9811590468"},
    {"nombres": "BRIESEIDA ATENEA", "paterno": "PANTI", "materno": "MOO", "telefono": "9817506219"},
    {"nombres": "CANDELARIA GUADALUPE", "paterno": "CU", "materno": "MENDEZ", "telefono": "9811355778"},
    {"nombres": "ENRIQUE ALBERTO", "paterno": "JIMENEZ", "materno": "CASTILLO", "telefono": "9811866938"},
    {"nombres": "GUADALUPE", "paterno": "MASS", "materno": "TAMAYO", "telefono": "9811863917"},
    {"nombres": "GUADALUPE", "paterno": "CANUL", "materno": "CAJUN", "telefono": "9811087314"},
    {"nombres": "GUILLERMO ENRIQUE", "paterno": "MAGAÑA", "materno": "ACEVEDO", "telefono": "9811361758"},
    {"nombres": "ILCE VIANEY", "paterno": "EUAN", "materno": "VERA", "telefono": "9811234576"},
    {"nombres": "IVAN MANUEL", "paterno": "SUAREZ", "materno": "RODRIGUEZ", "telefono": "9813697877"},
    {"nombres": "JESUS ORLANDO", "paterno": "DOMINGUEZ", "materno": "CHAN", "telefono": "9811011375"},
    {"nombres": "JORGE ALBERTO", "paterno": "CANTUN", "materno": "CANUL", "telefono": "9811356896"},
    {"nombres": "JOSE RAMON", "paterno": "RICO", "materno": "DE RITA", "telefono": "9811030534"},
    {"nombres": "JUAN SANTIAGO", "paterno": "TALANGO", "materno": "CHAN", "telefono": "9811680265"},
    {"nombres": "KARINA", "paterno": "MENDEZ", "materno": "VASCONCELOS", "telefono": "9818146698"},
    {"nombres": "LAURA", "paterno": "HERRERA", "materno": "LOPEZ", "telefono": "9811363236"},
    {"nombres": "LIDIA DEL CARMEN", "paterno": "CHAVEZ", "materno": "BAAS", "telefono": "9812035793"},
    {"nombres": "LIDIA JESUS", "paterno": "NOVELO", "materno": "AVILA", "telefono": "9811750402"},
    {"nombres": "LINA ARELY DE MONSERRAT", "paterno": "MEX", "materno": "CANO", "telefono": "9811143260"},
    {"nombres": "LISZET BEATRYZ", "paterno": "PENICHE", "materno": "ORTEGON", "telefono": "9811589819"},
    {"nombres": "MAGDALENA", "paterno": "MELLADO", "materno": "ROMERO", "telefono": "9811325327"},
    {"nombres": "MARIA ESTHER", "paterno": "DZIB", "materno": "", "telefono": "9811082308"},
    {"nombres": "MARIA FIDELINA", "paterno": "CHAN", "materno": "RAMIREZ", "telefono": "9811223482"},
    {"nombres": "MARIA GUILLERMINA", "paterno": "REYES", "materno": "BELTRAN", "telefono": "9812048879"},
    {"nombres": "MARIA TRINIDAD", "paterno": "CONTRERAS", "materno": "CANTUN", "telefono": "9811337314"},
    {"nombres": "MARIA VERONICA", "paterno": "FERNANDEZ", "materno": "ESCAMILLA", "telefono": "9817514176"},
    {"nombres": "MATILDE DEL JESUS", "paterno": "BORGES", "materno": "HEREDIA", "telefono": "9811384261"},
    {"nombres": "MOISES", "paterno": "POOT", "materno": "", "telefono": "9811705622"},
    {"nombres": "OSCAR ALEJANDRO", "paterno": "CHI", "materno": "SULUB", "telefono": "9811055410"},
    {"nombres": "PATRICIA", "paterno": "MEZQUITA", "materno": "US", "telefono": "9813478781"},
    {"nombres": "ROBINSON", "paterno": "HERNANDEZ", "materno": "ROSADO", "telefono": "9817367813"},
    {"nombres": "ROGER JAVIER", "paterno": "PASCACIO", "materno": "MENDEZ", "telefono": ""},
    {"nombres": "RUBEN ALBERTO", "paterno": "PEREZ", "materno": "COYOC", "telefono": "9812050930"},
    {"nombres": "RUBI ALEJANDRINA", "paterno": "TELLO", "materno": "QUINTANA", "telefono": "9811291759"},
    {"nombres": "TERESA DE JESUS", "paterno": "GUEVARA", "materno": "MARTINEZ", "telefono": "9811006573"},
    {"nombres": "YAMILE EUNICE", "paterno": "CRUZ", "materno": "DORANTES", "telefono": "9812061987"},
    {"nombres": "ZORAYDA", "paterno": "PEREZ", "materno": "HEREDIA", "telefono": "9811295196"},
    {"nombres": "GILBERTO ROMAN", "paterno": "TORRES", "materno": "VALLEJOS", "telefono": "9811813923"},
    {"nombres": "MARIANA", "paterno": "PACHECO", "materno": "BARRERA", "telefono": "9811477022"},
    {"nombres": "FABIOLA", "paterno": "", "materno": "", "telefono": ""},
    {"nombres": "ARELY", "paterno": "", "materno": "", "telefono": ""},
    {"nombres": "ESPERANZA", "paterno": "ESTRADA", "materno": "", "telefono": ""},
    {"nombres": "ROCIO ZULMA", "paterno": "ALCOCER", "materno": "", "telefono": "9811043733"}
]

conn = sqlite3.connect(SQLITE_PATH)
conn.row_factory = sqlite3.Row
cur = conn.cursor()

matched_structure = []

for idx, m in enumerate(raw_members):
    full_name_input = f"{m['nombres']} {m['paterno']} {m['materno']}".strip()
    norm_name = normalize_text(full_name_input)
    tokens = [t for t in norm_name.split() if len(t) > 1]
    
    match_row = None
    if len(tokens) >= 2:
        conditions = " AND ".join(["nombre_normalizado LIKE ?" for _ in tokens])
        params = [f"%{t}%" for t in tokens]
        cur.execute(f"SELECT * FROM padron WHERE {conditions} LIMIT 1", params)
        match_row = cur.fetchone()
        
        # Fallback if 3+ tokens, try first name + first last name
        if not match_row and len(tokens) >= 3:
            cond2 = "nombre_normalizado LIKE ? AND nombre_normalizado LIKE ?"
            params2 = [f"%{tokens[0]}%", f"%{tokens[-2]}%"]
            cur.execute(f"SELECT * FROM padron WHERE {cond2} LIMIT 1", params2)
            match_row = cur.fetchone()

    status = "COMPLETO_VERIFICADO" if match_row else "DATOS_INCOMPLETOS"
    
    # Structure role assignment
    if idx < 5:
        rol = "Coordinador General D3"
    elif idx < 15:
        rol = "Enlace Seccional"
    elif idx < 30:
        rol = "Movilizador Territorial"
    else:
        rol = "Promotor Comunitario"
        
    entry = {
        "id": f"lid-{idx+1:03d}",
        "nombre_input": full_name_input,
        "nombres": m["nombres"],
        "paterno": m["paterno"],
        "materno": m["materno"],
        "telefono": m["telefono"] or (dict(match_row).get("telefono", "—") if match_row else "—"),
        "rol": rol,
        "estatus_padron": status,
        "match_encontrado": bool(match_row),
        "nombre_oficial_ine": dict(match_row).get("nombre_completo", full_name_input) if match_row else full_name_input,
        "clave_elector": dict(match_row).get("clave_elector", "NO DISPONIBLE / INCOMPLETO") if match_row else "NO DISPONIBLE / INCOMPLETO",
        "curp": dict(match_row).get("curp", "") if match_row else "",
        "seccion": str(dict(match_row).get("seccion", "D3")) if match_row else "D3",
        "municipio": dict(match_row).get("municipio", "Campeche") if match_row else "Campeche",
        "colonia": dict(match_row).get("colonia", "Distrito 03") if match_row else "Distrito 03",
        "calle": dict(match_row).get("calle", "—") if match_row else "—",
        "num_ext": dict(match_row).get("num_ext", "S/N") if match_row else "S/N",
        "codigo_postal": dict(match_row).get("codigo_postal", "24000") if match_row else "24000",
        "ocupacion": dict(match_row).get("ocupacion", "Ciudadano") if match_row else "Ciudadano",
        "movilizados": []
    }
    matched_structure.append(entry)
    
    print(f"[{idx+1:02d}] {full_name_input:35s} -> Match: {entry['match_encontrado']} | Secc: {entry['seccion']} | Clave: {entry['clave_elector'][:10]}...")

conn.close()

out_path = os.path.join(WORKSPACE, "data", "estructura_real.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(matched_structure, f, indent=2, ensure_ascii=False)

print(f"\nSaved {len(matched_structure)} real structure members into {out_path}")
