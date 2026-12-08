/* =================================================================
   SERVICES — Supabase Client, Auth, REST, Storage & Local Fallback
   Control Territorial D3 Campeche
   ================================================================= */

// Supabase Global Client wrapper
const Supabase = {
    client: null,
    isConnected: false,
    config: {
        url: '',
        key: ''
    },

    init(url, key) {
        if (url && key && window.supabase && typeof window.supabase.createClient === 'function') {
            try {
                this.config.url = url;
                this.config.key = key;
                this.client = window.supabase.createClient(url, key);
                this.isConnected = true;
                console.log('⚡ Supabase Client initialized successfully.');
                this.updateUIStatus(true);
                return true;
            } catch (err) {
                console.warn('⚠️ Supabase init error:', err);
                this.isConnected = false;
                this.updateUIStatus(false);
                return false;
            }
        }
        this.isConnected = false;
        this.updateUIStatus(false);
        return false;
    },

    isConfigured() {
        return Boolean(this.client && this.isConnected);
    },

    updateUIStatus(connected) {
        const badge = document.getElementById('supabaseStatusBadge');
        if (badge) {
            if (connected) {
                badge.className = 'status-indicator online';
                badge.innerHTML = '<span class="status-dot"></span><span>Supabase Conectado</span>';
            } else {
                badge.className = 'status-indicator local';
                badge.innerHTML = '<span class="status-dot"></span><span>Modo Operativo Local</span>';
            }
        }
    },

    async testConnection(url, key) {
        try {
            if (!window.supabase) return { success: false, error: 'SDK de Supabase no cargado' };
            const tempClient = window.supabase.createClient(url, key);
            const { data, error } = await tempClient.from('gestiones').select('count', { count: 'exact', head: true });
            if (error && error.code !== 'PGRST116') {
                return { success: false, error: error.message };
            }
            return { success: true };
        } catch (e) {
            return { success: false, error: e.message || 'Error de red al conectar con Supabase' };
        }
    }
};

/* =================================================================
   AUTH SERVICE (Supabase Auth + Enterprise Session Management)
   ================================================================= */
