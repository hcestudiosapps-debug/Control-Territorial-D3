import json

with open("data/gestiones_reales.json", "r", encoding="utf-8") as f:
    gestiones = json.load(f)

with open("data/secciones_kml.json", "r", encoding="utf-8") as f:
    secciones = json.load(f)

print(f"Total Gestiones: {len(gestiones)}, Total Secciones KML: {len(secciones)}")

# Group gestiones by Leader and Section
leaders = {}
sections_map = {}

for g in gestiones:
    lider = g.get('lider_territorial') or 'Comité Territorial D3'
    sec = g.get('beneficiario', {}).get('seccion', '43')
    colonia = g.get('beneficiario', {}).get('colonia', 'D3')
    tipo = g.get('tipo', 'Apoyo')
    
    if lider not in leaders:
        leaders[lider] = {'secciones': set(), 'colonias': set(), 'apoyos': 0, 'gestiones': []}
    leaders[lider]['secciones'].add(sec)
    leaders[lider]['colonias'].add(colonia)
    leaders[lider]['apoyos'] += 1
    leaders[lider]['gestiones'].append({
        'folio': g.get('folio'),
        'beneficiario': g.get('beneficiario', {}).get('nombre_completo'),
        'tipo': tipo,
        'seccion': sec
    })

print("\nReal Territorial Leaders in KML:")
for l, data in leaders.items():
    print(f"  Leader: '{l}' -> {data['apoyos']} gestiones | Sections: {list(data['secciones'])} | Colonias: {list(data['colonias'])}")

