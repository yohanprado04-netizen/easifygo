/* Easify Go · fase1.js — Fase 1: pedidos en efectivo. */
(function () {
  'use strict';
  const e = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const $ = n => '$' + Number(n).toLocaleString('es-CO');
  const run = async f => { try { await f(); } catch (x) { toast(x.message, 'err'); } };
  let box, L2, loading, role = 'client', roleFor, rolePending;
  function leaflet() {
    return loading || (loading = new Promise((ok, no) => {
      const base = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = base + 'leaflet.min.css'; document.head.appendChild(css);
      const s = document.createElement('script'); s.src = base + 'leaflet.min.js';
      s.onload = () => { L2 = window.L.noConflict(); ok(); }; s.onerror = () => { loading = null; no(); };
      document.head.appendChild(s);
    }));
  }
  function show(title, html) {
    if (!box) { box = document.createElement('dialog'); box.style.cssText = 'width:min(720px,100vw);height:100dvh;max-height:100dvh;max-width:100vw;border:0;padding:16px;background:var(--bg,#fff);color:var(--tx,#111)'; box.className = 'dlbox'; document.body.appendChild(box); }
    box.innerHTML = `<div class="dlhead"><button type="button" class="dlback" data-atras aria-label="Volver">${ic('back', 22)}</button><h2>${title}</h2><button class="btn b4" data-x>Cerrar</button></div>${html}`;
    box.dataset.v = ''; delete box.dataset.paso;
    box.querySelector('[data-atras]').onclick = () => {
      const b = box.querySelector('[data-back]');
      if (b) return b.click();
      if (!S.me || box.dataset.v === 'orders') return box.close();
      run(orders);
    };
    box.querySelector('[data-x]').onclick = () => box.close();
    if (!box.open) box.showModal();
  }
  // Dentro de un <dialog> modal los toast quedan detrás: los errores se muestran aquí.
  const safe = f => async () => { const out = box.querySelector('[data-err]'); out.textContent = ''; try { await f(); } catch (x) { out.textContent = x.message; } };
  const err = '<p data-err role="alert" style="color:#c00"></p>';
  const inp = (id, label, val = '', type = 'text') => `<label>${label}<input class="in" id="dl_${id}" type="${type}" value="${e(val)}"></label>`;
  const v = id => box.querySelector('#dl_' + id).value.trim();

  // Miniatura que abre el visor de la app (deslizar y acercar).
  const ph = (p, cls = '') => { const l = p.photos && p.photos.length ? p.photos : p.photo ? [p.photo] : []; return l.length ? `<button type="button" class="dlph ${cls}" data-ph="${e(JSON.stringify(l))}" aria-label="Ver fotos de ${e(p.title)}"><img src="${e(l[0])}" alt="">${l.length > 1 ? `<span>${l.length} fotos</span>` : ''}</button>` : ''; };
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-ph]'); if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    document.querySelector('#lb')?.remove();
    // El visor va dentro del diálogo abierto; si no, quedaría detrás.
    const d = b.closest('dialog');
    if (d) { const o = document.createElement('div'); o.id = 'lb'; o.className = 'lb'; d.appendChild(o); if (!d.dataset.lb) { d.dataset.lb = 1; d.addEventListener('cancel', x => { if (document.querySelector('#lb')) { x.preventDefault(); lbClose(); } }); } }
    CUR = JSON.parse(b.dataset.ph); lb(0);
  }, true);

  const emp0 = window.actEmp, val0 = window.actVal;
  window.actEmp = function (p) {
    const h = emp0.apply(this, arguments);
    return p !== 'a' ? h : h.replace(/(<div id="a_emp"[^>]*>)/, '$1<fieldset class="dlmodo"><legend>¿Cómo entregas tus pedidos?</legend><label><input type="radio" name="a_rep" value="1" checked> Necesito repartidor</label><label><input type="radio" name="a_rep" value="0"> Sin repartidor</label></fieldset>');
  };
  window.actVal = function (p) { const r = val0.apply(this, arguments); if (r && p === 'a') r.sinRep = !!document.querySelector('[name="a_rep"][value="0"]:checked'); return r; };

  // Registro: «Empresa o negocio» y «Repartidor» con sus datos.
  ACT.empresa[0] = 'Empresa o negocio';
  const pick0 = window.actPick, set0 = window.actSet, emp1 = window.actEmp, val1 = window.actVal;
  let repPend = null;
  window.actPick = function (p) {
    const h = pick0.apply(this, arguments);
    if (p !== 'a') return h;
    const on = S.rt === 'repartidor', base = on ? h.replace(/data-v="\w+"/, 'data-v="repartidor"').replace(/aria-checked="true" class="on"/, 'aria-checked="false" class=""') : h;
    return base.replace(/<\/div>$/, `<button type="button" role="radio" aria-checked="${on}" class="${on ? 'on' : ''}" data-k="repartidor" onclick="actSet('a','repartidor')">${ic('case', 20)}<span><b>Repartidor</b><small>Lleva pedidos de los negocios y gana por cada domicilio.</small></span></button></div>`);
  };
  window.actSet = function (p, k) { set0.apply(this, arguments); const r = p === 'a' && document.querySelector('#a_repdatos'); if (r) r.hidden = k !== 'repartidor'; };
  window.actEmp = function (p) {
    const h = emp1.apply(this, arguments);
    if (p !== 'a') return h;
    const campo = (id, t, tipo = 'text', extra = '') => `<label for="a_r_${id}">${t}</label><input class="in" id="a_r_${id}" type="${tipo}" ${extra}>`;
    const foto = (id, t) => campo(id, t, 'file', 'accept="image/*"');
    return h + `<div id="a_repdatos"${S.rt === 'repartidor' ? '' : ' hidden'}>` + campo('doc', 'Número de cédula', 'text', 'inputmode="numeric"') + campo('barrio', 'Barrio base')
      + '<label for="a_r_vehicle">Cómo repartes</label><select class="in" id="a_r_vehicle"><option>moto</option><option>bicicleta</option><option>a pie</option></select>' + campo('plate', 'Placa (si es moto)')
      + campo('refName', 'Referencia personal: nombre') + campo('refPhone', 'Referencia: teléfono', 'tel') + foto('cedula', 'Cédula (frente)') + foto('selfie', 'Selfie con la cara visible') + foto('vehiculo', 'Foto del vehículo (si no vas a pie)')
      + '<label class="dlacepto"><input type="checkbox" id="a_r_consent"> Acepto ser repartidor independiente, responder por el dinero que reciba y el tratamiento de mis datos (Ley 1581 de 2012).</label></div>';
  };
  window.actVal = function (p) {
    const r = val1.apply(this, arguments);
    if (p !== 'a') return r;
    repPend = null;
    if (!r || r.tipo !== 'repartidor') return r;
    const q = id => document.querySelector('#a_r_' + id), t = id => q(id).value.trim(), file = id => q(id).files[0];
    const d = { name: document.querySelector('#a_n').value.trim(), phone: document.querySelector('#a_t').value.trim(), consent: q('consent').checked };
    ['doc', 'barrio', 'vehicle', 'plate', 'refName', 'refPhone'].forEach(k => { d[k] = t(k); });
    const fotos = { cedula: file('cedula'), selfie: file('selfie'), vehiculo: file('vehiculo') };
    const falta = [d.name, d.phone, d.doc, d.barrio, d.refName, d.refPhone].some(x => x.length < 3) ? 'Completa todos los datos de repartidor, incluido el celular'
      : d.vehicle === 'moto' && d.plate.length < 5 ? 'Escribe la placa' : !fotos.cedula || !fotos.selfie || (d.vehicle !== 'a pie' && !fotos.vehiculo) ? 'Sube la cédula, la selfie y la foto del vehículo' : !d.consent ? 'Acepta las condiciones de repartidor' : '';
    if (falta) { toast(falta); return null; }
    repPend = { d, fotos };
    return { tipo: 'persona', nit: '', contact: '' };
  };
  const alta0 = DB.auth.signUp;
  DB.auth.signUp = async function (o) {
    const r = await alta0.call(this, o), rep = repPend; repPend = null;
    if (rep) try {
      for (const [k, f] of Object.entries(rep.fotos)) if (f) rep.d[k] = await shrink(f);
      await DB.call('dl.apply', rep.d);
    } catch (x) { toast('Tu cuenta se creó, pero faltó el registro de repartidor: ' + x.message + '. Complétalo en Pedidos → Soy repartidor.', 'err'); }
    return r;
  };

  // Negocio sin repartidor: productos de dos en dos, detalle al tocar, pedido en efectivo.
  function directo(m, elegido) {
    const clave = m.listing ? 'v' + m.listing : m.biz; const qty = carritos[clave] || (carritos[clave] = {}); let barrio = '', pedido = false;
    const tope = p => Math.min(20, p.stock ?? 20);
    const detalle = p => {
      let n = qty[p.id] || 1;
      const fotos = (p.photos || []).map(u => `<button type="button" class="dlph" data-ph="${e(JSON.stringify(p.photos))}" aria-label="Ver fotos"><img src="${e(u)}" alt=""></button>`).join('');
      show(e(p.title), `<div class="dlfila">${fotos}</div>${p.before ? `<s>${$(p.before)}</s>` : ''}<h3 class="dlh">${$(p.price)}${p.off ? ` · -${p.off}%` : ''}</h3>${p.bajo ? '<p><b>Bajo pedido:</b> se prepara cuando lo pides.</p>' : ''}${p.desc ? `<p>${e(p.desc)}</p>` : ''}`
        + (tope(p) ? `<div class="dlqty"><button type="button" data-n="-1" aria-label="Menos">−</button><input value="${n}" readonly aria-label="Cantidad"><button type="button" data-n="1" aria-label="Más">+</button></div><button type="button" class="btn dlok dlmas" data-add>Agregar al pedido</button>` : '<p class="dlaviso">Agotado</p>') + '<button data-back></button>');
      box.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { n = Math.min(tope(p), Math.max(1, n + +b.dataset.n)); box.querySelector('.dlqty input').value = n; });
      box.querySelector('[data-add]')?.addEventListener('click', () => { qty[p.id] = n; lista(); });
      box.querySelector('[data-back]').onclick = () => lista();
    };
    const lista = () => {
      const sel = m.items.filter(p => qty[p.id]), total = sel.reduce((t, p) => t + p.price * qty[p.id], 0);
      if (!sel.length) pedido = false;
      const cerrado = m.open ? '' : '<p class="dlaviso">Cerrado ahora.</p>';
      if (pedido) show('Tu pedido', cerrado
        + '<div class="dlsel">' + sel.map(p => `<div><span>${qty[p.id]} × ${e(p.title)}<small>${$(p.price)} c/u${p.bajo ? ' · Bajo pedido' : ''}</small></span><b>${$(p.price * qty[p.id])}</b><button type="button" class="btn dlno" data-q="${p.id}">Quitar</button></div>`).join('') + '</div>'
        + '<button type="button" class="btn dlok dlmas" data-more>+ Agregar más productos</button>' + inp('barrio', 'Tu barrio', barrio)
        + '<fieldset class="dlmodo"><legend>¿Cómo vas a pagar?</legend><label><input type="radio" checked> Efectivo</label></fieldset>' + err
        + `<div class="dlbar"><div data-sum><b>Total</b><b>${$(total)}</b></div><button class="btn dlok" data-go${m.open ? '' : ' disabled'}>Enviar pedido</button></div>`);
      else show(e(m.name), cerrado + busca(m.items.length)
        + '<div class="dlcat">' + m.items.map(p => `<button type="button" class="dlitem dltap" data-it="${p.id}">${p.photo ? `<img src="${e(p.photo)}" alt="">` : '<span class="dlnoph">Sin foto</span>'}<b>${e(p.title)}</b>${p.before ? `<s>${$(p.before)}</s>` : ''}<strong>${$(p.price)}${p.off ? ` · -${p.off}%` : ''}</strong>${p.bajo ? '<small><b>Bajo pedido</b></small>' : ''}${p.stock === 0 ? '<small>Agotado</small>' : qty[p.id] ? `<small>${qty[p.id]} en tu pedido</small>` : ''}</button>`).join('') + '</div>'
        + (sel.length ? `<div class="dlbar"><button type="button" class="btn dlok" data-ver>Ver pedido (${sel.reduce((t, p) => t + qty[p.id], 0)}) · ${$(total)}</button></div>` : ''));
      const ir = x => { pedido = x; lista(); box.scrollTop = 0; };
      box.querySelector('[data-ver]')?.addEventListener('click', () => ir(true));
      box.querySelector('[data-more]')?.addEventListener('click', () => ir(false));
      if (pedido) box.querySelector('[data-atras]').onclick = () => ir(false);
      else if (m.listing) box.querySelector('[data-atras]').onclick = () => box.close();
      box.querySelectorAll('[data-it]').forEach(b => b.onclick = () => detalle(m.items.find(p => String(p.id) === b.dataset.it)));
      box.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { delete qty[b.dataset.q]; lista(); });
      box.oninput = ev => { if (ev.target.id === 'dl_barrio') barrio = ev.target.value; };
      box.querySelector('[data-go]')?.addEventListener('click', safe(async () => {
        const btn = box.querySelector('[data-go]'); btn.disabled = true;
        try { await DB.call('dl.order', { biz: m.biz, listing: m.listing, barrio: v('barrio'), ref: '', qty }); } finally { btn.disabled = false; }
        delete carritos[clave]; box.oninput = null; await orders();
      }));
    };
    const p = m.items.find(x => String(x.id) === String(elegido));
    p ? detalle(p) : lista();
  }

  // Anuncio de Variedad en Productos: pide sin entrar al perfil del negocio.
  window.egPedirVar = id => run(async () => {
    if (!S.me) return needAcc();
    const m = await DB.call('dl.menu', { listing: id });
    if (!m) throw new Error('Este anuncio ya no recibe pedidos');
    cart(m);
  });

  // Buscador de los catálogos: filtra por nombre, descripción o sección, sin importar tildes.
  const busca = n => n ? '<input type="search" class="in dlbusca" data-busca placeholder="Buscar en el catálogo" aria-label="Buscar en el catálogo"><p data-nada hidden>No encontramos productos con esa búsqueda.</p>' : '';
  const llano = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  document.addEventListener('input', ev => {
    if (!ev.target.matches('[data-busca]')) return;
    const root = ev.target.closest('[data-catp], dialog'), q = llano(ev.target.value.trim());
    const items = [...root.querySelectorAll('.dlprod, .dlitem, :scope > .box')];
    items.forEach(x => { x.hidden = !llano(x.textContent + ' ' + (x.dataset.sec || '')).includes(q); });
    root.querySelectorAll('h3[data-sec]').forEach(h => { h.hidden = !items.some(x => !x.hidden && x.dataset.sec === h.dataset.sec); });
    root.querySelector('[data-nada]').hidden = items.some(x => !x.hidden);
  });

  const carritos = {};   // lo que la persona va agregando en cada negocio
  function cart(m, elegido) {
    if (m.direct) return directo(m, elegido);
    let pos = {};
    const card = p => `<article class="dlprod" data-sec="${e(p.section || 'Productos')}">${ph(p) || '<div class="dlph dlnoph">Sin foto</div>'}<div class="dlinfo"><b>${e(p.title)}</b>${p.desc ? `<small>${e(p.desc)}</small>` : ''}<div class="dlbuy"><strong>${$(p.price)}</strong><div class="dlqty"><button type="button" data-step="-1" aria-label="Quitar ${e(p.title)}">−</button><input data-p="${p.id}" data-price="${p.price}" value="0" readonly aria-label="Cantidad de ${e(p.title)}"><button type="button" data-step="1" aria-label="Agregar ${e(p.title)}">+</button></div></div></div></article>`;
    const secs = [...new Set(m.items.map(p => p.section || 'Productos'))];
    show(e(m.name), (m.open ? '' : `<p class="dlaviso">Cerrado ahora. Atiende de ${e(m.from)} a ${e(m.to)}.</p>`)
      + busca(m.items.length) + secs.map(x => `<h3 class="dlh" data-sec="${e(x)}">${e(x)}</h3>` + m.items.filter(p => (p.section || 'Productos') === x).map(card).join('')).join('')
      + '<div class="dlentrega"><button type="button" class="btn dlok dlmas" data-more>+ Agregar más productos</button>'
      + '<h3 class="dlh">¿Dónde te lo entregamos?</h3>'
      + `<label>Barrio<select class="in" id="dl_barrio">${m.zones.map(z => `<option value="${e(z.name)}" data-fee="${z.fee}">${e(z.name)} (${$(z.fee)})</option>`).join('')}<option value="" data-otro data-fee="0">Mi barrio no está en la lista</option></select></label><div data-otrobox hidden>${inp('otro', 'Escribe tu barrio')}<p class="dlhint">El negocio te envía el precio del domicilio y tú confirmas.</p></div>`
      + inp('ref', 'Referencia (ej. frente a la tienda X)')
      + '<button type="button" class="btn b4" data-geo>Usar mi ubicación</button><p class="dlhint">Toca el mapa o arrastra el pin hasta tu puerta.</p><div data-map class="dlmap"></div></div>'
      + `<div class="dlbar dlfin"><div data-sum aria-live="polite"></div>${m.min ? `<small data-min>Pedido mínimo: ${$(m.min)}</small>` : ''}${err}<button class="btn dlok" data-go disabled>Enviar pedido</button><small>Pagas en efectivo al recibir.</small></div><div class="dlbar dlver"><button type="button" class="btn dlok" data-ver></button></div>`);
    box.scrollTop = 0;
    const qs = () => [...box.querySelectorAll('[data-p]')];
    const guardado = carritos[m.biz] || {};
    if (elegido && !guardado[elegido]) guardado[elegido] = 1;
    qs().forEach(i => { i.value = guardado[i.dataset.p] || 0; });
    const esOtro = () => box.querySelector('#dl_barrio').selectedOptions[0].hasAttribute('data-otro');
    const sum = () => {
      const otro = esOtro(); box.querySelector('[data-otrobox]').hidden = !otro;
      carritos[m.biz] = Object.fromEntries(qs().map(i => [i.dataset.p, +i.value]));
      box.querySelector('[data-go]').textContent = otro ? 'Pedir precio del domicilio' : 'Enviar pedido';
      const s = qs().reduce((t, i) => t + i.dataset.price * +i.value, 0), n = qs().reduce((t, i) => t + +i.value, 0), f = +box.querySelector('#dl_barrio').selectedOptions[0].dataset.fee;
      box.querySelector('[data-sum]').innerHTML = n ? `<span>Productos (${n})</span><span>${$(s)}</span><span>Domicilio</span><span>${otro ? 'Por confirmar' : $(f)}</span><b>Total</b><b>${otro ? $(s) + ' + domicilio' : $(s + f)}</b>` : '';
      const ver = box.querySelector('[data-ver]'); ver.disabled = !n; ver.textContent = n ? `Confirmar selección (${n}) · ${$(s)}` : 'Elige tus productos';
      box.querySelector('[data-go]').disabled = !m.open || !n || s < m.min;
      qs().forEach(i => i.closest('.dlprod').classList.toggle('on', +i.value > 0));
    };
    box.oninput = sum; sum();
    let map, pin;
    const paso = p => {
      box.dataset.paso = p;
      const q = box.querySelector('[data-busca]'); if (q) { q.value = ''; box.querySelectorAll('.dlprod, h3[data-sec]').forEach(x => { x.hidden = false; }); box.querySelector('[data-nada]').hidden = true; }
      box.scrollTop = 0;
      if (p === 'pedido' && map) setTimeout(() => map.invalidateSize(), 50);
    };
    let antes = null;   // lo que había en el pedido al entrar a «Agregar más», por si vuelve sin confirmar
    box.querySelector('[data-more]').onclick = () => { antes = qs().map(i => i.value); paso('elegir'); };
    box.querySelector('[data-ver]').onclick = () => paso('pedido');
    box.querySelector('[data-atras]').onclick = () => {
      if (box.dataset.paso === 'pedido' || !antes) return box.close();
      qs().forEach((i, k) => { i.value = antes[k]; }); sum(); paso('pedido');
    };
    paso(elegido ? 'pedido' : 'elegir');
    box.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { const i = b.parentNode.querySelector('input'); i.value = Math.min(20, Math.max(0, +i.value + +b.dataset.step)); sum(); if (box.dataset.paso === 'pedido' && !qs().some(x => +x.value)) { antes = null; paso('elegir'); } });
    const put = (lat, lng) => { pos = { lat, lng }; if (!map) return; if (!pin) { pin = L2.marker([lat, lng], { draggable: true }).addTo(map); pin.on('dragend', () => { pos = pin.getLatLng(); }); } pin.setLatLng([lat, lng]); };
    const el = box.querySelector('[data-map]');
    leaflet().then(() => {
      map = L2.map(el).setView([5.692, -76.658], 14);
      L2.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'origin', attribution: '© OpenStreetMap' }).addTo(map);
      map.on('click', ev => put(ev.latlng.lat, ev.latlng.lng));
      if (pos.lat) put(pos.lat, pos.lng);
      setTimeout(() => map.invalidateSize(), 100);
    }).catch(() => { el.textContent = 'No se pudo cargar el mapa; usa la referencia.'; });
    box.querySelector('[data-geo]').onclick = ev => navigator.geolocation.getCurrentPosition(p => { put(p.coords.latitude, p.coords.longitude); if (map) map.setView([pos.lat, pos.lng], 17); ev.target.textContent = 'Ubicación agregada ✓'; }, () => { ev.target.textContent = 'No se pudo; marca el mapa'; });
    box.querySelector('[data-go]').onclick = safe(async () => {
      const btn = box.querySelector('[data-go]'); btn.disabled = true;
      try { await DB.call('dl.order', Object.assign({ biz: m.biz, barrio: esOtro() ? v('otro') : v('barrio'), otro: esOtro(), ref: v('ref'), qty: Object.fromEntries(qs().map(i => [i.dataset.p, +i.value])) }, pos)); }
      finally { btn.disabled = false; }
      delete carritos[m.biz]; box.oninput = null; await orders();
    });
  }

  const NEXT = { creado: ['aceptado', 'rechazado'], aceptado: ['preparando', 'listo', 'cancelado'], preparando: ['listo', 'cancelado'] };
  const LABEL = { aceptado: 'Confirmar', rechazado: 'Rechazar', preparando: 'Preparando', listo: 'Listo para recoger', cancelado: 'Cancelar', entregado: 'Marcar entregado' };
  async function orders() {
    let list = await DB.call('dl.list'); const crudo = list; box && (box.oninput = null);
    if (role === 'biz') list = list.filter(o => o.mine || o.status !== 'entregado');   // los entregados están en Historial
    const nav = (attr, icon, text) => `<button type="button" class="dlact" ${attr}>${ic(icon, 22)}<span>${text}</span></button>`;
    show(role === 'biz' ? 'Mi negocio' : 'Mis pedidos', '<div class="dlnav">'
      + (role === 'biz' ? nav('data-cat', 'grid', 'Catálogo') + nav('data-cfg', 'case', 'Horario y barrios') + nav('data-hist', 'case', 'Historial') : '')
      + (role === 'admin' ? nav('data-cfg', 'case', 'Barrios y tarifas') + nav('data-rep', 'case', 'Repartidores') : '')
      + (role === 'client' ? nav('data-shops', 'case', 'Negocios') + nav('data-rep', 'case', 'Soy repartidor') : '')
      + (role === 'client' ? '' : nav('data-acc', 'case', 'Cuentas'))
      + `</div><div class="dlsec"><h3>Pedidos (${list.length})</h3><button type="button" class="btn b4" data-r>Actualizar</button></div>` + err + (list.map(o => {
      const acts = o.mine ? (o.status === 'creado' ? ['cancelado'] : []) : o.quote ? ['rechazado'] : o.direct && o.status === 'listo' ? ['entregado', 'cancelado'] : NEXT[o.status] || [];
      const estado = o.quote === 'pendiente' ? 'por cotizar' : o.quote === 'enviado' ? 'por confirmar' : o.status;
      const extra = o.quote === 'pendiente' ? (o.mine ? '<p>Esperando que el negocio envíe el precio del domicilio.</p>' : `<label>Precio del domicilio<input class="in" type="number" inputmode="numeric" min="0" data-fee-in="${o.id}"></label><button class="btn dlok" data-quote="${o.id}">Enviar precio</button>`)
        : o.quote === 'enviado' ? (o.mine ? `<button class="btn dlok" data-ok="${o.id}">Confirmar pedido por ${$(o.sub + o.fee)}</button>` : '<p>Esperando que el cliente confirme.</p>') : '';
      return `<div class="box dlorder"><span class="dlst">${e(estado)}</span><b>#${o.id}</b> · ${o.mine ? 'Tu pedido a ' : 'Pedido de '}${e(o.who)}<br>${o.items.map(i => i.qty + '× ' + e(i.title)).join(', ')}<br>${e(o.barrio)} · ${e(o.ref)}${o.lat ? ` · <a target="_blank" rel="noopener" href="https://maps.google.com/?q=${+o.lat},${+o.lng}">mapa</a>` : ''}<br>${o.direct ? `Total <b>${$(o.sub)}</b>` : o.quote === 'pendiente' ? `Pedido ${$(o.sub)} + domicilio por confirmar` : `Pedido ${$(o.sub)} + domicilio ${$(o.fee)} = <b>${$(o.sub + o.fee)}</b>`} · pago en efectivo${o.reason ? '<br>Motivo: ' + e(o.reason) : ''}${o.code ? `<br><b>${o.mine ? 'Código de entrega (dáselo al repartidor al recibir)' : 'Cuando llegue el repartidor, dale este código de recogida'}: ${e(o.code)}</b>` : ''}<br>${extra}<div class="dlacts">${acts.map(a => `<button class="btn ${/rechazado|cancelado/.test(a) ? 'dlno' : 'dlok'}" data-id="${o.id}" data-s="${a}">${LABEL[a]}</button>`).join(' ')}</div></div>`;
    }).join('') || '<p>Aún no hay pedidos.</p>'));
    box.dataset.v = 'orders'; box.dataset.sig = JSON.stringify(crudo); badge(crudo);
    box.querySelector('[data-r]').onclick = safe(orders);
    box.querySelectorAll('[data-quote]').forEach(b => b.onclick = safe(async () => {
      const x = box.querySelector(`[data-fee-in="${b.dataset.quote}"]`).value.trim();
      if (!x) throw new Error('Escribe el precio del domicilio');
      await DB.call('dl.quote', { id: +b.dataset.quote, fee: +x }); await orders();
    }));
    box.querySelectorAll('[data-ok]').forEach(b => b.onclick = safe(async () => { await DB.call('dl.confirm', { id: +b.dataset.ok }); await orders(); }));
    box.querySelector('[data-hist]')?.addEventListener('click', safe(historial));
    box.querySelector('[data-cat]')?.addEventListener('click', safe(catalog));
    box.querySelector('[data-shops]')?.addEventListener('click', safe(shops));
    box.querySelector('[data-cfg]')?.addEventListener('click', safe(() => config()));
    box.querySelector('[data-rep]')?.addEventListener('click', safe(courier));
    box.querySelector('[data-acc]')?.addEventListener('click', safe(accounts));
    box.querySelectorAll('[data-s]').forEach(b => b.onclick = safe(async () => {
      let reason = '';
      if (/rechazado|cancelado/.test(b.dataset.s)) { reason = prompt('Motivo'); if (reason === null) return; }
      await DB.call('dl.status', { id: +b.dataset.id, status: b.dataset.s, reason }); await orders();
    }));
  }
  async function historial() {
    const h = await DB.call('dl.history'); box.oninput = null;
    show('Historial', '<button class="btn b4" data-back>Volver</button>' + err
      + `<div class="box">Total ganado (pedidos entregados)<h2>${$(h.total)}</h2></div>`
      + (h.orders.map(o => `<div class="box dlorder"><span class="dlst">${e(o.status)}</span><b>Pedido #${o.id}</b><br>Cliente: ${e(o.who)}<br>${o.items.map(i => i.qty + '× ' + e(i.title)).join(', ')}<br>Entrega: ${e(o.barrio)} · ${e(o.ref)}<br>Fecha: ${e(o.date)}<br>Repartidor: <b>${e(o.courier || 'Aún sin asignar')}</b><br>Productos ${$(o.sub)} + domicilio ${$(o.fee)} = <b>${$(o.sub + o.fee)}</b></div>`).join('') || '<p>Aún no has confirmado pedidos.</p>'));
    box.querySelector('[data-back]').onclick = safe(orders);
  }
  async function config(mun = '27001') {
    const { allowed, cfg: c, base, muns } = await DB.call('dl.config', { mun });
    const txt = z => e(z.map(x => x.name + ': ' + x.fee).join('\n'));
    const parse = s => s.split('\n').map(l => l.match(/^(.+):\s*\$?([\d.]+)\s*$/)).filter(Boolean).map(m => ({ name: m[1].trim(), fee: +m[2].replace(/\./g, '') }));
    if (S.role === 'admin') {
      show('Barrios y tarifas base', `<label>Municipio<select class="in" id="dl_mun">${muns.map(m => `<option value="${m.id}"${m.id === mun ? ' selected' : ''}>${e(m.name)}</option>`).join('')}</select></label><label>Uno por línea (Niño Jesús: 4000)<textarea class="in" id="dl_zones" rows="10">${txt(base)}</textarea></label>` + err + '<button class="btn dlok" data-save>Guardar</button>');
      box.querySelector('[data-save]').onclick = safe(async () => { await DB.call('dl.baseSave', { mun, zones: parse(v('zones')) }); toast('Guardado');
        box.querySelector('[data-save]').textContent = 'Guardado ✓'; });
      box.querySelector('#dl_mun').onchange = ev => run(() => config(ev.target.value));
      return;
    }
    if (!allowed) return show('Mis domicilios', '<p>Disponible para empresas y negocios aprobados y verificados.</p>');
    const chk = (id, label, on) => `<p><label><input type="checkbox" id="dl_${id}"${on ? ' checked' : ''}> ${label}</label></p>`;
    show('Mis domicilios', chk('active', 'Recibo pedidos', c.active) + chk('courier', 'Necesito repartidores', c.courier) + chk('open', 'Abierto (quítalo para cerrar ya)', c.openNow) + inp('from', 'Abre', c.from, 'time') + inp('to', 'Cierra', c.to, 'time') + inp('min', 'Pedido mínimo', c.min, 'number')
      + `<label>Barrios y tarifa, uno por línea (Niño Jesús: 4000)<textarea class="in" id="dl_zones" rows="5">${txt(c.zones.length ? c.zones : base)}</textarea></label>`
      + err + '<button class="btn dlok" data-save>Guardar</button>');
    box.querySelector('[data-save]').onclick = safe(async () => {
      const zones = parse(v('zones'));
      await DB.call('dl.save', { active: box.querySelector('#dl_active').checked, courier: box.querySelector('#dl_courier').checked, openNow: box.querySelector('#dl_open').checked, from: v('from'), to: v('to'), min: +v('min'), zones });
      box.querySelector('[data-save]').textContent = 'Guardado ✓';
    });
  }

  const shrink = file => new Promise((ok, no) => {
    const i = new Image(), url = URL.createObjectURL(file);
    i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .85)); };
    i.onerror = () => no(new Error('No se pudo abrir la foto')); i.src = url;
  });
  async function courier() {
    box && (box.oninput = null);
    if (S.role === 'admin') {
      const list = await DB.call('dl.courierList');
      show('Repartidores', err + (list.map(c => `<div class="box"><b>${e(c.full_name)}</b> · ${c.status === 'ok' ? (+c.active ? 'Activo' : 'Inactivo') : 'Pendiente'}<br>CC ${e(c.doc)} · ${e(c.phone)}<br>${e(c.mun)} · ${e(c.barrio)} · ${e(c.vehicle)} ${e(c.plate)}<br>Referencia: ${e(c.ref_name)} ${e(c.ref_phone)}<br>${Object.entries(c.files).map(([k, u]) => `<a href="${e(u)}" target="_blank">${e(k)}</a>`).join(' · ')}<br><button class="btn b4" data-id="${c.id}" data-ok="1"${c.status === 'ok' ? ' hidden' : ''}>Aprobar</button> <button class="btn b4" data-id="${c.id}" data-ok="">Rechazar</button></div>`).join('') || '<p>Sin registros.</p>'));
      box.querySelectorAll('[data-ok]').forEach(b => b.onclick = safe(async () => {
        let reason = '';
        if (!b.dataset.ok) { reason = prompt('Motivo'); if (reason === null) return; }
        await DB.call('dl.courierDecide', { id: +b.dataset.id, ok: !!b.dataset.ok, reason }); await courier();
      }));
      return;
    }
    const d = await DB.call('dl.courier');
    if (!d.status || d.status === 'rej') {
      const file = (k, l) => `<label>${l}<input class="in" type="file" accept="image/*" id="dl_${k}"></label>`;
      show('Registro de repartidor', (d.why ? `<p>Rechazado: ${e(d.why)}</p>` : '') + inp('name', 'Nombre como sale en la cédula') + inp('doc', 'Número de cédula') + inp('phone', 'WhatsApp', '', 'tel') + inp('barrio', 'Barrio base')
        + '<label>Cómo repartes<select class="in" id="dl_vehicle"><option>moto</option><option>bicicleta</option><option>a pie</option></select></label>' + inp('plate', 'Placa (si es moto)') + inp('refName', 'Referencia personal: nombre') + inp('refPhone', 'Referencia: teléfono', '', 'tel')
        + file('cedula', 'Cédula (frente)') + file('selfie', 'Selfie con la cara visible') + file('vehiculo', 'Foto del vehículo')
        + '<p><label><input type="checkbox" id="dl_consent"> Acepto ser repartidor independiente, responder por el dinero que reciba y el tratamiento de mis datos (Ley 1581 de 2012).</label></p>' + err + '<button class="btn" data-send>Enviar</button>');
      box.querySelector('[data-send]').onclick = safe(async () => {
        const data = { consent: box.querySelector('#dl_consent').checked };
        ['name', 'doc', 'phone', 'barrio', 'vehicle', 'plate', 'refName', 'refPhone'].forEach(k => { data[k] = v(k); });
        for (const k of ['cedula', 'selfie', 'vehiculo']) { const f = box.querySelector('#dl_' + k).files[0]; if (f) data[k] = await shrink(f); }
        await DB.call('dl.apply', data); await courier();
      });
      return;
    }
    if (d.status === 'pend') return show('Repartidor', '<p>Tu registro está en revisión.</p>');
    const card = (o, mine) => `<div class="box"><b>#${o.id} · ${e(o.status)}</b><br>Recoger en ${e(o.biz)}<br>Entregar en ${e(o.barrio)}${mine ? ` · ${e(o.ref)} · ${e(o.client)}` : ''}${o.lat ? ` · <a target="_blank" rel="noopener" href="https://maps.google.com/?q=${+o.lat},${+o.lng}">mapa</a>` : ''}<br>Cobras ${$(+o.subtotal + +o.fee)} (tu domicilio: ${$(o.fee)})<br>${mine ? (STEPS[o.status] || []).map(s => `<button class="btn b4" data-adv="${s}" data-o="${o.id}" data-total="${+o.subtotal + +o.fee}">${STEP[s]}</button>`).join(' ') : `<button class="btn b4" data-take="${o.id}">Aceptar pedido</button>`}</div>`;
    show('Entregas', `<button class="btn b4" data-acc>Mi efectivo</button><p><label><input type="checkbox" data-on${d.active ? ' checked' : ''}> Activo (recibir pedidos de mi municipio)</label></p><button class="btn b4" data-r>Actualizar</button>` + err
      + '<h3>Disponibles</h3>' + (d.free.map(o => card(o)).join('') || '<p>No hay pedidos.</p>') + '<h3>Mis pedidos</h3>' + d.mine.map(o => card(o, true)).join(''));
    box.querySelector('[data-on]').onchange = ev => run(async () => { await DB.call('dl.active', { on: ev.target.checked }); await courier(); });
    box.querySelector('[data-r]').onclick = safe(courier);
    box.querySelector('[data-acc]').onclick = safe(accounts);
    box.querySelectorAll('[data-adv]').forEach(b => b.onclick = safe(async () => {
      const to = b.dataset.adv, data = { id: +b.dataset.o, status: to };
      if (to === 'recogido') data.code = prompt('Código de recogida (lo tiene el negocio)');
      if (to === 'entregado') { data.code = prompt('Código de entrega (lo tiene el cliente)'); if (data.code !== null) data.amount = confirm('¿Cobraste ' + $(b.dataset.total) + ' en efectivo?') ? +b.dataset.total : null; }
      if (to === 'no entregado') data.reason = prompt('Motivo');
      if (Object.values(data).includes(null)) return;
      await DB.call('dl.advance', data); await courier();
    }));
    box.querySelectorAll('[data-take]').forEach(b => b.onclick = safe(async () => { await take(+b.dataset.take); }));
  }

  // Reserva de 90 s: mientras un repartidor decide, los demás esperan.
  async function take(id) {
    const r = await DB.call('dl.hold', { id });
    if (r.gone) { show('Pedido tomado', '<p>Otro repartidor ya confirmó este pedido.</p>' + err + '<button class="btn b4" data-back>Ver otros</button>'); box.querySelector('[data-back]').onclick = safe(volver); return; }
    show(`Pedido #${id}`, (r.wait ? '<p role="status"><b>En espera.</b> Otro repartidor lo está confirmando. Si no lo confirma, pasa a ti.</p>' : '<p>Tienes 90 segundos para confirmarlo.</p>') + err
      + (r.wait ? '' : '<button class="btn dlok" data-ok>Confirmar que lo llevo</button> ') + '<button class="btn b4" data-back>Volver</button>');
    const mark = box.querySelector('[data-err]');
    const t = setTimeout(() => { if (box.open && mark.isConnected) run(() => r.wait ? take(id) : volver()); }, r.wait ? 4000 : r.secs * 1000);
    const free = async () => { clearTimeout(t); if (!r.wait) await DB.call('dl.release', { id }); };
    box.querySelector('[data-back]').onclick = safe(async () => { await free(); await volver(); });
    box.querySelector('[data-x]').onclick = () => { box.close(); free().catch(() => {}); };
    box.querySelector('[data-ok]')?.addEventListener('click', safe(async () => { await DB.call('dl.claim', { id }); clearTimeout(t); await volver(); }));
  }

  const STEPS = { asignado: ['recogido'], recogido: ['en camino', 'no entregado'], 'en camino': ['entregado', 'no entregado'] };
  const STEP = { recogido: 'Recogí el pedido', 'en camino': 'Voy en camino', entregado: 'Entregado y cobrado', 'no entregado': 'No pude entregar' };

  async function domiciliarios() {
    if (!S.me || S.tab !== 'home') return;
    if (Date.now() - ridersAt > 60000) { ridersAt = Date.now(); riders = DB.call('dl.couriers').catch(() => []); }
    const list = await riders, m = document.querySelector('#m');
    if (!list.length || S.tab !== 'home' || m.querySelector('[data-riders]')) return;
    const el = document.createElement('section'); el.dataset.riders = '1'; el.className = 'wrap'; el.style.cssText = 'flex:none;padding-top:16px;padding-bottom:24px';
    el.innerHTML = '<h2>Domiciliarios</h2><div style="display:flex;gap:8px;overflow-x:auto">' + list.map(c => `<div class="box" style="flex:0 0 160px"><b>${e(c.name)}</b><br>${e(c.vehicle)} · ${e(c.barrio)}<br>${e(c.mun)}<br>${+c.active ? '● Activo' : 'Inactivo'}</div>`).join('') + '</div>';
    m.appendChild(el);
  }
  let feed, feedAt = 0;
  let riders, ridersAt = 0;
  let enNegocios = false, filtro = '';
  const render0 = window.render;
  window.render = function () { const r = render0.apply(this, arguments); tabs(); run(menu); marcarRep(); if (enNegocios && S.tab === 'home') run(seccionNegocios); return r; };
  tabs(); run(menu);

  // Lo que publican los negocios en su catálogo sale en Inicio, igual para todos.
  async function productos() {
    if (S.tab !== 'home' || S.sec !== 'all') return;
    if (Date.now() - feedAt > 60000) { feedAt = Date.now(); feed = DB.call('dl.feed').catch(() => []); }
    const list = await feed, m = document.querySelector('#m');
    if (!list.length || S.tab !== 'home' || S.sec !== 'all' || m.querySelector('[data-feed]')) return;
    const el = document.createElement('section'); el.dataset.feed = '1'; el.className = 'wrap'; el.style.cssText = 'flex:none;padding-top:16px';
    el.innerHTML = '<h2>Pide a los negocios</h2><div class="dlfeed">' + list.map(p => `<div class="box">${ph(p, 'wide')}<b>${e(p.title)}</b><br><small>${e(p.shop)}</small><br>${$(p.price)}<br><button type="button" class="btn" data-shop="${p.biz}" data-title="${e(p.title)}">Pedir</button></div>`).join('') + '</div>';
    el.querySelectorAll('[data-shop]').forEach(b => b.onclick = () => run(async () => {
      if (!S.me) return needAcc();
      const shop = await DB.call('dl.menu', { biz: +b.dataset.shop });
      if (shop) cart(shop, shop.items.find(x => x.title === b.dataset.title)?.id);
    }));
    m.prepend(el);
  }

  async function accounts() {
    box && (box.oninput = null);
    const { cap, list } = await DB.call('dl.accounts');
    show('Cuentas', '<button class="btn b4" data-back>Volver</button>'
      + `<p class="dlaviso">El efectivo se rinde una vez al día. Tope: ${$(cap)} por repartidor y negocio.</p>` + err
      + (list.map(r => `<article class="box dlcta"><div><b>${e(r.cname)}</b><small>${e(r.bname)}</small>${r.late ? '<span class="dltarde">Atrasado</span>' : ''}</div><p>Por rendir<strong>${$(+r.owed)}</strong></p><dl><div><dt>Entregados</dt><dd>${+r.n}</dd></div><div><dt>Vendido</dt><dd>${$(+r.sold)}</dd></div><div><dt>Domicilios</dt><dd>${$(+r.fees)}</dd></div></dl>${r.canConfirm ? `<button class="btn dlok" data-pay="${+r.courier}" data-amount="${+r.owed}">Confirmar que recibí ${$(+r.owed)}</button>` : ''}</article>`).join('') || '<p>Todavía no hay entregas para rendir.</p>'));
    box.querySelector('[data-back]').onclick = safe(orders);
    box.querySelectorAll('[data-pay]').forEach(b => b.onclick = safe(async () => {
      if (!confirm('¿Ya tienes el dinero en la mano?')) return;
      await DB.call('dl.settle', { courier: +b.dataset.pay, amount: +b.dataset.amount }); await accounts();
    }));
  }

  async function shops() {
    box && (box.oninput = null);
    const list = await DB.call('dl.shops');
    show('Negocios', (S.me ? '<button class="btn b4" data-mine>Mis pedidos</button>' : '') + err + (list.map(b => `<div class="box" data-biz="${b.id}" tabindex="0" role="button" style="cursor:pointer">${b.photo ? `<img src="${e(b.photo)}" alt="" style="width:100%;height:160px;object-fit:cover;border-radius:10px">` : '<div style="height:160px;border-radius:10px;background:var(--gt)"></div>'}<b style="display:block;margin-top:8px">${e(b.name)}</b><small>${e(b.town || '')}${b.open ? ' · Abierto' : ''}</small></div>`).join('') || '<p>Todavía no hay negocios con catálogo.</p>'));
    box.querySelector('[data-mine]')?.addEventListener('click', safe(orders));
    box.querySelectorAll('[data-biz]').forEach(d => d.onclick = () => { box.close(); pv(String(d.dataset.biz)); });
  }
  async function catalog() {
    const { allowed, items } = await DB.call('dl.config', {});
    if (!allowed) return config();
    show('Catálogo', '<div class="dltop"><button class="btn b4" data-back>Volver</button><button class="btn" data-new>Agregar producto</button></div>' + err
      + busca(items.length) + (items.length ? '<div class="dlcat">' + items.map(p => `<article class="dlitem" data-sec="${e(p.section || '')}">${ph(p, 'wide') || '<div class="dlnoph">Sin foto</div>'}<div><b>${e(p.title)}</b><strong>${$(p.price)}</strong>${p.available ? '' : '<small>Agotado</small>'}${p.stock == null ? '' : `<small>Quedan ${p.stock}</small>`}<button class="btn b4" data-ed="${p.id}">Editar</button></div></article>`).join('') + '</div>'
        : '<p>Tu catálogo está vacío. Agrega tu primer producto.</p>'));
    const form = p => {
      let fotos = [...(p.photos || [])];
      show(p.id ? 'Editar producto' : 'Nuevo producto', inp('name', 'Nombre', p.title || '') + inp('section', 'Sección (ej. Salchipapas, Bebidas)', p.section || '') + inp('desc', 'Descripción (opcional)', p.desc || '') + inp('price', 'Precio', p.price || '', 'number') + inp('stock', 'Cantidad disponible (vacío = sin límite)', p.stock ?? '', 'number')
        + '<p><b>Fotos</b> (hasta 6). La primera es la portada.</p><div class="dlfotos" data-fotos></div><input type="file" accept="image/*" multiple id="dl_photo" hidden><p><label><input type="checkbox" id="dl_av"' + (p.available === false ? '' : ' checked') + '> Disponible</label></p>' + err
        + '<div class="dlsave"><button class="btn b4" data-back>Volver</button>' + (p.id ? '<button class="btn b4" data-del>Eliminar</button>' : '') + '<button class="btn dlok" data-save>Guardar</button></div>');
      const grid = box.querySelector('[data-fotos]'), file = box.querySelector('#dl_photo');
      const draw = () => {
        grid.innerHTML = fotos.map((u, i) => `<figure><button type="button" class="dlph" data-ph="${e(JSON.stringify([u]))}" aria-label="Ver foto ${i + 1}"><img src="${e(u)}" alt=""></button>${i ? `<button type="button" data-first="${i}">Portada</button>` : '<small>Portada</small>'}<button type="button" data-rm="${i}">Quitar</button></figure>`).join('')
          + (fotos.length < 6 ? '<button type="button" class="dladd" data-add>+ Agregar fotos</button>' : '');
        grid.querySelector('[data-add]')?.addEventListener('click', () => file.click());
        grid.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { fotos.splice(+b.dataset.rm, 1); draw(); });
        grid.querySelectorAll('[data-first]').forEach(b => b.onclick = () => { fotos.unshift(...fotos.splice(+b.dataset.first, 1)); draw(); });
      };
      draw();
      let cargando = Promise.resolve();
      file.onchange = () => { const nuevas = [...file.files]; file.value = ''; cargando = cargando.then(safe(async () => {
        for (const f of nuevas.slice(0, 6 - fotos.length)) { fotos.push(await shrink(f)); draw(); }
        if (nuevas.length && fotos.length >= 6) box.querySelector('[data-err]').textContent = 'Máximo 6 fotos por producto.';
      })); };
      box.querySelector('[data-save]').onclick = safe(async () => {
        const btn = box.querySelector('[data-save]'); btn.disabled = true;
        try { await cargando; await DB.call('dl.itemSave', { id: p.id, name: v('name'), section: v('section'), desc: v('desc'), price: +v('price'), stock: v('stock'), available: box.querySelector('#dl_av').checked, photos: fotos }); }
        finally { btn.disabled = false; }
        feedAt = 0; await catalog();
      });
      box.querySelector('[data-back]').onclick = safe(catalog);
      box.querySelector('[data-del]')?.addEventListener('click', safe(async () => { if (confirm('¿Eliminar este producto?')) { await DB.call('dl.itemSave', { id: p.id, remove: true }); await catalog(); } }));
    };
    box.querySelector('[data-new]').onclick = () => form({});
    box.querySelector('[data-back]').onclick = safe(orders);
    box.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => form(items.find(p => p.id === +b.dataset.ed)));
  }

  function tabs() {
    document.querySelectorAll('.ntabs, .mtabs').forEach(bar => {
      if (bar.querySelector('[data-shoptab]')) return;
      const after = [...bar.children].find(x => (x.dataset.t || x.textContent.trim()) === 'Productos');
      if (!after) return;
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.shoptab = '1'; b.className = after.className.replace(/(^|\s)on(?=\s|$)/g, ''); b.textContent = 'Negocios'; b.dataset.t = b.dataset.s = 'Negocios';
      b.onclick = () => { enNegocios = true; filtro = ''; S.sec = 'all'; if (S.tab !== 'home') go('home'); else render(); document.querySelector('#m').scrollTop = 0; };
      after.after(b);
    });
  }

  let pendientes = 0, nuevos = null, firmaRep = '';
  function badge(list) {
    if (list) {
      pendientes = list.filter(o => (role === 'biz' ? !o.mine : o.mine) && !['entregado', 'rechazado', 'cancelado', 'no entregado'].includes(o.status)).length;
      const n = list.filter(o => !o.mine && o.status === 'creado').map(o => o.id);
      if (nuevos && n.some(id => !nuevos.includes(id))) toast('Tienes un pedido nuevo');
      nuevos = n;
    }
    document.querySelectorAll('[data-dlp]').forEach(b => {
      let i = b.querySelector('.dlbdg');
      if (!pendientes) return i?.remove();
      if (!i) { i = document.createElement('i'); i.className = 'dlbdg'; b.appendChild(i); }
      i.textContent = pendientes;
    });
  }
  const escribiendo = () => document.activeElement?.matches('input:not([type=checkbox]),textarea,select');
  let ocupado = false;
  async function refrescar() {
    if (ocupado || !S.me || document.hidden) return;
    ocupado = true;
    try {
      if (role === 'courier') {
        if (repVista && !escribiendo()) { const f = JSON.stringify(await DB.call('dl.courier')); if (firmaRep && f !== firmaRep && repVista && !escribiendo()) await pintarRep(); firmaRep = f; }
      } else {
        const list = await DB.call('dl.list'); badge(list);
        if (box?.open && box.dataset.v === 'orders' && box.dataset.sig !== JSON.stringify(list) && !escribiendo()) { const y = box.scrollTop; await orders(); box.scrollTop = y; }
      }
    } catch (x) { /* sin conexión: se intenta en la próxima vuelta */ }
    finally { ocupado = false; }
  }
  setInterval(refrescar, 8000);
  document.addEventListener('visibilitychange', refrescar);

  async function menu() {
    if (!S.me) return;
    if (roleFor !== S.me.id) { roleFor = S.me.id; rolePending = DB.call('dl.role').catch(x => { roleFor = null; throw x; }); }
    role = await rolePending;
    setTimeout(() => { badge(); if (nuevos === null) refrescar(); }, 0);
    const label = role === 'courier' ? 'Entregas' : role === 'biz' ? 'Mi negocio' : 'Pedidos';
    const open = () => role === 'courier' ? abrirRep('entregas') : run(orders);
    // .nbtm es la barra inferior del celular; .nuser es la parte derecha del encabezado en computador.
    for (const [place, cls] of [['#nav .nbtm', 'nb'], ['#nav .nuser', 'nlk']]) {
      const at = document.querySelector(place);
      if (!at || at.querySelector('[data-dl]')) continue;
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.dl = '1'; b.className = cls; b.onclick = open;
      if (role === 'courier') { at.querySelector(`[onclick="go('favs')"]`)?.remove(); barraRep(at, cls); continue; }
      if (role === 'biz') at.querySelector(`[onclick="go('favs')"]`)?.remove();
      if (role === 'biz' && cls === 'nb') { barraNegocio(at); continue; }
      b.innerHTML = cls === 'nb' ? ic('case', 22) + '<span>' + label + '</span>' : label;
      if (role !== 'biz') { b.dataset.dlp = '1'; const chat = at.querySelector(`[onclick="go('chat')"]`); chat ? chat.after(b) : cls === 'nb' ? at.appendChild(b) : at.prepend(b); }   // el negocio tiene su propio botón «Mi negocio»
      if (role === 'biz') {
        const c = document.createElement('button');
        c.type = 'button'; c.dataset.dl = '1'; c.dataset.dlp = '1'; c.className = cls; c.onclick = () => run(orders);
        c.innerHTML = cls === 'nb' ? ic('case', 22) + '<span>Mi negocio</span>' : 'Mi negocio';
        cls === 'nb' ? at.appendChild(c) : at.prepend(c);
      }
    }
  }

  // Barra del celular del negocio: Inicio, Publicar, Catálogo, Mensajes, Mi perfil.
  function barraNegocio(at) {
    const q = t => at.querySelector(`[onclick="go('${t}')"]`);
    const c = document.createElement('button');
    c.type = 'button'; c.dataset.dl = '1'; c.dataset.dlp = '1'; c.className = 'nb'; c.onclick = () => run(orders);
    c.innerHTML = ic('case', 22) + '<span>Mi negocio</span>';
    q('pub')?.after(c);
  }

  // Negocios es una sección como las demás (también sin cuenta).
  for (const n of ['setSec', 'go']) {
    const f0 = window[n];
    window[n] = function (t) { if (n === 'setSec' || t !== 'home') enNegocios = false; cerrarRep(); return f0.apply(this, arguments); };
  }
  async function seccionNegocios() {
    const m = document.querySelector('#m'), lay = m.querySelector('.cw.lay');
    document.querySelectorAll('.ntabs button, .mtabs button').forEach(b => b.classList.toggle('on', !!b.dataset.shoptab));
    if (!lay) return;
    lay.style.display = 'block';
    lay.innerHTML = '<section class="res"><p>Cargando negocios…</p></section>';
    const titulo = m.querySelector('.sbox .bh'), q = m.querySelector('#q');
    if (titulo) titulo.textContent = 'Negocios de tu zona';
    const list = await DB.call('dl.shops');
    if (!enNegocios || !lay.isConnected) return;
    const pintarLista = () => {
      const l = list.filter(b => (b.name + ' ' + (b.town || '')).toLowerCase().includes(filtro.toLowerCase()));
      lay.innerHTML = `<section class="res"><div class="rh"><div class="rtw"><h2 class="rtt">Negocios</h2><span>${l.length}${l.length === 1 ? ' resultado' : ' resultados'}</span></div>${S.me ? '<button class="btn b4" data-mine style="width:auto">Mis pedidos</button>' : ''}</div>`
        + (l.length ? '<div class="grid">' + l.map(b => `<article class="card" tabindex="0" role="button" data-biz="${b.id}">${b.photo ? `<img src="${e(b.photo)}" alt="" style="width:100%;aspect-ratio:4/3;object-fit:cover">` : `<div style="aspect-ratio:4/3;background:var(--gt);display:flex;align-items:center;justify-content:center;font-size:64px;font-weight:800;color:var(--g)">${e(b.name.charAt(0))}</div>`}<div style="padding:12px 16px"><b>${e(b.name)}</b><br><small>${e(b.town || '')}${b.open ? ' · Abierto' : ''}</small></div></article>`).join('') + '</div>' : '<div class="empty">Todavía no hay negocios con catálogo.</div>') + '</section>';
      lay.querySelector('[data-mine]')?.addEventListener('click', () => run(orders));
      lay.querySelectorAll('[data-biz]').forEach(c => {
        c.onclick = () => pv(String(c.dataset.biz));
        c.onkeydown = ev => { if (ev.key === 'Enter') c.onclick(); };
      });
    };
    if (q) { q.value = filtro; q.placeholder = 'Nombre del negocio'; q.oninput = () => { filtro = q.value; pintarLista(); }; }
    pintarLista();
  }

  // Pantallas del repartidor, iguales al boceto.
  let repVista = null, repEl = null;
  function barraRep(at, cls) {
    const q = t => at.querySelector(`[onclick="go('${t}')"]`);
    const boton = (v, icono, texto) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.dl = '1'; b.dataset.rep = v; b.className = cls; b.onclick = () => abrirRep(v);
      b.innerHTML = cls === 'nb' ? ic(icono, 22) + '<span>' + texto + '</span>' : texto;
      return b;
    };
    const ent = boton('entregas', 'case', 'Entregas'), din = boton('dinero', 'bag', 'Mi dinero');
    if (cls !== 'nb') { at.prepend(ent, din); return; }
    q('pub') ? q('pub').after(ent) : at.prepend(ent);
    q('chat') ? q('chat').after(din) : at.appendChild(din);
    const p = q('profile')?.querySelector('span'); if (p) p.textContent = 'Mi perfil';
  }
  function marcarRep() {
    if (!S.me) return cerrarRep();
    if (!repVista) return;
    const v = repVista === 'dinero' ? 'dinero' : 'entregas';
    document.querySelectorAll('#nav .nb, #nav .nlk').forEach(b => b.classList.toggle('on', b.dataset.rep === v));
  }
  function cerrarRep() {
    if (repEl) { document.querySelector('#m').style.visibility = ''; document.documentElement.style.overflow = ''; }
    repVista = null; repEl?.remove(); repEl = null;
    document.querySelectorAll('[data-rep]').forEach(b => b.classList.remove('on'));
  }
  function abrirRep(v) {
    if (box?.open) box.close();
    ov(); repVista = v;
    if (!repEl) {
      repEl = document.createElement('div');
      const nav = document.querySelector('#nav'), movil = nav.querySelector('.nbtm')?.offsetParent;
      repEl.style.cssText = `position:fixed;left:0;right:0;top:${movil ? 0 : nav.offsetHeight}px;bottom:${movil ? nav.offsetHeight : 0}px;z-index:30;overflow:auto;background:#f4f6f4;color:#0a0a0a`;
      document.body.appendChild(repEl);
      // Con el teclado del celular abierto: tapar la página de atrás y dejar el campo a la vista.
      const el = repEl, abajo = el.style.bottom;
      const teclado = on => { el.style.bottom = on ? '0' : abajo; el.style.boxShadow = on ? '0 0 0 100vmax #f4f6f4' : ''; if (el.lastElementChild) el.lastElementChild.style.paddingBottom = on ? '60vh' : '16px'; };
      el.addEventListener('focusin', ev => { if (!movil || !ev.target.matches('input:not([type=checkbox])')) return; teclado(true); setTimeout(() => ev.target.scrollIntoView({ block: 'center' }), 300); });
      el.addEventListener('focusout', () => setTimeout(() => { if (!el.contains(document.activeElement) || !document.activeElement.matches('input')) teclado(false); }, 250));
    }
    repEl.style.overscrollBehavior = 'contain';
    const atras = document.querySelector('#m'); atras.style.visibility = 'hidden'; document.documentElement.style.overflow = 'hidden';
    repEl.innerHTML = ''; marcarRep(); run(pintarRep);
  }
  const volver = async () => { if (!repVista) return courier(); if (box?.open) box.close(); await pintarRep(); };

  const CAJA = 'background:#fff;border:1px solid #e2e8e4;border-radius:14px;padding:14px';
  const boton = (t, attr, lleno = true) => `<button ${attr} style="min-height:48px;width:100%;border-radius:12px;border:1px solid #0a7d3c;background:${lleno ? '#0a7d3c' : '#fff'};color:${lleno ? '#fff' : '#064d27'};font:700 15px Inter,sans-serif">${t}</button>`;
  const caja = (t, extra = '') => `<div style="${CAJA};font-size:14px;line-height:1.6;${extra}">${t}</div>`;
  const sub = t => `<h2 style="font-size:16px;margin:4px 0 0">${t}</h2>`;
  const fila = (a, b, c = '') => `<div style="${CAJA};display:flex;gap:12px;align-items:center"><div style="width:52px;height:52px;border-radius:10px;background:#e6f4ec;flex:none"></div><div style="flex:1"><b style="font-size:15px">${a}</b><div style="font-size:13px;color:#5f6b64;margin-top:3px">${b}</div></div><span style="font-size:12px;font-weight:700;color:#0a7d3c">${c}</span></div>`;
  const campo = (id, t, ph) => `<label style="font-size:13px;font-weight:700;display:flex;flex-direction:column;gap:6px;color:#0a0a0a">${t}<input id="${id}" inputmode="numeric" placeholder="${ph}" style="height:46px;border:1px solid #e2e8e4;border-radius:12px;padding:0 12px;font:16px Inter,sans-serif;background:#fff;color:#0a0a0a"></label>`;

  async function pintarRep() {
    const v = repVista, el = repEl;
    const d = await DB.call('dl.courier');
    const cuentas = v === 'dinero' ? await DB.call('dl.accounts') : null;
    if (repVista !== v || repEl !== el) return;
    const curso = d.mine.find(o => STEPS[o.status]);
    let titulo = 'Entregas', h = '';
    if (v === 'entregas') {
      h = caja(`<label style="min-height:44px;display:flex;justify-content:space-between;align-items:center"><b>Estoy activo</b><input type="checkbox" data-on${d.active ? ' checked' : ''} style="width:24px;height:24px"></label>`)
        + (curso ? boton(`Ver entregas en curso (${d.mine.filter(o => STEPS[o.status]).length})`, 'data-curso') : '') + sub('Pedidos listos para recoger')
        + (d.free.map(o => caja(`<b>${e(o.biz)}</b><br>Entrega en: ${e(o.barrio)}<br>Cobras: ${$(+o.subtotal + +o.fee)} · Ganas: <b style="color:#0a7d3c">${$(o.fee)}</b><div style="margin-top:8px">${boton('Aceptar entrega', `data-take="${o.id}"`)}</div>`)).join('') || caja('No hay pedidos listos.'));
    } else if (v === 'curso') {
      titulo = 'Entregas en curso';
      h = d.mine.filter(o => STEPS[o.status]).map(o => {
        const paso = { asignado: 0, recogido: 1, 'en camino': 2 }[o.status], adv = (t, to, lleno = true) => boton(t, `data-adv="${to}" data-id="${o.id}"`, lleno);
        const no = `<button data-adv="no entregado" data-id="${o.id}" class="btn dlno">No pude entregar</button>`;
        return caja(`<b style="font-size:17px">${e(o.client)}</b><br>Pedido #${o.id} · ${e(o.biz)}<br>${o.items.map(i => i.qty + ' × ' + e(i.title)).join(', ')}<br>${e(o.barrio)} · ${e(o.ref)}<br>Cobras: <b>${$(+o.subtotal + +o.fee)}</b>`
          + '<div style="display:flex;flex-direction:column;gap:10px;margin-top:12px">' + (o.lat ? boton('Abrir mapa', `data-mapa="${o.id}"`, false) : '')
          + (paso === 0 ? campo('rep_code_' + o.id, `Código de recogida (pídelo a ${e(o.biz)})`, '4 dígitos') + adv('Recogí el pedido', 'recogido')
            : paso === 1 ? adv('Voy en camino', 'en camino') + no
            : campo('rep_code_' + o.id, `Código de entrega (pídelo a ${e(o.client)})`, '4 dígitos') + campo('rep_amount_' + o.id, 'Dinero cobrado', $(+o.subtotal + +o.fee)) + adv('Entregado y cobrado', 'entregado') + no) + '</div>');
      }).join('') || caja('No tienes entregas en curso.');
    } else {
      titulo = 'Mi dinero';
      const dato = (n, t) => `<div style="${CAJA};flex:1"><b style="font-size:24px">${$(n)}</b><div style="font-size:13px;color:#5f6b64">${t}</div></div>`;
      const debo = cuentas.list.filter(r => +r.courier === +d.me && +r.owed > 0);
      const hechas = d.mine.filter(o => o.status === 'entregado');
      h = `<div style="display:flex;gap:10px">${dato(d.won.today, 'Ganado hoy')}${dato(d.won.total, 'Ganado en total')}</div>` + sub('Por entregar a los negocios')
        + (debo.map(r => fila(e(r.bname), `Debes ${$(+r.owed)} · tope ${$(cuentas.cap)}`, r.late ? 'Atrasado' : '')).join('') || caja('No debes dinero.'))
        + (debo.length ? boton('Rendir dinero', 'data-rendir') : '') + sub('Historial de entregas')
        + (hechas.map(o => fila(`Pedido #${o.id}`, `${e(o.biz)} · ${e(String(o.created_at).slice(0, 10))}`, $(o.fee))).join('') || caja('Aún no hay entregas.'));
    }
    const escrito = [...el.querySelectorAll('input[id]')].map(i => [i.id, i.value]);
    el.innerHTML = `<div style="background:#064d27;color:#fff;padding:20px"><h1 style="margin:0;font-size:22px">${titulo}</h1></div><div style="padding:16px;display:flex;flex-direction:column;gap:12px;max-width:560px;margin:0 auto">${h}</div>`;
    escrito.forEach(([id, val]) => { const i = el.querySelector('#' + id); if (i) i.value = val; });
    el.querySelector('[data-on]')?.addEventListener('change', ev => run(async () => { await DB.call('dl.active', { on: ev.target.checked }); await pintarRep(); }));
    el.querySelector('[data-curso]')?.addEventListener('click', () => { repVista = 'curso'; run(pintarRep); });
    el.querySelectorAll('[data-take]').forEach(b => b.onclick = () => run(() => take(+b.dataset.take)));
    el.querySelectorAll('[data-mapa]').forEach(b => b.onclick = () => { const o = d.mine.find(x => +x.id === +b.dataset.mapa); window.open(`https://maps.google.com/?q=${+o.lat},${+o.lng}`, '_blank', 'noopener'); });
    el.querySelector('[data-rendir]')?.addEventListener('click', () => toast('Entrega el efectivo al negocio. Él confirma que lo recibió.'));
    el.querySelectorAll('[data-adv]').forEach(b => b.onclick = () => run(async () => {
      const to = b.dataset.adv, data = { id: +b.dataset.id, status: to };
      if (to === 'recogido' || to === 'entregado') data.code = el.querySelector('#rep_code_' + data.id).value.trim();
      if (to === 'entregado') data.amount = +el.querySelector('#rep_amount_' + data.id).value.replace(/\D/g, '');
      if (to === 'no entregado') { data.reason = prompt('Motivo'); if (data.reason === null) return; }
      await DB.call('dl.advance', data);
      if ((to === 'entregado' || to === 'no entregado') && d.mine.filter(o => STEPS[o.status]).length < 2) repVista = 'entregas';
      await pintarRep();
    }));
  }

  // Perfil del negocio: muestra su catálogo y permite pedir.
  const pvR0 = window.pvR;
  window.pvR = function (id) { const r = pvR0.apply(this, arguments); run(() => catalogoPerfil(id)); return r; };
  async function catalogoPerfil(id) {
    const c = await DB.call('dl.profile', { biz: +id });
    const at = document.querySelector('#ov .pvc');
    if (!c || !c.items.length || S.pvId !== id || !at || at.querySelector('[data-catp]')) return;
    const el = document.createElement('div'); el.dataset.catp = '1';
    el.innerHTML = '<h2 style="margin:18px 0 10px">Catálogo</h2>' + busca(c.items.length) + (c.direct ? '<div class="dlcat">' + c.items.map(p => `<button type="button" class="dlitem dltap"${c.orders && !(S.me && String(S.me.id) === id) ? ` data-pedir-neg="${p.id}"` : ''}>${p.photo ? `<img src="${e(p.photo)}" alt="">` : '<span class="dlnoph">Sin foto</span>'}<b>${e(p.title)}</b><strong>${$(p.price)}</strong>${p.stock === 0 ? '<small>Agotado</small>' : ''}</button>`).join('') + '</div>' : '') + (c.direct ? [] : c.items).map(p => `<div class="box">${ph(p)} <b>${e(p.title)}</b> · ${$(p.price)}<br><small>${e(p.desc)}</small>${S.me && String(S.me.id) === id || !c.orders ? '' : `<button type="button" class="btn dlok dluno" data-pedir-neg="${p.id}">Hacer pedido</button>`}</div>`).join('')
      + (S.me && String(S.me.id) === id ? '' : c.orders ? '' : '<p>Este negocio aún no recibe pedidos.</p>');
    el.querySelectorAll('[data-pedir-neg]').forEach(b => b.onclick = () => run(async () => {
      if (!S.me) return needAcc();
      const m = await DB.call('dl.menu', { biz: +id });
      if (!m) throw new Error('Este negocio ya no recibe pedidos');
      ov(); cart(m, b.dataset.pedirNeg);
    }));
    at.prepend(el);
  }

  const route0 = window.nfRoute;
  window.nfRoute = function (d) {
    route0.apply(this, arguments);
    if (d && d.dl && S.me && (!d.to || d.to === S.me.id)) d.rep ? abrirRep('entregas') : run(orders);
  };
})();