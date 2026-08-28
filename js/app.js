/* =================================================================
   APP — Router, Auth Lifecycle, Modals, Forms & Event Handlers
   Control Territorial D3 Campeche
   ================================================================= */

// Router SPA Navigation
const router = {
    currentView: 'dashboard',
    viewTitles: {
        'dashboard': ['Dashboard Territorial D3', 'Supervisión en tiempo real del Distrito 3'],
        'gestiones': ['Gestiones & Apoyos', 'Padrón oficial de beneficiarios con evidencia fotográfica'],
        'mapa': ['Mapa Territorial GIS', 'Visualización espacial de Secciones Electorales y Puntos'],
        'buscar': ['Padrón Electoral', 'Búsqueda inteligente en los 473,862 registros reales del INE'],
        'estructura': ['Estructura Territorial & Red D3', 'Red de comités seccionales, enlaces y cobertura en Distrito 03'],
        'reportes': ['Reportes & Exportación', 'Descarga de padrones y datasets territoriales'],
        'usuarios': ['Usuarios & Roles', 'Control de acceso y administración de usuarios'],
        'configuracion': ['Configuración Supabase', 'Parámetros de conexión con la nube']
    },

    navigate(view) {
        // Safe fallback if obsolete or unknown route requested
        if (!this.viewTitles[view]) {
            view = 'dashboard';
        }

        // Deactivate all sections & menu items
        document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));

        // Activate target section
        const targetSection = document.getElementById('view-' + view);
        if (targetSection) targetSection.classList.add('active');

        const menuItem = document.querySelector(`.menu-item[data-view="${view}"]`);
        if (menuItem) menuItem.classList.add('active');

        // Update Topbar Title
        const titles = this.viewTitles[view] || [view, ''];
        const topbarTitle = document.getElementById('topbarTitle');
        const topbarBreadcrumb = document.getElementById('topbarBreadcrumb');
        if (topbarTitle) topbarTitle.textContent = titles[0];
        if (topbarBreadcrumb) topbarBreadcrumb.textContent = titles[1];

        this.currentView = view;

        // Close mobile sidebar if open
        const sidebar = document.getElementById('sidebar');
        if (sidebar) sidebar.classList.remove('mobile-open');

        // Trigger view-specific renderers
        this.initView(view);
        window.location.hash = view;
    },

    initView(view) {
        switch (view) {
            case 'dashboard':
                if (typeof renderDashboard === 'function') renderDashboard();
                break;
            case 'gestiones':
                if (typeof renderGestionesView === 'function') renderGestionesView();
                break;
            case 'mapa':
                if (typeof initMainMap === 'function') initMainMap();
                break;
            case 'buscar':
                if (typeof resetPadronView === 'function') {
                    resetPadronView();
                }
                break;
            case 'estructura':
                if (typeof renderEstructuraView === 'function') renderEstructuraView();
                break;
            case 'usuarios':
                if (typeof renderUsersTable === 'function') renderUsersTable();
                break;
            case 'configuracion':
                loadConfigForm();
                break;
        }
    },

    init() {
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        this.navigate(hash);
    }
};

/* ============================================================
   APPLICATION EVENT HANDLERS & NAVIGATION
   ============================================================ */
function navigateTo(view) {
    router.navigate(view);
}

function handleSearchGlobal(e) {
    if (e.key === 'Enter') {
        const q = e.target.value.trim();
        if (q) {
            router.navigate('gestiones');
            const searchInput = document.getElementById('gestionSearchInput');
            if (searchInput) {
                searchInput.value = q;
                renderGestionesView();
            }
        }
    }
}

/* ============================================================
   AUTHENTICATION LIFECYCLE
   ============================================================ */
async function checkAuthStatus() {
    const user = await authService.init();
    const authScreen = document.getElementById('authScreen');

    if (user && authService.isAuthenticated()) {
        if (authScreen) authScreen.classList.add('hidden');
        updateUserUI(user);
    } else {
        if (authScreen) authScreen.classList.remove('hidden');
    }
}

function updateUserUI(user) {
    if (!user) return;
    const nameEl = document.getElementById('sidebarUserName');
    const roleEl = document.getElementById('sidebarUserRole');
    const avatarBadge = document.getElementById('userAvatarBadge');
    const topbarAvatar = document.getElementById('topbarAvatar');

    if (nameEl) nameEl.textContent = user.nombre || 'Admin';
    if (roleEl) roleEl.textContent = user.rol || 'Administrador';
    if (avatarBadge) avatarBadge.textContent = (user.nombre || 'A').charAt(0).toUpperCase();
    if (topbarAvatar) topbarAvatar.textContent = (user.nombre || 'A').charAt(0).toUpperCase();
}

