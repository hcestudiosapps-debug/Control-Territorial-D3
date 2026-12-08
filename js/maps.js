/* =================================================================
   MAPS — GIS Engine, Leaflet Layers, Polygons, Markers & Base Maps
   Control Territorial D3 Campeche
   ================================================================= */

const mapInstances = {
    dashboard: null,
    main: null,
    kml: null,
    form: null
};

const mapLayers = {
    gestiones: null,
    kmlPolygons: null,
    baseTileLayer: null
};

let formMarker = null;

// Base Map Providers
const BASE_MAPS = {
    voyager: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    dark: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    osm: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
};

function createMapInstance(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return null;

    const defaults = { center: [19.835, -90.505], zoom: 13 };
    const opts = { ...defaults, ...options };
    const map = L.map(containerId, { zoomControl: true }).setView(opts.center, opts.zoom);

    // Add Base Tile Layer
    mapLayers.baseTileLayer = L.tileLayer(BASE_MAPS.voyager, {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; Control Territorial D3',
        maxZoom: 19
    }).addTo(map);

    setTimeout(() => map.invalidateSize(), 250);
    return map;
}

function switchBaseMap(mapType) {
    if (!mapInstances.main) return;
    const tileUrl = BASE_MAPS[mapType] || BASE_MAPS.voyager;

    if (mapLayers.baseTileLayer) {
        mapInstances.main.removeLayer(mapLayers.baseTileLayer);
    }
    mapLayers.baseTileLayer = L.tileLayer(tileUrl, { maxZoom: 19, subdomains: 'abcd' }).addTo(mapInstances.main);
    showToast(`Cambiado a mapa base: ${mapType}`, 'info');
}

