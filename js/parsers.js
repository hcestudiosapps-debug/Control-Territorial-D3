/* =================================================================
   PARSERS — KML & DBF File Parsers
   ================================================================= */

// KML Parser
const kmlParser = {
    parse(kmlString) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(kmlString, 'text/xml');
        const features = [];
        let stats = { points: 0, lines: 0, polygons: 0, names: [], total: 0 };

        // Placemarks
        const placemarks = doc.querySelectorAll('Placemark');
        placemarks.forEach(pm => {
            const name = pm.querySelector('name')?.textContent || '';
            const desc = pm.querySelector('description')?.textContent || '';

            // Point
            const point = pm.querySelector('Point coordinates');
            if (point) {
                const [lng, lat] = point.textContent.trim().split(',').map(Number);
                features.push({ 
                    type: 'Feature', 
                    properties: { name, description: desc }, 
                    geometry: { type: 'Point', coordinates: [lng, lat] } 
                });
                stats.points++;
                if (name) stats.names.push(name);
            }

            // LineString
            const line = pm.querySelector('LineString coordinates');
            if (line) {
                const coords = line.textContent.trim().split(/\s+/).map(c => {
                    const [lng, lat] = c.split(',').map(Number);
                    return [lng, lat];
                });
                features.push({ 
                    type: 'Feature', 
                    properties: { name, description: desc }, 
                    geometry: { type: 'LineString', coordinates: coords } 
                });
                stats.lines++;
                if (name) stats.names.push(name);
            }

            // Polygon
            const poly = pm.querySelector('Polygon outerBoundaryIs LinearRing coordinates');
            if (poly) {
                const coords = poly.textContent.trim().split(/\s+/).map(c => {
                    const [lng, lat] = c.split(',').map(Number);
                    return [lng, lat];
                });
                features.push({ 
                    type: 'Feature', 
                    properties: { name, description: desc }, 
                    geometry: { type: 'Polygon', coordinates: [coords] } 
                });
                stats.polygons++;
                if (name) stats.names.push(name);
            }
        });

        stats.total = features.length;
        return { geojson: { type: 'FeatureCollection', features }, stats };
    }
};

function handleKMLUpload(file) {
    if (!file) return;
    showToast('Procesando archivo KML...', 'info');

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const result = kmlParser.parse(e.target.result);
            Store.kmlData = result.geojson;
            Store.kmlFileName = file.name;
            Store.kmlStats = result.stats;

            // Show file info
            const kmlFileInfo = document.getElementById('kmlFileInfo');
            if (kmlFileInfo) {
                kmlFileInfo.style.display = 'block';
                kmlFileInfo.innerHTML = `
                    <div class="file-info-panel">
                        <div class="file-icon"><i data-lucide="file" style="width:20px;"></i></div>
                        <div>
                            <div class="file-name">${file.name}</div>
                            <div class="file-meta">${(file.size / 1024).toFixed(1)} KB — ${result.stats.total} elementos</div>
                        </div>
                    </div>`;
            }

            // Info panel
            const kmlInfoPanel = document.getElementById('kmlInfoPanel');
            if (kmlInfoPanel) {
                kmlInfoPanel.innerHTML = `
                    <div class="detail-grid" style="gap:0.75rem;">
                        <div class="detail-item"><label>Archivo</label><span>${file.name}</span></div>
                        <div class="detail-item"><label>Tamaño</label><span>${(file.size / 1024).toFixed(1)} KB</span></div>
                        <div class="detail-item"><label>Elementos totales</label><span>${result.stats.total}</span></div>
                        <div class="detail-item"><label>Puntos</label><span>${result.stats.points}</span></div>
                        <div class="detail-item"><label>Líneas</label><span>${result.stats.lines}</span></div>
                        <div class="detail-item"><label>Polígonos</label><span>${result.stats.polygons}</span></div>
                    </div>
                    ${result.stats.names.length ? `<div style="margin-top:1rem;"><label style="font-size:0.6875rem;font-weight:600;text-transform:uppercase;color:var(--text-muted);">Elementos</label><ul style="margin-top:0.5rem;list-style:none;">${result.stats.names.slice(0,10).map(n => `<li style="font-size:0.8125rem;padding:0.25rem 0;border-bottom:1px solid var(--border-color);">${n}</li>`).join('')}${result.stats.names.length > 10 ? `<li style="font-size:0.75rem;color:var(--text-muted);padding:0.25rem 0;">...y ${result.stats.names.length - 10} más</li>` : ''}</ul></div>` : ''}
                `;
            }

            lucide.createIcons();
            if (typeof initKMLMap === 'function') initKMLMap();
            if (typeof renderEstructura === 'function') renderEstructura();
            showToast(`KML cargado: ${result.stats.total} elementos`, 'success');
        } catch (err) {
            showToast('Error al procesar el archivo KML', 'error');
            console.error(err);
        }
    };
    reader.readAsText(file);
}

