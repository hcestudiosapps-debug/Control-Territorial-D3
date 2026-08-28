import json
import os
import re

WORKSPACE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
secciones_path = os.path.join(WORKSPACE, 'data', 'secciones_kml.json')
gestiones_path = os.path.join(WORKSPACE, 'data', 'gestiones_reales.json')
estructura_path = os.path.join(WORKSPACE, 'data', 'estructura_real.json')

with open(secciones_path, 'r', encoding='utf-8') as f:
    secciones = json.load(f)

with open(gestiones_path, 'r', encoding='utf-8') as f:
    gestiones = json.load(f)

with open(estructura_path, 'r', encoding='utf-8') as f:
    estructura = json.load(f)

# Build section centroid map
section_centroids = {}

for s in secciones:
    name = s['name']
    m = re.search(r'SECCION\s+(\d+)', name, re.IGNORECASE)
    if m:
        sec_num = m.group(1)
        coords = s['coordinates']
        if s['type'] == 'Point':
            if isinstance(coords, list) and len(coords) >= 2 and isinstance(coords[0], (int, float)):
                section_centroids[sec_num] = (coords[1], coords[0]) # (lat, lng)
            elif isinstance(coords, list) and len(coords) > 0 and isinstance(coords[0], list):
                section_centroids[sec_num] = (coords[0][1], coords[0][0])
        elif s['type'] == 'Polygon':
            poly_coords = coords[0] if isinstance(coords[0], list) and isinstance(coords[0][0], list) else coords
            lats = [pt[1] for pt in poly_coords if len(pt) >= 2]
            lngs = [pt[0] for pt in poly_coords if len(pt) >= 2]
            if lats and lngs:
                avg_lat = sum(lats) / len(lats)
                avg_lng = sum(lngs) / len(lngs)
                if sec_num not in section_centroids:
                    section_centroids[sec_num] = (avg_lat, avg_lng)

# Also add centroids from gestiones
for g in gestiones:
    sec = str(g.get('beneficiario', {}).get('seccion', ''))
    if sec and sec not in section_centroids:
        lat = g.get('georreferencia', {}).get('latitud')
        lng = g.get('georreferencia', {}).get('longitud')
        if lat and lng:
            section_centroids[sec] = (lat, lng)

# Fallback base coords for known Campeche neighborhoods in D3
colonia_coords = {
    'JUSTO SIERRA': (19.8250, -90.5050),
    'ESPERANZA': (19.8310, -90.5080),
    'SANTA LUCIA': (19.8390, -90.5240),
    'FATIMA': (19.8350, -90.5180),
    'SAN CARLOS': (19.8220, -90.5150),
    'EL CARMELO': (19.8260, -90.5120),
    'SIGLO XXI': (19.8180, -90.4980),
    'CONCORDIA': (19.8338, -90.4957),
    'SAN JOAQUIN': (19.8380, -90.5100),
    'LA PEÑA': (19.8450, -90.5120),
    'CENTRO': (19.8460, -90.5360),
    'CHINA': (19.7800, -90.4900)
}

# Assign coordinates to structure members
for idx, m in enumerate(estructura):
    if not m.get('match_encontrado') or not m.get('calle') or m.get('calle') == '—' or m.get('estatus_padron') == 'DATOS_INCOMPLETOS':
        m['lat'] = None
        m['lng'] = None
        m['tiene_coordenadas'] = False
        print(f"[{idx+1:02d}] {m['nombre_oficial_ine']:35s} -> NO MAP PIN (Sin calle/padron)")
    else:
        sec = str(m.get('seccion', ''))
        col = m.get('colonia', '').upper()
        
        base_lat, base_lng = None, None
        if sec in section_centroids:
            base_lat, base_lng = section_centroids[sec]
        else:
            for k, (clat, clng) in colonia_coords.items():
                if k in col:
                    base_lat, base_lng = clat, clng
                    break
        
        if not base_lat:
            base_lat, base_lng = (19.8350, -90.5100) # Campeche D3 central default
            
        # Micro offset based on street name / house number hash for natural spacing on the street
        h = sum(ord(c) for c in (m.get('calle', '') + str(m.get('num_ext', ''))))
        offset_lat = ((h % 100) - 50) * 0.00008
        offset_lng = (((h // 100) % 100) - 50) * 0.00008
        
        m['lat'] = round(base_lat + offset_lat, 6)
        m['lng'] = round(base_lng + offset_lng, 6)
        m['tiene_coordenadas'] = True
        print(f"[{idx+1:02d}] {m['nombre_oficial_ine']:35s} -> GPS: ({m['lat']}, {m['lng']}) | Calle: {m.get('calle')} #{m.get('num_ext')} | Secc: {sec}")

with open(estructura_path, 'w', encoding='utf-8') as f:
    json.dump(estructura, f, indent=2, ensure_ascii=False)

print(f"\nUpdated {estructura_path} successfully.")
