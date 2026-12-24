/* Easify Go · fase0.js — Fase 0: registro de empresas y negocios, verificación y permisos de pago.
 * Se carga después de app.js (lo hace store.js) y amplía sus pantallas sin reescribirlas:
 * envuelve actEmp/actVal/actSet, accBox, vfPanel, ctaRow, ctaList, accSet, revInfo y open_. */
(function () {
  'use strict';
  const CATS = {
    rapidas: 'Comidas rápidas', restaurante: 'Restaurante', bebidas: 'Bebidas y granizados',
    panaderia: 'Panadería y galletas', mercado: 'Tienda y mercado', ropa: 'Ropa y accesorios',
    belleza: 'Belleza y cuidado', tecnologia: 'Tecnología', hogar: 'Ferretería, muebles y hogar',
    telecom: 'Internet, TV y telecomunicaciones', educacion: 'Colegio, academia o cursos',
    salud: 'Salud, bienestar o gimnasio', finanzas: 'Cooperativa, créditos o seguros',
    turismo: 'Hotel, turismo o transporte', servicios: 'Servicios profesionales y técnicos', otro: 'Otro'
  };
  const KIND = { empresa: 'Empresa', negocio: 'Negocio' };
  const DMODES = {
    courier: 'Necesito repartidores de Easify Go',
    own: 'Tengo domicilio o mensajería propia',
    pickup: 'Solo recoger en el local'
  };
  const DOCS = { foto: 'Foto', hoja: 'Foto con hoja y fecha', registro: 'Matrícula o RUT', certificado: 'Certificado o RUT', cedula: 'Cédula', selfie: 'Selfie' };
  const e = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const F0 = window.F0 = { flags: { me: null, events: [] }, mine: null, adm: null, evtPay: {}, files: {}, v2: {} };

  const myKind = () => (F0.flags.me && F0.flags.me.kind) || '';
  const when = ts => new Date(ts).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
  const reset = () => { F0.mine = null; F0.adm = null; };

  F0.load = async function () {
    try { F0.flags = await DB.call('biz.flags'); } catch (x) { console.warn('[Easify Go] biz.flags', x); }
  };
  const getMine = () => F0.mine || (F0.mine = DB.call('biz.mine').catch(x => { F0.mine = null; throw x; }));
  const getAdm = () => F0.adm || (F0.adm = DB.call('biz.adminList').catch(x => { F0.adm = null; throw x; }));

  /* ------------------------------------------------------------------ archivos */
  /** Fotos: se reducen en el navegador. PDF (solo donde se permite): tal cual, hasta 5 MB. */
  async function readFile(file, pdfOk) {
    const asUrl = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('No se pudo leer el archivo')); r.readAsDataURL(f); });
    if (file.type === 'application/pdf') {
      if (!pdfOk) throw new Error('Aquí solo se admiten fotos');
      if (file.size > 5 * 1024 * 1024) throw new Error('El PDF es muy pesado (máx. 5 MB)');
      return asUrl(file);
    }
    if (!/^image\//.test(file.type)) throw new Error('Elige una foto' + (pdfOk ? ' o un PDF' : ''));
    const src = await asUrl(file);
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('No se pudo abrir la foto. Usa JPG, PNG o WEBP.')); i.src = src; });
    const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .86);
  }
  F0.pick = async function (input, p, key, max, pdfOk) {
    const note = input.parentNode.querySelector('[data-note="' + key + '"]');
    const store = F0.files[p] || (F0.files[p] = {});
    delete store[key];
    try {
      const list = [...input.files];
      if (list.length > max) throw new Error('Máximo ' + max + (max === 1 ? ' archivo' : ' fotos'));
      if (note) note.textContent = list.length ? 'Preparando…' : '';
      const data = await Promise.all(list.map(f => readFile(f, pdfOk)));
      if (data.length) store[key] = max > 1 ? data : data[0];
      if (note) note.textContent = data.length ? (data.length === 1 ? '1 archivo listo' : data.length + ' archivos listos') : '';
    } catch (x) { input.value = ''; if (note) note.textContent = ''; toast(x.message, 'err'); }
  };
  const fileIn = (p, key, label, max, pdfOk, hint) => `<label for="${p}_f_${key}">${label}</label><input class="in" id="${p}_f_${key}" type="file" accept="image/*${pdfOk ? ',application/pdf' : ''}"${max > 1 ? ' multiple' : ''} data-onchange="F0.pick(this,'${p}','${key}',${max},${!!pdfOk})"><small class="fnote" data-note="${key}"></small>${hint ? `<small class="fnote">${hint}</small>` : ''}`;

  /* ------------------------------------------------------------------ formulario (registro, edición y Google) */
  const field = (p, id, label, attrs = '', val = '') => `<label for="${p}_${id}">${label}</label><input class="in" id="${p}_${id}" autocomplete="off" value="${e(val)}" ${attrs}>`;

  const modsBlockHTML = (p, vals = {}) => {
    const hc = vals.hasCatalog !== undefined ? !!vals.hasCatalog : true;
    const hb = !!vals.hasBilling;
    const hq = !!vals.hasQuotes;
    const dm = DMODES[vals.deliveryMode] ? vals.deliveryMode : 'courier';
    return `<div class="f0mods" id="${p}_mods">
      <label class="f0mods-lbl">¿Qué ofrece tu empresa en Easify Go? <small style="font-weight:400;color:var(--mut)">(puedes marcar varias)</small></label>
      <label class="f0mcard${hc ? ' on' : ''}"><input type="checkbox" id="${p}_m_cat"${hc ? ' checked' : ''} data-onchange="F0.modTog('${p}')"><div><b>Catálogo de productos y pedidos</b><small>Muestra productos por cantidad o bajo pedido para compras en línea.</small></div></label>
      <div class="f0dlw" id="${p}_dlw"${hc ? '' : ' hidden'}>
        <small class="f0dlw-t">¿Cómo entregas tus pedidos?</small>
        ${Object.entries(DMODES).map(([k, lbl]) => `<label class="f0dlr"><input type="radio" name="${p}_dmode" value="${k}"${dm === k ? ' checked' : ''}><span>${lbl}</span></label>`).join('')}
      </div>
      <label class="f0mcard${hb ? ' on' : ''}"><input type="checkbox" id="${p}_m_bil"${hb ? ' checked' : ''} data-onchange="F0.modTog('${p}')"><div><b>Pago de facturas, planes o cuotas</b><small>Tus clientes pagan mensualidades, contratos o referencias sin necesitar catálogo.</small></div></label>
      <label class="f0mcard${hq ? ' on' : ''}"><input type="checkbox" id="${p}_m_quo"${hq ? ' checked' : ''} data-onchange="F0.modTog('${p}')"><div><b>Servicios, citas o cotizaciones</b><small>Recibe solicitudes de servicio o cotización directo al chat.</small></div></label>
    </div>`;
  };

  F0.modTog = function (p) {
    const root = document.getElementById(p + '_mods'); if (!root) return;
    root.dataset.touched = '1';
    const catEl = document.getElementById(p + '_m_cat');
    const dlw = document.getElementById(p + '_dlw');
    if (dlw && catEl) dlw.hidden = !catEl.checked;
    root.querySelectorAll('.f0mcard').forEach(lbl => {
      const cb = lbl.querySelector('input[type="checkbox"]');
      if (cb) lbl.classList.toggle('on', cb.checked);
    });
  };

  F0.catAuto = function (p) {
    const root = document.getElementById(p + '_mods'), sel = document.getElementById(p + '_category');
    if (!root || !sel || root.dataset.touched === '1') return;
    const c = sel.value;
    const isBill = ['telecom', 'educacion', 'finanzas'].includes(c);
    const isSrv = ['servicios', 'turismo', 'salud'].includes(c);
    const cCat = document.getElementById(p + '_m_cat'), cBil = document.getElementById(p + '_m_bil'), cQuo = document.getElementById(p + '_m_quo');
    if (cCat && cBil && cQuo) {
      cCat.checked = !isBill && c !== 'servicios';
      cBil.checked = isBill || c === 'salud';
      cQuo.checked = isSrv;
      const dlw = document.getElementById(p + '_dlw'); if (dlw) dlw.hidden = !cCat.checked;
      root.querySelectorAll('.f0mcard').forEach(lbl => { const cb = lbl.querySelector('input[type="checkbox"]'); if (cb) lbl.classList.toggle('on', cb.checked); });
    }
  };

  window.actEmp = function (p, u, up, cur) {
    u = u || {}; F0.files[p] = {};
    const t = x => up ? x.toUpperCase() : x, show = (cur || u.tp) === 'empresa';
    const html = `<div id="${p}_emp" data-kind=""${show ? '' : ' hidden'}>
<label>${t('¿Empresa o negocio?')}</label><div class="act f0kind" role="radiogroup" aria-label="Empresa o negocio">
${[['empresa', 'building', 'Constituida legalmente, con NIT y Cámara de Comercio.'], ['negocio', 'bag', 'Vende u ofrece servicios por su cuenta, con o sin local.']].map(([k, i, d]) => `<button type="button" role="radio" aria-checked="false" data-k="${k}" data-onclick="F0.kind('${p}','${k}')">${ic(i, 20)}<span><b>${KIND[k]}</b><small>${d}</small></span></button>`).join('')}</div>
<div data-body hidden>
<div data-only="empresa">${field(p, 'razon', t('Razón social'), 'maxlength="120"')}</div>
<label for="${p}_nit"><span data-only="empresa">${t('NIT con dígito de verificación')}</span><span data-only="negocio">${t('NIT (opcional, si tienes RUT)')}</span></label><input class="in" id="${p}_nit" autocomplete="off" inputmode="numeric" maxlength="14" placeholder="900123456-8">
<div data-only="empresa">${field(p, 'repName', t('Representante legal'), 'maxlength="60" placeholder="Nombre completo"')}${field(p, 'repDoc', t('Cédula del representante'), 'maxlength="15" inputmode="numeric"')}</div>
<div data-only="negocio">${field(p, 'ownerName', t('Nombre del dueño'), 'maxlength="60" placeholder="Como sale en la cédula"')}</div>
<label for="${p}_category">${t('Categoría o giro principal')}</label><select class="in" id="${p}_category" data-onchange="F0.catAuto('${p}')"><option value="">Elige una categoría</option>${Object.keys(CATS).map(k => `<option value="${k}">${CATS[k]}</option>`).join('')}</select>
${modsBlockHTML(p)}
${field(p, 'whatsapp', t('WhatsApp o teléfono de contacto'), 'type="tel" maxlength="30" placeholder="300 000 0000"')}
${field(p, 'barrio', t('Barrio'), `maxlength="80" list="${p}_barrios"`)}<datalist id="${p}_barrios">${((window.Store && Store.barrios) || []).map(b => `<option value="${e(b)}">`).join('')}</datalist>
${field(p, 'address', t('Dirección o referencia del local'), 'maxlength="160" placeholder="Ej.: frente a la tienda La Esquina"')}
<label class="chk2"><input type="checkbox" id="${p}_deliveryOnly"><span>Sin atención al público en local (virtual o solo domicilios)</span></label>
${fileIn(p, 'photos', t('Fotos del local, sede o productos (opcional ahora, máx. 3)'), 3, false, p === 'a' ? 'Puedes subirlas ahora o después desde Mi perfil.' : '')}
<div data-only="negocio">${fileIn(p, 'reg', t('Matrícula mercantil o RUT (opcional)'), 1, true)}</div>
${fileIn(p, 'sheet', t('Foto del local con una hoja que diga «Easify Go» y la fecha (opcional)'), 1, false, 'No es obligatoria: ayuda a revisar tu cuenta más rápido.')}
${field(p, 'link', t('Instagram, Facebook o página web (opcional)'), 'maxlength="200" inputmode="url"')}
<label class="chk2"><input type="checkbox" id="${p}_consent"><span>Autorizo a Easify Go a tratar estos datos para verificar mi empresa o negocio (Ley 1581 de 2012).</span></label>
</div></div>`;
    if (p !== 'a') setTimeout(() => prefill(p), 0);
    return html;
  };

  F0.kind = function (p, k) {
    const box = document.getElementById(p + '_emp'); if (!box) return;
    box.dataset.kind = k;
    box.querySelectorAll('.f0kind button').forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    box.querySelector('[data-body]').hidden = false;
    box.querySelectorAll('[data-only]').forEach(x => x.hidden = x.dataset.only !== k);
    const l = document.getElementById(p + '_nl'), n = document.getElementById(p + '_n');
    if (l) l.textContent = 'Nombre comercial';
    if (n) n.placeholder = 'Como lo conocen tus clientes';
  };

  async function prefill(p) {
    let d; try { d = (await getMine()).profile; } catch (x) { return; }
    if (!d || !document.getElementById(p + '_emp')) return;
    F0.kind(p, d.kind);
    for (const k of ['razon', 'nit', 'repName', 'repDoc', 'ownerName', 'category', 'whatsapp', 'barrio', 'address', 'link']) { const i = document.getElementById(p + '_' + k); if (i) i.value = d[k] || ''; }
    document.getElementById(p + '_deliveryOnly').checked = !!d.deliveryOnly;
    const cCat = document.getElementById(p + '_m_cat'), cBil = document.getElementById(p + '_m_bil'), cQuo = document.getElementById(p + '_m_quo');
    if (cCat) cCat.checked = d.hasCatalog !== false;
    if (cBil) cBil.checked = !!d.hasBilling;
    if (cQuo) cQuo.checked = !!d.hasQuotes;
    const dmR = document.querySelector(`input[name="${p}_dmode"][value="${d.deliveryMode || 'courier'}"]`);
    if (dmR) dmR.checked = true;
    F0.modTog(p);
    const n = d.files.filter(f => f.kind === 'foto').length, note = document.querySelector('#' + p + '_emp [data-note="photos"]');
    if (n && note) note.textContent = 'Ya tienes ' + n + (n === 1 ? ' foto guardada' : ' fotos guardadas') + '. Elige otras solo si quieres reemplazarlas.';
  }

  window.actVal = function (p) {
    const tipo = document.getElementById(p + '_tp').dataset.v;
    if (tipo !== 'empresa') return { tipo, nit: '', contact: '' };
    const box = document.getElementById(p + '_emp'), kind = box.dataset.kind, v = id => { const i = document.getElementById(p + '_' + id); return i ? i.value.trim() : ''; };
    const no = m => { toast(m); return null; };
    if (!kind) return no('Elige si es Empresa o Negocio');
    const emp = kind === 'empresa', f = F0.files[p] || {}, deliveryOnly = document.getElementById(p + '_deliveryOnly').checked;
    const nit = v('nit').replace(/[\s.]/g, '');
    if (emp && v('razon').length < 3) return no('Escribe la razón social');
    if ((emp || nit) && !/^\d{6,10}-\d$/.test(nit)) return no('Escribe el NIT con su dígito de verificación: 900123456-8');
    if (emp && v('repName').length < 3) return no('Escribe el nombre del representante legal');
    if (emp && !/^\d{5,12}$/.test(v('repDoc').replace(/[\s.]/g, ''))) return no('Revisa la cédula del representante');
    if (!emp && v('ownerName').length < 3) return no('Escribe el nombre del dueño');
    if (!v('category')) return no('Elige la categoría o giro del negocio');
    const hasCatalog = !!document.getElementById(p + '_m_cat')?.checked;
    const hasBilling = !!document.getElementById(p + '_m_bil')?.checked;
    const hasQuotes  = !!document.getElementById(p + '_m_quo')?.checked;
    if (!hasCatalog && !hasBilling && !hasQuotes) return no('Marca al menos una opción de lo que ofrece tu empresa (catálogo, pago de facturas o servicios)');
    const deliveryMode = document.querySelector(`input[name="${p}_dmode"]:checked`)?.value || 'courier';
    if (v('whatsapp').replace(/\D/g, '').length < 7) return no('Escribe el WhatsApp o teléfono de contacto');
    if (v('barrio').length < 2) return no('Escribe el barrio');
    if (!deliveryOnly && v('address').length < 4) return no('Escribe la dirección o marca «Sin atención al público en local»');
    if (!document.getElementById(p + '_consent').checked) return no('Autoriza el tratamiento de tus datos para continuar');
    const biz = {
      kind, nit, razon: v('razon'), repName: v('repName'), repDoc: v('repDoc'), ownerName: v('ownerName'),
      category: v('category'), whatsapp: v('whatsapp'), barrio: v('barrio'), address: v('address'),
      deliveryOnly, link: v('link'), hasCatalog, hasBilling, hasQuotes, deliveryMode,
      consent: true, photos: f.photos || [], sheet: f.sheet || '', reg: f.reg || ''
    };
    return { tipo, nit, contact: emp ? biz.repName : biz.ownerName, biz };
  };

  const actSet0 = window.actSet;
  window.actSet = function (p, k) {
    actSet0(p, k);
    const box = document.getElementById(p + '_emp');
    if (k === 'empresa' && box && box.dataset.kind) F0.kind(p, box.dataset.kind);
  };

  const accSend0 = window.accSend;
  window.accSend = function () { const r = accSend0(); Promise.resolve(r).then(async () => { reset(); await F0.load(); render(); }); return r; };

  /* ------------------------------------------------------------------ Mi perfil */
  const accBox0 = window.accBox;
  window.accBox = function () {
    let h = accBox0();
    if (S.me.tp !== 'empresa') return h;
    if (myKind() === 'negocio') h = h.replace('<b>Empresa</b>', '<b>Negocio</b>');
    h = h.replace(/<small>NIT [^<]*<\/small>/, '');
    return h.replace(/<button class="btn b[34]" style="margin-top:12px" data-onclick="accEdit\(\)"/, m => '<div data-f0="mine"></div>' + m);
  };
  /* La verificación de empresas y negocios (nivel 2) vive en «Tipo y estado de la cuenta». */
  const vfPanel0 = window.vfPanel;
  window.vfPanel = function (u) { return myKind() && S.me && String(u && u.id) === String(S.me.id) ? '' : vfPanel0.apply(this, arguments); };

  const modSummary = p => {
    const out = [];
    if (p.hasCatalog !== false) out.push('Catálogo (' + (DMODES[p.deliveryMode] || DMODES.courier) + ')');
    if (p.hasBilling) out.push('Pago de facturas / planes');
    if (p.hasQuotes) out.push('Servicios y cotizaciones');
    return out.join(' · ') || 'Catálogo';
  };

  async function fillMine(el) {
    const { profile: d, pay } = await getMine(), acs = S.me && S.me.acs;
    if (!d) { el.innerHTML = '<small class="fnote">Faltan los datos de tu empresa o negocio. Complétalos con «Cambiar tipo de cuenta»; la cuenta volverá a revisión.</small>'; return; }
    const emp = d.kind === 'empresa', ok = S.me.vf === 'ok', nPhotos = (d.files || []).filter(f => f.kind === 'foto').length;
    F0.files.mmod = {};
    const lvl = ok ? `<span class="chip ok">${ic('shield', 12)} Verificado</span>`
      : d.v2 === 'pend' ? '<span class="chip pend">Verificación en revisión</span>'
      : acs !== 'ok' ? '<small class="fnote">Cuando aprobemos tu cuenta podrás pedir la insignia «Verificado».</small>'
      : `${d.v2 === 'rej' ? `<small class="fnote bad">No se aprobó: ${e(d.v2Why)}</small>` : ''}<small class="fnote">Para activar domicilios, catálogo público o recaudo de facturas, verifica tu ${emp ? 'empresa' : 'negocio'}.</small>
${emp ? fileIn('v2', 'cert', 'Certificado de Cámara de Comercio o RUT', 1, true)
        : fileIn('v2', 'cedula', 'Foto de la cédula del dueño (por el frente)', 1, false) + fileIn('v2', 'selfie', 'Selfie del dueño', 1, false)}
<label class="chk2"><input type="checkbox" id="v2_consent"><span>Autorizo el uso de estos documentos solo para verificarme. Se borran después de revisarlos.</span></label>
<button type="button" class="btn b3" data-onclick="F0.askV2()">Pedir verificación</button>`;
    el.innerHTML = `<small class="fnote">${e(d.categoryName)} · ${e(d.barrio)}${d.deliveryOnly ? ' · Sin local físico' : ''}${d.nit ? ' · NIT ' + e(d.nit) : ''}</small>
<div style="margin-top:8px">${lvl}</div>
<div class="f0mine-mods">
  ${modsBlockHTML('mmod', d)}
  ${!nPhotos ? fileIn('mmod', 'photos', 'Subir fotos del local o productos (1 a 3)', 3, false, 'Aún no has subido fotos de tu negocio.') : ''}
  <button type="button" class="btn b4" style="margin-top:8px" data-onclick="F0.saveMods()">Guardar herramientas de mi ${emp ? 'empresa' : 'negocio'}</button>
</div>
<div class="f0pay"><b>Pagos en línea</b> <span class="chip">Próximamente</span><small class="fnote">${pay ? 'Un administrador ya habilitó tu cuenta. Podrás cobrar en línea cuando esta función esté lista.' : 'Los habilita un administrador. Todavía no están disponibles.'}</small></div>`;
  }
  F0.saveMods = function () {
    const hasCatalog = !!document.getElementById('mmod_m_cat')?.checked;
    const hasBilling = !!document.getElementById('mmod_m_bil')?.checked;
    const hasQuotes  = !!document.getElementById('mmod_m_quo')?.checked;
    if (!hasCatalog && !hasBilling && !hasQuotes) return toast('Marca al menos una opción (catálogo, pago de facturas o servicios)');
    const deliveryMode = document.querySelector('input[name="mmod_dmode"]:checked')?.value || 'courier';
    const photos = (F0.files.mmod && F0.files.mmod.photos) || [];
    return busy(async () => {
      await DB.call('biz.saveModules', { hasCatalog, hasBilling, hasQuotes, deliveryMode, photos });
      F0.files.mmod = {}; reset(); await F0.load(); toast('Herramientas actualizadas'); render();
    });
  };
  F0.askV2 = function () {
    if (!document.getElementById('v2_consent').checked) return toast('Autoriza el uso de tus documentos para continuar');
    const f = F0.files.v2 || {};
    return busy(async () => {
      await DB.call('biz.requestVerify', { cert: f.cert || '', cedula: f.cedula || '', selfie: f.selfie || '', consent: true });
      F0.files.v2 = {}; reset(); toast('Documentos enviados a revisión'); render();
    });
  };

  /* ------------------------------------------------------------------ administrador: cuentas */
  const ctaRow0 = window.ctaRow;
  window.ctaRow = function (u) {
    let h = ctaRow0(u);
    if (u.tp !== 'empresa') return h;
    const slot = `<div data-f0="adm" data-id="${e(u.id)}"></div>`;
    const at = [h.indexOf('<label for="ar_'), h.indexOf('<small class="fnote" style="margin-top:10px">')].find(i => i >= 0);
    return at === undefined ? h.replace(/<\/div>$/, slot + '</div>') : h.slice(0, at) + slot + h.slice(at);
  };
  const ctaList0 = window.ctaList;
  window.ctaList = function () {
    const q = nrm(S.cq);
    const list = U.filter(u => u.role !== 'admin' && u.tp === 'empresa' && u.acs === 'ok' && (!q || nrm([u.name, u.mail, u.uname, u.tel, u.nit, u.contact, u.mun].filter(Boolean).join(' ')).includes(q)));
    return ctaList0() + `<h2 style="margin:18px 0 10px">Empresas y negocios aprobados (${list.length})</h2>` + (list.length
      ? `<div class="f0list">${list.map(u => `<div class="box"><div class="seller">${avh(u, 44)}<div style="flex:1;min-width:0"><b>${e(u.name)}</b><br><small style="color:var(--mut)">${e(u.mail)}</small></div></div><div data-f0="adm" data-id="${e(u.id)}"></div><button class="btn b4" data-onclick="openChatUser('${e(u.id)}')">${ic('chat', 16)} Escribirle</button></div>`).join('')}</div>`
      : '<div class="box" style="text-align:center;color:var(--mut)">Aún no hay empresas ni negocios aprobados.</div>');
  };

  const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${e(v)}</dd></div>` : '';
  const history = h => h.length ? `<ul class="f0hist">${h.map(x => `<li><b>${x.on ? 'Habilitado' : 'Deshabilitado'}</b> por ${e(x.by)} · ${e(when(x.ts))}${x.note ? ' · ' + e(x.note) : ''}</li>`).join('')}</ul>` : '';
  const thumbs = files => files.length ? `<div class="f0files">${files.map(f => `<a href="${e(f.url)}" target="_blank" rel="noopener">${f.pdf ? '<span class="f0pdf">PDF</span>' : `<img src="${e(f.url)}" alt="${DOCS[f.kind]}" loading="lazy">`}<small>${DOCS[f.kind]}</small></a>`).join('')}</div>` : '';

  async function fillAdm(el) {
    const id = el.dataset.id, d = (await getAdm())[id], u = U.find(x => String(x.id) === id);
    if (!d || !u) return;
    const p = d.profile, box = el.closest('.box');
    if (p && box) {
      box.querySelectorAll('dl.accd').forEach(x => { if (!el.contains(x)) x.remove(); });
      box.querySelectorAll('.chip').forEach(c => { if (p.kind === 'negocio' && c.textContent.trim() === 'Empresa') c.lastChild.textContent = ' Negocio'; });
    }
    let h = '';
    if (p) h += `<dl class="accd">${row('Tipo', KIND[p.kind])}${row('Módulos', modSummary(p))}${row('Razón social', p.razon)}${row('NIT', p.nit)}${row('Representante', p.repName)}${row('Cédula', p.repDoc)}${row('Dueño', p.ownerName)}${row('Categoría', p.categoryName)}${row('Barrio', p.barrio)}${row('Dirección', p.address || (p.deliveryOnly ? 'Sin local físico' : ''))}${row('WhatsApp', p.whatsapp)}</dl>
