import sqlite3
import struct
import os
import time
import unicodedata
import re

WORKSPACE = r"c:\Users\Whoami\Desktop\Control Terriorial"
DBF_PATH = os.path.join(WORKSPACE, "CAMPECHE.DBF")
SQLITE_PATH = os.path.join(WORKSPACE, "data", "padron_campeche.sqlite")
os.makedirs(os.path.join(WORKSPACE, "data"), exist_ok=True)

def normalize_text(text):
    if not text: return ""
    text = unicodedata.normalize('NFD', text).encode('ascii', 'ignore').decode('utf-8')
    return re.sub(r'[^A-Z0-9\s]', '', text.upper()).strip()

t0 = time.time()
print("Starting SQLite index rebuild with 100% pure DBF fields...")

if os.path.exists(SQLITE_PATH):
    try: os.remove(SQLITE_PATH)
    except Exception as e: print("Could not remove old sqlite file:", e)

conn = sqlite3.connect(SQLITE_PATH)
cur = conn.cursor()

cur.execute("PRAGMA journal_mode = WAL;")
cur.execute("PRAGMA synchronous = NORMAL;")

cur.execute("""
CREATE TABLE padron (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dbf_row_index INTEGER,
    source_file TEXT,
    clave_elector TEXT,
    nombres TEXT,
    primer_nombre TEXT,
    segundo_nombre TEXT,
    apellido_paterno TEXT,
    apellido_materno TEXT,
    nombre_completo TEXT,
    nombre_normalizado TEXT,
    calle TEXT,
    num_ext TEXT,
    num_int TEXT,
    colonia TEXT,
    codigo_postal TEXT,
    ocupacion TEXT,
    folio TEXT,
    ubicacion TEXT,
    edo TEXT,
    dtto TEXT,
    municipio TEXT,
    seccion TEXT,
    localidad TEXT
);
""")

cur.execute("""
CREATE VIRTUAL TABLE padron_fts USING fts5(
    nombre_normalizado,
    clave_elector,
    content='padron',
    content_rowid='id'
);
""")

with open(DBF_PATH, 'rb') as f:
    header = f.read(32)
    version, yy, mm, dd, num_records, header_len, record_len = struct.unpack('<BBBBIHH', header[:12])
    
    fields = []
    while f.tell() < header_len - 1:
        fb = f.read(1)
        if not fb or fb in (b'\r', b'\x0d'): break
        f_data = fb + f.read(31)
        name = f_data[:11].split(b'\x00')[0].decode('latin1', errors='ignore').strip()
        typ = chr(f_data[11])
        length = f_data[16]
        decimal = f_data[17]
        fields.append((name, typ, length, decimal))
        
    f.seek(header_len)
    batch = []
    
    for i in range(num_records):
        rec_bytes = f.read(record_len)
        if not rec_bytes: break
        if rec_bytes[0] == 0x2A: continue
        
        offset = 1
        rec = {}
        for name, typ, length, dec in fields:
            val = rec_bytes[offset:offset+length].decode('latin1', errors='replace').strip()
            rec[name] = val
            offset += length
            
        nombres = rec.get('NOMBRES', '')
        ape_pat = rec.get('APE_PAT', '')
        ape_mat = rec.get('APE_MAT', '')
        
        n_parts = nombres.split()
        primer_nom = n_parts[0] if len(n_parts) > 0 else ''
        segundo_nom = " ".join(n_parts[1:]) if len(n_parts) > 1 else ''
        
        nombre_comp = f"{nombres} {ape_pat} {ape_mat}".strip()
        nombre_norm = normalize_text(f"{primer_nom} {segundo_nom} {ape_pat} {ape_mat}")
        
        row = (
            i + 1,
            "CAMPECHE.DBF",
            rec.get('IDENTIF', ''),
            nombres,
            primer_nom,
            segundo_nom,
            ape_pat,
            ape_mat,
            nombre_comp,
            nombre_norm,
            rec.get('CALLE', ''),
            rec.get('NUM_EXT', ''),
            rec.get('NUM_INT', ''),
            rec.get('COLONIA', ''),
            rec.get('CODIGO_P', ''),
            rec.get('OCUP', ''),
            rec.get('NUM_FOL', ''),
            rec.get('UBICACION', ''),
            rec.get('EDO', ''),
            rec.get('DTTO', ''),
            rec.get('MUNICIPIO', ''),
            rec.get('SECC', ''),
            rec.get('LOC', '')
        )
        batch.append(row)
        
        if len(batch) >= 10000:
            cur.executemany("""
                INSERT INTO padron (
                    dbf_row_index, source_file, clave_elector, nombres, primer_nombre, segundo_nombre,
                    apellido_paterno, apellido_materno, nombre_completo, nombre_normalizado, calle,
                    num_ext, num_int, colonia, codigo_postal, ocupacion, folio, ubicacion, edo, dtto,
                    municipio, seccion, localidad
                ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """, batch)
            conn.commit()
            batch = []

    if batch:
        cur.executemany("""
            INSERT INTO padron (
                dbf_row_index, source_file, clave_elector, nombres, primer_nombre, segundo_nombre,
                apellido_paterno, apellido_materno, nombre_completo, nombre_normalizado, calle,
                num_ext, num_int, colonia, codigo_postal, ocupacion, folio, ubicacion, edo, dtto,
                municipio, seccion, localidad
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, batch)
        conn.commit()

# Populate FTS index
print("Populating FTS index...")
cur.execute("INSERT INTO padron_fts(rowid, nombre_normalizado, clave_elector) SELECT id, nombre_normalizado, clave_elector FROM padron;")
conn.commit()

# Indexes
print("Creating search indexes...")
cur.execute("CREATE INDEX idx_padron_norm ON padron(nombre_normalizado);")
cur.execute("CREATE INDEX idx_padron_clave ON padron(clave_elector);")
cur.execute("CREATE INDEX idx_padron_secc ON padron(seccion);")
cur.execute("CREATE INDEX idx_padron_row ON padron(dbf_row_index);")
conn.commit()
conn.close()

t1 = time.time()
print(f"Reindexed all {num_records:,} records in {t1 - t0:.2f}s with 100% exact raw DBF values!")
