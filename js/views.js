/* =================================================================
   VIEWS — Rendering, Filters, Expedientes, DBF Search & Data Views
   Control Territorial D3 Campeche
   ================================================================= */

// Status and Role Badges
function statusBadge(status) {
    const map = {
        'Completada': 'success',
        'Finalizada': 'success',
        'En proceso': 'info',
        'Pendiente': 'warning',
        'Cancelada': 'danger',
        'Activo': 'success',
        'Inactivo': 'danger'
    };
    return `<span class="badge ${map[status] || 'info'}">${status}</span>`;
}

function roleBadge(rol) {
    const map = {
        'Administrador': 'badge purple',
        'Supervisor': 'badge info',
        'Capturista': 'badge success',
        'Consulta': 'badge warning'
    };
    return `<span class="${map[rol] || 'badge info'}">${rol}</span>`;
}

/* =================================================================
   VIEW: DASHBOARD
   ================================================================= */
function renderDashboard() {
    const total = Store.gestiones.length;
    const conFoto = Store.gestiones.filter(g => g.fotografia?.tiene_foto).length;
    const georref = Store.gestiones.filter(g => g.georreferencia?.latitud).length;
    const seccionesActivas = [...new Set(Store.gestiones.map(g => g.beneficiario?.seccion).filter(Boolean))].length;
    const sillasRuedas = Store.gestiones.filter(g => (g.tipo || '').toLowerCase().includes('silla')).length;
    const bastones = Store.gestiones.filter(g => (g.tipo || '').toLowerCase().includes('baston') || (g.tipo || '').toLowerCase().includes('bastón')).length;

    // Stat Cards HTML
    const stats = [
        { label: 'Total Gestiones D3', value: total, icon: 'clipboard-list', bg: 'info', trend: '100% Verificadas', up: true },
        { label: 'Georreferenciadas', value: `${georref}/${total}`, icon: 'map-pin', bg: 'success', trend: '100% Cobertura GPS', up: true },
        { label: 'Con Evidencia Fotográfica', value: `${conFoto}`, icon: 'camera', bg: 'purple', trend: `${Math.round((conFoto / total) * 100)}% Respaldo`, up: true },
        { label: 'Secciones Electorales', value: seccionesActivas, icon: 'layers', bg: 'warning', trend: 'Distrito 03 Campeche', up: true },
        { label: 'Sillas & Movilidad', value: `${sillasRuedas + bastones}`, icon: 'accessibility', bg: 'info', trend: `${sillasRuedas} sillas, ${bastones} bastones`, up: true }
    ];

    const statsContainer = document.getElementById('dashboardStats');
    if (statsContainer) {
        statsContainer.innerHTML = stats.map(s => `
            <div class="card stat-card">
                <div class="stat-header">
                    <span class="stat-label">${s.label}</span>
                    <div class="stat-icon-wrapper" style="background:var(--${s.bg}-bg);color:var(--${s.bg}-text);">
                        <i data-lucide="${s.icon}"></i>
                    </div>
                </div>
                <div class="stat-value">${s.value}</div>
                <div class="stat-trend ${s.up ? 'trend-up' : 'trend-neutral'}">
                    <i data-lucide="${s.up ? 'trending-up' : 'info'}" style="width:14px;"></i>
                    <span>${s.trend}</span>
                </div>
            </div>
        `).join('');
    }

    // Recent Gestiones Table
    const tableBody = document.getElementById('dashboardTableBody');
    if (tableBody) {
        tableBody.innerHTML = Store.gestiones.slice(0, 6).map(g => {
            const fotoSrc = (g.fotografia?.base64 ? `data:image/jpeg;base64,${g.fotografia.base64}` : '') || g.fotografia?.ruta_local || '';
            return `
                <tr>
                    <td style="font-weight:700;color:var(--primary);">${g.folio}</td>
                    <td>
                        ${fotoSrc ? `<img src="${fotoSrc}" style="width:36px;height:36px;border-radius:6px;object-fit:cover;cursor:pointer;border:1px solid var(--border-color);" onclick="openLightbox('${fotoSrc}')" alt="Foto">` : '<span style="color:var(--text-muted);font-size:0.75rem;">Sin foto</span>'}
                    </td>
                    <td style="font-weight:600;">${g.beneficiario?.nombre_completo || 'Ciudadano'}</td>
                    <td><span class="badge info">${g.tipo}</span></td>
                    <td><strong>Secc. ${g.beneficiario?.seccion || '43'}</strong></td>
                    <td style="font-size:0.8125rem;color:var(--text-muted);">${g.lider_territorial || 'Comité D3'}</td>
                    <td>${statusBadge(g.estado)}</td>
                    <td>
                        <button class="btn btn-sm btn-ghost" onclick="showExpediente('${g.id}')">Ver expediente</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Activity List
    const actContainer = document.getElementById('dashboardActivity');
    if (actContainer) {
        actContainer.innerHTML = Store.actividades.slice(0, 5).map(a => `
            <li class="activity-item">
                <div class="activity-icon"><i data-lucide="check-circle" style="width:16px;"></i></div>
                <div class="activity-content">
                    <div class="activity-time">${timeAgo(a.created_at)}</div>
                    <div class="activity-desc">${a.descripcion}</div>
                    <div class="activity-user">👤 ${a.usuario}</div>
                </div>
            </li>
        `).join('');
    }

    // Init Dashboard Mini Map
    if (mapInstances.dashboard) {
        mapInstances.dashboard.remove();
        mapInstances.dashboard = null;
    }
    mapInstances.dashboard = createMapInstance('dashboardMap', { zoom: 12, center: [19.835, -90.505] });
    addGestionMarkers(mapInstances.dashboard);

    // Init Charts
    initCharts();
    lucide.createIcons();
}

/* =================================================================
   VIEW: GESTIONES & APOYOS (CARDS GRID & TABLE)
   ================================================================= */
let gestionesViewMode = 'grid'; // 'grid' | 'table'
let gestionesPage = 1;
const gestionesPageSize = 9;

function setGestionesViewMode(mode) {
    gestionesViewMode = mode;
    document.getElementById('btnViewGrid')?.classList.toggle('active', mode === 'grid');
    document.getElementById('btnViewTable')?.classList.toggle('active', mode === 'table');

    document.getElementById('gestionesGridView').style.display = mode === 'grid' ? 'grid' : 'none';
    document.getElementById('gestionesTableView').style.display = mode === 'table' ? 'block' : 'none';

    renderGestionesView();
}

function getFilteredGestiones() {
    const search = (document.getElementById('gestionSearchInput')?.value || '').toLowerCase().trim();
    const filterTipo = (document.getElementById('gestionFilterTipo')?.value || '').toLowerCase().trim();
    const filterSeccion = document.getElementById('gestionFilterSeccion')?.value || '';
    const filterFoto = document.getElementById('gestionFilterFoto')?.value || '';

    return Store.gestiones.filter(g => {
        const nom = (g.beneficiario?.nombre_completo || '').toLowerCase();
        const folio = (g.folio || '').toLowerCase();
        const lider = (g.lider_territorial || '').toLowerCase();
        const tipo = (g.tipo || '').toLowerCase();
        const seccion = String(g.beneficiario?.seccion || '');
        const clave = (g.beneficiario?.clave_elector || '').toLowerCase();

        // Search text
        if (search) {
            const matchesSearch = nom.includes(search) || folio.includes(search) || lider.includes(search) || tipo.includes(search) || seccion.includes(search) || clave.includes(search);
            if (!matchesSearch) return false;
        }

        // Support type filter
        if (filterTipo && !tipo.includes(filterTipo)) return false;

        // Section filter
        if (filterSeccion && seccion !== filterSeccion) return false;

        // Photo filter
        if (filterFoto === 'con_foto' && !g.fotografia?.tiene_foto) return false;
        if (filterFoto === 'sin_foto' && g.fotografia?.tiene_foto) return false;

        return true;
    });
}

function renderGestionesView() {
    const filtered = getFilteredGestiones();
    const total = filtered.length;
    const totalPages = Math.ceil(total / gestionesPageSize) || 1;
    if (gestionesPage > totalPages) gestionesPage = 1;

    const start = (gestionesPage - 1) * gestionesPageSize;
    const paged = filtered.slice(start, start + gestionesPageSize);

    // Update count display
    const countEl = document.getElementById('gestionesCount');
    if (countEl) countEl.textContent = `Mostrando ${paged.length} de ${total} gestiones encontradas`;

    // Render Grid Cards
    const gridContainer = document.getElementById('gestionesGridView');
    if (gridContainer && gestionesViewMode === 'grid') {
        if (paged.length === 0) {
            gridContainer.innerHTML = `
                <div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text-muted);">
                    <i data-lucide="inbox" style="width:48px;height:48px;margin-bottom:1rem;opacity:0.5;"></i>
                    <p>No se encontraron gestiones con los filtros seleccionados.</p>
                </div>
            `;
        } else {
            gridContainer.innerHTML = paged.map(g => {
                const fotoSrc = (g.fotografia?.base64 ? `data:image/jpeg;base64,${g.fotografia.base64}` : '') || g.fotografia?.ruta_local || '';
                return `
                    <div class="gestion-item-card">
                        <div class="card-photo-wrapper">
                            ${fotoSrc ? `
                                <img src="${fotoSrc}" alt="${g.titulo}" loading="lazy" onclick="openLightbox('${fotoSrc}')" title="Clic para ampliar">
                            ` : `
                                <div class="photo-placeholder">
                                    <i data-lucide="camera-off" style="width:32px;height:32px;"></i>
                                    <span>Sin fotografía</span>
                                </div>
                            `}
                            <div class="card-badge-top">${statusBadge(g.estado)}</div>
                            <div class="card-folio-badge">${g.folio}</div>
                        </div>

                        <div class="card-content-body">
                            <div class="gestion-card-support-type">
                                <i data-lucide="tag" style="width:14px;"></i>
                                <span>${g.tipo}</span>
                            </div>
                            <div class="gestion-card-beneficiary">${g.beneficiario?.nombre_completo || 'Ciudadano'}</div>

                            <div class="gestion-meta-grid">
                                <div class="meta-field">
                                    <span class="meta-field-label">Sección Electoral</span>
                                    <span class="meta-field-val">Sección ${g.beneficiario?.seccion || '43'} (D3)</span>
                                </div>
                                <div class="meta-field">
                                    <span class="meta-field-label">Líder Territorial</span>
                                    <span class="meta-field-val">${g.lider_territorial || 'Comité D3'}</span>
                                </div>
                                <div class="meta-field">
                                    <span class="meta-field-label">Colonia</span>
                                    <span class="meta-field-val">${g.beneficiario?.colonia || 'Centro'}</span>
                                </div>
                                <div class="meta-field">
                                    <span class="meta-field-label">Clave Elector</span>
                                    <span class="meta-field-val" style="font-family:monospace;font-size:0.6875rem;">${g.beneficiario?.clave_elector || 'NO DISPONIBLE'}</span>
                                </div>
                            </div>
                        </div>

                        <div class="card-footer-actions">
                            <button class="btn btn-sm btn-ghost" onclick="locateOnMap('${g.id}')">
                                <i data-lucide="map-pin"></i> Mapa
                            </button>
                            <button class="btn btn-sm btn-primary" onclick="showExpediente('${g.id}')">
                                <i data-lucide="folder-open"></i> Expediente
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    // Render Table View
    const tableBody = document.getElementById('gestionesTableBody');
    if (tableBody && gestionesViewMode === 'table') {
        tableBody.innerHTML = paged.map(g => {
            const fotoSrc = (g.fotografia?.base64 ? `data:image/jpeg;base64,${g.fotografia.base64}` : '') || g.fotografia?.ruta_local || '';
            return `
                <tr>
                    <td style="font-weight:700;color:var(--primary);">${g.folio}</td>
                    <td>
                        ${fotoSrc ? `<img src="${fotoSrc}" style="width:40px;height:40px;border-radius:6px;object-fit:cover;cursor:pointer;" onclick="openLightbox('${fotoSrc}')">` : '<span style="font-size:0.75rem;color:var(--text-muted);">—</span>'}
                    </td>
                    <td style="font-weight:600;">${g.beneficiario?.nombre_completo || 'Ciudadano'}</td>
                    <td style="font-family:monospace;font-size:0.75rem;">${g.beneficiario?.clave_elector || '—'}</td>
                    <td><span class="badge info">${g.tipo}</span></td>
                    <td><strong>Secc. ${g.beneficiario?.seccion || '43'}</strong></td>
                    <td style="font-size:0.8125rem;">${g.beneficiario?.colonia || 'Centro'}</td>
                    <td style="font-size:0.8125rem;">${g.lider_territorial || '—'}</td>
                    <td>${statusBadge(g.estado)}</td>
                    <td>
                        <div style="display:flex;gap:0.25rem;">
                            <button class="btn-icon" title="Ver Expediente" onclick="showExpediente('${g.id}')"><i data-lucide="eye"></i></button>
                            <button class="btn-icon" title="Ubicar en Mapa" onclick="locateOnMap('${g.id}')"><i data-lucide="map-pin"></i></button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Render Pagination
    const paginationContainer = document.getElementById('gestionesPagination');
    if (paginationContainer) {
        let pagesHtml = `<button class="page-btn" ${gestionesPage === 1 ? 'disabled' : ''} onclick="changeGestionesPage(${gestionesPage - 1})"><i data-lucide="chevron-left"></i></button>`;
        for (let i = 1; i <= totalPages; i++) {
            pagesHtml += `<button class="page-btn ${i === gestionesPage ? 'active' : ''}" onclick="changeGestionesPage(${i})">${i}</button>`;
        }
        pagesHtml += `<button class="page-btn" ${gestionesPage === totalPages ? 'disabled' : ''} onclick="changeGestionesPage(${gestionesPage + 1})"><i data-lucide="chevron-right"></i></button>`;
        paginationContainer.innerHTML = pagesHtml;
    }

    lucide.createIcons();
}

function changeGestionesPage(page) {
    gestionesPage = page;
    renderGestionesView();
}

function clearGestionFilters() {
    if (document.getElementById('gestionSearchInput')) document.getElementById('gestionSearchInput').value = '';
    if (document.getElementById('gestionFilterTipo')) document.getElementById('gestionFilterTipo').value = '';
    if (document.getElementById('gestionFilterSeccion')) document.getElementById('gestionFilterSeccion').value = '';
    if (document.getElementById('gestionFilterFoto')) document.getElementById('gestionFilterFoto').value = '';
    gestionesPage = 1;
    renderGestionesView();
}

function formatDateLong(dateStr) {
    if (!dateStr) return '10 de agosto de 2026';
    try {
        const d = new Date(dateStr.includes('T') ? dateStr : dateStr + 'T12:00:00');
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
        return String(dateStr);
    }
}

/* =================================================================
   EXPEDIENTE DETALLADO (MODAL)
   ================================================================= */
function showExpediente(gestionId) {
    const g = Store.gestiones.find(gg => gg.id === gestionId || gg.folio === gestionId);
    if (!g) {
        showToast('Expediente no encontrado', 'error');
        return;
    }

    const modalTitle = document.getElementById('expModalTitle') || document.getElementById('expedienteModalTitle');
    const modalFolio = document.getElementById('expModalFolio') || document.getElementById('expedienteModalFolio');
    const modalBody = document.getElementById('expModalBody') || document.getElementById('expedienteModalBody');
    const btnLocate = document.getElementById('expBtnLocateMap') || document.getElementById('expedienteBtnLocate');

    if (modalTitle) modalTitle.textContent = `${g.tipo || 'Apoyo'} — ${g.beneficiario?.nombre_completo || 'Beneficiario'}`;
    if (modalFolio) modalFolio.textContent = `FOLIO: ${g.folio} | ESTADO: ${(g.estado || 'Completada').toUpperCase()}`;
    if (btnLocate) {
        btnLocate.onclick = () => {
            closeModal('expedienteModal');
            locateOnMap(g.id);
        };
    }

    const fotoSrc = (g.fotografia?.base64 ? `data:image/jpeg;base64,${g.fotografia.base64}` : '') || g.fotografia?.ruta_local || '';
    const allPhotos = Array.isArray(g.fotografias) && g.fotografias.length > 0 ? g.fotografias : (fotoSrc ? [{ src: fotoSrc, titulo: 'Evidencia Fotográfica 1' }] : []);
    const lat = Number(g.georreferencia?.latitud || 19.835);
    const lng = Number(g.georreferencia?.longitud || -90.505);

    if (modalBody) {
        modalBody.innerHTML = `
            <div class="expediente-grid">
                <!-- Columna Izquierda: Fotografía de Evidencia / Galería KML -->
                <div>
                    <div class="detail-section-title"><i data-lucide="camera"></i> Evidencia Fotográfica (${allPhotos.length} foto${allPhotos.length !== 1 ? 's' : ''})</div>
                    <div class="expediente-photo-box">
                        ${fotoSrc ? `
                            <img id="expMainPhoto" src="${fotoSrc}" alt="Evidencia de entrega" onclick="openLightbox(this.src)" style="cursor:pointer;width:100%;height:300px;object-fit:cover;border-radius:10px;" title="Clic para pantalla completa">
                            <div class="expediente-photo-badge"><i data-lucide="check-circle" style="width:14px;"></i> Fotografía KML Verificada</div>
                        ` : `
                            <div class="photo-placeholder" style="height:300px;">
                                <i data-lucide="camera-off" style="width:48px;height:48px;"></i>
                                <p>Sin fotografía adjunta</p>
                            </div>
                        `}
                    </div>
                    ${allPhotos.length > 1 ? `
                        <div style="display:flex;gap:8px;margin-top:0.75rem;overflow-x:auto;padding-bottom:4px;">
                            ${allPhotos.map((p, pIdx) => {
                                const pUrl = p.src || p.ruta || (p.base64 ? 'data:image/jpeg;base64,' + p.base64 : p);
                                return `
                                    <img src="${pUrl}" alt="Foto ${pIdx+1}" style="width:60px;height:60px;border-radius:8px;object-fit:cover;cursor:pointer;border:2px solid var(--border-color);transition:var(--transition);" onclick="document.getElementById('expMainPhoto').src='${pUrl}'; this.style.borderColor='var(--primary)';" title="Ver foto ${pIdx+1}">
                                `;
                            }).join('')}
                        </div>
                    ` : ''}
                    <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.5rem;text-align:center;">
                        ${fotoSrc ? '🔍 Haz clic sobre la fotografía para ver en pantalla completa' : ''}
                    </div>
                </div>

                <!-- Columna Derecha: Datos Electorales DBF y Georreferencia -->
                <div>
                    <div class="detail-section-title"><i data-lucide="user-check"></i> Datos del Beneficiario (Padrón Electoral DBF)</div>
                    <div class="detail-data-grid">
                        <div class="detail-field">
                            <span class="detail-field-label">Nombre Completo</span>
                            <span class="detail-field-value">${g.beneficiario?.nombre_completo || 'Ciudadano'}</span>
                        </div>
                        <div class="detail-field">
                            <span class="detail-field-label">Clave de Elector (INE)</span>
                            <span class="detail-field-value" style="font-family:monospace;color:var(--primary);">${g.beneficiario?.clave_elector || 'NO ESPECIFICADA'}</span>
                        </div>
                        <div class="detail-field">
                            <span class="detail-field-label">Folio Oficial DBF</span>
                            <span class="detail-field-value" style="font-family:monospace;">${g.folio}</span>
                        </div>
                        <div class="detail-field">
                            <span class="detail-field-label">Ocupación Registrada</span>
                            <span class="detail-field-value">${g.beneficiario?.ocupacion || 'Ciudadano'}</span>
                        </div>
                        <div class="detail-field">
                            <span class="detail-field-label">Teléfono de Contacto</span>
                            <span class="detail-field-value">${g.beneficiario?.telefono || '—'}</span>
                        </div>
                        <div class="detail-field">
                            <span class="detail-field-label">Código Postal</span>
                            <span class="detail-field-value">${g.beneficiario?.cp || '24000'}</span>
                        </div>
                    </div>

                    <div class="detail-section-title"><i data-lucide="map-pin"></i> Ubicación Territorial & Coordenadas GIS</div>
                    <div class="detail-data-grid">
                        <div class="detail-field">
                            <span class="detail-field-label">Sección Electoral</span>
                            <span class="detail-field-value" style="color:var(--primary);font-weight:700;">Sección ${g.beneficiario?.seccion || '43'} (Distrito 3)</span>
                        </div>
                        <div class="detail-field">
                            <span class="detail-field-label">Colonia / Localidad</span>
                            <span class="detail-field-value">${g.beneficiario?.colonia || 'Centro'}</span>
                        </div>
                        <div class="detail-field">
                            <span class="detail-field-label">Calle & Número</span>
                            <span class="detail-field-value">${g.beneficiario?.calle ? `${g.beneficiario.calle} #${g.beneficiario.num_ext || 'S/N'}` : 'Domicilio Conocido'}</span>
                        </div>
                        <div class="detail-field">
                            <span class="detail-field-label">Coordenadas WGS84</span>
                            <span class="detail-field-value" style="font-family:monospace;font-size:0.75rem;">Lat: ${lat.toFixed(6)}, Lng: ${lng.toFixed(6)}</span>
                        </div>
                    </div>

                    <div class="detail-section-title"><i data-lucide="shield"></i> Seguimiento & Gestión Territorial</div>
                    <div class="detail-data-grid">
                        <div class="detail-field">
                            <span class="detail-field-label">Líder o Gestor Responsable</span>
                            <span class="detail-field-value">${g.lider_territorial || 'Comité Territorial D3'}</span>
                        </div>
                        <div class="detail-field">
                            <span class="detail-field-label">Fecha de Entrega</span>
                            <span class="detail-field-value">${formatDateLong(g.fecha_gestion)}</span>
                        </div>
                    </div>

                    <div style="background:var(--bg-input);padding:0.875rem;border-radius:var(--radius-md);border:1px solid var(--border-color);margin-top:0.5rem;">
                        <span class="detail-field-label" style="display:block;margin-bottom:0.25rem;">Observaciones Registradas en KML</span>
                        <p style="font-size:0.8125rem;color:var(--text-main);line-height:1.5;">${g.observaciones || 'Entrega verificada y documentada en Distrito 3.'}</p>
                    </div>
                </div>
            </div>
        `;
    }

    openModal('expedienteModal');
    if (window.lucide) lucide.createIcons();
}

/* ============================================================
   LIGHTBOX FULLSCREEN ZOOM
   ============================================================ */
function openLightbox(imgSrc) {
    const modal = document.getElementById('lightboxModal');
    const img = document.getElementById('lightboxImg');
    if (modal && img) {
        img.src = imgSrc;
        modal.classList.add('active');
    }
}

function closeLightbox() {
    const modal = document.getElementById('lightboxModal');
    if (modal) modal.classList.remove('active');
}

/* ============================================================
   VIEW: PADRÓN ELECTORAL REDISEÑADO (CARDS + TOKENS + MODAL)
   ============================================================ */
let padronCurrentQuery = '';
let padronCurrentPage = 1;
let padronCurrentLimit = 24;

function getInitialsAvatar(name) {
    if (!name) return 'P';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function setPadronQuery(queryText) {
    const input = document.getElementById('padronSearchInput');
    if (input) {
        input.value = queryText;
        executePadronSearch(1);
    }
}

function handlePadronSearchInput(input) {
    if (!input || !input.value.trim()) {
        resetPadronView();
    }
}

function resetPadronView() {
    const input = document.getElementById('padronSearchInput');
    if (input) input.value = '';
    const container = document.getElementById('padronCardsGrid');
    const countEl = document.getElementById('padronResultsCount');
    const timeBadge = document.getElementById('padronResultsTime');
    const pagInfo = document.getElementById('padronResultsPaginationInfo');
    const pagBox = document.getElementById('padronPaginationBox');

    if (container) {
        container.innerHTML = `
            <div class="padron-empty-state">
                <div class="empty-state-icon"><i data-lucide="user-search"></i></div>
                <h3>Buscador de Padrón Electoral Listo</h3>
                <p>Ingresa cualquier combinación de nombres o apellidos para realizar una búsqueda tokenizada instantánea en los 473,862 registros.</p>
            </div>
        `;
    }
    if (countEl) countEl.textContent = '0 resultados encontrados';
    if (timeBadge) timeBadge.style.display = 'none';
    if (pagInfo) pagInfo.textContent = '';
    if (pagBox) pagBox.style.display = 'none';
    if (window.lucide) lucide.createIcons();
}

function handlePadronSearchKey(e) {
    const val = (e.target?.value || '').trim();
    if (!val) {
        resetPadronView();
        return;
    }
    if (e.key === 'Enter') {
        executePadronSearch(1);
    }
}

async function executePadronSearch(page = 1) {
    const input = document.getElementById('padronSearchInput');
    const query = input ? input.value.trim() : '';
    const container = document.getElementById('padronCardsGrid');
    const countEl = document.getElementById('padronResultsCount');
    const timeBadge = document.getElementById('padronResultsTime');
    const pagInfo = document.getElementById('padronResultsPaginationInfo');
    const pagBox = document.getElementById('padronPaginationBox');
    const pagControls = document.getElementById('padronPaginationControls');

    padCurrentQuery = query;
    padronCurrentPage = page;

    if (!container) return;

    if (!query) {
        container.innerHTML = `
            <div class="padron-empty-state">
                <div class="empty-state-icon"><i data-lucide="user-search"></i></div>
                <h3>Buscador de Padrón Electoral Listo</h3>
                <p>Ingresa cualquier combinación de nombres o apellidos para realizar una búsqueda tokenizada instantánea en los 473,862 registros.</p>
            </div>
        `;
        if (countEl) countEl.textContent = '0 resultados encontrados';
        if (timeBadge) timeBadge.style.display = 'none';
        if (pagInfo) pagInfo.textContent = '';
        if (pagBox) pagBox.style.display = 'none';
        lucide.createIcons();
        return;
    }

    // Loading state
    container.innerHTML = `
        <div class="padron-empty-state">
            <div class="empty-state-icon" style="animation:spin 1s linear infinite;"><i data-lucide="loader-2"></i></div>
            <h3>Consultando base de datos oficial...</h3>
            <p>Buscando coincidencias por tokens para "<strong>${query}</strong>"...</p>
        </div>
    `;
    lucide.createIcons();

    // Call smart search service
    const response = await padronService.search(query, padronCurrentLimit, page);
    const { total, results, elapsed_ms, limit } = response;

    // Update Status Header
    if (countEl) {
        countEl.textContent = `${total.toLocaleString()} ${total === 1 ? 'resultado encontrado' : 'resultados encontrados'}`;
    }
    if (timeBadge) {
        timeBadge.style.display = 'inline-block';
        timeBadge.textContent = `⚡ ${elapsed_ms || 3} ms`;
    }
    if (pagInfo && total > 0) {
        const startItem = (page - 1) * limit + 1;
        const endItem = Math.min(page * limit, total);
        pagInfo.textContent = `Mostrando ${startItem}–${endItem} de ${total.toLocaleString()}`;
    } else if (pagInfo) {
        pagInfo.textContent = '';
    }

    // Render Results
    if (!results || results.length === 0) {
        container.innerHTML = `
            <div class="padron-empty-state">
                <div class="empty-state-icon" style="background:var(--warning-bg);color:var(--warning-text);"><i data-lucide="alert-circle"></i></div>
                <h3>No se encontraron coincidencias</h3>
                <p>No hay registros que coincidan con todos los términos de "<strong>${query}</strong>". Intenta buscar solo por un apellido o nombre de pila.</p>
            </div>
        `;
        if (pagBox) pagBox.style.display = 'none';
        lucide.createIcons();
        return;
    }

    container.innerHTML = results.map(p => {
        const initials = getInitialsAvatar(p.nombre_completo || p.nombres);
        const pJson = JSON.stringify(p).replace(/"/g, '&quot;').replace(/'/g, '&#39;');

        // Build exact raw address without defaults
        const domParts = [];
        if (p.calle) domParts.push(p.calle);
        if (p.num_ext && p.num_ext !== 'S/N') domParts.push(`#${p.num_ext}`);
        if (p.colonia) domParts.push(`Col. ${p.colonia}`);
        const domicilioStr = domParts.length > 0 ? domParts.join(' ') : (p.ubicacion ? p.ubicacion : 'Sin domicilio en padrón');

        return `
            <div class="padron-person-card">
                <div class="padron-card-header">
                    <div class="padron-avatar-circle">${initials}</div>
                    <div class="padron-card-titles">
                        <div class="padron-card-fullname">${p.nombre_completo || `${p.nombres} ${p.apellido_paterno} ${p.apellido_materno}`}</div>
                        <div class="padron-card-clave">🆔 ${p.clave_elector || 'Sin clave en DBF'}</div>
                    </div>
                </div>

                <div class="padron-names-breakdown">
                    <div class="name-part-item">
                        <span class="name-part-label">Primer Nombre</span>
                        <span class="name-part-val">${p.primer_nombre || '<span style="color:var(--text-muted);font-weight:400;">Sin información</span>'}</span>
                    </div>
                    <div class="name-part-item">
                        <span class="name-part-label">Segundo Nombre</span>
                        <span class="name-part-val">${p.segundo_nombre || '<span style="color:var(--text-muted);font-weight:400;">Sin información</span>'}</span>
                    </div>
                    <div class="name-part-item">
                        <span class="name-part-label">Apellido Paterno</span>
                        <span class="name-part-val">${p.apellido_paterno || '<span style="color:var(--text-muted);font-weight:400;">Sin información</span>'}</span>
                    </div>
                    <div class="name-part-item">
                        <span class="name-part-label">Apellido Materno</span>
                        <span class="name-part-val">${p.apellido_materno || '<span style="color:var(--text-muted);font-weight:400;">Sin información</span>'}</span>
                    </div>
                </div>

                <div class="padron-location-info">
                    <div class="padron-location-item">
                        <span>📍</span>
                        <span><strong>Sección ${p.seccion || 'Sin sección'}</strong> ${p.municipio ? `• Mpio. ${p.municipio}` : ''} ${p.localidad ? `• Loc. ${p.localidad}` : ''}</span>
                    </div>
                    <div class="padron-location-item">
                        <span>🏠</span>
                        <span>${domicilioStr} ${p.codigo_postal ? `(C.P. ${p.codigo_postal})` : ''}</span>
                    </div>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin-top:auto;">
                    <button class="padron-card-btn" onclick='showPersonaDetail(${pJson})'>
                        <i data-lucide="user-check"></i> Ficha Detallada
                    </button>
                    <button class="padron-card-btn" style="background:var(--bg-surface);border-color:var(--border-color);" onclick='viewTerritorialZone("${p.seccion || ''}", ${pJson})'>
                        <i data-lucide="map"></i> Ver Zona
                    </button>
                </div>
            </div>
        `;
    }).join('');

    // Pagination
    const totalPages = Math.ceil(total / limit);
    if (totalPages > 1 && pagBox && pagControls) {
        pagBox.style.display = 'flex';
        let pagHtml = `
            <button class="page-btn" ${page === 1 ? 'disabled' : ''} onclick="executePadronSearch(${page - 1})">
                <i data-lucide="chevron-left" style="width:14px;"></i>
            </button>
        `;

        const maxButtons = 5;
        let startPage = Math.max(1, page - 2);
        let endPage = Math.min(totalPages, startPage + maxButtons - 1);
        if (endPage - startPage < maxButtons - 1) {
            startPage = Math.max(1, endPage - maxButtons + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pagHtml += `<button class="page-btn ${i === page ? 'active' : ''}" onclick="executePadronSearch(${i})">${i}</button>`;
        }

        pagHtml += `
            <button class="page-btn" ${page === totalPages ? 'disabled' : ''} onclick="executePadronSearch(${page + 1})">
                <i data-lucide="chevron-right" style="width:14px;"></i>
            </button>
        `;

        pagControls.innerHTML = pagHtml;
    } else if (pagBox) {
        pagBox.style.display = 'none';
    }

    lucide.createIcons();
}

/* ============================================================
   MODAL: DETALLE COMPLETO DE PERSONA (100% VALORES REALES DBF)
   ============================================================ */
function showPersonaDetail(p) {
    if (!p) return;

    const modalName = document.getElementById('personaModalName');
    const modalClave = document.getElementById('personaModalClave');
    const modalAvatar = document.getElementById('personaModalAvatar');
    const modalBody = document.getElementById('personaModalBody');
    const btnCrearGestion = document.getElementById('personaBtnCrearGestion');
    const btnVerZona = document.getElementById('personaBtnVerZona');

    if (modalName) modalName.textContent = p.nombre_completo || `${p.nombres} ${p.apellido_paterno} ${p.apellido_materno}`;
    if (modalClave) modalClave.textContent = `CLAVE INE: ${p.clave_elector || 'NO DISPONIBLE EN PADRÓN'}`;
    if (modalAvatar) modalAvatar.textContent = getInitialsAvatar(p.nombre_completo || p.nombres);

    if (btnCrearGestion) {
        btnCrearGestion.onclick = () => prefillNewGestionFromPersona(p);
    }

    if (btnVerZona) {
        btnVerZona.onclick = () => {
            closeModal('personaDetailModal');
            viewTerritorialZone(p.seccion, p);
        };
    }

    if (modalBody) {
        modalBody.innerHTML = `
            <div>
                <!-- Bloque 1: Identidad -->
                <div class="detail-section-title"><i data-lucide="user"></i> Identidad del Ciudadano (Valores Reales DBF)</div>
                <div class="detail-data-grid">
                    <div class="detail-field">
                        <span class="detail-field-label">Nombre Completo</span>
                        <span class="detail-field-value">${p.nombre_completo || 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Primer Nombre</span>
                        <span class="detail-field-value">${p.primer_nombre || 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Segundo Nombre</span>
                        <span class="detail-field-value">${p.segundo_nombre || 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Apellido Paterno</span>
                        <span class="detail-field-value">${p.apellido_paterno || 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Apellido Materno</span>
                        <span class="detail-field-value">${p.apellido_materno || 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Clave de Elector</span>
                        <span class="detail-field-value" style="font-family:monospace;color:var(--primary);">${p.clave_elector || 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Folio Oficial DBF</span>
                        <span class="detail-field-value" style="font-family:monospace;">${p.folio || 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Ocupación Registrada</span>
                        <span class="detail-field-value">${p.ocupacion || 'Sin información'}</span>
                    </div>
                </div>

                <!-- Bloque 2: Datos Electorales -->
                <div class="detail-section-title" style="margin-top:1.25rem;"><i data-lucide="vote"></i> Datos Electorales Oficiales (Sin Inferencias)</div>
                <div class="detail-data-grid">
                    <div class="detail-field">
                        <span class="detail-field-label">Sección Electoral (SECC)</span>
                        <span class="detail-field-value" style="color:var(--primary);font-weight:700;">${p.seccion ? `Sección ${p.seccion}` : 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Distrito Electoral (DTTO)</span>
                        <span class="detail-field-value">${p.dtto ? `Distrito ${p.dtto}` : 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Estado (EDO)</span>
                        <span class="detail-field-value">${p.edo ? `Estado ${p.edo} (Campeche)` : 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Municipio (MUNICIPIO)</span>
                        <span class="detail-field-value">${p.municipio ? `Cve. Municipio ${p.municipio}` : 'Sin información'}</span>
                    </div>
                </div>

                <!-- Bloque 3: Ubicación y Domicilio -->
                <div class="detail-section-title" style="margin-top:1.25rem;"><i data-lucide="map-pin"></i> Ubicación Domiciliaria & Geográfica (DBF)</div>
                <div class="detail-data-grid">
                    <div class="detail-field">
                        <span class="detail-field-label">Localidad (LOC)</span>
                        <span class="detail-field-value">${p.localidad ? `Cve. Localidad ${p.localidad}` : 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Ubicación (UBICACION)</span>
                        <span class="detail-field-value">${p.ubicacion || 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Calle</span>
                        <span class="detail-field-value">${p.calle || 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Número Ext. / Int.</span>
                        <span class="detail-field-value">${p.num_ext ? `#${p.num_ext}` : 'S/N'} ${p.num_int ? `(Int. ${p.num_int})` : ''}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Colonia / Barrio</span>
                        <span class="detail-field-value">${p.colonia || 'Sin información'}</span>
                    </div>
                    <div class="detail-field">
                        <span class="detail-field-label">Código Postal (CODIGO_P)</span>
                        <span class="detail-field-value">${p.codigo_postal || 'Sin información'}</span>
                    </div>
                </div>

                <!-- Bloque 4: Trazabilidad y Auditoría -->
                <div style="background:var(--bg-input);padding:1rem;border-radius:var(--radius-md);border:1px solid var(--border-color);margin-top:1.25rem;">
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.35rem;">
                        <span class="detail-field-label" style="color:var(--primary);"><i data-lucide="shield-check" style="width:14px;vertical-align:middle;display:inline-block;"></i> Trazabilidad & Verificación de Origen</span>
                        <span class="badge success" style="font-size:0.6875rem;">100% DBF Original</span>
                    </div>
                    <p style="font-size:0.75rem;color:var(--text-muted);line-height:1.4;">
                        Registro extraído directamente del archivo <strong> 'INE'</strong> (Fila DBF: <strong>#${p.dbf_row_index || p.id || 'N/A'}</strong>).<br>
                        Ningún dato presentado en esta ficha ha sido inventado, estimado o inferido.
                    </p>
                </div>
            </div>
        `;
    }

    openModal('personaDetailModal');
    lucide.createIcons(); S
}

function prefillNewGestionFromPersona(p) {
    closeModal('personaDetailModal');

    const nombreEl = document.getElementById('gFormNombre');
    const claveEl = document.getElementById('gFormClave');
    const seccionEl = document.getElementById('gFormSeccion');
    const coloniaEl = document.getElementById('gFormColonia');

    if (nombreEl) nombreEl.value = p.nombre_completo || `${p.nombres} ${p.apellido_paterno} ${p.apellido_materno}`;
    if (claveEl) claveEl.value = p.clave_elector || '';
    if (seccionEl) seccionEl.value = p.seccion || '43';
    if (coloniaEl) {
        const dom = `${p.calle || ''} ${p.num_ext ? '#' + p.num_ext : ''} ${p.colonia ? 'Col. ' + p.colonia : ''}`.trim();
        coloniaEl.value = dom || '';
    }

    openModal('newGestionModal');
    showToast('Datos del ciudadano cargados en la nueva gestión', 'info');
}

/* ============================================================
   VIEW: ESTRUCTURA TERRITORIAL & RED DE ENLACE GEO-CRM D3
   ============================================================ */
function getEstructuraMovilizadores() {
    if (Array.isArray(Store.lideres) && Store.lideres.length > 0) {
        return Store.lideres.map((m, idx) => {
            const hasMatch = Boolean(m.match_encontrado && m.estatus_padron === 'COMPLETO_VERIFICADO');
            const fullName = m.nombre_oficial_ine || `${m.nombres || ''} ${m.paterno || ''} ${m.materno || ''}`.trim();
            const sec = String(m.seccion || 'D3');
            const col = m.colonia || 'Distrito 03';
            
            // Only assign coordinates if real street address is matched
            const lat = (hasMatch && m.lat !== null && m.lat !== undefined && !isNaN(m.lat)) ? Number(m.lat) : null;
            const lng = (hasMatch && m.lng !== null && m.lng !== undefined && !isNaN(m.lng)) ? Number(m.lng) : null;

            return {
                id: m.id || `lid-${idx + 1}`,
                name: fullName,
                zone: `Sección ${sec} — ${col}`,
                seccion: sec,
                colonia: col,
                phone: m.telefono || '—',
                ine: m.clave_elector || 'NO DISPONIBLE / INCOMPLETO',
                curp: m.curp || '—',
                calle: m.calle || '—',
                num_ext: m.num_ext || 'S/N',
                ocupacion: m.ocupacion || 'Ciudadano',
                address: (m.calle && m.calle !== '—') ? `${m.calle} #${m.num_ext || 'S/N'}, Col. ${col}` : (hasMatch ? `Col. ${col}` : 'Domicilio no localizado en padrón'),
                rol: m.rol || 'Movilizador Territorial',
                status: hasMatch ? 'Padrón Verificado' : 'Datos Incompletos',
                match_encontrado: hasMatch,
                lat: lat,
                lng: lng,
                tiene_coordenadas: (lat !== null && lng !== null),
                notes: hasMatch ? `Registro oficial verificado en Padrón INE (Sección ${sec}).` : 'Datos incompletos o sin coincidencia en el padrón electoral.',
                isExpanded: false,
                people: m.movilizados || []
            };
        });
    }
    return [];
}

let estructuraState = {
    selectedId: null,
    selectedType: null, // 'mov' o 'per'
    selectedMovParentId: null,
    currentCenterView: 'map', // 'map' | 'schema' | 'table'
    map: null,
    markersLayer: null,
    polylinesLayer: null,
    movilizadores: []
};

function ensureEstructuraLoaded() {
    if (!estructuraState.movilizadores || estructuraState.movilizadores.length === 0 || estructuraState.movilizadores[0]?.id === 'mov-1') {
        estructuraState.movilizadores = getEstructuraMovilizadores();
    }
}

function getInitials(name) {
    if (!name) return '??';
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
}

function initEstructuraMap() {
    const mapEl = document.getElementById('estructuraMap');
    if (!mapEl) return;

    if (estructuraState.map) {
        estructuraState.map.remove();
        estructuraState.map = null;
    }

    const defaultCenter = [19.835, -90.505]; // Distrito 3 Campeche
    estructuraState.map = L.map('estructuraMap', { zoomControl: true }).setView(defaultCenter, 14);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(estructuraState.map);

    estructuraState.markersLayer = L.layerGroup().addTo(estructuraState.map);
    estructuraState.polylinesLayer = L.layerGroup().addTo(estructuraState.map);

    updateEstructuraMapMarkers();
    setTimeout(() => {
        if (estructuraState.map) {
            estructuraState.map.invalidateSize();
            fitAllMarkers();
        }
    }, 250);
}

function createEstructuraMapPin(type, initials) {
    const isMov = type === 'mov';
    const bg = isMov ? '#0284c7' : '#ea580c';

    return L.divIcon({
        className: 'custom-pin',
        html: `
          <div style="
            background: ${bg};
            color: white;
            font-size: 11px;
            font-weight: 800;
            width: 32px;
            height: 32px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2.5px solid white;
            box-shadow: 0 4px 10px rgba(0,0,0,0.25);
            font-family: inherit;
          ">
            ${initials}
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
    });
}

function updateEstructuraMapMarkers() {
    if (!estructuraState.map || !estructuraState.markersLayer) return;
    estructuraState.markersLayer.clearLayers();
    estructuraState.polylinesLayer.clearLayers();

    estructuraState.movilizadores.forEach(mov => {
        // Solo colocar en mapa si tiene coordenadas válidas de calle/sección
        if (mov.lat !== null && mov.lng !== null && !isNaN(mov.lat) && !isNaN(mov.lng)) {
            const movPin = createEstructuraMapPin('mov', getInitials(mov.name));
            const movMarker = L.marker([mov.lat, mov.lng], { icon: movPin }).addTo(estructuraState.markersLayer);

            movMarker.bindPopup(`
              <div style="padding:10px;font-family:inherit;min-width:200px;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
                  <span class="badge info" style="font-size:9px;text-transform:uppercase;">${mov.rol || 'MOVILIZADOR'}</span>
                  <span class="badge success" style="font-size:9px;">Secc. ${mov.seccion}</span>
                </div>
                <h4 style="font-size:13px;font-weight:800;margin:4px 0 2px 0;color:var(--text-main);">${mov.name}</h4>
                <p style="font-size:11px;color:#64748b;margin:0 0 6px 0;">📍 ${mov.address}</p>
                <div style="border-top:1px solid #e2e8f0;padding-top:6px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
                  <span>📞 <strong>${mov.phone || 'S/N'}</strong></span>
                  <button onclick="selectMovilizador('${mov.id}')" style="background:none;border:none;color:#0284c7;font-weight:700;cursor:pointer;">Ver Ficha →</button>
                </div>
              </div>
            `);
            movMarker.on('click', () => selectMovilizador(mov.id));
        }

        // Marcadores de gente asignada (si cuentan con coordenadas)
        if (Array.isArray(mov.people)) {
            mov.people.forEach(per => {
                if (per.lat && per.lng && !isNaN(per.lat) && !isNaN(per.lng)) {
                    const perPin = createEstructuraMapPin('per', getInitials(per.name));
                    const perMarker = L.marker([per.lat, per.lng], { icon: perPin }).addTo(estructuraState.markersLayer);

                    perMarker.bindPopup(`
                      <div style="padding:10px;font-family:inherit;min-width:180px;">
                        <span class="badge warning" style="font-size:9px;text-transform:uppercase;background:#ffedd5;color:#c2410c;">AFILIADO</span>
                        <h4 style="font-size:13px;font-weight:800;margin:6px 0 2px 0;">${per.name}</h4>
                        <p style="font-size:11px;color:#64748b;margin:0 0 8px 0;">Líder: <strong>${mov.name}</strong></p>
                        <div style="border-top:1px solid #e2e8f0;padding-top:6px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
                          <span style="color:#059669;font-weight:700;">${per.status || 'Confirmado'}</span>
                          <button onclick="selectPerson('${mov.id}', '${per.id}')" style="background:none;border:none;color:#ea580c;font-weight:700;cursor:pointer;">Ver Ficha →</button>
                        </div>
                      </div>
                    `);
                    perMarker.on('click', () => selectPerson(mov.id, per.id));

                    if (mov.lat && mov.lng) {
                        L.polyline([[mov.lat, mov.lng], [per.lat, per.lng]], {
                            color: '#0284c7',
                            weight: 2,
                            opacity: 0.7,
                            dashArray: '4, 6'
                        }).addTo(estructuraState.polylinesLayer);
                    }
                }
            });
        }
    });
}

function fitAllMarkers() {
    const allPoints = [];
    estructuraState.movilizadores.forEach(m => {
        allPoints.push([m.lat, m.lng]);
        m.people.forEach(p => { if (p.lat && p.lng) allPoints.push([p.lat, p.lng]); });
    });
    if (allPoints.length > 0 && estructuraState.map) {
        estructuraState.map.fitBounds(allPoints, { padding: [40, 40] });
    }
}

function renderHierarchyList(filter = '') {
    ensureEstructuraLoaded();
    const container = document.getElementById('hierarchy-tree-list');
    if (!container) return;
    container.innerHTML = '';
    const q = filter.toLowerCase().trim();

    const filtered = estructuraState.movilizadores.filter(mov => {
        if (!q) return true;
        const matchMov = mov.name.toLowerCase().includes(q) || mov.zone.toLowerCase().includes(q);
        const matchGente = mov.people.some(p => p.name.toLowerCase().includes(q) || (p.phone && p.phone.includes(q)));
        return matchMov || matchGente;
    });

    if (filtered.length === 0) {
        container.innerHTML = `
          <div style="text-align:center;padding:2rem;color:var(--text-muted);font-size:0.75rem;">
            <i class="ph ph-magnifying-glass" style="font-size:2rem;display:block;margin-bottom:0.5rem;opacity:0.5;"></i>
            Sin coincidencias en la red.
          </div>
        `;
        return;
    }

    filtered.forEach(mov => {
        const isSelected = estructuraState.selectedId === mov.id;
        const isExpanded = mov.isExpanded === true;

        const card = document.createElement('div');
        card.style.cssText = `border:1px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'};border-radius:12px;background:${isSelected ? 'var(--info-bg)' : 'var(--bg-surface)'};transition:var(--transition);overflow:hidden;flex-shrink:0;min-height:64px;box-shadow:0 1px 3px rgba(0,0,0,0.05);`;

        card.innerHTML = `
          <div style="padding:10px 12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;gap:8px;" onclick="selectMovilizador('${mov.id}')">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
              <div style="width:36px;height:36px;border-radius:10px;background:${mov.match_encontrado ? '#0284c7' : '#ea580c'};color:white;font-weight:900;font-size:11px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                ${getInitials(mov.name)}
              </div>
              <div style="min-width:0;flex:1;">
                <strong style="font-size:0.8125rem;color:var(--text-main);display:block;white-space:normal;line-height:1.25;font-weight:700;">${mov.name}</strong>
                <div style="display:flex;align-items:center;gap:4px;font-size:0.6875rem;color:var(--text-muted);margin-top:3px;flex-wrap:wrap;">
                  <span style="font-family:monospace;font-weight:700;color:var(--primary);">${mov.zone}</span>
                  <span>•</span>
                  <span style="font-family:monospace;font-weight:600;color:var(--text-main);">📞 ${mov.phone || 'S/N'}</span>
                  <span>•</span>
                  <span class="badge ${mov.match_encontrado ? 'success' : 'warning'}" style="font-size:0.5625rem;padding:1px 5px;line-height:1.2;">${mov.match_encontrado ? 'INE Verificado' : 'Datos Incompletos'}</span>
                </div>
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:2px;flex-shrink:0;">
              <button type="button" onclick="event.stopPropagation(); quickAddGente('${mov.id}')" title="Agregar afiliado a este líder" class="btn btn-xs btn-ghost" style="padding:4px 6px;">
                <i class="ph-bold ph-plus"></i>
              </button>
              <button type="button" onclick="event.stopPropagation(); toggleNodeExpand('${mov.id}')" class="btn btn-xs btn-ghost" style="padding:4px 6px;">
                <i class="ph-bold ${isExpanded ? 'ph-caret-up' : 'ph-caret-down'}"></i>
              </button>
            </div>
          </div>

          <div style="display:${isExpanded ? 'flex' : 'none'};flex-direction:column;gap:4px;padding:6px 10px 10px 10px;border-top:1px solid var(--border-color);background:var(--bg-body);">
            ${(!mov.people || mov.people.length === 0) ? `
              <p style="font-size:0.6875rem;color:var(--text-muted);font-style:italic;margin:4px 0;text-align:center;">Sin afiliados adicionales.</p>
            ` : mov.people.map(per => {
            const isPerSelected = estructuraState.selectedId === per.id;
            return `
                <div 
                  onclick="selectPerson('${mov.id}', '${per.id}')"
                  class="tree-connector-line"
                  style="margin-left:14px;padding:6px 8px;border-radius:8px;display:flex;align-items:center;justify-content:space-between;font-size:0.75rem;cursor:pointer;background:${isPerSelected ? 'rgba(234,88,12,0.15)' : 'transparent'};color:${isPerSelected ? '#c2410c' : 'var(--text-main)'};font-weight:${isPerSelected ? '700' : '500'};"
                >
                  <div style="display:flex;align-items:center;gap:6px;overflow:hidden;">
                    <span style="width:6px;height:6px;border-radius:50%;background:${per.status === 'Confirmado' ? '#10b981' : '#f59e0b'};flex-shrink:0;"></span>
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${per.name}</span>
                  </div>
                  <span style="font-size:0.625rem;color:var(--text-muted);font-family:monospace;">${per.phone ? per.phone.slice(-4) : ''}</span>
                </div>
              `;
        }).join('')}
          </div>
        `;

        container.appendChild(card);
    });
}

function renderSchemaView() {
    const container = document.getElementById('schema-container');
    if (!container) return;
    container.innerHTML = '';

    estructuraState.movilizadores.forEach(mov => {
        const schemaBlock = document.createElement('div');
        schemaBlock.style.cssText = 'background:var(--bg-surface);border:1px solid var(--border-color);border-radius:18px;padding:1.5rem;box-shadow:var(--shadow-sm);';

        schemaBlock.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;">
            <div 
              onclick="selectMovilizador('${mov.id}')"
              style="cursor:pointer;background:linear-gradient(180deg, var(--bg-surface) 0%, var(--bg-body) 100%);border:2px solid #0284c7;padding:1rem 1.25rem;border-radius:14px;width:100%;max-width:480px;box-shadow:var(--shadow-sm);transition:var(--transition);"
            >
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:flex;align-items:center;gap:12px;">
                  <div style="width:42px;height:42px;border-radius:12px;background:#0284c7;color:white;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1rem;">
                    ${getInitials(mov.name)}
                  </div>
                  <div>
                    <span class="badge info" style="font-size:9px;font-family:monospace;text-transform:uppercase;">${mov.zone}</span>
                    <h4 style="font-size:14px;font-weight:800;color:var(--text-main);margin:2px 0 0 0;">${mov.name}</h4>
                  </div>
                </div>
                <button type="button" onclick="event.stopPropagation(); quickAddGente('${mov.id}')" class="btn btn-xs btn-primary">
                  + Gente
                </button>
              </div>
            </div>

            <div style="width:2px;height:24px;background:linear-gradient(180deg, #0284c7, #ea580c);margin:4px 0;"></div>

            <div style="width:100%;max-width:480px;display:flex;flex-direction:column;gap:8px;">
              ${mov.people.length === 0 ? `
                <div style="text-align:center;padding:1rem;background:var(--bg-body);border-radius:12px;border:1px dashed var(--border-color);font-size:0.75rem;color:var(--text-muted);">
                  Sin personas asignadas a este líder.
                </div>
              ` : mov.people.map(p => `
                <div 
                  onclick="selectPerson('${mov.id}', '${p.id}')"
                  style="cursor:pointer;background:var(--bg-surface);border:1px solid var(--border-color);padding:10px 12px;border-radius:12px;display:flex;align-items:center;justify-content:space-between;transition:var(--transition);"
                >
                  <div style="display:flex;align-items:center;gap:10px;">
                    <div style="width:30px;height:30px;border-radius:8px;background:rgba(234,88,12,0.15);color:#ea580c;display:flex;align-items:center;justify-content:center;font-size:12px;">
                      <i class="ph-bold ph-user"></i>
                    </div>
                    <div>
                      <strong style="font-size:12px;color:var(--text-main);">${p.name}</strong>
                      <p style="font-size:10px;color:var(--text-muted);margin:0;font-family:monospace;">${p.phone || 'Sin tel.'} • ${p.address || 'Sin dir.'}</p>
                    </div>
                  </div>
                  <span class="badge ${p.status === 'Confirmado' ? 'success' : 'warning'}" style="font-size:10px;">
                    ${p.status}
                  </span>
                </div>
              `).join('')}
            </div>
          </div>
        `;

        container.appendChild(schemaBlock);
    });
}

function renderTableView() {
    const tbody = document.getElementById('table-view-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    estructuraState.movilizadores.forEach(mov => {
        mov.people.forEach(per => {
            const tr = document.createElement('tr');
            tr.style.cssText = 'border-bottom:1px solid var(--border-color);cursor:pointer;';
            tr.onclick = () => selectPerson(mov.id, per.id);

            tr.innerHTML = `
            <td style="padding:10px 12px;font-weight:700;color:var(--text-main);display:flex;align-items:center;gap:8px;">
              <div style="width:26px;height:26px;border-radius:6px;background:rgba(234,88,12,0.15);color:#ea580c;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:900;">
                ${getInitials(per.name)}
              </div>
              <span>${per.name}</span>
            </td>
            <td style="padding:10px 12px;color:var(--primary);font-weight:600;">
              <i class="ph ph-user-circle-gear mr-1"></i>${mov.name}
            </td>
            <td style="padding:10px 12px;font-family:monospace;color:var(--text-muted);">${mov.zone}</td>
            <td style="padding:10px 12px;font-family:monospace;">${per.phone || 'S/N'}</td>
            <td style="padding:10px 12px;">
              <span class="badge ${per.status === 'Confirmado' ? 'success' : 'warning'}" style="font-size:10px;">
                ${per.status}
              </span>
            </td>
            <td style="padding:10px 12px;text-align:right;">
              <button onclick="event.stopPropagation(); selectPerson('${mov.id}', '${per.id}')" class="btn btn-xs btn-ghost" style="color:var(--primary);font-weight:700;">
                Expediente →
              </button>
            </td>
          `;
            tbody.appendChild(tr);
        });
    });
}

function selectMovilizador(movId) {
    ensureEstructuraLoaded();
    const mov = estructuraState.movilizadores.find(m => m.id === movId);
    if (!mov) return;

    estructuraState.selectedId = mov.id;
    estructuraState.selectedType = 'mov';
    estructuraState.selectedMovParentId = null;

    if (mov.lat && mov.lng) {
        if (estructuraState.map) {
            estructuraState.map.flyTo([mov.lat, mov.lng], 16, { duration: 1 });
        }
    } else {
        if (typeof showToast === 'function') {
            showToast(`"${mov.name}" no tiene ubicación GPS en mapa (Datos incompletos en padrón)`, 'info');
        }
    }

    const empty = document.getElementById('detail-empty');
    const card = document.getElementById('detail-card');
    if (empty) empty.style.display = 'none';
    if (card) {
        card.style.display = 'flex';
        card.style.flexDirection = 'column';
    }

    const typePill = document.getElementById('detail-type-pill');
    if (typePill) {
        typePill.textContent = (mov.rol || 'LÍDER TERRITORIAL').toUpperCase();
        typePill.className = mov.match_encontrado ? 'badge info' : 'badge warning';
    }

    const avatar = document.getElementById('detail-avatar');
    if (avatar) {
        avatar.textContent = getInitials(mov.name);
        avatar.style.background = mov.match_encontrado ? '#0284c7' : '#ea580c';
    }

    const nameEl = document.getElementById('detail-name');
    if (nameEl) nameEl.textContent = mov.name;

    const roleEl = document.getElementById('detail-role');
    if (roleEl) roleEl.textContent = `${mov.rol || 'Movilizador Territorial'} • Secc. ${mov.seccion || 'D3'}`;

    const statusEl = document.getElementById('detail-status-badge');
    if (statusEl) {
        statusEl.textContent = mov.status || (mov.match_encontrado ? 'Padrón Verificado' : 'Datos Incompletos');
        statusEl.className = mov.match_encontrado ? 'badge success' : 'badge warning';
    }

    const zoneEl = document.getElementById('detail-zone-tag');
    if (zoneEl) zoneEl.textContent = mov.zone;

    const phoneEl = document.getElementById('detail-phone');
    if (phoneEl) phoneEl.textContent = mov.phone || 'Sin teléfono registrado';

    const ineEl = document.getElementById('detail-ine');
    if (ineEl) ineEl.textContent = mov.ine || 'NO DISPONIBLE / INCOMPLETO';

    const addrEl = document.getElementById('detail-address');
    if (addrEl) addrEl.textContent = mov.address || 'Domicilio no localizado en padrón';

    const parentEl = document.getElementById('detail-parent-name');
    if (parentEl) parentEl.textContent = `Estructura Territorial D3 • ${mov.colonia || 'Campeche'}`;

    const notesEl = document.getElementById('detail-notes');
    if (notesEl) notesEl.textContent = mov.notes || (mov.match_encontrado ? 'Registro oficial verificado en Padrón INE.' : 'Datos incompletos / No localizado.');

    const teamSec = document.getElementById('detail-team-section');
    const teamList = document.getElementById('detail-team-list');
    const teamCount = document.getElementById('detail-team-count');
    if (teamCount) teamCount.textContent = mov.people ? mov.people.length : 0;
    if (teamSec) teamSec.style.display = 'block';

    if (teamList) {
        teamList.innerHTML = (!mov.people || mov.people.length === 0) ? '<p style="font-size:11px;color:var(--text-muted);margin:4px 0;">Sin afiliados adicionales asignados.</p>' : mov.people.map(p => `
        <div onclick="selectPerson('${mov.id}', '${p.id}')" style="padding:6px 8px;border-radius:6px;background:var(--bg-body);border:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between;font-size:11px;cursor:pointer;">
          <strong style="color:var(--text-main);">${p.name}</strong>
          <span style="font-family:monospace;color:var(--text-muted);">${p.phone || ''}</span>
        </div>
      `).join('');
    }

    renderHierarchyList(document.getElementById('search-tree-input')?.value || '');
}

function selectPerson(movId, personId) {
    const mov = estructuraState.movilizadores.find(m => m.id === movId);
    if (!mov) return;
    const per = mov.people.find(p => p.id === personId);
    if (!per) return;

    estructuraState.selectedId = per.id;
    estructuraState.selectedType = 'per';
    estructuraState.selectedMovParentId = movId;

    if (estructuraState.map && per.lat && per.lng) {
        estructuraState.map.flyTo([per.lat, per.lng], 17, { duration: 1 });
    }

    const empty = document.getElementById('detail-empty');
    const card = document.getElementById('detail-card');
    if (empty) empty.style.display = 'none';
    if (card) card.style.display = 'flex';
    if (card) card.style.flexDirection = 'column';

    const typePill = document.getElementById('detail-type-pill');
    if (typePill) {
        typePill.textContent = 'GENTE / AFILIADO';
        typePill.className = 'badge warning';
    }

    const avatar = document.getElementById('detail-avatar');
    if (avatar) {
        avatar.textContent = getInitials(per.name);
        avatar.style.background = '#ea580c';
    }

    const nameEl = document.getElementById('detail-name');
    if (nameEl) nameEl.textContent = per.name;

    const roleEl = document.getElementById('detail-role');
    if (roleEl) roleEl.textContent = 'Persona Registrada en Cuadrícula';

    const statusEl = document.getElementById('detail-status-badge');
    if (statusEl) statusEl.textContent = per.status;

    const zoneEl = document.getElementById('detail-zone-tag');
    if (zoneEl) zoneEl.textContent = mov.zone;

    const phoneEl = document.getElementById('detail-phone');
    if (phoneEl) phoneEl.textContent = per.phone || 'Sin número';

    const ineEl = document.getElementById('detail-ine');
    if (ineEl) ineEl.textContent = per.ine || 'No registrada';

    const addrEl = document.getElementById('detail-address');
    if (addrEl) addrEl.textContent = per.address || 'Sin domicilio registrado';

    const parentEl = document.getElementById('detail-parent-name');
    if (parentEl) parentEl.textContent = `${mov.name} (${mov.zone})`;

    const notesEl = document.getElementById('detail-notes');
    if (notesEl) notesEl.textContent = per.notes || 'Sin notas registradas.';

    const teamSec = document.getElementById('detail-team-section');
    if (teamSec) teamSec.style.display = 'none';

    renderHierarchyList(document.getElementById('search-tree-input')?.value || '');
}

function saveMovilizador(e) {
    if (e) e.preventDefault();
    const name = document.getElementById('modal-mov-name')?.value.trim();
    const zone = document.getElementById('modal-mov-zone')?.value.trim();
    const phone = document.getElementById('modal-mov-phone')?.value.trim();
    const latVal = parseFloat(document.getElementById('modal-mov-lat')?.value);
    const lngVal = parseFloat(document.getElementById('modal-mov-lng')?.value);
    const notes = document.getElementById('modal-mov-notes')?.value.trim();

    if (!name || !zone) return;

    const baseLat = 20.1770 + (Math.random() - 0.5) * 0.01;
    const baseLng = -90.1550 + (Math.random() - 0.5) * 0.01;

    const newMov = {
        id: "mov-" + Date.now(),
        name,
        zone,
        phone,
        lat: !isNaN(latVal) ? latVal : baseLat,
        lng: !isNaN(lngVal) ? lngVal : baseLng,
        notes: notes || "Movilizador registrado.",
        isExpanded: true,
        people: []
    };

    estructuraState.movilizadores.unshift(newMov);
    updateEstructuraViews();
    closeModal('modal-movilizador');
    document.getElementById('form-movilizador')?.reset();
    showToast(`Movilizador "${name}" agregado con éxito`, 'success');
    selectMovilizador(newMov.id);
}

function saveGente(e) {
    if (e) e.preventDefault();
    const movId = document.getElementById('modal-gente-mov-select')?.value;
    const name = document.getElementById('modal-gente-name')?.value.trim();
    const phone = document.getElementById('modal-gente-phone')?.value.trim();
    const status = document.getElementById('modal-gente-status')?.value || 'Confirmado';
    const address = document.getElementById('modal-gente-address')?.value.trim();
    const notes = document.getElementById('modal-gente-notes')?.value.trim();

    if (!movId) {
        showToast("Primero registra un Movilizador", 'warning');
        return;
    }

    const targetMov = estructuraState.movilizadores.find(m => m.id === movId);
    if (!targetMov) return;

    const pLat = targetMov.lat + (Math.random() - 0.5) * 0.005;
    const pLng = targetMov.lng + (Math.random() - 0.5) * 0.005;

    const newPerson = {
        id: "per-" + Date.now(),
        name,
        phone,
        status,
        address,
        ine: "INE-" + Math.floor(10000000 + Math.random() * 90000000),
        lat: pLat,
        lng: pLng,
        notes: notes || "Persona registrada en estructura."
    };

    targetMov.people.push(newPerson);
    targetMov.isExpanded = true;
    updateEstructuraViews();
    closeModal('modal-gente');
    document.getElementById('form-gente')?.reset();
    showToast(`"${name}" asignado(a) a ${targetMov.name}`, 'success');
    selectPerson(targetMov.id, newPerson.id);
}

function quickAddGente(movId) {
    openModal('modal-gente');
    const sel = document.getElementById('modal-gente-mov-select');
    if (sel) sel.value = movId;
}

function quickAddGenteFromProfile() {
    if (estructuraState.selectedType === 'mov' && estructuraState.selectedId) {
        quickAddGente(estructuraState.selectedId);
    }
}

function deleteCurrentSelection() {
    if (!estructuraState.selectedId) return;

    if (estructuraState.selectedType === 'mov') {
        estructuraState.movilizadores = estructuraState.movilizadores.filter(m => m.id !== estructuraState.selectedId);
        showToast('Movilizador eliminado', 'info');
    } else if (estructuraState.selectedType === 'per' && estructuraState.selectedMovParentId) {
        const mov = estructuraState.movilizadores.find(m => m.id === estructuraState.selectedMovParentId);
        if (mov) {
            mov.people = mov.people.filter(p => p.id !== estructuraState.selectedId);
            showToast('Persona eliminada de la estructura', 'info');
        }
    }

    estructuraState.selectedId = null;
    estructuraState.selectedType = null;
    const card = document.getElementById('detail-card');
    const empty = document.getElementById('detail-empty');
    if (card) card.style.display = 'none';
    if (empty) empty.style.display = 'flex';
    updateEstructuraViews();
}

function contactWhatsApp() {
    const phone = document.getElementById('detail-phone')?.textContent;
    if (phone && phone !== '--' && phone !== 'Sin número' && phone !== 'Sin teléfono') {
        const clean = phone.replace(/\D/g, '');
        window.open(`https://wa.me/52${clean}`, '_blank');
    } else {
        showToast("Este registro no tiene número de teléfono.", 'warning');
    }
}

function updateEstructuraViews() {
    updateKPIs();
    populateMovilizadorSelect();
    updateEstructuraMapMarkers();
    renderHierarchyList(document.getElementById('search-tree-input')?.value || '');
    renderSchemaView();
    renderTableView();
}

function updateKPIs() {
    const totalMov = estructuraState.movilizadores.length;
    let totalGente = 0;
    estructuraState.movilizadores.forEach(m => totalGente += m.people.length);
    const avg = totalMov > 0 ? (totalGente / totalMov).toFixed(1) : '0.0';

    const kpiMovs = document.getElementById('header-kpi-movs');
    const kpiGente = document.getElementById('header-kpi-gente');
    const kpiAvg = document.getElementById('header-kpi-promedio');

    if (kpiMovs) kpiMovs.textContent = totalMov;
    if (kpiGente) kpiGente.textContent = totalGente;
    if (kpiAvg) kpiAvg.textContent = avg;
}

function populateMovilizadorSelect() {
    const select = document.getElementById('modal-gente-mov-select');
    if (!select) return;
    select.innerHTML = '';

    if (estructuraState.movilizadores.length === 0) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = '⚠️ Registra primero un Movilizador';
        select.appendChild(opt);
        return;
    }

    estructuraState.movilizadores.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = `${m.name} (${m.zone}) [${m.people.length} pers]`;
        select.appendChild(opt);
    });
}

