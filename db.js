/* Easify Go · db.js  (versión PHP)
 * Cliente de la API api.php. Expone window.DB.
 * Los datos llegan con la MISMA forma que usa app.js:
 *   anuncio  -> { id, t, c, p, loc, mun, d, o, uid, ph[], s, paused, sold, vw, ch, fv, ts, seller, rating }
 *   usuario  -> { id, name, uname, bio, av, mun, barrio, role, blocked, vf, vfWhy, showTel, tel, mail, ts }
 *   mensaje  -> { id, u, t, img, ts }
 * Sesión: cookie HttpOnly del servidor (el navegador nunca ve la contraseña ni un token).
 * Tiempo real: se simula con consultas cada pocos segundos (DB.chat.subscribe / DB.notifications.subscribe). */
(function (global) {
  'use strict';

  if (typeof document !== 'undefined' && document.body && document.body.dataset) {
    const ds = document.body.dataset;
    if (ds.base !== undefined && global.CM_BASE === undefined) global.CM_BASE = ds.base;
    if (ds.ver !== undefined && global.APP_VER === undefined) global.APP_VER = ds.ver;
    if (ds.route && global.__SEO_ROUTE === undefined) { try { global.__SEO_ROUTE = JSON.parse(ds.route); } catch (e) { /* */ } }
  }
  const API = (global.CM_BASE || '') + 'api.php';
  const DB = { enabled: false, api: API };
  global.DB = DB;

  /* ------------------------------------------------------------------ red */
  function fail(msg, status, code) { const e = new Error(msg || 'Error de conexión'); e.status = status; e.code = code; return e; }

  /** Convierte un dataURL base64 ("data:image/...;base64,..." o PDF) en Blob binario para enviarlo por multipart/form-data. */
  function dataUrlToBlob(s) {
    const m = /^data:([^;,]+);base64,(.+)$/s.exec(s);
    if (!m) return null;
    try {
      const bin = atob(m[2]), len = bin.length, u8 = new Uint8Array(len);
      for (let i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
      const ext = m[1] === 'application/pdf' ? 'pdf' : (m[1].split('/')[1] || 'jpg').replace('jpeg', 'jpg');
      return { blob: new Blob([u8], { type: m[1] }), name: 'upload.' + ext };
    } catch (e) { return null; }
  }
  /** Extrae recursivamente File/Blob o dataURLs de fotos/PDFs a un FormData (multipart/form-data), dejando '@up:fN' en el JSON. */
  function packPayload(input) {
    const files = [];
    const addFile = (blob, name) => { const k = 'f' + files.length; files.push([k, blob, name]); return '@up:' + k; };
    const walk = v => {
      if (v == null) return v;
      if (typeof Blob !== 'undefined' && v instanceof Blob) return addFile(v, v.name || 'upload.bin');
      if (typeof v === 'string' && /^data:(?:image\/(?:jpeg|png|webp)|application\/pdf);base64,/i.test(v)) {
        const b = dataUrlToBlob(v);
        return b ? addFile(b.blob, b.name) : v;
      }
      if (Array.isArray(v)) return v.map(walk);
      if (typeof v === 'object') {
        const o = {};
        for (const k of Object.keys(v)) o[k] = walk(v[k]);
        return o;
      }
      return v;
    };
    const clean = walk(input || {});
    if (!files.length) return { headers: { 'Content-Type': 'application/json', 'X-CM': '1' }, body: JSON.stringify(clean) };
    const fd = new FormData();
    fd.append('__json', JSON.stringify(clean));
    files.forEach(([k, blob, name]) => fd.append(k, blob, name));
    return { headers: { 'X-CM': '1' }, body: fd };
  }

  async function call(action, data) {
    let res;
    const req = packPayload(data);
    try {
      res = await fetch(API + '?a=' + encodeURIComponent(action), {
        method: 'POST', credentials: 'same-origin',
        headers: req.headers,
        body: req.body
      });
    } catch (e) { throw fail('Sin conexión. Revisa tu internet e inténtalo de nuevo.', 0, 'network'); }
    let j = null;
    try { j = await res.json(); } catch (e) { /* respuesta que no es JSON (página de error del servidor) */ }
    const st = res.status;
    if (!j) throw fail(st === 413 ? 'Las fotos pesan demasiado. Prueba con menos fotos o más livianas.'
      : st === 429 ? 'Demasiadas solicitudes seguidas. Espera un minuto e inténtalo de nuevo.'
      : st === 403 ? 'El servidor no aceptó la solicitud. Recarga la página e inténtalo de nuevo.'
      : st >= 500 ? 'Tuvimos un problema en el servidor. Inténtalo de nuevo en un momento.'
      : 'El servidor no respondió bien (' + st + ')', st);
    if (!j.ok) {
      const e = fail(st >= 500 ? 'Tuvimos un problema en el servidor. Inténtalo de nuevo en un momento.' : j.error, st);
      // 401 fuera del ingreso = la sesión dejó de valer en el servidor: la app vuelve a la pantalla de ingreso (DB.onAuthLost lo define app.js)
      if (st === 401 && action.indexOf('auth.') !== 0 && typeof DB.onAuthLost === 'function') { try { DB.onAuthLost(e); } catch (x) { /* */ } }
      throw e;
    }
    return j.data;
  }
  DB.call = call;

  /** Convierte File/Blob a dataURL; los strings (dataURL o URL ya subida) pasan igual. */
  function toDataUrl(f) {
    if (typeof f === 'string') return Promise.resolve(f);
    return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(fail('No se pudo leer la imagen')); r.readAsDataURL(f); });
  }
  const docsData = async dc => { const o = {}; for (const k of Object.keys(dc || {})) o[k] = await Promise.all((dc[k] || []).slice(0, 3).map(toDataUrl)); return o; };   // documentos de revisión (privados)
  const photos = list => Promise.all((list || []).slice(0, 15).map(toDataUrl));   // de 4 a 15 fotos por publicación en todas las secciones
  DB.files = { toDataUrl };

  /** Conexión: GET api.php?a=ping. Activa DB.enabled si el servidor responde. */
  DB.ping = async function () {
    const t0 = Date.now();
    try {
      const r = await fetch(API + '?a=ping', { credentials: 'same-origin' });
      const j = await r.json();
      if (!j.ok) return { ok: false, ms: Date.now() - t0, error: j.error };
      return { ok: true, ms: Date.now() - t0, categories: j.data.categories, municipalities: j.data.municipalities };
    } catch (e) { return { ok: false, ms: Date.now() - t0, error: 'No se pudo llegar a ' + API }; }
  };
  DB.ready = DB.ping().then(p => { DB.enabled = p.ok; if (!p.ok) console.warn('[Easify Go] API no disponible:', p.error); else console.info('[Easify Go] Conectado al servidor PHP (' + p.ms + ' ms)'); return p; });

  /* ------------------------------------------------------------------ autenticación */
  const authListeners = [];
  const emit = u => authListeners.forEach(f => { try { f(u ? 'SIGNED_IN' : 'SIGNED_OUT', u); } catch (e) { /* */ } });

  DB.auth = {
    /** Usuario actual (con correo y teléfono) o null. */
    user: () => call('auth.me'),
    async signUp(o) {
      const u = await call('auth.signUp', { email: o.email, password: o.password, name: o.name, uname: o.uname, tel: o.tel, mun: o.mun, terms: !!o.terms,
        tipo: o.tipo || 'persona', nit: o.nit || '', contact: o.contact || '', biz: o.biz || null, sinRep: !!o.sinRep });   // tipo: persona | empresa | limitado
      emit(u); return { user: u, needsConfirmation: false };
    },
    /** email = correo o nombre de usuario. Si la cuenta tiene verificación en dos pasos devuelve { twofa:true } y la sesión aún no se abre. */
    async signIn(email, password) { const u = await call('auth.signIn', { email, password }); if (u && u.twofa) return u; emit(u); return u; },
    /** Segundo paso del ingreso: código de 6 dígitos de la app de autenticación, o un código de respaldo. */
    async twofaVerify(code) { const u = await call('auth.twofaVerify', { code }); emit(u); return u; },
    /** Activar: twofaSetup(contraseña) -> { secret, uri, qr }; luego twofaEnable(código) -> { codes, left }. */
    twofaSetup: password => call('auth.twofaSetup', { password }),
    twofaEnable: code => call('auth.twofaEnable', { code }),
    twofaBackupCodes: password => call('auth.twofaBackupCodes', { password }),
    twofaDisable: password => call('auth.twofaDisable', { password }),
    /** Sesiones activas por dispositivo y portabilidad de datos personales (Ley 1581). */
    sessions: () => call('auth.sessions'),
    revokeSession: id => call('auth.revokeSession', { id }),
    revokeOtherSessions: () => call('auth.revokeOtherSessions'),
    exportData: () => call('auth.exportData'),
    /** credential = id_token que entrega Google Identity Services (requiere GOOGLE_CLIENT_ID en config.php). */
    async signInWithGoogle(credential) { const u = await call('auth.google', { credential }); if (u && u.twofa) return u; emit(u); return u; },
    /** Conectar o desconectar Google desde Mi perfil › Seguridad, confirmando la contraseña actual. */
    startGoogleLink: password => call('auth.googleLinkStart', { password }),
    linkGoogle: (credential, password) => call('auth.googleLink', { credential, password }),
    unlinkGoogle: password => call('auth.googleUnlink', { password }),
    async signOut() { await call('auth.signOut'); emit(null); },
    /** cb(evento, usuario|null) cuando entra o sale. Devuelve una función para cancelar. */
    onChange(cb) { authListeners.push(cb); return () => { const i = authListeners.indexOf(cb); if (i >= 0) authListeners.splice(i, 1); }; },
    /** q = correo o usuario. Envía un código de 6 dígitos al correo. */
    sendRecoveryCode: q => call('auth.sendRecoveryCode', { q }),
    resetPasswordWithCode: (q, code, password) => call('auth.resetPassword', { q, code, password }),
    changePassword: (current, next) => call('auth.changePassword', { current, next }),
    requestEmailChange: (email, password) => call('auth.requestEmailChange', { email, password }),
    confirmEmailChange: code => call('auth.confirmEmailChange', { code }),
    async deleteAccount(password) { await call('auth.deleteAccount', { password }); emit(null); }
  };

  /* ------------------------------------------------------------------ catálogos */
  DB.catalog = {
    categories: all => call('catalog.categories', { all: !!all }),            // [[id, nombre, ícono, {active, base}], ...]
    addCategory: (name, icon) => call('catalog.addCategory', { name, icon }),
    setCategoryActive: (id, active) => call('catalog.setCategoryActive', { id, active: !!active }),
    removeCategory: id => call('catalog.removeCategory', { id }),
    suggestions: () => call('catalog.suggestions'),                            // admin: [{name, people, ads}]
    approveSuggestion: (name, icon) => call('catalog.approveSuggestion', { name, icon }),   // crea la categoría y mueve los anuncios
    rejectSuggestion: name => call('catalog.rejectSuggestion', { name }),
    municipalities: () => call('catalog.municipalities'),                      // [[nombre, lat, lng], ...]
    barrios: () => call('catalog.barrios')
  };

  /* ------------------------------------------------------------------ perfiles */
  DB.profiles = {
    get: id => call('profiles.get', { id }),
    me: () => call('profiles.me'),
    /** patch con las llaves de app.js: name, uname, bio, mun, barrio, showTel, tel */
    update: patch => call('profiles.update', patch),
    usernameAvailable: uname => call('auth.usernameAvailable', { uname }),
    async setAvatar(file) { return call('profiles.setAvatar', { file: await toDataUrl(file) }); },
    removeAvatar: () => call('profiles.removeAvatar'),
    async setCover(file) { return call('profiles.setCover', { file: await toDataUrl(file) }); },   // portada (banner) del perfil
    removeCover: () => call('profiles.removeCover'),
    async completeOnboarding(o) {
      const d = { name: o.name, uname: o.uname, avatar: o.avatar ? await toDataUrl(o.avatar) : null };
      if (o.tipo) Object.assign(d, { tipo: o.tipo, nit: o.nit || '', contact: o.contact || '', biz: o.biz || null });   // quien entra con Google elige aquí su tipo de cuenta
      return call('profiles.completeOnboarding', d);
    },
    blockedIds: () => call('profiles.blockedIds'),
    block: id => call('profiles.block', { id }),
    unblock: id => call('profiles.unblock', { id })
  };

  /* ------------------------------------------------------------------ anuncios */
  DB.listings = {
    /** o = { q, cat, mun, min, max, barrio, foto, ord:'rec'|'menor'|'mayor', limit, offset } */
    search: o => call('listings.search', o || {}),
    /** Búsqueda del inicio en todo el país. o = { sec, q, cats[], dep, mun, min, max, barrio, foto, vf, ord, limit, offset } -> { items, total } */
    page: o => call('listings.page', o || {}),
    get: id => call('listings.get', { id }),
    mine: () => call('listings.mine'),
    bySeller: id => call('listings.bySeller', { id }),
    /** o = { c, t, p, loc, d, mun, ph:[dataURL|File] } — las fotos viajan una sola vez y el servidor las limpia y reduce. */
    async create(o) { return call('listings.create', Object.assign({}, o, { ph: await photos(o.ph), dc: await docsData(o.dc) })); },
    /** ph puede mezclar URLs ya subidas (se conservan) con fotos nuevas. */
    async update(id, o) { return call('listings.update', Object.assign({}, o, { id, ph: await photos(o.ph), dc: await docsData(o.dc) })); },
    setPaused: (id, paused) => call('listings.setPaused', { id, paused: !!paused }),
    setSold: (id, sold) => call('listings.setSold', { id, sold: !!sold }),
    remove: id => call('listings.remove', { id }),
    bumpView: id => call('listings.bumpView', { id }).catch(() => {}),
    /* administración */
    pending: () => call('listings.pending'),
    counts: () => call('listings.counts'),
    decide: (id, status) => call('listings.decide', { id, status })      // 'ok' | 'rej'; avisa al dueño solo
  };

  DB.favorites = {
    ids: () => call('favorites.ids'),
    add: id => call('favorites.add', { id }),
    remove: id => call('favorites.remove', { id }),
    list: () => call('favorites.list')
  };

  /* ------------------------------------------------------------------ chat y latido (R1 + R4) */
  const POLL_ACTIVE_MS = 4000;   // 4 s con un chat abierto
  const POLL_IDLE_MS   = 12000;  // 12 s en el resto de pantallas (rango 10–15 s)
  let _chatPoke = null;

  /** Consulta periódica adaptativa que se pausa con la pestaña oculta. msOrFn puede ser número o función () => ms. */
  function poller(fn, msOrFn) {
    let stop = false, busy = false, timer = 0;
    const delay = () => typeof msOrFn === 'function' ? msOrFn() : (msOrFn || POLL_ACTIVE_MS);
    const schedule = d => { clearTimeout(timer); if (!stop) timer = setTimeout(tick, d !== undefined ? d : delay()); };
    const tick = async () => {
      clearTimeout(timer);
      if (stop) return;
      if (busy || document.hidden) { schedule(); return; }
      busy = true;
      try { await fn(); } catch (e) { /* reintenta en el próximo ciclo */ }
      busy = false;
      schedule();
    };
    schedule();
    const vis = () => { if (!document.hidden) tick(); };
    document.addEventListener('visibilitychange', vis);
    return {
      cancel: () => { stop = true; clearTimeout(timer); _chatPoke = null; document.removeEventListener('visibilitychange', vis); },
      poke: () => { if (!stop && !document.hidden) schedule(busy ? 300 : 0); }
    };
  }

  /** Latido único (R4): notificaciones, reseñas, pedidos y versión en 1 petición. */
  DB.pulse = o => call('app.pulse', o || {});

  DB.chat = {
    /** Abre (o crea) el hilo con otra persona, opcionalmente sobre un anuncio. Devuelve el id del hilo. */
    open: (other, listing) => call('chat.open', { other, listing: listing || null }),
    /** Hilos con el otro usuario, último mensaje y no leídos. */
    list: () => call('chat.list'),
    messages: (id, o) => call('chat.messages', { id, limit: o && o.limit, beforeId: o && o.beforeId }),
    send: (id, text, o) => call('chat.send', { id, text, replyTo: (o && o.replyTo) || null, forwarded: !!(o && o.forwarded) }),
    async sendImage(id, file, o) { return call('chat.sendImage', { id, file: await toDataUrl(file), replyTo: (o && o.replyTo) || null, forwarded: !!(o && o.forwarded) }); },
    edit: (id, text) => call('chat.edit', { id, text }),
    delete: (ids, mode) => call('chat.delete', { ids: Array.isArray(ids) ? ids : [ids], mode: mode === 'all' ? 'all' : 'me' }),
    react: (id, emoji) => call('chat.react', { id, emoji: emoji || '' }),
    star: (ids, star) => call('chat.star', Object.assign({ ids: Array.isArray(ids) ? ids : [ids] }, star === undefined ? {} : { star: !!star })),
    pin: (id, messageId) => call('chat.pin', { id, messageId: messageId || null }),
    forward: (messageIds, targetConvIds) => call('chat.forward', { messageIds, targetConvIds }),
    info: id => call('chat.info', { id }),
    markRead: id => call('chat.markRead', { id }),
    setPref: (id, pref, value) => call('chat.setPref', { id, pref, value: !!value }),   // pin | archive | mute
    hide: id => call('chat.hide', { id }),                                              // eliminar la conversación solo para mí
    /** Fuerza una consulta inmediata al abrir una conversación y reajusta el canal SSE / intervalo de sondeo. */
    poke: () => { if (_chatPoke) _chatPoke(); },
    /** cb(mensaje) por cada mensaje nuevo, cbReads(reads), cbUpdates(updates), isOpen() -> true si el chat está abierto.
     *  Fase C: con el chat abierto y pestaña visible usa SSE (EventSource sobre api.php?a=chat.stream) para entrega instantánea
     *  y 0 consultas SQL ociosas; fuera del chat usa sondeo ligero de 12 s (sin retener workers PHP), y cae automáticamente
     *  a sondeo de 4 s si el navegador o el proxy no admiten SSE. Devuelve cancelar(). */
    subscribe(cb, cbReads, cbUpdates, isOpen) {
      let last = null, ulast = null, es = null, sseFail = 0, stopped = false;
      const chatActive = () => typeof isOpen === 'function' && !!isOpen();
      const canSse = () => typeof EventSource === 'function' && DB.chat.sse !== false && sseFail < 3;

      const apply = r => {
        if (!r || typeof r !== 'object') return;
        if (r.last !== undefined && r.last !== null) last = r.last;
        if (r.ulast) ulast = r.ulast;
        (r.items || []).forEach(cb);
        if (cbUpdates && r.updates && r.updates.length) cbUpdates(r.updates);
        if (cbReads && r.reads) cbReads(r.reads);   // cuándo abrió cada chat la otra persona ("visto") y fijados
      };

      const closeSse = () => {
        if (es) { try { es.close(); } catch (_) {} es = null; }
      };

      const syncMode = () => {
        if (stopped || document.hidden || !chatActive() || !canSse()) {
          closeSse();
          return false;
        }
        if (es) return true;
        const qs = last === null ? '' : ('&since=' + encodeURIComponent(last) + '&usince=' + encodeURIComponent(ulast || 0));
        try {
          es = new EventSource(API + '?a=chat.stream' + qs, { withCredentials: true });
        } catch (_) {
          sseFail = 3;
          es = null;
          return false;
        }
        let gotEvent = false;
        es.addEventListener('chat', ev => {
          gotEvent = true;
          sseFail = 0;
          try { apply(JSON.parse(ev.data)); } catch (_) {}
        });
        es.onerror = () => {
          closeSse();
          if (!gotEvent) sseFail++;
          if (!stopped && !document.hidden) {
            if (chatActive() && canSse()) setTimeout(syncMode, 1500);
            else p.poke();
          }
        };
        return true;
      };

      const p = poller(async () => {
        if (syncMode()) return;   // con SSE activo el servidor empuja los cambios sin hacer chat.poll cada 4 s
        const r = await call('chat.poll', last === null ? {} : { since: last, usince: ulast || 0 });
        apply(r);
      }, () => chatActive() ? POLL_ACTIVE_MS : POLL_IDLE_MS);

      const onVis = () => {
        if (document.hidden) closeSse();
        else syncMode();
      };
      document.addEventListener('visibilitychange', onVis);
      syncMode();

      _chatPoke = () => {
        if (stopped || document.hidden) return;
        if (!syncMode()) p.poke();
      };
      return () => {
        stopped = true;
        closeSse();
        document.removeEventListener('visibilitychange', onVis);
        p.cancel();
      };
    }
  };

  /* ------------------------------------------------------------------ calificaciones */
  DB.follows = {
    info: id => call('follows.info', { id }),
    toggle: (id, on) => call('follows.toggle', { id, on: !!on }),
    alerts: (id, alerts) => call('follows.alerts', { id, alerts }),
    mine: () => call('follows.mine')
  };
  DB.people = { search: q => call('users.search', { q }) };

  DB.ratings = {
    /** Anónimas: nunca traen quién las dio. mine = true si es la mía. */
    forUser: id => call('ratings.forUser', { id }),
    stats: id => call('ratings.stats', { id }),                            // { n, a }
    canRate: id => call('ratings.canRate', { id }),                        // solo quien le escribió por chat
    rate: (to, stars, comment) => call('ratings.rate', { to, stars, comment }),
    remove: id => call('ratings.remove', { id })
  };

  DB.reports = {
    /** type: 'ad' | 'user' | 'app'; target: id del anuncio o del usuario (omitir para 'app') */
    create: (type, target, reason, detail) => call('reports.create', { type, target, reason, detail }),
    list: () => call('reports.list'),
    setDone: (id, done) => call('reports.setDone', { id, done: !!done }),
    openCount: () => call('reports.openCount')
  };

  /* ------------------------------------------------------------------ avisos y publicidad */
  DB.content = {
    announcements: () => call('content.announcements'),
    announcementsAll: () => call('content.announcementsAll'),
    addAnnouncement: (t, m, days) => call('content.addAnnouncement', { t, m, days: days || 0 }),
    removeAnnouncement: id => call('content.removeAnnouncement', { id }),
    renew: (table, id, days) => call('content.renew', { table, id, days }),    // table: 'ad' | 'aviso'
    ads: all => call('content.ads', { all: !!all }),
    bumpAd: id => call('content.bumpAd', { id }).catch(() => {}),
    /** o = { t, m, d, addr, c, ph:[dataURL|File], days } */
    async addAd(o) { return call('content.addAd', Object.assign({}, o, { ph: await photos(o.ph) })); },
    setAdActive: (id, on) => call('content.setAdActive', { id, on: !!on }),
    removeAd: id => call('content.removeAd', { id })
  };

  /* ------------------------------------------------------------------ reseñas de la app */
  DB.reviews = {
    nextPending: () => call('reviews.nextPending'),                         // { id, t, sec, others } | null
    markShown: (id, status) => call('reviews.markShown', { id, status: status || 'skip' }),
    answer: (id, stars, comment) => call('reviews.answer', { id, stars, comment }),
    add: (question, seconds) => call('reviews.add', { question, seconds }),
    setActive: (id, on) => call('reviews.setActive', { id, on: !!on }),
    remove: id => call('reviews.remove', { id }),
    results: () => call('reviews.results')                                  // respuestas anónimas
  };

  /* ------------------------------------------------------------------ notificaciones */
  DB.notifications = {
    pending: () => call('notifications.pending'),
    markDelivered: ids => (ids && ids.length ? call('notifications.markDelivered', { ids }) : Promise.resolve(true)),
    /** cb(notificación) por cada nueva. Devuelve cancelar(). */
    subscribe(cb) {
      const seen = new Set();
      return poller(async () => {
        const list = await call('notifications.pending');
        const fresh = list.filter(n => !seen.has(n.id));
        fresh.forEach(n => seen.add(n.id));
        fresh.forEach(cb);
      }, 6000).cancel;
    },
    /** Guarda la suscripción push del navegador (PushSubscription.toJSON()). */
    savePush: sub => call('notifications.savePush', { sub }),
    /** Al cerrar sesión: este dispositivo deja de recibir avisos de la cuenta. */
    removePush: endpoint => call('notifications.removePush', { endpoint })
  };

  /* ------------------------------------------------------------------ verificación de vendedores */
  DB.verification = {
    /** El usuario envía cédula y selfie. Se guardan en una carpeta PRIVADA y se borran al revisar. */
    async request(doc, selfie) { return call('verification.request', { doc: await toDataUrl(doc), selfie: await toDataUrl(selfie) }); },
    pending: () => call('verification.pending'),                           // admin: [{ id, user, vfDoc, vfSelfie, vfTs }]
    review: (id, ok, reason) => call('verification.review', { id, ok: !!ok, reason: reason || '' }),
    setVerified: (id, ok) => call('verification.setVerified', { id, ok: !!ok }),
    pendingCount: () => call('verification.pendingCount')
  };

  /* ------------------------------------------------------------------ administración */
  /* ------------------------------------------------------------------ revisión de cuentas */
  DB.accounts = {
    /** (Administrador) Aprueba o rechaza una cuenta. Rechazar exige un motivo. */
    decide: (id, ok, reason) => call('accounts.decide', { id, status: ok ? 'ok' : 'rej', reason: reason || '' }),
    /** Cambia el tipo de cuenta o corrige sus datos; por lo general la cuenta vuelve a revisión. Devuelve el usuario. */
    resubmit: o => call('accounts.resubmit', { tipo: o.tipo, nit: o.nit || '', contact: o.contact || '', biz: o.biz || null }),
  };

  DB.admin = {
    users: () => call('admin.users'),
    setBlocked: (id, blocked) => call('admin.setBlocked', { id, blocked: !!blocked }),
    /** Un admin nuevo primero se registra normal; luego se promueve aquí. */
    promote: (id, adminPass) => call('admin.promote', { id, adminPass }),   // adminPass = contraseña de quien da el permiso
    /** Crea la cuenta ya como administrador (clave de 8 o más caracteres). Devuelve el usuario creado. */
    createAdmin: (name, email, password, adminPass) => call('admin.createAdmin', { name, email, password, adminPass }),
    /** Pone en cero los contadores de métricas. */
    resetMetrics: () => call('admin.resetMetrics'),
    activity: limit => call('admin.activity', { limit: limit || 50 }),
    metrics: () => call('admin.metrics')
  };

  /** Cuenta una métrica global (v, g, a, c, f, w, p, r, ao, co). Nunca lanza error. */
  DB.track = k => { call('track.hit', { k }).catch(() => {}); };
})(window);