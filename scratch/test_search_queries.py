import sqlite3
import unicodedata
import re
import time

SQLITE_PATH = r"c:\Users\Whoami\Desktop\Control Terriorial\data\padron_campeche.sqlite"

def normalize_text(text):
    if not text: return ""
    text = unicodedata.normalize('NFD', text).encode('ascii', 'ignore').decode('utf-8')
    return re.sub(r'[^A-Z0-9\s]', '', text.upper()).strip()

def search_padron(query, limit=20):
    t0 = time.time()
    conn = sqlite3.connect(SQLITE_PATH)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    
    norm_q = normalize_text(query)
    tokens = [t for t in norm_q.split() if t]
    
    if not tokens:
        return {'results': [], 'total': 0, 'time_ms': 0}
        
    fts_clause = " AND ".join([f'"{t}"*' for t in tokens])
    
    try:
        cur.execute(f"""
            SELECT p.*, bm25(padron_fts) as rank
            FROM padron_fts f
            JOIN padron p ON f.rowid = p.id
            WHERE padron_fts MATCH ?
            ORDER BY rank ASC
            LIMIT ?
        """, (fts_clause, limit))
        rows = cur.fetchall()
        
        cur.execute(f"""
            SELECT count(*)
            FROM padron_fts
            WHERE padron_fts MATCH ?
        """, (fts_clause,))
        total = cur.fetchone()[0]
    except Exception as e:
        conditions = " AND ".join(["nombre_normalizado LIKE ?" for _ in tokens])
        params = [f"%{t}%" for t in tokens]
        cur.execute(f"SELECT * FROM padron WHERE {conditions} LIMIT {limit}", params)
        rows = cur.fetchall()
        total = len(rows)

    conn.close()
    elapsed_ms = (time.time() - t0) * 1000
    
    return {
        'query': query,
        'tokens': tokens,
        'total': total,
        'elapsed_ms': elapsed_ms,
        'results': [dict(r) for r in rows]
    }

test_queries = [
    "Rodolfo Haas",
    "Rodolfo",
    "Haas",
    "Rodolfo Coox",
    "Haas Coox",
    "Coox Rodolfo",
    "Rodolfo Haas Coox",
    "Ángel",
    "Angel",
    "José",
    "Jose",
    "Méndez"
]

print("==================================================")
print("TESTING TOKEN SEARCH AGAINST 473,862 RECORDS")
print("==================================================")

for q in test_queries:
    res = search_padron(q, limit=5)
    print(f"\nQuery: '{q}' -> Found {res['total']} matches in {res['elapsed_ms']:.2f} ms")
    for r in res['results'][:3]:
        print(f"   * {r['nombre_completo']} | Clave: {r['clave_elector']} | Sec: {r['seccion']} | {r['calle']} {r['colonia']}")

