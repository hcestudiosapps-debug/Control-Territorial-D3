from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import urllib.parse
import json
import sqlite3
import os
import unicodedata
import re
import time

PORT = 8080
WORKSPACE = os.path.dirname(os.path.abspath(__file__))
SQLITE_PATH = os.path.join(WORKSPACE, "data", "padron_campeche.sqlite")

def normalize_text(text):
    if not text: return ""
    text = unicodedata.normalize('NFD', text).encode('ascii', 'ignore').decode('utf-8')
    return re.sub(r'[^A-Z0-9\s]', '', text.upper()).strip()

class AppHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WORKSPACE, **kwargs)

    def end_headers(self):
        # Forzar SIEMPRE archivos frescos: nada de caché del navegador.
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        
        if parsed.path == '/api/padron/search':
            params = urllib.parse.parse_qs(parsed.query)
            q = params.get('q', [''])[0].strip()
            limit = int(params.get('limit', ['24'])[0])
            page = int(params.get('page', ['1'])[0])
            offset = (page - 1) * limit

            response_data = self.search_database(q, limit, offset)
            
            body = json.dumps(response_data, ensure_ascii=False).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(body)
            return

        return super().do_GET()

    def search_database(self, query, limit=24, offset=0):
        if not os.path.exists(SQLITE_PATH):
            return {'total': 0, 'results': [], 'error': 'Database not indexed'}

        norm_q = normalize_text(query)
        tokens = [t for t in norm_q.split() if t]

        if not tokens:
            return {'total': 0, 'results': [], 'page': 1, 'limit': limit, 'elapsed_ms': 0}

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
            rows = cur.fetchall()
            results = [dict(r) for r in rows]

        conn.close()
        elapsed_ms = (time.time() - t0) * 1000

        return {
            'query': query,
            'tokens': tokens,
            'total': total,
            'page': (offset // limit) + 1,
            'limit': limit,
            'elapsed_ms': round(elapsed_ms, 2),
            'results': results
        }

if __name__ == '__main__':
    server = ThreadingHTTPServer(('', PORT), AppHandler)
    print(f"Control Territorial Server listening on port {PORT}")
    server.serve_forever()