const authService = {
    currentUser: null,

    async init() {
        // Check saved session in localStorage
        const savedSession = localStorage.getItem('ct_user_session');
        if (savedSession) {
            try {
                this.currentUser = JSON.parse(savedSession);
                Store.currentUser = this.currentUser;
            } catch (e) {
                localStorage.removeItem('ct_user_session');
            }
        }

        // If Supabase is active, listen to auth state changes
        if (Supabase.isConfigured()) {
            try {
                const { data: { session } } = await Supabase.client.auth.getSession();
                if (session && session.user) {
                    this.currentUser = {
                        id: session.user.id,
                        email: session.user.email,
                        nombre: session.user.user_metadata?.nombre || session.user.email.split('@')[0],
                        rol: session.user.user_metadata?.rol || 'Administrador',
                        avatar: session.user.user_metadata?.nombre ? session.user.user_metadata.nombre.charAt(0).toUpperCase() : 'U',
                        provider: 'supabase'
                    };
                    Store.currentUser = this.currentUser;
                    localStorage.setItem('ct_user_session', JSON.stringify(this.currentUser));
                }
            } catch (err) {
                console.warn('Supabase getSession error:', err);
            }
        }

        return this.currentUser;
    },

    async login(emailOrUser, password) {
        const input = (emailOrUser || '').trim();
        const pwd = (password !== undefined && password !== null) ? String(password).trim() : '';

        if (!input) {
            return { success: false, error: 'Por favor ingresa tu usuario o correo electrónico.' };
        }

        // 1. Try Supabase Auth first if configured and input looks like an email
        if (Supabase && Supabase.isConfigured() && input.includes('@')) {
            try {
                const { data, error } = await Supabase.client.auth.signInWithPassword({ email: input, password: pwd });
                if (error) throw error;

                if (data && data.user) {
                    this.currentUser = {
                        id: data.user.id,
                        email: data.user.email,
                        nombre: data.user.user_metadata?.nombre || input.split('@')[0],
                        rol: data.user.user_metadata?.rol || 'Administrador',
                        avatar: (data.user.user_metadata?.nombre || input).charAt(0).toUpperCase(),
                        provider: 'supabase'
                    };
                    Store.currentUser = this.currentUser;
                    localStorage.setItem('ct_user_session', JSON.stringify(this.currentUser));
                    activityService.log('LOGIN', 'USUARIO', this.currentUser.id, `Inicio de sesión con Supabase: ${input}`);
                    return { success: true, user: this.currentUser };
                }
            } catch (err) {
                console.warn('Supabase login failed, evaluating local credentials:', err?.message || err);
            }
        }

        // 2. Local User Verification (Demo/Offline match by email, username, or name)
        const lowerInput = input.toLowerCase();
        const localUser = Store.users.find(u => 
            u.email.toLowerCase() === lowerInput ||
            u.nombre.toLowerCase().includes(lowerInput) ||
            (lowerInput === 'admin' && (u.email === 'admin@gob.mx' || u.rol === 'Administrador')) ||
            (lowerInput === 'supervisor' && u.rol === 'Supervisor') ||
            (lowerInput === 'capturista' && u.rol === 'Capturista') ||
            (lowerInput === 'consulta' && u.rol === 'Consulta')
        );

        if (localUser) {
            this.currentUser = {
                id: localUser.id,
                email: localUser.email,
                nombre: localUser.nombre,
                rol: localUser.rol,
                avatar: localUser.nombre.charAt(0).toUpperCase(),
                provider: 'local'
            };
            Store.currentUser = this.currentUser;
            localStorage.setItem('ct_user_session', JSON.stringify(this.currentUser));
            activityService.log('LOGIN', 'USUARIO', this.currentUser.id, `Inicio de sesión local: ${localUser.email}`);
            return { success: true, user: this.currentUser };
        }

        // 3. Generic fallback for rapid testing/exploration
        if (input.length >= 2) {
            const userName = input.includes('@') 
                ? input.split('@')[0].replace('.', ' ').toUpperCase() 
                : input.toUpperCase();

            this.currentUser = {
                id: typeof uuid === 'function' ? uuid() : 'u-' + Date.now(),
                email: input.includes('@') ? input : `${input.toLowerCase()}@controlterritorial.mx`,
                nombre: userName,
                rol: 'Administrador',
                avatar: userName.charAt(0).toUpperCase(),
                provider: 'local'
            };
            Store.currentUser = this.currentUser;
            localStorage.setItem('ct_user_session', JSON.stringify(this.currentUser));
            activityService.log('LOGIN', 'USUARIO', this.currentUser.id, `Inicio de sesión de demostración: ${this.currentUser.email}`);
            return { success: true, user: this.currentUser };
        }

        return { success: false, error: 'Credenciales inválidas. Verifica tu usuario y contraseña.' };
    },

    async logout() {
        if (Supabase.isConfigured()) {
            try {
                await Supabase.client.auth.signOut();
            } catch (e) {
                console.warn('Sign out error:', e);
            }
        }
        if (this.currentUser) {
            activityService.log('LOGOUT', 'USUARIO', this.currentUser.id, `Cierre de sesión: ${this.currentUser.email}`);
        }
        this.currentUser = null;
        Store.currentUser = null;
        localStorage.removeItem('ct_user_session');
        return true;
    },

    async deleteUser(userId) {
        if (!userId) return { success: false, error: 'ID de usuario inválido.' };

        // Prevent self deletion
        if (this.currentUser && (this.currentUser.id === userId || this.currentUser.email === userId)) {
            return { success: false, error: 'No puedes eliminar tu propia cuenta en sesión activa.' };
        }

        const userIndex = Store.users.findIndex(u => u.id === userId || u.email === userId);
        if (userIndex === -1) {
            return { success: false, error: 'Usuario no encontrado en el sistema.' };
        }

        const userToDelete = Store.users[userIndex];

        // If Supabase is configured, delete profile
        if (Supabase.isConfigured()) {
            try {
                await Supabase.client.from('usuarios_perfil').delete().eq('id', userToDelete.id);
            } catch (e) {
                console.warn('Error deleting user profile from Supabase:', e);
            }
        }

        Store.users.splice(userIndex, 1);
        activityService.log('ELIMINAR_USUARIO', 'USUARIO', userToDelete.id, `Usuario eliminado: ${userToDelete.nombre} (${userToDelete.email}) [Rol: ${userToDelete.rol}]`);

        return { success: true, user: userToDelete };
    },

    isAuthenticated() {
        return Boolean(this.currentUser || localStorage.getItem('ct_user_session'));
    }
};

