import time
import struct
import unicodedata
import re

DBF_PATH = r"c:\Users\Whoami\Desktop\Control Terriorial\CAMPECHE.DBF"

def normalize_token(t):
    if not t: return ""
    t = unicodedata.normalize('NFD', t).encode('ascii', 'ignore').decode('utf-8')
    return re.sub(r'[^A-Z0-9]', '', t.upper())

t0 = time.time()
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
    raw_data = f.read()

t_load = time.time()
print(f"Loaded {num_records:,} records ({len(raw_data)/1024/1024:.1f} MB) in {t_load - t0:.2f}s")

# Test search for tokens: "RODOLFO", "HAAS"
query = "Rodolfo Haas"
q_tokens = [normalize_token(t) for t in query.split() if normalize_token(t)]
print("Query tokens:", q_tokens)

t_search_start = time.time()
results = []

for i in range(num_records):
    offset = i * record_len
    if raw_data[offset] == 0x2A: continue # deleted
    
    # NOMBRES is at offset + 1 + 18 (len 32)
    # APE_PAT is at offset + 1 + 18 + 32 (len 32)
    # APE_MAT is at offset + 1 + 18 + 32 + 32 (len 42)
    # Let's extract them directly by fixed offsets!
    nombres_raw = raw_data[offset + 19 : offset + 51].decode('latin1', errors='replace').strip()
    ape_pat_raw = raw_data[offset + 51 : offset + 83].decode('latin1', errors='replace').strip()
    ape_mat_raw = raw_data[offset + 83 : offset + 125].decode('latin1', errors='replace').strip()
    
    norm_nombres = normalize_token(nombres_raw)
    norm_pat = normalize_token(ape_pat_raw)
    norm_mat = normalize_token(ape_mat_raw)
    
    # Check if all query tokens match any of the fields
    matches_all = True
    score = 0
    
    for qt in q_tokens:
        matched = False
        if qt in norm_nombres:
            matched = True
            score += 100 if qt == norm_nombres else 50
        if qt in norm_pat:
            matched = True
            score += 120 if qt == norm_pat else 60
        if qt in norm_mat:
            matched = True
            score += 90 if qt == norm_mat else 40
            
        if not matched:
            matches_all = False
            break
            
    if matches_all and score > 0:
        identif_raw = raw_data[offset + 1 : offset + 19].decode('latin1', errors='replace').strip()
        secc_raw = raw_data[offset + 285 : offset + 289].decode('latin1', errors='replace').strip()
        results.append({
            'score': score,
            'identif': identif_raw,
            'nombres': nombres_raw,
            'ape_pat': ape_pat_raw,
            'ape_mat': ape_mat_raw,
            'secc': secc_raw
        })

t_search_end = time.time()
print(f"Searched all 473,862 records in {t_search_end - t_search_start:.3f}s! Found {len(results)} matches.")
results.sort(key=lambda x: x['score'], reverse=True)
for r in results[:10]:
    print(" ", r)