// DBF Parser
const dbfParser = {
    parse(buffer) {
        const view = new DataView(buffer);
        const version = view.getUint8(0);
        const numRecords = view.getUint32(4, true);
        const headerSize = view.getUint16(8, true);
        const recordSize = view.getUint16(10, true);

        // Parse field descriptors (32 bytes each starting at byte 32)
        const fields = [];
        let offset = 32;
        while (offset < headerSize - 1) {
            const nameBytes = new Uint8Array(buffer, offset, 11);
            let name = '';
            for (let i = 0; i < 11; i++) { 
                if (nameBytes[i] === 0) break; 
                name += String.fromCharCode(nameBytes[i]); 
            }
            if (!name) break;

            const type = String.fromCharCode(view.getUint8(offset + 11));
            const length = view.getUint8(offset + 16);
            const decimal = view.getUint8(offset + 17);
            fields.push({ name: name.trim(), type, length, decimal });
            offset += 32;
        }

        // Parse records
        const records = [];
        const decoder = new TextDecoder('utf-8');
        let recOffset = headerSize;

        for (let i = 0; i < numRecords && i < 10000; i++) {
            const deleted = view.getUint8(recOffset) === 0x2A;
            if (deleted) { 
                recOffset += recordSize; 
                continue; 
            }

            const record = {};
            let fieldOffset = recOffset + 1; // skip delete flag

            for (const field of fields) {
                const bytes = new Uint8Array(buffer, fieldOffset, field.length);
                let value = decoder.decode(bytes).trim();

                if (field.type === 'N' || field.type === 'F') {
                    value = value ? parseFloat(value) : null;
                } else if (field.type === 'L') {
                    value = ['Y','y','T','t','1'].includes(value);
                }

                record[field.name] = value;
                fieldOffset += field.length;
            }

            records.push(record);
            recOffset += recordSize;
        }

        return { fields, records, numRecords, headerSize, recordSize, version };
    }
};

function handleDBFUpload(file) {
    if (!file) return;
    showToast('Procesando archivo DBF...', 'info');

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const result = dbfParser.parse(e.target.result);
            Store.dbfData = result;
            Store.dbfFileName = file.name;
            Store.dbfFileSize = file.size;

            // Show file info
            const dbfFileInfo = document.getElementById('dbfFileInfo');
            if (dbfFileInfo) {
                dbfFileInfo.style.display = 'block';
                dbfFileInfo.innerHTML = `
                    <div class="file-info-panel">
                        <div class="file-icon"><i data-lucide="database" style="width:20px;"></i></div>
                        <div>
                            <div class="file-name">${file.name}</div>
                            <div class="file-meta">${(file.size / 1024).toFixed(1)} KB — ${result.numRecords} registros, ${result.fields.length} campos</div>
                        </div>
                    </div>`;
            }

            // Populate field filter
            const sel = document.getElementById('dbfFieldFilter');
            if (sel) {
                sel.innerHTML = '<option value="">Todos los campos</option>' + result.fields.map(f => `<option value="${f.name}">${f.name}</option>`).join('');
            }

            const dbfDataSection = document.getElementById('dbfDataSection');
            if (dbfDataSection) dbfDataSection.style.display = 'block';

            if (typeof dbfPage !== 'undefined') dbfPage = 1;
            if (typeof renderDBFTable === 'function') renderDBFTable();
            if (typeof renderEstructura === 'function') renderEstructura();
            lucide.createIcons();
            showToast(`DBF cargado: ${result.numRecords} registros`, 'success');
        } catch (err) {
            showToast('Error al procesar el archivo DBF', 'error');
            console.error(err);
        }
    };
    reader.readAsArrayBuffer(file);
}

// Drag and drop listeners setup
function setupDropZones() {
    ['kmlDropZone', 'dbfDropZone'].forEach(zoneId => {
        const zone = document.getElementById(zoneId);
        if (!zone) return;
        zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
        zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
        zone.addEventListener('drop', e => {
            e.preventDefault();
            zone.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (zoneId === 'kmlDropZone') handleKMLUpload(file);
            else handleDBFUpload(file);
        });
    });
}