// Marker Icon Styler by Support Type
function getGestionMarkerIcon(tipo) {
    const t = (tipo || '').toLowerCase();
    let bg = '#0284c7'; // Primary blue default
    let iconChar = '🤝';

    if (t.includes('préstamo') || t.includes('prestamo') || t.includes('plegable')) { bg = '#0369a1'; iconChar = '🪑'; }
    else if (t.includes('silla')) { bg = '#0284c7'; iconChar = '♿'; }
    else if (t.includes('huevo')) { bg = '#f59e0b'; iconChar = '🥚'; }
    else if (t.includes('despensa')) { bg = '#16a34a'; iconChar = '🛒'; }
    else if (t.includes('baston') || t.includes('bastón')) { bg = '#6366f1'; iconChar = '🦯'; }
    else if (t.includes('muleta')) { bg = '#4f46e5'; iconChar = '🩼'; }
    else if (t.includes('andadera')) { bg = '#10b981'; iconChar = '🚶'; }
    else if (t.includes('medicamento') || t.includes('salud')) { bg = '#ec4899'; iconChar = '💊'; }
    else if (t.includes('luminaria')) { bg = '#eab308'; iconChar = '💡'; }
    else if (t.includes('pintura')) { bg = '#f97316'; iconChar = '🎨'; }
    else if (t.includes('refrescos')) { bg = '#8b5cf6'; iconChar = '🥤'; }
    else if (t.includes('cine')) { bg = '#7c3aed'; iconChar = '🎬'; }
    else if (t.includes('posada') || t.includes('juguete')) { bg = '#e11d48'; iconChar = '🎁'; }
    else if (t.includes('escolar')) { bg = '#0ea5e9'; iconChar = '🎒'; }
    else if (t.includes('deportivo')) { bg = '#dc2626'; iconChar = '🥊'; }
    else if (t.includes('limpieza') || t.includes('deshierbe') || t.includes('descacharriz')) { bg = '#15803d'; iconChar = '🧹'; }
    else if (t.includes('fumigaci')) { bg = '#0d9488'; iconChar = '💨'; }
    else if (t.includes('obra') || t.includes('mantenimiento')) { bg = '#64748b'; iconChar = '🛠️'; }
    else if (t.includes('reuni') || t.includes('estructura')) { bg = '#0891b2'; iconChar = '👥'; }
    else if (t.includes('material')) { bg = '#9333ea'; iconChar = '👕'; }
    else if (t.includes('punto de entrega')) { bg = '#0f766e'; iconChar = '📍'; }

    return L.divIcon({
        className: 'gis-custom-pin',
        html: `
            <div style="background:${bg};width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:2.5px solid white;box-shadow:0 4px 10px rgba(0,0,0,0.35);cursor:pointer;">
                <span style="transform:rotate(45deg);font-size:14px;line-height:1;">${iconChar}</span>
            </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
    });
}

function createGISPopup(g) {
    const fotoSrc = (g.fotografia?.base64 ? `data:image/jpeg;base64,${g.fotografia.base64}` : '') || g.fotografia?.ruta_local || '';
    return `
        <div class="gis-popup">
            ${fotoSrc ? `
                <img src="${fotoSrc}" class="gis-popup-photo" alt="${g.titulo}" onclick="openLightbox('${fotoSrc}')" title="Clic para ampliar">
            ` : ''}
            <div class="gis-popup-body">
                <div style="display:flex;align-items:center;justify-content:space-between;">
                    <span class="badge info" style="font-size:0.6875rem;">${g.tipo}</span>
                    <strong style="font-size:0.6875rem;color:var(--primary);">${g.folio}</strong>
                </div>
                <div class="gis-popup-title">${g.beneficiario?.nombre_completo || 'Ciudadano'}</div>
                <div class="gis-popup-meta">
                    📍 Sección ${g.beneficiario?.seccion || '43'} — ${g.beneficiario?.colonia || 'Centro'}
                </div>
                <div class="gis-popup-meta" style="font-size:0.6875rem;">
                    👤 Líder: <strong>${g.lider_territorial || 'Comité D3'}</strong>
                </div>
                <button class="gis-popup-btn" onclick="showExpediente('${g.id}')">
                    Ver Expediente Completo →
                </button>
            </div>
        </div>
    `;
}

function addGestionMarkers(map) {
    if (!map || !Array.isArray(Store.gestiones)) return null;
    const group = L.featureGroup();

    Store.gestiones.forEach(g => {
        const lat = Number(g.georreferencia?.latitud);
        const lng = Number(g.georreferencia?.longitud);
        if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
            try {
                const marker = L.marker([lat, lng], {
                    icon: getGestionMarkerIcon(g.tipo)
                }).bindPopup(createGISPopup(g));
                marker.addTo(group);
            } catch (err) {
                console.warn('Error adding marker:', g, err);
            }
        }
    });

    group.addTo(map);
    mapLayers.gestiones = group;
    return group;
}

async function addKMLPolygonsLayer(map) {
    if (!map) return null;

    if (!Store.kmlData) {
        if (window.Store && typeof Store.initData === 'function') {
            await Store.initData();
        }
    }

    if (!Store.kmlData || !Array.isArray(Store.kmlData.features) || Store.kmlData.features.length === 0) {
        try {
            const res = await fetch('data/secciones_kml.json');
            if (res.ok) {
                const secciones = await res.json();
                Store.secciones = secciones;
                Store.kmlData = {
                    type: 'FeatureCollection',
                    features: secciones.map(s => {
                        let geomCoords = s.coordinates;
                        let geomType = s.type || 'Polygon';
                        if (geomType === 'Polygon') {
                            if (Array.isArray(geomCoords) && geomCoords.length > 0 && Array.isArray(geomCoords[0]) && typeof geomCoords[0][0] === 'number') {
                                geomCoords = [geomCoords];
                            }
                        } else if (geomType === 'Point') {
                            if (Array.isArray(geomCoords) && geomCoords.length > 0 && Array.isArray(geomCoords[0])) {
                                geomCoords = geomCoords[0];
                            }
                        }
                        return {
                            type: 'Feature',
                            properties: { name: s.name, description: s.description || '' },
                            geometry: { type: geomType, coordinates: geomCoords }
                        };
                    })
                };
            }
        } catch (e) {
            console.warn('Could not load KML data:', e);
        }
    }

    if (!Store.kmlData || !Array.isArray(Store.kmlData.features)) return null;

    if (mapLayers.kmlPolygons) {
        try { map.removeLayer(mapLayers.kmlPolygons); } catch (e) {}
        mapLayers.kmlPolygons = null;
    }

    try {
        const layer = L.geoJSON(Store.kmlData, {
            filter: (feature) => Boolean(feature && feature.geometry && feature.geometry.coordinates),
            pointToLayer: (feature, latlng) => {
                const name = feature.properties?.name || 'Sección';
                return L.circleMarker(latlng, {
                    radius: 7,
                    fillColor: '#0284c7',
                    color: '#ffffff',
                    weight: 2,
                    opacity: 1,
                    fillOpacity: 0.85
                }).bindTooltip(name, { permanent: false, direction: 'top' });
            },
            style: (feature) => {
                return {
                    color: '#0284c7',
                    weight: 2.5,
                    opacity: 0.9,
                    fillColor: '#38bdf8',
                    fillOpacity: 0.2,
                    dashArray: '3, 4'
                };
            },
            onEachFeature: (feature, l) => {
                const name = feature.properties?.name || 'Sección Territorial';
                const desc = feature.properties?.description || '';

                l.bindPopup(`
                    <div style="padding:0.75rem;max-width:240px;font-family:inherit;">
                        <span class="badge info" style="font-size:0.625rem;font-weight:700;">POLÍGONO SECCIONAL OFICIAL</span>
                        <h4 style="color:var(--primary);font-size:0.875rem;font-weight:800;margin:0.35rem 0 0.25rem 0;">${name}</h4>
                        <p style="font-size:0.75rem;color:var(--text-muted);margin:0;">${desc || 'Límite territorial seccional oficial D3 Campeche'}</p>
                    </div>
                `);

                l.on('mouseover', () => {
                    if (l.setStyle) l.setStyle({ fillOpacity: 0.45, weight: 3.5 });
                });
                l.on('mouseout', () => {
                    if (l.setStyle) l.setStyle({ fillOpacity: 0.2, weight: 2.5 });
                });
            }
        });

        layer.addTo(map);
        mapLayers.kmlPolygons = layer;
        return layer;
    } catch (e) {
        console.warn('Could not add KML Polygons Layer:', e);
        return null;
    }
}

async function initMainMap() {
    const container = document.getElementById('mainMap');
    if (!container) return;

    if (mapInstances.main) {
        try {
            mapInstances.main.remove();
        } catch (e) {}
        mapInstances.main = null;
    }
    mapInstances.main = createMapInstance('mainMap', { zoom: 13, center: [19.835, -90.505] });

    mapLayers.kmlPolygons = await addKMLPolygonsLayer(mapInstances.main);
    mapLayers.gestiones = await addGestionMarkers(mapInstances.main);

    setTimeout(() => {
        if (mapInstances.main) {
            mapInstances.main.invalidateSize();
        }
    }, 150);

    setTimeout(() => {
        if (mapInstances.main) {
            mapInstances.main.invalidateSize();
        }
    }, 400);
}

async function toggleMapLayer(layerName) {
    if (!mapInstances.main) return;
    const elKml = document.getElementById('layerKML') || document.getElementById('layerKml');
    const elGestiones = document.getElementById('layerGestiones') || document.getElementById('layergestiones');

    if (layerName === 'gestiones') {
        const checked = elGestiones ? elGestiones.checked : true;
        if (checked) {
            if (!mapLayers.gestiones) {
                mapLayers.gestiones = await addGestionMarkers(mapInstances.main);
            }
        } else if (mapLayers.gestiones) {
            mapInstances.main.removeLayer(mapLayers.gestiones);
            mapLayers.gestiones = null;
        }
    }

    if (layerName === 'kml') {
        const checked = elKml ? elKml.checked : true;
        if (checked) {
            if (!mapLayers.kmlPolygons) {
                mapLayers.kmlPolygons = await addKMLPolygonsLayer(mapInstances.main);
            }
        } else if (mapLayers.kmlPolygons) {
            mapInstances.main.removeLayer(mapLayers.kmlPolygons);
            mapLayers.kmlPolygons = null;
        }
    }
}

function centerMapD3() {
    if (mapInstances.main) {
        mapInstances.main.setView([19.835, -90.505], 13);
    }
}

function locateOnMap(gestionId) {
    const g = Store.gestiones.find(gg => gg.id === gestionId || gg.folio === gestionId);
    if (!g || !g.georreferencia?.latitud) {
        showToast('Sin coordenadas georreferenciadas', 'warning');
        return;
    }

    router.navigate('mapa');
    setTimeout(() => {
        if (mapInstances.main) {
            mapInstances.main.setView([g.georreferencia.latitud, g.georreferencia.longitud], 16);
            if (mapLayers.gestiones) {
                mapLayers.gestiones.eachLayer(layer => {
                    const ll = layer.getLatLng();
                    if (Math.abs(ll.lat - g.georreferencia.latitud) < 0.0001 && Math.abs(ll.lng - g.georreferencia.longitud) < 0.0001) {
                        layer.openPopup();
                    }
                });
            }
        }
    }, 350);
}

// Safe privacy-compliant territorial zone locator
function viewTerritorialZone(seccionId, info = {}) {
    if (!seccionId) {
        showToast('El registro no cuenta con sección electoral asignada', 'info');
        return;
    }

    router.navigate('mapa');
    setTimeout(async () => {
        if (!mapInstances.main) return;

        if (!mapLayers.kmlPolygons) {
            await addKMLPolygonsLayer(mapInstances.main);
        }

        let matchedLayer = null;
        if (mapLayers.kmlPolygons) {
            mapLayers.kmlPolygons.eachLayer(l => {
                const name = (l.feature?.properties?.name || '').toUpperCase();
                if (name.includes(String(seccionId).toUpperCase()) || name.includes(`SECCION ${seccionId}`) || name.includes(`SECCIÓN ${seccionId}`)) {
                    matchedLayer = l;
                }
            });
        }

        if (matchedLayer && typeof matchedLayer.getBounds === 'function') {
            mapInstances.main.fitBounds(matchedLayer.getBounds(), { maxZoom: 15, padding: [40, 40] });
            if (matchedLayer.setStyle) matchedLayer.setStyle({ fillOpacity: 0.45, weight: 4, color: '#0284c7' });
            if (matchedLayer.openPopup) matchedLayer.openPopup();
            showToast(`Zona Territorial: Sección Electoral ${seccionId} (Distrito 3)`, 'success');
        } else if (matchedLayer && typeof matchedLayer.getLatLng === 'function') {
            mapInstances.main.setView(matchedLayer.getLatLng(), 15);
            if (matchedLayer.openPopup) matchedLayer.openPopup();
            showToast(`Zona Territorial: Sección Electoral ${seccionId} (Distrito 3)`, 'success');
        } else {
            mapInstances.main.setView([19.835, -90.505], 13);
            showToast(`Ubicación general: Sección ${seccionId}, Municipio ${info.municipio || 'Campeche'}`, 'info');
        }
    }, 400);
}

function initKMLMap() {
    if (mapInstances.kml) {
        mapInstances.kml.remove();
        mapInstances.kml = null;
    }
    mapInstances.kml = createMapInstance('kmlMap', { zoom: 12, center: [19.835, -90.505] });
    if (mapInstances.kml) {
        addKMLPolygonsLayer(mapInstances.kml);
        addGestionMarkers(mapInstances.kml);
    }

    // Populate section list in UI
    const listEl = document.getElementById('kmlSectionsList');
    if (listEl && Store.secciones.length > 0) {
        listEl.innerHTML = Store.secciones.map(s => `
            <div style="padding:0.35rem 0;border-bottom:1px solid var(--border-subtle);">
                <strong>${s.name}</strong> ${s.description ? `<span style="color:var(--text-muted);font-size:0.75rem;">(${s.description})</span>` : ''}
            </div>
        `).join('');
    }
}

// Modal Form Marker Picker
function initFormMap() {
    setTimeout(() => {
        if (mapInstances.form) {
            mapInstances.form.remove();
            mapInstances.form = null;
        }
        mapInstances.form = createMapInstance('formMap', { center: [19.8301, -90.5349], zoom: 12 });
        if (!mapInstances.form) return;

        mapInstances.form.on('click', (e) => {
            setFormMarker(e.latlng.lat, e.latlng.lng);
        });
    }, 200);
}

function setFormMarker(lat, lng) {
    if (!mapInstances.form) return;
    if (formMarker) mapInstances.form.removeLayer(formMarker);

    formMarker = L.marker([lat, lng], { draggable: true }).addTo(mapInstances.form);
    formMarker.on('dragend', () => {
        const pos = formMarker.getLatLng();
        document.getElementById('gFormLat').textContent = pos.lat.toFixed(6);
        document.getElementById('gFormLng').textContent = pos.lng.toFixed(6);
    });

    document.getElementById('gFormLat').textContent = lat.toFixed(6);
    document.getElementById('gFormLng').textContent = lng.toFixed(6);
    mapInstances.form.setView([lat, lng], 15);
}

function getGeoLocation() {
    if (!navigator.geolocation) {
        showToast('Geolocalización no soportada en tu navegador', 'warning');
        return;
    }
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            setFormMarker(pos.coords.latitude, pos.coords.longitude);
            showToast('Ubicación GPS obtenida con precisión', 'success');
        },
        (err) => {
            showToast('No se pudo obtener GPS, usando centro de Campeche', 'info');
            setFormMarker(19.8301, -90.5349);
        },
        { enableHighAccuracy: true, timeout: 8000 }
    );
}