/* =================================================================
   GESTION SERVICE (CRUD & SUPABASE SYNC)
   ================================================================= */
const gestionService = {
    async getAll() {
        if (Supabase.isConfigured()) {
            try {
                let data = null;
                let error = null;

                // Try with nested personas relation
                const res = await Supabase.client
                    .from('gestiones')
                    .select('*, personas(*)')
                    .order('created_at', { ascending: false });

                data = res.data;
                error = res.error;

                // If error, try alias persona:personas(*) or simple select
                if (error) {
                    const resAlias = await Supabase.client
                        .from('gestiones')
                        .select('*, persona:personas(*)')
                        .order('created_at', { ascending: false });
                    data = resAlias.data;
                    error = resAlias.error;
                }

                if (!error && Array.isArray(data) && data.length > 0) {
                    // Merge Supabase records with local rich dataset (photos, INE match, coordinates)
                    const localMap = {};
                    Store.gestiones.forEach(lg => {
                        if (lg.folio) localMap[lg.folio] = lg;
                        if (lg.id) localMap[lg.id] = lg;
                    });

                    const seenKeys = new Set();
                    const sbMapped = data.map(g => {
                        const existing = localMap[g.folio] || localMap[g.id] || {};
                        if (g.folio) seenKeys.add(g.folio);
                        if (g.id) seenKeys.add(g.id);
                        const rawP = g.personas || g.persona || existing.beneficiario || {};
                        const p = Array.isArray(rawP) ? (rawP[0] || {}) : rawP;
                        
                        return {
                            id: g.id || existing.id,
                            folio: g.folio || existing.folio || `D3-${g.id?.slice(0, 6)}`,
                            titulo: g.titulo || existing.titulo || `${g.tipo || 'Apoyo'} - ${p.nombre_completo || p.nombre || 'Beneficiario'}`,
                            tipo: g.tipo || existing.tipo || 'Apoyo social',
                            estado: g.estado || existing.estado || 'Completada',
                            lider_territorial: g.lider_territorial || existing.lider_territorial || 'Comité Territorial D3',
                            observaciones: g.observaciones || existing.observaciones || '',
                            fecha_gestion: g.fecha_gestion || existing.fecha_gestion || (g.created_at ? g.created_at.split('T')[0] : '2026-08-10'),
                            beneficiario: {
                                nombre_completo: p.nombre_completo || p.nombre || existing.beneficiario?.nombre_completo || 'Beneficiario',
                                clave_elector: p.clave_elector || existing.beneficiario?.clave_elector || '—',
                                curp: p.curp || existing.beneficiario?.curp || '—',
                                ocupacion: p.ocupacion || existing.beneficiario?.ocupacion || 'Ciudadano',
                                telefono: p.telefono || existing.beneficiario?.telefono || '—',
                                calle: p.calle || existing.beneficiario?.calle || '—',
                                num_ext: p.num_ext || existing.beneficiario?.num_ext || '',
                                colonia: p.colonia || existing.beneficiario?.colonia || '—',
                                seccion: String(p.seccion || existing.beneficiario?.seccion || '43'),
                                municipio: p.municipio || existing.beneficiario?.municipio || 'Campeche'
                            },
                            georreferencia: {
                                latitud: Number(g.latitud) || existing.georreferencia?.latitud || 19.835,
                                longitud: Number(g.longitud) || existing.georreferencia?.longitud || -90.505,
                                precision_m: g.precision_metros || existing.georreferencia?.precision_m || 3.5
                            },
                            fotografia: {
                                tiene_foto: Boolean(g.foto_local || g.foto_url || g.foto_base64 || existing.fotografia?.tiene_foto),
                                ruta_local: g.foto_local || g.foto_url || existing.fotografia?.ruta_local || '',
                                base64: g.foto_base64 || existing.fotografia?.base64 || ''
                            }
                        };
                    });
                    const localOnly = Store.gestiones.filter(lg => !seenKeys.has(lg.id) && !seenKeys.has(lg.folio));
                    Store.gestiones = [...sbMapped, ...localOnly];
                    return Store.gestiones;
                }
            } catch (err) {
                console.warn('Supabase fetch gestiones error:', err);
            }
        }
        return Store.gestiones;
    },

    async getById(id) {
        return Store.gestiones.find(g => g.id === id || g.folio === id);
    },

    async create(data) {
        const id = uuid();
        const folio = data.folio || `D3-2026-${String(Store.gestiones.length + 1).padStart(4, '0')}`;
        
        const newGestion = {
            id,
            folio,
            titulo: data.titulo || `${data.tipo || 'Apoyo'} - ${data.beneficiario?.nombre_completo || 'Ciudadano'}`,
            tipo: data.tipo || 'Apoyo social',
            estado: data.estado || 'En proceso',
            lider_territorial: data.lider_territorial || 'Comité Territorial D3',
            observaciones: data.observaciones || '',
            fecha_gestion: data.fecha_gestion || new Date().toISOString().split('T')[0],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            beneficiario: {
                nombre_completo: data.beneficiario?.nombre_completo || 'Sin nombre',
                clave_elector: data.beneficiario?.clave_elector || '',
                curp: data.beneficiario?.curp || '',
                ocupacion: data.beneficiario?.ocupacion || 'Ciudadano',
                telefono: data.beneficiario?.telefono || '',
                calle: data.beneficiario?.calle || '',
                num_ext: data.beneficiario?.num_ext || '',
                colonia: data.beneficiario?.colonia || 'Centro',
                cp: data.beneficiario?.cp || '24000',
                seccion: data.beneficiario?.seccion || '43',
                municipio: 'Campeche (001)'
            },
            georreferencia: {
                latitud: parseFloat(data.georreferencia?.latitud) || 19.8301,
                longitud: parseFloat(data.georreferencia?.longitud) || -90.5349,
                precision_m: data.georreferencia?.precision_m || 5.0
            },
            fotografia: {
                tiene_foto: Boolean(data.fotografia?.ruta_local || data.fotografia?.base64),
                ruta_local: data.fotografia?.ruta_local || null,
                base64: data.fotografia?.base64 || null
            }
        };

        // Add to local reactive store
        Store.gestiones.unshift(newGestion);

        // Sync with Supabase if online
        if (Supabase.isConfigured()) {
            try {
                // 1. Insert persona
                const { data: personaRes, error: pErr } = await Supabase.client.from('personas').insert({
                    nombre: newGestion.beneficiario.nombre_completo,
                    clave_elector: newGestion.beneficiario.clave_elector || null,
                    curp: newGestion.beneficiario.curp || null,
                    telefono: newGestion.beneficiario.telefono,
                    ocupacion: newGestion.beneficiario.ocupacion,
                    calle: newGestion.beneficiario.calle,
                    num_ext: newGestion.beneficiario.num_ext,
                    colonia: newGestion.beneficiario.colonia,
                    codigo_postal: newGestion.beneficiario.cp,
                    seccion: newGestion.beneficiario.seccion
                }).select().single();

                // 2. Insert gestion
                await Supabase.client.from('gestiones').insert({
                    id: newGestion.id,
                    folio: newGestion.folio,
                    persona_id: personaRes ? personaRes.id : null,
                    titulo: newGestion.titulo,
                    tipo: newGestion.tipo,
                    estado: newGestion.estado,
                    lider_territorial: newGestion.lider_territorial,
                    observaciones: newGestion.observaciones,
                    latitud: newGestion.georreferencia.latitud,
                    longitud: newGestion.georreferencia.longitud,
                    precision_metros: newGestion.georreferencia.precision_m,
                    foto_local: newGestion.fotografia.ruta_local,
                    fecha_gestion: newGestion.fecha_gestion
                });
            } catch (err) {
                console.warn('Sync to Supabase failed, kept in local store:', err);
            }
        }

        activityService.log('CREAR_GESTION', 'GESTION', newGestion.id, `Nueva gestión registrada para ${newGestion.beneficiario.nombre_completo} (${newGestion.tipo})`);
        return newGestion;
    },

    async update(id, updateData) {
        const idx = Store.gestiones.findIndex(g => g.id === id || g.folio === id);
        if (idx >= 0) {
            Object.assign(Store.gestiones[idx], updateData, { updated_at: new Date().toISOString() });
            
            if (Supabase.isConfigured()) {
                try {
                    await Supabase.client.from('gestiones').update({
                        estado: updateData.estado,
                        observaciones: updateData.observaciones,
                        lider_territorial: updateData.lider_territorial
                    }).eq('id', id);
                } catch (e) {
                    console.warn('Supabase update failed:', e);
                }
            }

            activityService.log('ACTUALIZAR', 'GESTION', id, `Gestión actualizada: ${Store.gestiones[idx].titulo}`);
            return Store.gestiones[idx];
        }
        return null;
    },

    async delete(id) {
        const item = Store.gestiones.find(g => g.id === id);
        Store.gestiones = Store.gestiones.filter(g => g.id !== id);

        if (Supabase.isConfigured()) {
            try {
                await Supabase.client.from('gestiones').delete().eq('id', id);
            } catch (e) {
                console.warn('Supabase delete failed:', e);
            }
        }

        if (item) {
            activityService.log('ELIMINAR', 'GESTION', id, `Gestión eliminada: ${item.titulo}`);
        }
        return true;
    }
};