async function handleLoginSubmit(e) {
    if (e) e.preventDefault();
    const email = document.getElementById('loginEmail')?.value.trim();
    const password = document.getElementById('loginPassword')?.value;
    const errBox = document.getElementById('loginErrorMessage');
    const submitBtn = document.getElementById('btnLoginSubmit');

    if (errBox) {
        errBox.style.display = 'none';
        errBox.textContent = '';
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="status-dot"></span> Autenticando...';
    }

    try {
        const result = await authService.login(email, password);

        if (result && result.success) {
            document.getElementById('authScreen')?.classList.add('hidden');
            updateUserUI(result.user);
            showToast(`Bienvenido al sistema, ${result.user.nombre}`, 'success');
            router.navigate('dashboard');
        } else {
            if (errBox) {
                errBox.textContent = (result && result.error) || 'Credenciales incorrectas';
                errBox.style.display = 'block';
            }
        }
    } catch (err) {
        console.error('Error al iniciar sesión:', err);
        if (errBox) {
            errBox.textContent = 'Error al procesar el inicio de sesión: ' + (err.message || 'Error inesperado');
            errBox.style.display = 'block';
        }
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i data-lucide="log-in" style="width:18px;"></i> Iniciar sesión';
        }
        if (window.lucide) lucide.createIcons();
    }
}

async function quickLogin(role) {
    const errBox = document.getElementById('loginErrorMessage');
    if (errBox) {
        errBox.style.display = 'none';
        errBox.textContent = '';
    }

    try {
        const result = await authService.quickLogin(role);
        if (result && result.success) {
            document.getElementById('authScreen')?.classList.add('hidden');
            updateUserUI(result.user);
            showToast(`Ingresaste como ${result.user.nombre} (${role.toUpperCase()})`, 'info');
            router.navigate('dashboard');
        } else {
            if (errBox) {
                errBox.textContent = (result && result.error) || 'Error al iniciar sesión';
                errBox.style.display = 'block';
            }
        }
    } catch (err) {
        console.error('Error en quickLogin:', err);
        if (errBox) {
            errBox.textContent = 'Error al iniciar sesión rápida: ' + (err.message || 'Error');
            errBox.style.display = 'block';
        }
    }
}

async function handleLogout() {
    await authService.logout();
    document.getElementById('authScreen')?.classList.remove('hidden');
    showToast('Sesión cerrada correctamente', 'info');
    if (window.lucide) lucide.createIcons();
}

function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (input) {
        const isPwd = input.type === 'password';
        input.type = isPwd ? 'text' : 'password';
        btn.innerHTML = `<i data-lucide="${isPwd ? 'eye-off' : 'eye'}"></i>`;
        lucide.createIcons();
    }
}

/* ============================================================
   MODALS & TOASTS
   ============================================================ */
function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.add('active');
        modal.classList.remove('hidden');
        if (id === 'newGestionModal' && typeof initFormMap === 'function') {
            initFormMap();
        }
        if (id === 'modal-gente' && typeof populateMovilizadorSelect === 'function') {
            populateMovilizadorSelect();
        }
        if (window.lucide) lucide.createIcons();
    }
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.remove('active');
        modal.classList.add('hidden');
    }
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const iconMap = { success: 'check-circle', error: 'alert-circle', info: 'info', warning: 'alert-triangle' };
    toast.innerHTML = `<i data-lucide="${iconMap[type] || 'info'}" style="width:18px;height:18px;"></i><span>${message}</span>`;
    container.appendChild(toast);
    lucide.createIcons();

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

/* ============================================================
   FORMS: NUEVA GESTIÓN & NUEVO USUARIO
   ============================================================ */
let selectedPhotoFile = null;

function handlePhotoSelect(input) {
    if (input.files && input.files[0]) {
        selectedPhotoFile = input.files[0];
        const fileNameEl = document.getElementById('photoFileName');
        if (fileNameEl) fileNameEl.textContent = `📷 ${selectedPhotoFile.name} (${(selectedPhotoFile.size / 1024).toFixed(1)} KB)`;
    }
}

async function submitNewGestion() {
    const nombre = document.getElementById('gFormNombre')?.value.trim();
    const clave = document.getElementById('gFormClave')?.value.trim();
    const tipo = document.getElementById('gFormTipo')?.value;
    const seccion = document.getElementById('gFormSeccion')?.value.trim() || '43';
    const lider = document.getElementById('gFormLider')?.value.trim() || 'Comité Territorial D3';
    const colonia = document.getElementById('gFormColonia')?.value.trim() || 'Centro';
    const obs = document.getElementById('gFormObs')?.value.trim();
    const lat = parseFloat(document.getElementById('gFormLat')?.textContent) || 19.8301;
    const lng = parseFloat(document.getElementById('gFormLng')?.textContent) || -90.5349;

    if (!nombre) {
        showToast('El nombre del beneficiario es obligatorio', 'warning');
        return;
    }

    let photoData = { tiene_foto: false, ruta_local: null };

    if (selectedPhotoFile) {
        const uploadRes = await photoService.upload(selectedPhotoFile);
        if (uploadRes) {
            photoData = {
                tiene_foto: true,
                ruta_local: uploadRes.localUrl,
                url_storage: uploadRes.storageUrl
            };
        }
    }

    const newG = await gestionService.create({
        tipo,
        estado: 'Completada',
        lider_territorial: lider,
        observaciones: obs || `Entrega de apoyo en Sección ${seccion}.`,
        beneficiario: {
            nombre_completo: nombre,
            clave_elector: clave || 'MANUAL_' + Date.now(),
            colonia: colonia,
            seccion: seccion
        },
        georreferencia: {
            latitud: lat,
            longitud: lng,
            precision_m: 4.5
        },
        fotografia: photoData
    });

    closeModal('newGestionModal');
    showToast(`Gestión registrada exitosamente: Folio ${newG.folio}`, 'success');

    // Reset Form
    document.getElementById('newGestionForm')?.reset();
    selectedPhotoFile = null;
    if (document.getElementById('photoFileName')) document.getElementById('photoFileName').textContent = 'Seleccionar o tomar fotografía';

    // Refresh Active View
    router.initView(router.currentView);
}

