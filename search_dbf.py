import sys
import os
import json
import sqlite3
import unicodedata
import re
import time

WORKSPACE = os.path.dirname(os.path.abspath(__file__))
SQLITE_PATH = os.path.join(WORKSPACE, "data", "padron_campeche.sqlite")

def normalize_text(text):
    if not text: return ""
    text = unicodedata.normalize('NFD', text).encode('ascii', 'ignore').decode('utf-8')
    return re.sub(r'[^A-Z0-9\s]', '', text.upper()).strip()

def main():
    q = sys.argv[1] if len(sys.argv) > 1 else ""
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 24
    page = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    offset = (page - 1) * limit

    norm_q = normalize_text(q)
    tokens = [t for t in norm_q.split() if t]

    if not tokens:
        print(json.dumps({'query': q, 'total': 0, 'results': [], 'elapsed_ms': 0, 'page': page, 'limit': limit}, ensure_ascii=False))
        return

    t0 = time.time()
    conn = sqlite3.connect(SQLITE_PATH)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    fts_clause = " AND ".join([f'"{t}"*' for t in tokens])

    try:
        cur.execute("SELECT count(*) FROM padron_fts WHERE padron_fts MATCH ?", (fts_clause,))
        total = cur.fetchone()[0]

        cur.execute("""
            SELECT p.*, bm25(padron_fts) as rank
            FROM padron_fts f
            JOIN padron p ON f.rowid = p.id
            WHERE padron_fts MATCH ?
            ORDER BY rank ASC
            LIMIT ? OFFSET ?
        """, (fts_clause, limit, offset))
        rows = cur.fetchall()
        results = [dict(r) for r in rows]
    except Exception as e:
        conditions = " AND ".join(["nombre_normalizado LIKE ?" for _ in tokens])
        params = [f"%{t}%" for t in tokens]
        
        cur.execute(f"SELECT count(*) FROM padron WHERE {conditions}", params)
        total = cur.fetchone()[0]
        
        cur.execute(f"SELECT * FROM padron WHERE {conditions} LIMIT ? OFFSET ?", params + [limit, offset])
        results = [dict(r) for r in cur.fetchall()]

    conn.close()
    elapsed_ms = (time.time() - t0) * 1000

    print(json.dumps({
        'query': q,
        'tokens': tokens,
        'total': total,
        'page': page,
        'limit': limit,
        'elapsed_ms': round(elapsed_ms, 2),
        'results': results
    }, ensure_ascii=False))

if __name__ == '__main__':
    main()