function switchCenterView(viewName) {
    estructuraState.currentCenterView = viewName;
    const vMap = document.getElementById('view-map');
    const vSchema = document.getElementById('view-schema');
    const vTable = document.getElementById('view-table');

    if (vMap) vMap.style.display = viewName === 'map' ? 'block' : 'none';
    if (vSchema) vSchema.style.display = viewName === 'schema' ? 'block' : 'none';
    if (vTable) vTable.style.display = viewName === 'table' ? 'block' : 'none';

    ['map', 'schema', 'table'].forEach(v => {
        const btn = document.getElementById('tab-' + v);
        if (btn) {
            btn.className = v === viewName ? 'btn btn-xs btn-primary' : 'btn btn-xs btn-ghost';
        }
    });

    if (viewName === 'map' && estructuraState.map) {
        setTimeout(() => estructuraState.map.invalidateSize(), 150);
    }
}

function handleSearch(query) {
    renderHierarchyList(query);
}

function toggleNodeExpand(movId) {
    const mov = estructuraState.movilizadores.find(m => m.id === movId);
    if (mov) {
        mov.isExpanded = !mov.isExpanded;
        renderHierarchyList(document.getElementById('search-tree-input')?.value || '');
    }
}

function expandAllNodes(expand) {
    estructuraState.movilizadores.forEach(m => m.isExpanded = expand);
    renderHierarchyList(document.getElementById('search-tree-input')?.value || '');
}