function submitNewUser() {
    const nombre = document.getElementById('uFormNombre')?.value.trim();
    const email = document.getElementById('uFormEmail')?.value.trim();
    const rol = document.getElementById('uFormRol')?.value;

    if (!nombre || !email) {
        showToast('Por favor completa todos los campos', 'warning');
        return;
    }

    Store.users.push({
        id: uuid(),
        nombre,
        email,
        rol,
        estado: 'Activo',
        ultimoAcceso: new Date().toISOString()
    });

    closeModal('newUserModal');
    showToast(`Usuario ${nombre} agregado con rol ${rol}`, 'success');
    renderUsersTable();
}

/* ============================================================
   CONFIGURACIÓN SUPABASE
   ============================================================ */
function loadConfigForm() {
    const urlInput = document.getElementById('cfgSupabaseUrl');
    const keyInput = document.getElementById('cfgSupabaseKey');
    if (urlInput) urlInput.value = localStorage.getItem('supabaseUrl') || Store.config.supabaseUrl || '';
    if (keyInput) keyInput.value = localStorage.getItem('supabaseKey') || Store.config.supabaseKey || '';
}

async function testSupabaseConnection() {
    const url = document.getElementById('cfgSupabaseUrl')?.value.trim();
    const key = document.getElementById('cfgSupabaseKey')?.value.trim();

    if (!url || !key) {
        showToast('Ingresa la URL y la Anon Key para probar la conexión', 'warning');
        return;
    }

    showToast('Probando conexión con Supabase...', 'info');
    const res = await Supabase.testConnection(url, key);

    if (res.success) {
        showToast('✓ Conexión establecida con éxito con Supabase', 'success');
    } else {
        showToast(`Error al conectar: ${res.error}`, 'error');
    }
}

function saveSupabaseConfig() {
    const url = document.getElementById('cfgSupabaseUrl')?.value.trim();
    const key = document.getElementById('cfgSupabaseKey')?.value.trim();

    localStorage.setItem('supabaseUrl', url);
    localStorage.setItem('supabaseKey', key);
    Store.config.supabaseUrl = url;
    Store.config.supabaseKey = key;

    const ok = Supabase.init(url, key);
    if (ok) {
        showToast('Credenciales guardadas y cliente Supabase activado', 'success');
    } else {
        showToast('Credenciales guardadas en almacenamiento local', 'info');
    }
}

/* ============================================================
   APP INITIALIZATION ON DOM READY
   ============================================================ */
document.addEventListener('DOMContentLoaded', async () => {
    // Theme setup
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    const themeToggleBtn = document.getElementById('themeToggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const cur = document.documentElement.getAttribute('data-theme');
            const next = cur === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            updateThemeIcon(next);
            if (typeof updateChartColors === 'function') updateChartColors();
        });
    }

    // Sidebar toggle buttons
    const toggleSidebar = document.getElementById('toggleSidebar');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');

    if (toggleSidebar && sidebar) {
        toggleSidebar.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.toggle('mobile-open');
            } else {
                sidebar.classList.toggle('collapsed');
                setTimeout(() => {
                    Object.values(mapInstances).forEach(m => m && m.invalidateSize());
                }, 300);
            }
        });
    }

    if (overlay && sidebar) {
        overlay.addEventListener('click', () => sidebar.classList.remove('mobile-open'));
    }

    // Initialize Supabase with configured credentials
    const sbUrl = localStorage.getItem('supabaseUrl') || Store.config.supabaseUrl;
    const sbKey = localStorage.getItem('supabaseKey') || Store.config.supabaseKey;
    if (sbUrl && sbKey) {
        Supabase.init(sbUrl, sbKey);
    }

    // Initialize Store Data
    if (window.Store && typeof Store.initData === 'function') {
        try {
            await Store.initData();
        } catch (e) {
            console.warn('Error initializing store data:', e);
        }
    }

    // Check Auth Status
    await checkAuthStatus();

    // Start SPA router
    router.init();
    if (window.lucide) lucide.createIcons();
});

function updateThemeIcon(theme) {
    const icon = document.getElementById('themeIcon');
    if (icon) {
        icon.setAttribute('data-lucide', theme === 'light' ? 'moon' : 'sun');
        lucide.createIcons();
    }
}

// Window Hash change listener
window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '') || 'dashboard';
    if (hash !== router.currentView) router.navigate(hash);
});