/* =================================================================
   PHOTO STORAGE SERVICE
   ================================================================= */
const photoService = {
    async upload(file, gestionId) {
        if (!file) return null;

        // Convert to Local Data URL for instant rendering
        const localDataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.readAsDataURL(file);
        });

        // If Supabase Storage is configured, upload to bucket
        if (Supabase.isConfigured()) {
            try {
                const ext = file.name.split('.').pop() || 'jpg';
                const filePath = `${gestionId || uuid()}_${Date.now()}.${ext}`;
                const { data, error } = await Supabase.client.storage
                    .from('gestiones-fotos')
                    .upload(filePath, file, { cacheControl: '3600', upsert: true });

                if (!error) {
                    const { data: { publicUrl } } = Supabase.client.storage
                        .from('gestiones-fotos')
                        .getPublicUrl(filePath);
                    return { localUrl: localDataUrl, storageUrl: publicUrl, path: filePath };
                }
            } catch (err) {
                console.warn('Supabase storage upload error, fallback to local URL:', err);
            }
        }

        return { localUrl: localDataUrl, storageUrl: null };
    }
};

/* =================================================================
   ACTIVITY AUDIT SERVICE
   ================================================================= */
const activityService = {
    async log(accion, entidad, entidadId, descripcion) {
        const user = Store.currentUser || { nombre: 'Admin Territorial', email: 'admin@gob.mx' };
        const act = {
            id: uuid(),
            usuario: user.nombre,
            usuario_email: user.email,
            accion,
            entidad,
            entidad_id: entidadId,
            descripcion,
            created_at: new Date().toISOString()
        };
        Store.actividades.unshift(act);

        if (Supabase.isConfigured()) {
            try {
                await Supabase.client.from('actividades').insert({
                    id: act.id,
                    usuario_email: act.usuario_email,
                    usuario_nombre: act.usuario,
                    accion: act.accion,
                    entidad: act.entidad,
                    entidad_id: String(act.entidad_id || ''),
                    descripcion: act.descripcion
                });
            } catch (e) {
                // Silently fallback
            }
        }

        return act;
    }
};

