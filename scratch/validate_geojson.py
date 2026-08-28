import json

with open("data/secciones_kml.json", "r", encoding="utf-8") as f:
    secciones = json.load(f)

print(f"Total sections: {len(secciones)}")
for idx, s in enumerate(secciones):
    coords = s.get("coordinates")
    stype = s.get("type")
    
    if stype == "Polygon":
        # Check if coordinates is list of rings
        if not isinstance(coords, list) or len(coords) == 0:
            print(f"[{idx}] {s['name']} INVALID coords: {coords}")
        else:
            ring = coords[0]
            if not isinstance(ring, list) or len(ring) < 3:
                print(f"[{idx}] {s['name']} Ring too short: {len(ring)}")
            for p in ring:
                if not isinstance(p, list) or len(p) < 2 or not isinstance(p[0], (int, float)) or not isinstance(p[1], (int, float)):
                    print(f"[{idx}] {s['name']} Invalid point: {p}")
    elif stype == "Point":
        if not isinstance(coords, list) or len(coords) < 2 or not isinstance(coords[0], (int, float)) or not isinstance(coords[1], (int, float)):
            print(f"[{idx}] {s['name']} Invalid Point coords: {coords}")

print("Validation completed.")