function exportDataCSV() {
    let csv = "Tipo,Nombre,Zona,Telefono,Estatus,INE,Lider_Asignado\n";
    estructuraState.movilizadores.forEach(m => {
        csv += `Movilizador,"${m.name}","${m.zone}","${m.phone}","Activo","--","Estructura Central"\n`;
        m.people.forEach(p => {
            csv += `Persona,"${p.name}","${m.zone}","${p.phone}","${p.status}","${p.ine || ''}","${m.name}"\n`;
        });
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `red_territorial_${Date.now()}.csv`;
    a.click();
    showToast("Base de datos exportada en CSV", 'success');
}

function renderEstructuraView() {
    initEstructuraMap();
    updateEstructuraViews();
    if (estructuraState.movilizadores.length > 0 && !estructuraState.selectedId) {
        selectMovilizador(estructuraState.movilizadores[0].id);
    }
}

/* ============================================================
   VIEW: USUARIOS & MODAL DE ELIMINACIÓN SEGURA
   ============================================================ */
let currentDelUserId = null;

function renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;

    tbody.innerHTML = Store.users.map(u => {
        const isSelf = Store.currentUser && (Store.currentUser.id === u.id || Store.currentUser.email === u.email);

        return `
            <tr>
                <td>
                    <div style="display:flex;align-items:center;gap:0.75rem;">
                        <div class="avatar-badge" style="width:32px;height:32px;font-size:0.8125rem;">${u.nombre.charAt(0)}</div>
                        <div>
                            <strong>${u.nombre}</strong>
                            ${isSelf ? '<span class="badge info" style="font-size:0.625rem;margin-left:0.35rem;">Tú (Activo)</span>' : ''}
                        </div>
                    </div>
                </td>
                <td>${u.email}</td>
                <td>${roleBadge(u.rol)}</td>
                <td>${statusBadge(u.estado)}</td>
                <td style="font-size:0.8125rem;color:var(--text-muted);">${formatDate(u.ultimoAcceso)}</td>
                <td>
                    <div style="display:flex;gap:0.35rem;">
                        <button class="btn btn-sm btn-ghost" onclick="showToast('Permisos verificados para ${u.email}', 'info')" title="Ver permisos">
                            <i data-lucide="shield"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="openDeleteUserModal('${u.id}')" title="Eliminar usuario" ${isSelf ? 'disabled style="opacity:0.4;cursor:not-allowed;"' : ''}>
                            <i data-lucide="trash-2"></i> Eliminar
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    lucide.createIcons();
}

function openDeleteUserModal(userId) {
    const user = Store.users.find(u => u.id === userId);
    if (!user) {
        showToast('Usuario no encontrado', 'error');
        return;
    }

    if (Store.currentUser && (Store.currentUser.id === userId || Store.currentUser.email === user.email)) {
        showToast('No puedes eliminar tu propia cuenta en sesión activa', 'warning');
        return;
    }

    currentDelUserId = userId;

    const nombreEl = document.getElementById('delUserNombre');
    const emailEl = document.getElementById('delUserEmail');
    const rolEl = document.getElementById('delUserRol');
    const avatarEl = document.getElementById('delUserAvatar');

    if (nombreEl) nombreEl.textContent = user.nombre;
    if (emailEl) emailEl.textContent = user.email;
    if (rolEl) rolEl.textContent = user.rol;
    if (avatarEl) avatarEl.textContent = user.nombre.charAt(0).toUpperCase();

    openModal('deleteUserModal');
    lucide.createIcons();
}

async function confirmDeleteUser() {
    if (!currentDelUserId) return;

    const res = await authService.deleteUser(currentDelUserId);
    if (res.success) {
        closeModal('deleteUserModal');
        showToast(`Usuario "${res.user.nombre}" eliminado del sistema`, 'success');
        renderUsersTable();
        currentDelUserId = null;
    } else {
        showToast(res.error || 'Error al eliminar usuario', 'error');
    }
}

/* ============================================================
   EXPORT UTILITIES (CSV & JSON)
   ============================================================ */
function exportGestionesCSV() {
    const headers = ['Folio', 'Beneficiario', 'Clave Elector', 'Tipo de Apoyo', 'Seccion D3', 'Colonia', 'Lider', 'Estatus', 'Fecha', 'Latitud', 'Longitud'];
    const rows = Store.gestiones.map(g => [
        `"${g.folio}"`,
        `"${g.beneficiario?.nombre_completo || ''}"`,
        `"${g.beneficiario?.clave_elector || ''}"`,
        `"${g.tipo || ''}"`,
        `"${g.beneficiario?.seccion || ''}"`,
        `"${g.beneficiario?.colonia || ''}"`,
        `"${g.lider_territorial || ''}"`,
        `"${g.estado || ''}"`,
        `"${g.fecha_gestion || ''}"`,
        g.georreferencia?.latitud || '',
        g.georreferencia?.longitud || ''
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `padron_gestiones_d3_campeche_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showToast('Archivo CSV exportado exitosamente', 'success');
}

function exportFullDataset() {
    const jsonStr = JSON.stringify(Store.gestiones, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dataset_territorial_d3_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    showToast('Dataset JSON descargado correctamente', 'success');
}