${thumbs(p.files)}
<div class="f0links">${p.nit ? '<a href="https://www.rues.org.co/" target="_blank" rel="noopener">Comprobar en RUES</a>' : ''}<a href="https://wa.me/${waNum(p.whatsapp)}" target="_blank" rel="noopener">Escribir por WhatsApp</a>${p.link ? `<a href="${e(p.link)}" target="_blank" rel="noopener noreferrer">Ver su página o red</a>` : ''}</div>`;
    else h += '<small class="fnote">Cuenta anterior a la Fase 0: aún no ha completado los datos de su negocio.</small>';
    if (d.dupes.length) h += `<div class="f0warn">${ic('flag', 16)}<span><b>Datos repetidos.</b> ${d.dupes.map(e).join(' · ')}</span></div>`;
    if (p && p.v2 === 'pend') h += `<div class="f0warn">${ic('shield', 16)}<span><b>Pide la insignia «Verificado».</b> Revisa los documentos de arriba.${u.acs === 'ok' ? '' : ' Primero aprueba la cuenta.'}</span></div>${u.acs === 'ok' ? `<label for="v2r_${e(id)}">MOTIVO (solo si rechazas)</label><input class="in" id="v2r_${e(id)}" maxlength="200"><div class="row2"><button type="button" class="btn b4" data-onclick="F0.v2Decide('${e(id)}',false)">Rechazar documentos</button><button type="button" class="btn b3" data-onclick="F0.v2Decide('${e(id)}',true)">Verificar</button></div>` : ''}`;
    if (u.acs === 'ok') h += `<label class="chk2 f0sw"><input type="checkbox" ${d.pay ? 'checked' : ''} data-onchange="F0.setPay('${e(id)}',this)"><span><b>Pagos en línea</b> <span class="chip">Próximamente</span>${u.vf === 'ok' ? '' : '<small class="fnote">Aún sin «Verificado».</small>'}</span></label>${history(d.history)}`;
    el.innerHTML = h;
  }
  const waNum = t => { const n = String(t).replace(/\D/g, ''); return n.length === 10 ? '57' + n : n; };

  F0.v2Decide = function (id, ok) {
    const why = (document.getElementById('v2r_' + id) || {}).value || '';
    if (!ok && !why.trim()) return toast('Escribe el motivo del rechazo');
    return busy(async () => { await DB.call('biz.verifyDecide', { id, ok, reason: why.trim() }); reset(); await admSync(); toast(ok ? 'Negocio verificado' : 'Verificación rechazada'); render(); });
  };
  F0.setPay = function (id, box) {
    const on = box.checked, u = U.find(x => String(x.id) === String(id));
    if (on && u && u.vf !== 'ok' && !confirm('Este negocio aún no está «Verificado». ¿Habilitar los pagos de todos modos?')) { box.checked = false; return; }
    if (S.busy) { box.checked = !on; return; }
    return busy(async () => {
      try { await DB.call('biz.setPay', { id, on }); } catch (x) { box.checked = !on; throw x; }
      reset(); toast(on ? 'Pagos habilitados' : 'Pagos deshabilitados'); render();
    });
  };

  const accSet0 = window.accSet;
  window.accSet = function (id, v, why) {
    const r = accSet0(id, v, why);
    Promise.resolve(r).then(async () => { reset(); if (S.role === 'admin') { await admSync(); render(); } });
    return r;
  };

  /* ------------------------------------------------------------------ eventos */
  const revInfo0 = window.revInfo;
  window.revInfo = function (x) {
    const h = revInfo0.apply(this, arguments);
    if (!x || x.sec !== 'evt') return h;
    return h + `<div class="chk"><label><input type="checkbox" ${F0.evtPay[x.id] ? 'checked' : ''} data-onchange="F0.evtPay[${+x.id}]=this.checked"> <b>Habilitar pago</b> · venta de entradas (Próximamente)</label></div>`;
  };
  const decide0 = DB.listings.decide;
  DB.listings.decide = async function (id, status) {
    if (status !== 'ok' || !F0.evtPay[id]) { const r = await decide0(id, status); delete F0.evtPay[id]; F0.load(); return r; }
    const r = await DB.call('listings.decide', { id, status, pay: true });
    delete F0.evtPay[id]; await F0.load(); return r;
  };

  function evtBox(id) {
    const x = L.find(l => l.id === id), sheet = document.querySelector('#ov .sheet');
    if (!x || x.sec !== 'evt' || !sheet || sheet.querySelector('[data-f0="evt"]')) return;
    const admin = S.role === 'admin' && x.s === 'ok';
    if (!admin && !F0.flags.events.includes(id)) return;
    const el = document.createElement('div');
    el.className = 'box f0evt'; el.dataset.f0 = 'evt'; el.dataset.id = id;
    const at = sheet.querySelector('.chips0');
    if (at && at.parentNode) at.parentNode.insertBefore(el, at.nextSibling); else sheet.appendChild(el);
  }
  const open0 = window.open_;
  window.open_ = function (id) { const r = open0.apply(this, arguments); Promise.resolve(r).then(() => evtBox(+id)); return r; };

  async function fillEvt(el) {
    const id = +el.dataset.id;
    const soon = '<b>Entradas en línea</b> <span class="chip">Próximamente</span>';
    if (S.role !== 'admin') { el.innerHTML = soon; return; }
    const d = await DB.call('biz.eventInfo', { id });
    el.innerHTML = `${soon}<label class="chk2"><input type="checkbox" ${d.pay ? 'checked' : ''} data-onchange="F0.setEvt(${id},this)"><span>Habilitar pago</span></label>${history(d.history)}`;
  }
  F0.setEvt = function (id, box) {
    const on = box.checked, el = box.closest('[data-f0]');
    if (S.busy) { box.checked = !on; return; }
    return busy(async () => {
      try { await DB.call('biz.setEventPay', { id, on }); } catch (x) { box.checked = !on; throw x; }
      await F0.load(); await fillEvt(el); toast(on ? 'Pago habilitado' : 'Pago deshabilitado');
    });
  };

  /* ------------------------------------------------------------------ rellenar los huecos cuando aparecen */
  const FILL = { mine: fillMine, adm: fillAdm, evt: fillEvt };
  function hydrate() {
    document.querySelectorAll('[data-f0]:not([data-done])').forEach(el => {
      el.dataset.done = '1';
      FILL[el.dataset.f0](el).catch(x => { el.innerHTML = `<small class="fnote bad">${e(x.message || 'No se pudo cargar')}</small>`; });
    });
  }
  new MutationObserver(hydrate).observe(document.body, { childList: true, subtree: true });

  const start0 = window.start;
  window.start = function (u) { reset(); F0.flags = { me: null, events: [] }; const r = start0(u); F0.load().then(() => { if (S.tab === 'profile') render(); }); return r; };

  F0.load().then(() => render());
})();
