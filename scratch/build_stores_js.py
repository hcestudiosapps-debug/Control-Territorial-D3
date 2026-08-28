import json
import os

WORKSPACE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
gestiones_path = os.path.join(WORKSPACE, 'data', 'gestiones_reales.json')
secciones_path = os.path.join(WORKSPACE, 'data', 'secciones_kml.json')
estructura_path = os.path.join(WORKSPACE, 'data', 'estructura_real.json')
stores_path = os.path.join(WORKSPACE, 'js', 'stores.js')

with open(gestiones_path, 'r', encoding='utf-8') as f:
    gestiones = json.load(f)

with open(secciones_path, 'r', encoding='utf-8') as f:
    secciones = json.load(f)

with open(estructura_path, 'r', encoding='utf-8') as f:
    estructura = json.load(f)

kml_features = []
for s in secciones:
    geom_coords = s['coordinates']
    geom_type = s.get('type', 'Polygon')
    if geom_type == 'Polygon':
        if isinstance(geom_coords, list) and len(geom_coords) > 0 and isinstance(geom_coords[0], list) and isinstance(geom_coords[0][0], (int, float)):
            geom_coords = [geom_coords]
    elif geom_type == 'Point':
        if isinstance(geom_coords, list) and len(geom_coords) > 0 and isinstance(geom_coords[0], list):
            geom_coords = geom_coords[0]
    
    kml_features.append({
        'type': 'Feature',
        'properties': {'name': s['name'], 'description': s.get('description', '')},
        'geometry': {'type': geom_type, 'coordinates': geom_coords}
    })

kml_data = {
    'type': 'FeatureCollection',
    'features': kml_features
}

code = f"""/* =================================================================
   STORE — Centralized State, Real Seed Datasets, KML & Supabase Sync
   Control Territorial D3 Campeche
   ================================================================= */

const INITIAL_GESTIONES_DATA = {json.dumps(gestiones, ensure_ascii=False)};
const INITIAL_SECCIONES_DATA = {json.dumps(secciones, ensure_ascii=False)};
const INITIAL_KML_GEOJSON = {json.dumps(kml_data, ensure_ascii=False)};
const INITIAL_ESTRUCTURA_DATA = {json.dumps(estructura, ensure_ascii=False)};

const Store = {{
    // Real normalized dataset (25 Gestiones with KML photos, coordinates & DBF match)
    gestiones: [...INITIAL_GESTIONES_DATA],

    // Real territorial sections (50 features: Polygons and Centroids)
    secciones: [...INITIAL_SECCIONES_DATA],

    // Real Territorial Leaders & Network (44 verified and normalized members)
    lideres: [...INITIAL_ESTRUCTURA_DATA],

    // Audit activities log
    actividades: [],

    // Offline / Online Sync Queue
    syncQueue: [],

    // Current Session User
    currentUser: null,

    // File Metadata
    dbfData: null,
    dbfFileName: 'CAMPECHE.DBF',
    dbfFileSize: 155901439,
    kmlData: INITIAL_KML_GEOJSON,
    kmlFileName: 'GESTIONES D3 V2.kml',
    kmlStats: {{ total: 75, points: 25, polygons: 50 }},
    
    users: [
        {{ id: 'u-001', nombre: 'Admin Territorial D3', email: 'admin@gob.mx', rol: 'Administrador', estado: 'Activo', ultimoAcceso: new Date().toISOString() }}
    ],

    config: {{
        supabaseUrl: 'https://eqefqqsdbseqfobvmsxz.supabase.co',
        supabaseKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVxZWZxcXNkYnNlcWZvYnZtc3h6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3ODk3NTUsImV4cCI6MjEwMzM2NTc1NX0.MJn8jk3a3dtH5UA-DxAiI8GARqpno-pxGWFLfeeLDVk',
        defaultZoom: 13,
        centerCoords: [19.835, -90.505] // Distrito 3 Campeche
    }},

    _initPromise: null,

    // Initialize Store with Real Data (Complete preloaded dataset + Supabase Cloud sync)
    async initData() {{
        if (this._initPromise) return this._initPromise;

        this._initPromise = (async () => {{
            // 1. Ensure initial activities
            if (this.gestiones.length > 0 && this.actividades.length === 0) {{
                this.gestiones.forEach((g, idx) => {{
                    this.actividades.push({{
                        id: typeof uuid === 'function' ? uuid() : 'act-' + (idx + 1),
                        usuario: g.lider_territorial || 'Admin Territorial D3',
                        usuario_email: 'admin@gob.mx',
                        accion: 'ENTREGA_APOYO',
                        entidad: 'GESTION',
                        entidad_id: g.id,
                        descripcion: `Entrega de apoyo (${{g.tipo}}) a ${{g.beneficiario?.nombre_completo || 'Ciudadano'}} en Sección ${{g.beneficiario?.seccion || '43'}}.`,
                        created_at: g.created_at || `2026-08-${{15 + (idx % 12)}}T10:30:00Z`
                    }});
                }});
            }}

            // 2. Sync with Supabase Cloud if configured
            if (typeof Supabase !== 'undefined' && Supabase.isConfigured && Supabase.isConfigured()) {{
                try {{
                    const sbGestiones = await gestionService.getAll();
                    if (Array.isArray(sbGestiones) && sbGestiones.length > 0) {{
                        this.gestiones = sbGestiones;
                        console.log(`✓ Synced ${{this.gestiones.length}} gestiones with Supabase Cloud.`);
                    }}
                }} catch (e) {{
                    console.warn('Supabase cloud sync in initData (using local database):', e);
                }}
            }}

            // 3. Trigger active view refresh
            if (typeof router !== 'undefined' && router.currentView) {{
                try {{
                    router.initView(router.currentView);
                }} catch (e) {{}}
            }}

            return true;
        }})();

        return this._initPromise;
    }}
}};
"""

with open(stores_path, 'w', encoding='utf-8') as out:
    out.write(code)

print(f"Generated {stores_path} successfully. Total size: {len(code)} bytes")