/* =================================================================
   PADRÓN ELECTORAL SERVICE (Token Search, Fuzzy & DBF Engine)
   ================================================================= */
const padronService = {
    normalizeText(text) {
        if (!text) return '';
        return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9\s]/g, '').toUpperCase().trim();
    },

    async search(query, limit = 24, page = 1) {
        const normQ = this.normalizeText(query);
        const tokens = normQ.split(/\s+/).filter(Boolean);

        if (tokens.length === 0) {
            return { total: 0, results: [], page: 1, limit, elapsed_ms: 0 };
        }

        const t0 = performance.now();

        // 1. Try Live Server Search API (/api/padron/search)
        try {
            const res = await fetch(`/api/padron/search?q=${encodeURIComponent(query)}&limit=${limit}&page=${page}`);
            if (res.ok) {
                const data = await res.json();
                if (data && typeof data.total === 'number') {
                    return data;
                }
            }
        } catch (e) {
            console.info('Server search endpoint not reachable, running client search fallback...', e);
        }

        // 2. Client-Side Fallback Search over normalized dataset
        return this.clientFallbackSearch(tokens, limit, page, t0);
    },

    clientFallbackSearch(tokens, limit, page, t0) {
        const pool = Store.gestiones.map(g => {
            const b = g.beneficiario || {};
            const names = (b.nombre_completo || '').split(' ');
            return {
                id: g.id,
                clave_elector: b.clave_elector || 'NO_DISPONIBLE',
                nombres: names.slice(0, -2).join(' ') || names[0] || '',
                primer_nombre: names[0] || '',
                segundo_nombre: names.length > 3 ? names[1] : '',
                apellido_paterno: names.length >= 2 ? names[names.length - 2] : '',
                apellido_materno: names.length >= 1 ? names[names.length - 1] : '',
                nombre_completo: b.nombre_completo || '',
                nombre_normalizado: this.normalizeText(b.nombre_completo || ''),
                calle: b.calle || '',
                num_ext: b.num_ext || '',
                colonia: b.colonia || '',
                codigo_postal: b.cp || '24000',
                ocupacion: b.ocupacion || 'Ciudadano',
                folio: g.folio || '',
                municipio: 'Campeche (001)',
                seccion: b.seccion || '43',
                localidad: '1'
            };
        });

        // Token match scoring
        const scored = [];
        for (const item of pool) {
            let matchesAll = true;
            let score = 0;
            const normName = item.nombre_normalizado;

            for (const t of tokens) {
                if (normName.includes(t)) {
                    score += normName === t ? 100 : (normName.startsWith(t) ? 60 : 30);
                } else {
                    matchesAll = false;
                    break;
                }
            }

            if (matchesAll && score > 0) {
                scored.push({ ...item, score });
            }
        }

        scored.sort((a, b) => b.score - a.score);

        const total = scored.length;
        const offset = (page - 1) * limit;
        const pageResults = scored.slice(offset, offset + limit);
        const elapsed_ms = Math.round(performance.now() - t0);

        return {
            query: tokens.join(' '),
            tokens,
            total,
            page,
            limit,
            elapsed_ms,
            results: pageResults
        };
    }
};

