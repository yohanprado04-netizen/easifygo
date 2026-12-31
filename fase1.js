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

  // E3: la pregunta de catálogo y repartidor/entrega vive ahora en fase0.js solo si la empresa activa «Catálogo de productos».
  const val0 = window.actVal;
  window.actVal = function (p) { const r = val0.apply(this, arguments); if (r && p === 'a' && r.biz) r.sinRep = r.biz.deliveryMode !== 'courier'; return r; };

  // Registro: «Empresa o negocio» y «Repartidor» con sus datos.
  ACT.empresa[0] = 'Empresa o negocio';
  const pick0 = window.actPick, set0 = window.actSet, emp1 = window.actEmp, val1 = window.actVal;
  let repPend = null;
  window.actPick = function (p) {
    const h = pick0.apply(this, arguments);
    if (p !== 'a') return h;
    const on = S.rt === 'repartidor', base = on ? h.replace(/data-v="\w+"/, 'data-v="repartidor"').replace(/aria-checked="true" class="on"/, 'aria-checked="false" class=""') : h;
    return base.replace(/<\/div>$/, `<button type="button" role="radio" aria-checked="${on}" class="${on ? 'on' : ''}" data-k="repartidor" data-onclick="actSet('a','repartidor')">${ic('case', 20)}<span><b>Repartidor</b><small>Lleva pedidos de los negocios y gana por cada domicilio.</small></span></button></div>`);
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

  // Etiqueta de ciudad de origen del negocio (esquina superior derecha) y estado de inventario del producto.
  const townBadge = (t, cls = '') => t ? `<span class="dltown${cls ? ' ' + cls : ''}" title="Negocio creado en ${e(t)}">${ic('pin', 12)}<span>${e(t)}</span></span>` : '';
  const stockInfo = p => p.available === false ? '<small class="dltag agot">No disponible</small>'
    : p.bajo ? '<small class="dltag bajo">Bajo pedido</small>'
    : p.stock === 0 ? '<small class="dltag agot">Agotado</small>'
    : p.stock != null ? `<small class="dlstk">Disponibles: ${p.stock}</small>` : '';
  const itemQ = p => e([p.title, p.desc, p.section, p.bajo ? 'bajo pedido' : ''].filter(Boolean).join(' '));

  // Negocio sin repartidor: productos de dos en dos, detalle al tocar, pedido en efectivo.
  function directo(m, elegido) {
    const clave = m.listing ? 'v' + m.listing : m.biz; const qty = carritos[clave] || (carritos[clave] = {}); let barrio = '', pedido = false, metodo = 'cash';
    const tope = p => p.bajo ? 20 : Math.min(20, p.stock ?? 20);
    const detalle = p => {
      let n = qty[p.id] || 1;
      const fotos = (p.photos || []).map(u => `<button type="button" class="dlph" data-ph="${e(JSON.stringify(p.photos))}" aria-label="Ver fotos"><img src="${e(u)}" alt=""></button>`).join('');
      show(e(p.title), `<div class="dlfila">${fotos}</div>${p.before ? `<s>${$(p.before)}</s>` : ''}<h3 class="dlh">${$(p.price)}${p.off ? ` · -${p.off}%` : ''}</h3>${p.bajo ? '<p><span class="dltag bajo">Bajo pedido</span> Se prepara cuando lo pides.</p>' : p.stock != null && p.stock > 0 ? `<p class="dlstk">Disponibles: <b>${p.stock}</b></p>` : ''}${p.desc ? `<p>${e(p.desc)}</p>` : ''}`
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
        + `<fieldset class="dlmodo"><legend>¿Cómo vas a pagar?</legend><label><input type="radio" name="dl_pago" value="cash"${metodo === 'cash' ? ' checked' : ''}> Efectivo</label>${m.transfer ? `<label><input type="radio" name="dl_pago" value="transfer"${metodo === 'transfer' ? ' checked' : ''}> Transferencia</label><p class="dlhint">${AVISO_PAGO}</p>${bloquePago(m.payInfo, metodo === 'transfer')}` : ''}</fieldset>` + err
        + `<div class="dlbar"><div data-sum><b>Total</b><b>${$(total)}</b></div><button class="btn dlok" data-go${m.open ? '' : ' disabled'}>Enviar pedido</button></div>`);
      else show(e(m.name), (m.town ? `<div class="dlsubhead">${townBadge(m.town, 'inline')}</div>` : '') + cerrado + busca(m.items)
        + '<div class="dlcat">' + m.items.map(p => `<button type="button" class="dlitem dltap" data-citem data-sec="${e(p.section || '')}" data-q="${itemQ(p)}" data-it="${p.id}">${p.photo ? `<img src="${e(p.photo)}" alt="">` : '<span class="dlnoph">Sin foto</span>'}<b>${e(p.title)}</b>${p.before ? `<s>${$(p.before)}</s>` : ''}<strong>${$(p.price)}${p.off ? ` · -${p.off}%` : ''}</strong>${stockInfo(p)}${qty[p.id] ? `<small class="dlinbag">${qty[p.id]} en tu pedido</small>` : ''}</button>`).join('') + '</div>'
        + (sel.length ? `<div class="dlbar"><button type="button" class="btn dlok" data-ver>Ver pedido (${sel.reduce((t, p) => t + qty[p.id], 0)}) · ${$(total)}</button></div>` : ''));
      const ir = x => { pedido = x; lista(); box.scrollTop = 0; };
      box.querySelector('[data-ver]')?.addEventListener('click', () => ir(true));
      box.querySelector('[data-more]')?.addEventListener('click', () => ir(false));
      if (pedido) box.querySelector('[data-atras]').onclick = () => ir(false);
      else if (m.listing) box.querySelector('[data-atras]').onclick = () => box.close();
      box.querySelectorAll('[data-it]').forEach(b => b.onclick = () => detalle(m.items.find(p => String(p.id) === b.dataset.it)));
      box.querySelectorAll('[data-q]:not([data-citem])').forEach(b => b.onclick = () => { delete qty[b.dataset.q]; lista(); });
      box.oninput = ev => { if (ev.target.id === 'dl_barrio') barrio = ev.target.value; if (ev.target.name === 'dl_pago') metodo = ev.target.value; };
      box.querySelector('[data-go]')?.addEventListener('click', safe(async () => {
        const btn = box.querySelector('[data-go]'); btn.disabled = true;
        try { await DB.call('dl.order', { biz: m.biz, listing: m.listing, barrio: v('barrio'), ref: '', qty, method: metodo }); } finally { btn.disabled = false; }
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

  // Buscador de los catálogos: filtra por nombre, descripción o sección (y píldoras de sección cuando hay muchas), sin importar tildes.
  const llano = t => String(t == null ? '' : t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function busca(listOrN) {
    const arr = Array.isArray(listOrN) ? listOrN : null;
    const n = arr ? arr.length : +listOrN || 0;
    if (!n) return '';
    const secs = arr ? [...new Set(arr.map(p => (p.section || '').trim()).filter(Boolean))] : [];
    return `<div class="dlbwrap" data-bwrap><label class="sq dlbusca-box">${ic('search', 18)}<input type="search" class="dlbusca" data-busca placeholder="Buscar producto o sección en el catálogo…" aria-label="Buscar en el catálogo" autocomplete="off"><small class="dlbcnt" data-bcnt>${n}</small></label>`
      + (secs.length > 1 ? `<div class="dlsecs" data-bsecs><button type="button" class="on" data-bsec="">Todos (${n})</button>${secs.map(s => `<button type="button" data-bsec="${e(s)}">${e(s)}</button>`).join('')}</div>` : '')
      + '</div><p class="dlnada" data-nada hidden>No encontramos productos con esa búsqueda.</p>';
  }
  function filtrarCatalogo(root) {
    if (!root) return;
    const inpEl = root.querySelector('[data-busca]');
    const q = llano(inpEl ? inpEl.value.trim() : '');
    const words = q ? q.split(/\s+/).filter(Boolean) : [];
    const secBtn = root.querySelector('[data-bsec].on');
    const sec = secBtn ? (secBtn.dataset.bsec || '') : '';
    const items = [...root.querySelectorAll('[data-citem]')];
    let vis = 0;
    items.forEach(x => {
      const hay = llano((x.dataset.q || x.textContent) + ' ' + (x.dataset.sec || ''));
      const okSec = !sec || (x.dataset.sec || '') === sec;
      const okQ = !words.length || words.every(w => hay.includes(w));
      x.hidden = !(okSec && okQ);
      if (!x.hidden) vis++;
    });
    root.querySelectorAll('h3[data-sec]').forEach(h => { h.hidden = !items.some(x => !x.hidden && x.dataset.sec === h.dataset.sec); });
    const nada = root.querySelector('[data-nada]'); if (nada) nada.hidden = items.length === 0 || vis > 0;
    const cnt = root.querySelector('[data-bcnt]'); if (cnt) cnt.textContent = (words.length || sec) ? `${vis} de ${items.length}` : String(items.length);
  }
  document.addEventListener('input', ev => {
    if (!ev.target.matches('[data-busca]')) return;
    filtrarCatalogo(ev.target.closest('[data-catp], dialog'));
  });
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-bsec]'); if (!b) return;
    const root = b.closest('[data-catp], dialog'); if (!root) return;
    root.querySelectorAll('[data-bsec]').forEach(x => x.classList.toggle('on', x === b));
    filtrarCatalogo(root);
  });

  const AVISO_PAGO = 'Cuando el negocio confirme tu pedido verás sus datos, pagas y subes la captura del comprobante.';
  const carritos = {};   // lo que la persona va agregando en cada negocio
  function cart(m, elegido) {
    if (m.direct) return directo(m, elegido);
    let pos = {};
    const tope = p => p.bajo ? 20 : Math.min(20, p.stock ?? 20);
    const card = p => {
      const sec = p.section || 'Productos', mx = tope(p);
      return `<article class="dlprod" data-citem data-sec="${e(sec)}" data-q="${itemQ(p)}">${ph(p) || '<div class="dlph dlnoph">Sin foto</div>'}<div class="dlinfo"><b>${e(p.title)}</b>${p.desc ? `<small>${e(p.desc)}</small>` : ''}${stockInfo(p)}<div class="dlbuy"><strong>${$(p.price)}</strong>${mx > 0 ? `<div class="dlqty"><button type="button" data-step="-1" aria-label="Quitar ${e(p.title)}">−</button><input data-p="${p.id}" data-price="${p.price}" data-max="${mx}" value="0" readonly aria-label="Cantidad de ${e(p.title)}"><button type="button" data-step="1" aria-label="Agregar ${e(p.title)}">+</button></div>` : ''}</div></div></article>`;
    };
    const secs = [...new Set(m.items.map(p => p.section || 'Productos'))];
    show(e(m.name), (m.town ? `<div class="dlsubhead">${townBadge(m.town, 'inline')}</div>` : '')
      + (m.open ? '' : `<p class="dlaviso">Cerrado ahora. Atiende de ${e(m.from)} a ${e(m.to)}.</p>`)
      + busca(m.items) + secs.map(x => `<h3 class="dlh" data-sec="${e(x)}">${e(x)}</h3>` + m.items.filter(p => (p.section || 'Productos') === x).map(card).join('')).join('')
      + '<div class="dlentrega"><button type="button" class="btn dlok dlmas" data-more>+ Agregar más productos</button>'
      + (m.pickup ? '<h3 class="dlh">¿Cómo lo quieres recibir?</h3><label><input type="radio" name="dl_modo" value="dom" checked> A domicilio</label><label><input type="radio" name="dl_modo" value="rec"> Yo lo recojo (sin costo de domicilio)</label>'
        + `<div data-recbox hidden><p class="dlhint">Te avisamos cuando esté listo.${m.pickupAt ? ' Lo recoges en: ' + e(m.pickupAt) + '.' : ''}</p></div>` : '')
      + '<div data-dombox><h3 class="dlh">¿Dónde te lo entregamos?</h3>'
      + (m.turno ? `<small>Tarifa de ${m.turno} (de 6:00 a. m. a 6:00 p. m. el domicilio cuesta $2.000 menos).</small>` : '')
      + `<label>Barrio<select class="in" id="dl_barrio">${m.zones.map(z => `<option value="${e(z.name)}" data-fee="${z.fee}">${e(z.name)} (${$(z.fee)})</option>`).join('')}<option value="" data-otro data-fee="0">Mi barrio no está en la lista</option></select></label><div data-otrobox hidden>${inp('otro', 'Escribe tu barrio')}<p class="dlhint">El negocio te envía el precio del domicilio y tú confirmas.</p></div>`
      + inp('ref', 'Referencia (ej. frente a la tienda X)')
      + '<button type="button" class="btn b4" data-geo>Usar mi ubicación</button><p class="dlhint">Toca el mapa o arrastra el pin hasta tu puerta.</p><div data-map class="dlmap"></div></div></div>'
      + (m.transfer ? '<fieldset class="dlmodo"><legend>¿Cómo vas a pagar?</legend><label><input type="radio" name="dl_pago" value="cash" checked> Efectivo</label><label><input type="radio" name="dl_pago" value="transfer"> Transferencia</label>' + bloquePago(m.payInfo, false) + '</fieldset>' : '')
      + `<div class="dlbar dlfin"><div data-sum aria-live="polite"></div>${m.min ? `<small data-min>Pedido mínimo: ${$(m.min)}</small>` : ''}${err}<button class="btn dlok" data-go disabled>Enviar pedido</button><small data-pago>Pagas en efectivo al recibir.</small></div><div class="dlbar dlver"><button type="button" class="btn dlok" data-ver></button></div>`);
    box.scrollTop = 0;
    const qs = () => [...box.querySelectorAll('[data-p]')];
    const guardado = carritos[m.biz] || {};
    if (elegido && !guardado[elegido]) guardado[elegido] = 1;
    qs().forEach(i => { i.value = Math.min(+i.dataset.max || 20, guardado[i.dataset.p] || 0); });
    const esOtro = () => box.querySelector('#dl_barrio').selectedOptions[0].hasAttribute('data-otro');
    const recoge = () => !!box.querySelector('[name=dl_modo][value=rec]:checked');
    const porTransfer = () => !!box.querySelector('[name=dl_pago][value=transfer]:checked');
    const sum = () => {
      const rec = recoge(), otro = !rec && esOtro(); box.querySelector('[data-otrobox]').hidden = !otro;
      box.querySelector('[data-dombox]').hidden = rec;
      const rb = box.querySelector('[data-recbox]'); if (rb) rb.hidden = !rec;
      box.querySelector('[data-pago]').textContent = porTransfer() ? AVISO_PAGO : rec ? 'Pagas en efectivo al recoger.' : 'Pagas en efectivo al recibir.';
      if (!rec && map) setTimeout(() => map.invalidateSize(), 50);
      carritos[m.biz] = Object.fromEntries(qs().map(i => [i.dataset.p, +i.value]));
      box.querySelector('[data-go]').textContent = otro ? 'Pedir precio del domicilio' : 'Enviar pedido';
      const s = qs().reduce((t, i) => t + i.dataset.price * +i.value, 0), n = qs().reduce((t, i) => t + +i.value, 0), f = rec ? 0 : +box.querySelector('#dl_barrio').selectedOptions[0].dataset.fee;
      box.querySelector('[data-sum]').innerHTML = n ? `<span>Productos (${n})</span><span>${$(s)}</span><span>Domicilio</span><span>${rec ? 'Lo recoges tú' : otro ? 'Por confirmar' : $(f)}</span><b>Total</b><b>${otro ? $(s) + ' + domicilio' : $(s + f)}</b>` : '';
      const ver = box.querySelector('[data-ver]'); ver.disabled = !n; ver.textContent = n ? `Confirmar selección (${n}) · ${$(s)}` : 'Elige tus productos';
      box.querySelector('[data-go]').disabled = !m.open || !n || s < m.min;
      qs().forEach(i => i.closest('.dlprod').classList.toggle('on', +i.value > 0));
    };
    let map, pin;
    box.oninput = sum; sum();
    const paso = p => {
      box.dataset.paso = p;
      const q = box.querySelector('[data-busca]');
      if (q) {
        q.value = '';
        box.querySelectorAll('[data-bsec]').forEach((x, idx) => x.classList.toggle('on', idx === 0));
        filtrarCatalogo(box);
      }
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
    box.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { const i = b.parentNode.querySelector('input'), mx = +i.dataset.max || 20; i.value = Math.min(mx, Math.max(0, +i.value + +b.dataset.step)); sum(); if (box.dataset.paso === 'pedido' && !qs().some(x => +x.value)) { antes = null; paso('elegir'); } });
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
      const qty = Object.fromEntries(qs().map(i => [i.dataset.p, +i.value])), method = porTransfer() ? 'transfer' : 'cash';
      try { await DB.call('dl.order', recoge() ? { biz: m.biz, pickup: true, qty, method } : Object.assign({ biz: m.biz, barrio: esOtro() ? v('otro') : v('barrio'), otro: esOtro(), ref: v('ref'), qty, method }, pos)); }
      finally { btn.disabled = false; }
      delete carritos[m.biz]; box.oninput = null; await orders();
    });
  }

  const RECOGE = 'Recoge en el negocio';   // igual que DL_RECOGE en handlers_6.php
  const NEXT = { creado: ['aceptado', 'rechazado'], aceptado: ['preparando', 'listo', 'cancelado'], preparando: ['listo', 'cancelado'] };
  const LABEL = { aceptado: 'Confirmar', rechazado: 'Rechazar', preparando: 'Preparando', listo: 'Listo para recoger', cancelado: 'Cancelar', entregado: 'Marcar entregado' };

  /* ---- Ubicación en tiempo real (negocio ⇄ repartidor y cliente «Yo lo recojo») ---- */
  function obtenerGpsActual(timeoutMs = 4200) {
    return new Promise(ok => {
      if (!navigator.geolocation) return ok(null);
      let done = false;
      const end = val => { if (!done) { done = true; ok(val); } };
      const t = setTimeout(() => end(null), timeoutMs + 250);
      navigator.geolocation.getCurrentPosition(
        p => { clearTimeout(t); end({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }); },
        () => { clearTimeout(t); end(null); },
        { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 10000 }
      );
    });
  }
  function distMetros(la1, ln1, la2, ln2) {
    if ([la1, ln1, la2, ln2].some(x => x == null || !Number.isFinite(+x))) return null;
    const R = 6371000, rad = Math.PI / 180, dLa = (la2 - la1) * rad, dLn = (ln2 - ln1) * rad;
    const a = Math.sin(dLa / 2) ** 2 + Math.cos(la1 * rad) * Math.cos(la2 * rad) * Math.sin(dLn / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  const fmtDist = m => m == null ? '' : (m < 1000 ? `${Math.max(5, Math.round(m))} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`);

  let bizWatchId = null, bizLastPush = 0, bizLastCoords = null;
  function stopBizLiveGps() {
    if (bizWatchId != null && navigator.geolocation) {
      try { navigator.geolocation.clearWatch(bizWatchId); } catch (_) {}
    }
    bizWatchId = null; bizLastCoords = null;
  }
  function syncBizLiveGps(list) {
    if (!S.me || role !== 'biz' || !navigator.geolocation) return stopBizLiveGps();
    const activePickup = Array.isArray(list) && list.some(o => !o.mine && (o.status === 'listo' || o.status === 'asignado'));
    if (!activePickup) return stopBizLiveGps();
    if (bizWatchId != null) return;
    bizWatchId = navigator.geolocation.watchPosition(p => {
      if (!S.me || role !== 'biz') return stopBizLiveGps();
      const lat = +p.coords.latitude.toFixed(6), lng = +p.coords.longitude.toFixed(6), now = Date.now();
      const moved = bizLastCoords ? (distMetros(bizLastCoords.lat, bizLastCoords.lng, lat, lng) || 0) : 999;
      if (now - bizLastPush < 6500 && moved < 12) return;
      bizLastPush = now; bizLastCoords = { lat, lng };
      DB.call('dl.bizLoc', { lat, lng, live: true }).catch(() => {});
    }, () => {}, { enableHighAccuracy: true, maximumAge: 6000, timeout: 12000 });
  }

  let vistosListo = new Set(), vistosListoFor = null, fastOrderTimer = null;
  function checkAutoPopupListo(list) {
    if (!S.me || !Array.isArray(list)) return;
    const uid = String(S.me.id);
    const readyMine = list.filter(o => o.mine && o.barrio === RECOGE && o.status === 'listo');
    if (vistosListoFor !== uid) {
      vistosListoFor = uid;
      vistosListo = new Set(readyMine.map(o => +o.id));
      return;
    }
    for (const o of readyMine) {
      const oid = +o.id;
      if (!vistosListo.has(oid)) {
        vistosListo.add(oid);
        abrirMapaNegocio(oid, o.bizLoc || null, 'cliente');
      }
    }
  }
  function syncFastOrderPulse(list) {
    const hasLive = S.me && Array.isArray(list) && list.some(o => ['creado', 'aceptado', 'preparando', 'listo', 'asignado', 'recogido', 'en camino'].includes(o.status));
    if (!hasLive) {
      if (fastOrderTimer) { clearInterval(fastOrderTimer); fastOrderTimer = null; }
      return;
    }
    if (!fastOrderTimer) {
      fastOrderTimer = setInterval(() => {
        if (!S.me) { clearInterval(fastOrderTimer); fastOrderTimer = null; stopBizLiveGps(); return; }
        if (!document.hidden && typeof window.egPulse === 'function') window.egPulse(true);
      }, 4500);
    }
  }

  let mapDlg = null, mapCleanup = null;
  function abrirMapaNegocio(orderId, initialBizLoc = null, modo = 'repartidor') {
    const oid = +orderId || 0;
    if (mapCleanup) { mapCleanup(); mapCleanup = null; }
    if (!mapDlg) {
      mapDlg = document.createElement('dialog');
      mapDlg.className = 'dlmap-dlg';
      document.body.appendChild(mapDlg);
      mapDlg.addEventListener('close', () => { if (mapCleanup) { mapCleanup(); mapCleanup = null; } });
    } else if (mapDlg.open) {
      mapDlg.close();   // re-apila encima de cualquier otro <dialog> abierto
    }

    let curBiz = initialBizLoc || null, curPeer = null, myPos = null;
    let map = null, bizMarker = null, peerMarker = null, fitted = false, alive = true, pollTimer = null, geoWatch = null;

    const ttl = modo === 'repartidor' ? 'Ubicación del negocio para recoger'
      : modo === 'cliente' ? '¡Tu pedido está listo para recoger!'
      : 'Ubicación del pedido en tiempo real';
    const gmapsFallback = b => b && b.mapUrl ? b.mapUrl
      : (b && b.lat != null && b.lng != null ? `https://www.google.com/maps/dir/?api=1&destination=${+b.lat},${+b.lng}` : 'https://www.google.com/maps');

    mapDlg.innerHTML = `<div class="dlmap-card">
      <div class="dlmap-top">
        <span class="dllive-pill" data-live-pill><i class="dllive-dot"></i><span data-live-lbl>Ubicación en tiempo real</span></span>
        <button type="button" class="dlmap-x" data-close-map aria-label="Cerrar">✕</button>
      </div>
      <h3 class="dlmap-ttl">${e(ttl)}</h3>
      <div class="dlmap-info">
        <b data-bname>${e((curBiz && curBiz.name) || 'Cargando ubicación del negocio…')}</b>
        <span data-bat>${e([curBiz && curBiz.at, curBiz && curBiz.town].filter(Boolean).join(' · '))}</span>
        <small data-bdist>Conectando GPS en tiempo real…</small>
      </div>
      <div class="dlmap dllivemap" data-livemap></div>
      <div class="dlmap-actions">
        <a class="btn dlok" data-gmaps target="_blank" rel="noopener" href="${e(gmapsFallback(curBiz))}">🗺️ Abrir ubicación en Google Maps</a>
        <button type="button" class="btn b4" data-center-map>Centrar mapa</button>
        <button type="button" class="btn b4" data-close-map>Cerrar</button>
      </div>
    </div>`;
    mapDlg.showModal();

    const q = sel => mapDlg.querySelector(sel);
    mapDlg.querySelectorAll('[data-close-map]').forEach(b => b.onclick = () => mapDlg.close());
    mapDlg.onclick = ev => { if (ev.target === mapDlg) mapDlg.close(); };

    const makeIcon = (cls, lbl) => L2.divIcon({
      className: 'dlpin-wrap',
      html: `<div class="dlpin ${cls}"><i></i><span>${e(lbl)}</span></div>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });

    const fitMarkers = (force = false) => {
      if (!map) return;
      const pts = [];
      if (bizMarker) pts.push(bizMarker.getLatLng());
      if (peerMarker) pts.push(peerMarker.getLatLng());
      if (pts.length >= 2 && (!fitted || force)) {
        fitted = true;
        map.fitBounds(L2.latLngBounds(pts), { padding: [36, 36], maxZoom: 17 });
      } else if (pts.length === 1 && (!fitted || force)) {
        fitted = true;
        map.setView(pts[0], curBiz && curBiz.hasCoords ? 16 : 14);
      }
    };
    q('[data-center-map]').onclick = () => fitMarkers(true);

    const paintState = () => {
      if (!alive || !mapDlg.open) return;
      if (curBiz) {
        q('[data-bname]').textContent = curBiz.name || 'Negocio';
        const dir = [curBiz.at || curBiz.barrio, curBiz.town].filter(Boolean).join(' · ');
        q('[data-bat]').textContent = dir || 'Punto de recogida en el mapa';
        const gm = q('[data-gmaps]');
        gm.href = gmapsFallback(curBiz);
        const pill = q('[data-live-pill]'), lbl = q('[data-live-lbl]');
        if (curBiz.live) {
          pill.classList.remove('pin');
          lbl.textContent = 'GPS en tiempo real';
        } else if (curBiz.hasCoords) {
          pill.classList.remove('pin');
          lbl.textContent = 'Ubicación del negocio';
        } else {
          pill.classList.add('pin');
          lbl.textContent = 'Dirección del negocio';
        }
      }

      const refOther = modo === 'negocio' ? curPeer : myPos;
      let subTxt = '';
      if (curBiz && curBiz.hasCoords && refOther && refOther.lat != null) {
        const d = distMetros(curBiz.lat, curBiz.lng, refOther.lat, refOther.lng);
        const who = modo === 'negocio'
          ? (curPeer && curPeer.actor === 'courier' ? 'Repartidor a ' : 'Cliente a ')
          : 'Estás a ';
        subTxt = `${who}${fmtDist(d)} · Actualizando en tiempo real`;
      } else if (curBiz && curBiz.hasCoords) {
        subTxt = curBiz.live ? 'Señal GPS del negocio activa en vivo' : 'Ubicación exacta del punto de recogida';
      } else if (curBiz) {
        subTxt = 'Toca «Abrir ubicación en Google Maps» para navegar a la dirección';
      } else {
        subTxt = 'Sincronizando ubicación en tiempo real…';
      }
      q('[data-bdist]').textContent = subTxt;

      if (map && L2) {
        if (curBiz && (curBiz.hasCoords || curBiz.townLat != null)) {
          const bla = curBiz.hasCoords ? +curBiz.lat : +(curBiz.townLat || 5.692);
          const bln = curBiz.hasCoords ? +curBiz.lng : +(curBiz.townLng || -76.658);
          const bLbl = curBiz.hasCoords ? (curBiz.name || 'Negocio') : ((curBiz.name || 'Negocio') + ' (zona)');
          if (!bizMarker) bizMarker = L2.marker([bla, bln], { icon: makeIcon('biz', bLbl) }).addTo(map);
          else { bizMarker.setLatLng([bla, bln]); bizMarker.setIcon(makeIcon('biz', bLbl)); }
        }
        const pSrc = modo === 'negocio' ? curPeer : myPos;
        if (pSrc && pSrc.lat != null && pSrc.lng != null) {
          const pLbl = modo === 'negocio'
            ? (pSrc.actor === 'courier' ? 'Repartidor en vivo' : 'Cliente en camino')
            : (modo === 'repartidor' ? 'Tú (Repartidor)' : 'Tu ubicación');
          if (!peerMarker) peerMarker = L2.marker([+pSrc.lat, +pSrc.lng], { icon: makeIcon('peer', pLbl) }).addTo(map);
          else { peerMarker.setLatLng([+pSrc.lat, +pSrc.lng]); peerMarker.setIcon(makeIcon('peer', pLbl)); }
        }
        fitMarkers(false);
      }
    };

    const syncRemote = async () => {
      if (!alive || !oid) return;
      try {
        const payload = { id: oid };
        if (myPos && myPos.lat != null) { payload.myLat = myPos.lat; payload.myLng = myPos.lng; }
        const res = await DB.call('dl.orderLoc', payload);
        if (!alive) return;
        if (res && res.bizLoc) curBiz = res.bizLoc;
        if (res && res.peerLoc) curPeer = res.peerLoc;
        paintState();
      } catch (_) {}
    };

    const mapEl = q('[data-livemap]');
    leaflet().then(() => {
      if (!alive || !mapDlg.open) return;
      const la0 = curBiz && curBiz.hasCoords ? +curBiz.lat : +((curBiz && curBiz.townLat) || 5.692);
      const ln0 = curBiz && curBiz.hasCoords ? +curBiz.lng : +((curBiz && curBiz.townLng) || -76.658);
      map = L2.map(mapEl).setView([la0, ln0], curBiz && curBiz.hasCoords ? 16 : 14);
      L2.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'origin', attribution: '© OpenStreetMap' }).addTo(map);
      paintState();
      setTimeout(() => { if (map && alive) { map.invalidateSize(); fitMarkers(true); } }, 90);
    }).catch(() => {
      if (mapEl) mapEl.textContent = 'Usa el botón de abajo para abrir la ubicación directo en Google Maps.';
    });

    if (navigator.geolocation) {
      geoWatch = navigator.geolocation.watchPosition(p => {
        if (!alive) return;
        const prev = myPos;
        myPos = { lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) };
        paintState();
        if (!prev) { fitMarkers(true); syncRemote(); }
      }, () => {}, { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 });
    }

    paintState();
    syncRemote();
    pollTimer = setInterval(syncRemote, 3500);

    mapCleanup = () => {
      alive = false;
      if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
      if (geoWatch != null && navigator.geolocation) { try { navigator.geolocation.clearWatch(geoWatch); } catch (_) {} geoWatch = null; }
      if (map) { try { map.remove(); } catch (_) {} map = null; }
    };
  }
  window.egAbrirMapaNegocio = abrirMapaNegocio;

  // E4: lectura de los módulos activos de la cuenta empresarial (desde F0.flags.me).
  function myMods() {
    const m = window.F0 && F0.flags && F0.flags.me;
    return {
      kind: (m && m.kind) || 'empresa',
      hasCatalog: !m || m.hasCatalog !== false,
      hasBilling: !!(m && m.hasBilling),
      hasQuotes: !!(m && m.hasQuotes),
      deliveryMode: (m && m.deliveryMode) || 'courier'
    };
  }
  const myBizLabel = () => myMods().kind === 'negocio' ? 'Mi negocio' : 'Mi empresa';

  // Abre el chat con una empresa dejando lista una plantilla clara (para cotizaciones, citas o soporte de facturas).
  async function egChatDraft(uid, text) {
    if (!S.me) return needAcc('chat');
    if (!accOk()) return accStop();
    if (S.me.ob && !document.querySelector('#ob')) return obCheck(1);
    if (bx(String(uid))) return toast('No puedes escribir a esta cuenta');
    const u = U.find(x => String(x.id) === String(uid));
    await busy(async () => {
      const t = await thOpen(String(uid), u ? u.name : 'Empresa', null);
      if (S.th !== t.id) chResetCtx();
      S.th = t.id; S.tab = 'chat'; ov(1); render();
      const ci = document.querySelector('#ci');
      if (ci && text && !ci.value.trim()) { ci.value = text; chatBtn(); ci.focus(); }
    });
  }
  window.egOpenCatalog = () => run(async () => {
    if (!S.me) return needAcc();
    await catalog();
  });

  async function orders() {
    if (role === 'biz' && window.F0 && (!F0.flags || !F0.flags.me)) { try { await F0.load(); } catch (_) {} }
    const mods = myMods(), hasCat = role !== 'biz' || mods.hasCatalog;
    let list = await DB.call('dl.list'); const crudo = list; box && (box.oninput = null);
    if (role === 'biz') list = list.filter(o => o.mine || o.status !== 'entregado');   // los entregados están en Historial
    const nav = (attr, icon, text) => `<button type="button" class="dlact" ${attr}>${ic(icon, 22)}<span>${text}</span></button>`;
    let navHtml = '';
    if (role === 'biz') {
      if (hasCat) navHtml += nav('data-cat', 'grid', 'Catálogo') + nav('data-cfg', 'case', 'Horario y barrios') + nav('data-own', 'case', 'Repartidor') + nav('data-hist', 'clock', 'Historial') + nav('data-acc', 'bag', 'Cuentas') + nav('data-paycfg', 'bag', 'Transferencias');
      if (mods.hasBilling) navHtml += nav('data-bills', 'tag', 'Facturas' + (pendFacturas ? ` (${pendFacturas})` : '')) + nav('data-bcfg', 'shield', 'Configurar facturas');
      else navHtml += nav('data-bills', 'tag', 'Mis facturas');
      navHtml += nav('data-pub-go', 'plus', 'Publicar') + nav('data-chat-go', 'chat', 'Mensajes') + nav('data-mods-go', 'building', 'Herramientas');
    } else if (role === 'admin') {
      navHtml += nav('data-cfg', 'case', 'Barrios y tarifas') + nav('data-rep', 'case', 'Repartidores') + nav('data-acc', 'case', 'Cuentas');
    } else {
      navHtml += nav('data-shops', 'case', 'Negocios') + nav('data-bills', 'tag', 'Mis facturas' + (pendFacturas ? ` (${pendFacturas})` : '')) + nav('data-rep', 'case', 'Soy repartidor');
    }
    const modBanner = role === 'biz' && !hasCat ? `<div class="box dlmod-box">
      <div class="dlmod-pills">${mods.hasBilling ? '<span class="dlmpill bil">Pago de facturas / planes</span>' : ''}${mods.hasQuotes ? '<span class="dlmpill quo">Servicios y cotizaciones</span>' : ''}</div>
      <p style="margin:6px 0 0;font-size:13.5px;color:var(--mut)">Tu cuenta está configurada sin catálogo de productos.${mods.hasBilling ? ' Tus clientes pueden consultarte o reportar pagos de facturas y planes.' : ''}${mods.hasQuotes ? ' Recibes solicitudes de servicio y cotizaciones directo en Mensajes.' : ''} Puedes publicar planes, servicios, ofertas, vacantes o eventos, o activar el catálogo cuando quieras en <b>Herramientas</b>.</p>
    </div>` : (role === 'biz' && (mods.hasBilling || mods.hasQuotes) ? `<div class="dlmod-pills" style="margin:0 0 10px"><span class="dlmpill cat">Catálogo activo</span>${mods.hasBilling ? '<span class="dlmpill bil">Pago de facturas / planes</span>' : ''}${mods.hasQuotes ? '<span class="dlmpill quo">Servicios y cotizaciones</span>' : ''}</div>` : '');
    const showOrdersSec = hasCat || list.length > 0;
    show(role === 'biz' ? myBizLabel() : 'Mis pedidos', '<div class="dlnav">' + navHtml + '</div>' + modBanner
      + (showOrdersSec ? `<div class="dlsec"><h3>${role === 'biz' && !hasCat ? 'Mis compras (' + list.length + ')' : 'Pedidos (' + list.length + ')'}</h3><button type="button" class="btn b4" data-r>Actualizar</button></div>` : '') + err + (showOrdersSec ? (list.map(o => {
      let acts = o.mine ? (o.status === 'creado' || (o.status === 'aceptado' && o.pay?.state === 'espera') ? ['cancelado'] : []) : o.quote ? ['rechazado'] : o.direct && o.status === 'listo' ? ['entregado', 'cancelado'] : NEXT[o.status] || [];
      if (!o.mine && o.pay && o.pay.state !== 'pagado') acts = acts.filter(a => !/preparando|listo|entregado/.test(a));
      const estado = o.quote === 'pendiente' ? 'por cotizar' : o.quote === 'enviado' ? 'por confirmar' : o.status;
      const extra = o.quote === 'pendiente' ? (o.mine ? '<p>Esperando que el negocio envíe el precio del domicilio.</p>' : `<label>Precio del domicilio<input class="in" type="number" inputmode="numeric" min="0" data-fee-in="${o.id}"></label><button class="btn dlok" data-quote="${o.id}">Enviar precio</button>`)
        : o.quote === 'enviado' ? (o.mine ? `<button class="btn dlok" data-ok="${o.id}">Confirmar pedido por ${$(o.sub + o.fee)}</button>` : '<p>Esperando que el cliente confirme.</p>') : '';
      const pickupBox = (o.mine && o.barrio === RECOGE && o.status === 'listo')
        ? `<div class="dlbiz-locbox"><div class="dlbiz-lochd"><i class="dllive-dot"></i><b>¡Listo para recoger en ${e(o.who)}!</b></div>${o.bizLoc && (o.bizLoc.at || o.bizLoc.town) ? `<small>${e([o.bizLoc.at, o.bizLoc.town].filter(Boolean).join(' · '))}</small>` : ''}<div class="dlacts"><button type="button" class="btn dlok" data-bizmap-cli="${o.id}">📍 Ubicación en tiempo real</button>${o.bizLoc && o.bizLoc.mapUrl ? `<a class="btn b4" target="_blank" rel="noopener" href="${e(o.bizLoc.mapUrl)}">Abrir en Google Maps</a>` : ''}</div></div>`
        : (!o.mine && ['listo', 'asignado'].includes(o.status))
          ? `<div class="dlbiz-locbox soft"><div class="dlbiz-lochd"><i class="dllive-dot"></i><b>Ubicación en tiempo real activa</b></div><small>${o.barrio === RECOGE ? 'Tu cliente ya recibió tu ubicación en tiempo real para pasar a recoger.' : (o.status === 'asignado' ? 'El repartidor ya tiene la ubicación de tu negocio para recoger.' : 'Apenas un repartidor acepte el pedido, se le abrirá la ubicación de tu negocio.')}</small><div class="dlacts"><button type="button" class="btn b4" data-bizmap-biz="${o.id}">📍 Ver mapa en vivo</button></div></div>`
          : '';
      return `<div class="box dlorder"><span class="dlst">${e(estado)}</span><b>${nro(o)}</b> · ${o.mine ? 'Tu pedido a ' : 'Pedido de '}${e(o.who)}<br>${o.items.map(i => i.qty + '× ' + e(i.title)).join(', ')}<br>${e(o.barrio)}${o.ref ? ' · ' + e(o.ref) : ''}${o.lat ? ` · <a target="_blank" rel="noopener" href="https://maps.google.com/?q=${+o.lat},${+o.lng}">mapa</a>` : ''}<br>${o.direct ? `Total <b>${$(o.sub)}</b>` : o.quote === 'pendiente' ? `Pedido ${$(o.sub)} + domicilio por confirmar` : `Pedido ${$(o.sub)} + domicilio ${$(o.fee)} = <b>${$(o.sub + o.fee)}</b>`} · ${o.pay ? 'pago por transferencia' : 'pago en efectivo' + (o.barrio === RECOGE ? ' al recoger' : '')}${o.reason ? '<br>Motivo: ' + e(o.reason) : ''}${o.code ? `<br><b>${o.mine ? 'Código de entrega (dáselo al repartidor al recibir)' : 'Cuando llegue el repartidor, dale este código de recogida'}: ${e(o.code)}</b>` : ''}<br>${pickupBox}${extra}${pagoHtml(o)}<div class="dlacts">${acts.map(a => `<button class="btn ${/rechazado|cancelado/.test(a) ? 'dlno' : 'dlok'}" data-id="${o.id}" data-s="${a}">${LABEL[a]}</button>`).join(' ')}</div></div>`;
    }).join('') || '<p>Aún no hay pedidos.</p>') : ''));
    box.dataset.v = 'orders'; box.dataset.sig = JSON.stringify(crudo); badge(crudo);
    syncBizLiveGps(crudo); checkAutoPopupListo(crudo); syncFastOrderPulse(crudo);
    const btnR = box.querySelector('[data-r]'); if (btnR) btnR.onclick = safe(orders);
    box.querySelectorAll('[data-bizmap-cli]').forEach(b => b.onclick = () => {
      const o = list.find(x => +x.id === +b.dataset.bizmapCli);
      abrirMapaNegocio(+b.dataset.bizmapCli, o ? o.bizLoc : null, 'cliente');
    });
    box.querySelectorAll('[data-bizmap-biz]').forEach(b => b.onclick = () => {
      const o = list.find(x => +x.id === +b.dataset.bizmapBiz);
      abrirMapaNegocio(+b.dataset.bizmapBiz, o ? o.bizLoc : null, 'negocio');
    });
    box.querySelectorAll('[data-quote]').forEach(b => b.onclick = safe(async () => {
      const x = box.querySelector(`[data-fee-in="${b.dataset.quote}"]`).value.trim();
      if (!x) throw new Error('Escribe el precio del domicilio');
      await DB.call('dl.quote', { id: +b.dataset.quote, fee: +x }); await orders();
    }));
    box.querySelectorAll('[data-ok]').forEach(b => b.onclick = safe(async () => { await DB.call('dl.confirm', { id: +b.dataset.ok }); await orders(); }));
    box.querySelector('[data-hist]')?.addEventListener('click', safe(historial));
    box.querySelector('[data-own]')?.addEventListener('click', safe(ownCouriers));
    box.querySelector('[data-paycfg]')?.addEventListener('click', safe(payConfig));
    enlazarPago();
    box.querySelector('[data-cat]')?.addEventListener('click', safe(catalog));
    box.querySelector('[data-shops]')?.addEventListener('click', safe(shops));
    box.querySelector('[data-cfg]')?.addEventListener('click', safe(() => config()));
    box.querySelector('[data-rep]')?.addEventListener('click', safe(courier));
    box.querySelector('[data-acc]')?.addEventListener('click', safe(accounts));
    box.querySelector('[data-bills]')?.addEventListener('click', safe(billsView));
    box.querySelector('[data-bcfg]')?.addEventListener('click', safe(billConfigView));
    box.querySelector('[data-pub-go]')?.addEventListener('click', () => { box.close(); go('pub'); });
    box.querySelector('[data-chat-go]')?.addEventListener('click', () => { box.close(); go('chat'); });
    box.querySelector('[data-mods-go]')?.addEventListener('click', () => {
      box.close(); go('profile');
      setTimeout(() => document.querySelector('.f0mine-mods, [data-f0="mine"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    });
    box.querySelectorAll('[data-s]').forEach(b => b.onclick = safe(async () => {
      let reason = '', extra = {};
      if (/rechazado|cancelado/.test(b.dataset.s)) { reason = prompt('Motivo'); if (reason === null) return; }
      if (b.dataset.s === 'listo') {
        const txt0 = b.textContent; b.disabled = true; b.textContent = 'Enviando ubicación…';
        try { const gps = await obtenerGpsActual(3800); if (gps) extra = gps; } finally { b.disabled = false; b.textContent = txt0; }
      }
      await DB.call('dl.status', Object.assign({ id: +b.dataset.id, status: b.dataset.s, reason }, extra));
      await orders();
    }));
  }
  const verComprobante = url => `<div class="dlpago-doc"><button type="button" class="dlph" data-ph="${e(JSON.stringify([url]))}" aria-label="Ampliar comprobante" style="width:120px;height:160px"><img src="${e(url)}" alt="Comprobante de pago" style="width:100%;height:100%;object-fit:contain"></button><br><a href="${e(url)}" target="_blank" rel="noopener">Abrir en tamaño completo</a></div>`;
  const hora = t => new Date(t * 1000).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
  const aviso = html => `<p style="background:#fff4d6;color:#5c4200;border:1px solid #e8b93a;border-radius:10px;padding:10px;margin:8px 0">${html}</p>`;
  const subir = (o, t) => `<label><b>${t}</b><input class="in" type="file" accept="image/jpeg,image/png,image/webp" data-proof="${o.id}"></label>`;
  function pagoHtml(o) {
    const p = o.pay; if (!p || ['cancelado', 'rechazado'].includes(o.status)) return '';
    const total = $(o.sub + o.fee);
    const repart = !o.mine && !o.direct && p.state === 'pagado' && o.status !== 'entregado' ? aviso(`El cliente ya te pagó. <b>Págale ${$(o.fee)} en efectivo al repartidor</b> cuando le entregues el pedido.`) : '';
    if (p.state === 'pagado') return `<p><b style="color:#0a7d3c">Pago confirmado ✓</b></p>${p.proof ? verComprobante(p.proof) : ''}${repart}`;
    if (o.status === 'creado') return `<p>${o.mine ? 'Espera a que el negocio confirme para pagar.' : 'El cliente pagará por transferencia cuando confirmes.'}</p>`;
    if (o.mine) {
      const datos = p.info ? datosPago(p.info) : '<p>El negocio quitó sus datos de transferencia. Escríbele por el chat.</p>';
      if (p.state === 'enviado') return `<p><b>Comprobante enviado.</b> El negocio lo está revisando.</p>${verComprobante(p.proof)}<details><summary>Cambiar comprobante</summary>${subir(o, 'Nueva captura')}</details>`;
      return aviso(`Transfiere <b>${total}</b> y sube la captura <b>antes de las ${hora(p.until)}</b>, o el pedido se cancela.`) + datos + subir(o, 'Subir comprobante');
    }
    if (p.state === 'espera') return `<p>Esperando que el cliente pague ${total} (hasta las ${hora(p.until)}).</p>${p.proof ? verComprobante(p.proof) : ''}`;
    return aviso('<b>Antes de tocar «Pago recibido», abre tu app del banco o Nequi y comprueba que la plata llegó.</b> Una captura puede ser falsa o editada.')
      + `<p>Debe haber llegado: <b>${total}</b></p>${verComprobante(p.proof)}<div class="dlacts"><button type="button" class="btn dlok" data-paid="${o.id}" data-total="${total}">Pago recibido</button> <button type="button" class="btn dlno" data-nopaid="${o.id}">No me llegó</button></div>`;
  }
  const grande = file => file.size <= 5.5e6 ? file : new Promise((ok, no) => {   // la captura va original; solo se reduce si pesa demasiado
    const i = new Image(), url = URL.createObjectURL(file);
    i.onload = () => { const k = Math.min(1, 2600 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .92)); };
    i.onerror = () => no(new Error('No se pudo abrir la foto')); i.src = url;
  });
  // Llave, Nequi y Bancolombia, cada uno con su botón de copiar, y el titular.
  function datosPago(i) {
    return [['Llave', i.llave], ['Nequi', i.nequi], ['Bancolombia', i.bancolombia]].filter(x => x[1]).map(x => `<p style="margin:6px 0;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap"><span>${x[0]}: <b>${e(x[1])}</b></span><button type="button" class="btn b4" data-copiar="${e(x[1])}" aria-label="Copiar ${x[0]}">Copiar</button></p>`).join('')
      + `<p style="margin:6px 0">Titular: <b>${e(i.holder)}</b></p>`;
  }
  const bloquePago = (info, ver) => info ? `<div data-pagodatos${ver ? '' : ' hidden'}>${datosPago(info)}<p class="dlhint">Transfiere cuando el negocio confirme tu pedido y sube el comprobante en Pedidos.</p></div>` : '';
  document.addEventListener('click', ev => {
    const b = ev.target.closest?.('[data-copiar]'); if (!b) return;
    navigator.clipboard?.writeText(b.dataset.copiar).then(() => { b.textContent = 'Copiado ✓'; }, () => toast('No se pudo copiar', 'err'));
  });
  document.addEventListener('change', ev => {
    if (ev.target.name !== 'dl_pago') return;
    const d = ev.target.closest('fieldset')?.querySelector('[data-pagodatos]'); if (d) d.hidden = ev.target.value !== 'transfer';
  });
  // Número del pedido dentro del día y el negocio.
  const dia = d => !d ? '' : d === new Date(Date.now() - 5 * 36e5).toISOString().slice(0, 10) ? 'Hoy' : d.slice(8, 10) + '/' + d.slice(5, 7);
  const nro = o => `#${o.num || o.id}${o.day ? ' · ' + dia(o.day) : ''}`;

  function enlazarPago() {
    box.querySelectorAll('[data-proof]').forEach(i => i.onchange = safe(async () => {
      const f = i.files[0]; if (!f) return;
      i.disabled = true;
      try { await DB.call('dl.payProof', { id: +i.dataset.proof, proof: await grande(f) }); }
      catch (x) { i.disabled = false; i.value = ''; throw x; }
      i.blur(); await orders(); toast('Comprobante enviado');
    }));
    box.querySelectorAll('[data-paid]').forEach(b => b.onclick = safe(async () => {
      if (!confirm(`¿Ya viste en tu banco o Nequi que llegaron ${b.dataset.total}?\n\nNo confirmes solo por la captura: puede ser falsa.`)) return;
      await DB.call('dl.payCheck', { id: +b.dataset.paid, ok: true }); await orders();
    }));
    box.querySelectorAll('[data-nopaid]').forEach(b => b.onclick = safe(async () => {
      const reason = prompt('¿Por qué no aceptas el pago? El cliente verá este motivo.'); if (reason === null) return;
      await DB.call('dl.payCheck', { id: +b.dataset.nopaid, ok: false, reason }); await orders();
    }));
  }
  async function payConfig() {
    const p = await DB.call('dl.payInfo'); box.oninput = null;
    show('Transferencias', '<button class="btn b4" data-back>Volver</button><p>Llena al menos uno para que tus clientes puedan pagarte por transferencia.</p>'
      + inp('holder', 'Nombre del titular', p.holder) + inp('llave', 'Llave (Bre-B)', p.llave) + inp('nequi', 'Número Nequi', p.nequi, 'tel') + inp('bancolombia', 'Cuenta Bancolombia', p.bancolombia)
      + aviso('<b>Revisa cada comprobante en tu banco o Nequi antes de confirmar el pago.</b> Una captura puede ser falsa. Si vendes con repartidor, le pagas el domicilio en efectivo al entregarle el pedido.')
      + err + '<button class="btn dlok" data-save>Guardar</button> ' + (p.holder ? '<button class="btn dlno" data-off>Dejar de recibir transferencias</button>' : ''));
    box.querySelector('[data-back]').onclick = safe(orders);
    box.querySelector('[data-save]').onclick = safe(async () => { await DB.call('dl.paySave', { holder: v('holder'), llave: v('llave'), nequi: v('nequi'), bancolombia: v('bancolombia') }); box.querySelector('[data-save]').textContent = 'Guardado ✓'; });
    box.querySelector('[data-off]')?.addEventListener('click', safe(async () => { await DB.call('dl.paySave', { off: true }); await orders(); }));
  }
  async function historial() {
    const h = await DB.call('dl.history'); box.oninput = null;
    show('Historial', '<button class="btn b4" data-back>Volver</button>' + err
      + `<div class="box">Total ganado (pedidos entregados)<h2>${$(h.total)}</h2></div>`
      + (h.orders.map(o => `<div class="box dlorder"><span class="dlst">${e(o.status)}</span><b>Pedido ${nro(o)}</b><br>Cliente: ${e(o.who)}<br>${o.items.map(i => i.qty + '× ' + e(i.title)).join(', ')}<br>Entrega: ${e(o.barrio)}${o.ref ? ' · ' + e(o.ref) : ''}<br>Fecha: ${e(o.date)}${o.barrio === RECOGE ? '' : `<br>Repartidor: <b>${e(o.courier || 'Aún sin asignar')}</b>`}<br>Productos ${$(o.sub)} + domicilio ${$(o.fee)} = <b>${$(o.sub + o.fee)}</b>${o.transfer ? '<br>Pagó por transferencia' + (o.proof ? verComprobante(o.proof) : '') : ''}</div>`).join('') || '<p>Aún no has confirmado pedidos.</p>'));
    box.querySelector('[data-back]').onclick = safe(orders);
  }
  async function config(mun = '27001') {
    const { allowed, cfg: c, base, deps, muns, loc } = await DB.call('dl.config', { mun });
    if (muns.length && !muns.some(m => m.id === mun)) mun = muns[0].id;
    const txt = z => e(z.map(x => x.name + ': ' + x.fee).join('\n'));
    const parse = s => s.split('\n').map(l => l.match(/^(.+):\s*\$?([\d.]+)\s*$/)).filter(Boolean).map(m => ({ name: m[1].trim(), fee: +m[2].replace(/\./g, '') }));
    if (S.role === 'admin') {
      show('Barrios y tarifas base', `<label>Departamento<select class="in" id="dl_dep">${deps.map(d => `<option value="${d.id}"${d.id === mun.slice(0, 2) ? ' selected' : ''}>${e(d.name)}</option>`).join('')}</select></label><label>Municipio<select class="in" id="dl_mun">${muns.map(m => `<option value="${m.id}"${m.id === mun ? ' selected' : ''}>${e(m.name)}</option>`).join('')}</select></label><label>Uno por línea (Centro: 4000)<textarea class="in" id="dl_zones" rows="10">${txt(base)}</textarea></label>` + err + '<button class="btn dlok" data-save>Guardar</button>');
      box.querySelector('[data-save]').onclick = safe(async () => { await DB.call('dl.baseSave', { mun, zones: parse(v('zones')) }); toast('Guardado');
        box.querySelector('[data-save]').textContent = 'Guardado ✓'; });
      box.querySelector('#dl_mun').onchange = ev => run(() => config(ev.target.value));
      // Al cambiar de departamento se abre su primer municipio (el código termina en 001 para la capital).
      box.querySelector('#dl_dep').onchange = ev => run(() => config(ev.target.value + '001'));
      return;
    }
    if (!allowed) return show('Mis domicilios', '<p>Disponible para empresas y negocios aprobados y verificados.</p>');
    const chk = (id, label, on) => `<p><label><input type="checkbox" id="dl_${id}"${on ? ' checked' : ''}> ${label}</label></p>`;
    let bizPos = loc && (loc.savedLat != null || loc.lat != null)
      ? { lat: +(loc.savedLat ?? loc.lat), lng: +(loc.savedLng ?? loc.lng) }
      : {};
    show('Mis domicilios', chk('active', 'Recibo pedidos', c.active) + chk('courier', 'Necesito repartidores', c.courier) + chk('open', 'Abierto (quítalo para cerrar ya)', c.openNow) + inp('from', 'Abre', c.from, 'time') + inp('to', 'Cierra', c.to, 'time') + inp('min', 'Pedido mínimo', c.min, 'number')
      + `<label>Barrios y tarifa, uno por línea (Centro: 4000)<textarea class="in" id="dl_zones" rows="5">${txt(c.zones.length ? c.zones : base)}</textarea></label>`
      + `<div class="box dlcfg-loc"><b style="display:block;margin-bottom:4px">📍 Ubicación exacta de tu negocio</b><p class="dlhint" style="margin:0 0 8px">Esta ubicación se envía automáticamente al repartidor cuando acepta un pedido y en tiempo real al cliente que elige «Yo lo recojo».</p><button type="button" class="btn b4" data-biz-geo>${bizPos.lat != null ? 'Actualizar con mi GPS actual ✓' : 'Usar ubicación GPS de mi negocio'}</button><div data-biz-map class="dlmap" style="margin-top:8px"></div></div>`
      + err + '<button class="btn dlok" data-save>Guardar</button>');
    let bMap = null, bPin = null;
    const putBizPin = (lat, lng, pushNow = false) => {
      bizPos = { lat: +(+lat).toFixed(6), lng: +(+lng).toFixed(6) };
      if (bMap && L2) {
        if (!bPin) {
          bPin = L2.marker([bizPos.lat, bizPos.lng], { draggable: true }).addTo(bMap);
          bPin.on('dragend', () => { const ll = bPin.getLatLng(); putBizPin(ll.lat, ll.lng, true); });
        } else {
          bPin.setLatLng([bizPos.lat, bizPos.lng]);
        }
      }
      if (pushNow) DB.call('dl.bizLoc', { lat: bizPos.lat, lng: bizPos.lng, live: true, save: true }).catch(() => {});
    };
    const bMapEl = box.querySelector('[data-biz-map]');
    leaflet().then(() => {
      const cLa = bizPos.lat != null ? bizPos.lat : +((loc && loc.townLat) || 5.692);
      const cLn = bizPos.lng != null ? bizPos.lng : +((loc && loc.townLng) || -76.658);
      bMap = L2.map(bMapEl).setView([cLa, cLn], bizPos.lat != null ? 16 : 14);
      L2.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'origin', attribution: '© OpenStreetMap' }).addTo(bMap);
      bMap.on('click', ev => putBizPin(ev.latlng.lat, ev.latlng.lng, true));
      if (bizPos.lat != null) putBizPin(bizPos.lat, bizPos.lng, false);
      setTimeout(() => bMap.invalidateSize(), 100);
    }).catch(() => { bMapEl.textContent = 'No se pudo cargar el mapa interactivo.'; });
    box.querySelector('[data-biz-geo]').onclick = async ev => {
      const btn = ev.currentTarget; btn.disabled = true; btn.textContent = 'Obteniendo GPS…';
      const g = await obtenerGpsActual(5000);
      btn.disabled = false;
      if (!g) { btn.textContent = 'No se pudo obtener GPS; toca el mapa'; return; }
      putBizPin(g.lat, g.lng, true);
      if (bMap) bMap.setView([g.lat, g.lng], 17);
      btn.textContent = 'Ubicación del negocio guardada ✓';
    };
    box.querySelector('[data-save]').onclick = safe(async () => {
      const zones = parse(v('zones'));
      await DB.call('dl.save', Object.assign({ active: box.querySelector('#dl_active').checked, courier: box.querySelector('#dl_courier').checked, openNow: box.querySelector('#dl_open').checked, from: v('from'), to: v('to'), min: +v('min'), zones }, bizPos));
      box.querySelector('[data-save]').textContent = 'Guardado ✓';
    });
  }

  const shrink = file => new Promise((ok, no) => {
    const i = new Image(), url = URL.createObjectURL(file);
    i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .85)); };
    i.onerror = () => no(new Error('No se pudo abrir la foto')); i.src = url;
  });
  let repQ = '', repCiudad = '';   // búsqueda del administrador en Repartidores
  const norm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  async function ownCouriers() {
    box && (box.oninput = null);
    const list = await DB.call('dl.ownList');
    show('Repartidor', '<button class="btn b4" data-back>Volver</button>' + list.map(c => `<div class="box"><b>${e(c.name)}</b> · ${c.status === 'ok' ? (+c.active ? 'Activo' : 'Inactivo') : 'Desactivado'}<br>${e(c.email)} · ID ${e(c.doc)}<br><button class="btn b4" data-t="${+c.id}" data-on="${c.status === 'ok' ? '' : '1'}">${c.status === 'ok' ? 'Desactivar' : 'Activar'}</button></div>`).join('')
      + '<h3>Crear repartidor</h3>' + inp('first', 'Nombre') + inp('last', 'Apellido') + inp('doc', 'Identificación') + '<label>Cómo reparte<select class="in" id="dl_vehicle"><option>moto</option><option>bicicleta</option><option>a pie</option></select></label>' + inp('email', 'Correo', '', 'email') + inp('pass', 'Contraseña para su cuenta', '', 'password')
      + '<p><label><input type="checkbox" id="dl_consent"> El repartidor autorizó registrar sus datos.</label></p>' + err + '<button class="btn" data-save>Crear repartidor</button>');
    box.querySelector('[data-back]').onclick = safe(orders);
    box.querySelectorAll('[data-t]').forEach(b => b.onclick = safe(async () => { await DB.call('dl.ownToggle', { id: +b.dataset.t, on: !!b.dataset.on }); await ownCouriers(); }));
    box.querySelector('[data-save]').onclick = safe(async () => {
      await DB.call('dl.ownCreate', { first: v('first'), last: v('last'), doc: v('doc'), email: v('email'), vehicle: v('vehicle'), password: box.querySelector('#dl_pass').value, consent: box.querySelector('#dl_consent').checked });
      await ownCouriers();
    });
  }

  async function courier() {
    box && (box.oninput = null);
    if (S.role === 'admin') {
      const list = await DB.call('dl.courierList');
      const muns = [...new Set(list.map(c => c.mun || 'Sin ciudad'))].sort((a, b) => a.localeCompare(b));
      show('Repartidores', err + `<label>Buscar<input class="in" type="search" data-buscar-rep placeholder="Nombre, cédula o teléfono" value="${e(repQ)}"></label><label>Ciudad<select class="in" data-ciudad-rep><option value="">Todas las ciudades</option>${muns.map(m => `<option${m === repCiudad ? ' selected' : ''}>${e(m)}</option>`).join('')}</select></label><p class="dlhint" data-cuantos aria-live="polite"></p>` + (list.map(c => `<div class="box" data-rq="${e(norm(`${c.full_name} ${c.doc} ${c.phone}`))}" data-rm="${e(c.mun || 'Sin ciudad')}"><b>${e(c.full_name)}</b> · ${c.status === 'ok' ? (+c.active ? 'Activo' : 'Inactivo') : 'Pendiente'}${c.blocked ? ' · <b style="color:#b42318">Pedidos bloqueados</b>' : ''}${c.negocio ? '<br><b>Repartidor de ' + e(c.negocio) + '</b>' : ''}<br>${e(c.email || '')}<br>CC ${e(c.doc)} · ${e(c.phone)}<br>${e(c.mun)} · ${e(c.barrio)} · ${e(c.vehicle)} ${e(c.plate)}<br>Referencia: ${e(c.ref_name)} ${e(c.ref_phone)}<br>${Object.entries(c.files).map(([k, u]) => `<a href="${e(u)}" target="_blank">${e(k)}</a>`).join(' · ')}<br><button class="btn b4" data-id="${c.id}" data-ok="1"${c.status === 'ok' ? ' hidden' : ''}>Aprobar</button> <button class="btn b4" data-id="${c.id}" data-ok="">Rechazar</button>${c.status === 'ok' ? ` <button class="btn ${c.blocked ? 'dlok' : 'dlno'}" data-bloq="${c.id}" data-v="${c.blocked ? '' : '1'}">${c.blocked ? 'Desbloquear pedidos' : 'Bloquear pedidos'}</button>` : ''}</div>`).join('') || '<p>Sin registros.</p>'));
      const filtrar = () => {
        repQ = box.querySelector('[data-buscar-rep]').value; repCiudad = box.querySelector('[data-ciudad-rep]').value;
        let n = 0;
        box.querySelectorAll('[data-rq]').forEach(x => { x.hidden = !x.dataset.rq.includes(norm(repQ.trim())) || (!!repCiudad && x.dataset.rm !== repCiudad); if (!x.hidden) n++; });
        box.querySelector('[data-cuantos]').textContent = n === 1 ? '1 repartidor' : `${n} repartidores`;
      };
      box.querySelector('[data-buscar-rep]').oninput = filtrar; box.querySelector('[data-ciudad-rep]').onchange = filtrar; filtrar();
      box.querySelectorAll('[data-bloq]').forEach(b => b.onclick = safe(async () => { await DB.call('dl.courierBlock', { id: +b.dataset.bloq, block: !!b.dataset.v }); await courier(); }));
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
    const card = (o, mine) => `<div class="box"><b>${nro(o)} · ${e(o.status)}</b><br>Recoger en <b>${e(o.biz)}</b>${mine && o.bizLoc && o.bizLoc.at ? ` (${e(o.bizLoc.at)})` : ''}<br>Entregar en ${e(o.barrio)}${mine ? ` · ${e(o.ref)} · ${e(o.client)}` : ''}${o.lat ? ` · <a target="_blank" rel="noopener" href="https://maps.google.com/?q=${+o.lat},${+o.lng}">mapa cliente</a>` : ''}<br>${+o.paid ? `<b>Ya está pagado: no le cobres al cliente.</b> El negocio te paga ${$(o.fee)} al recoger` : `Cobras ${$(+o.subtotal + +o.fee)} (tu domicilio: ${$(o.fee)})`}<div class="dlacts" style="margin-top:8px">${mine && STEPS[o.status] ? `<button type="button" class="btn ${o.status === 'asignado' ? 'dlok' : 'b4'}" data-bizmap="${o.id}">📍 Ubicación del negocio</button> ` : ''}${mine ? (STEPS[o.status] || []).map(s => `<button class="btn b4" data-adv="${s}" data-o="${o.id}" data-total="${+o.paid ? 0 : +o.subtotal + +o.fee}">${STEP[s]}</button>`).join(' ') : `<button class="btn dlok" data-take="${o.id}">Aceptar pedido</button>`}</div></div>`;
    show('Entregas', `<button class="btn b4" data-acc>Mi efectivo</button><p><label><input type="checkbox" data-on${d.active ? ' checked' : ''}> Activo (recibir pedidos ${d.ownBiz ? 'de ' + e(d.ownBiz) : 'de mi municipio'})</label></p><button class="btn b4" data-r>Actualizar</button>` + err
      + '<h3>Disponibles</h3>' + (d.free.map(o => card(o)).join('') || '<p>No hay pedidos.</p>') + '<h3>Mis pedidos</h3>' + d.mine.map(o => card(o, true)).join(''));
    box.querySelector('[data-on]').onchange = ev => run(async () => { await DB.call('dl.active', { on: ev.target.checked }); await courier(); });
    box.querySelector('[data-r]').onclick = safe(courier);
    box.querySelector('[data-acc]').onclick = safe(accounts);
    box.querySelectorAll('[data-bizmap]').forEach(b => b.onclick = () => {
      const o = d.mine.find(x => +x.id === +b.dataset.bizmap);
      abrirMapaNegocio(+b.dataset.bizmap, o ? o.bizLoc : null, 'repartidor');
    });
    box.querySelectorAll('[data-adv]').forEach(b => b.onclick = safe(async () => {
      const to = b.dataset.adv, data = { id: +b.dataset.o, status: to };
      if (to === 'recogido') data.code = prompt('Código de recogida (lo tiene el negocio)');
      if (to === 'entregado') { data.code = prompt('Código de entrega (lo tiene el cliente)'); if (data.code !== null) data.amount = confirm(+b.dataset.total ? '¿Cobraste ' + $(b.dataset.total) + ' en efectivo?' : 'Ya estaba pagado. ¿Entregaste el pedido?') ? +b.dataset.total : null; }
      if (to === 'no entregado') data.reason = prompt('Motivo');
      if (Object.values(data).includes(null)) return;
      await DB.call('dl.advance', data); await courier();
    }));
    box.querySelectorAll('[data-take]').forEach(b => b.onclick = safe(async () => { await take(+b.dataset.take); }));
  }

  // Reserva de 90 s: muestra dónde recoger el pedido en el mapa, ganancia y botones Aceptar / Rechazar pedido.
  async function take(id) {
    const r = await DB.call('dl.hold', { id });
    if (r.gone) { show('Pedido tomado', '<p>Otro repartidor ya confirmó este pedido.</p>' + err + '<button class="btn b4" data-back>Ver otros</button>'); box.querySelector('[data-back]').onclick = safe(volver); return; }
    const bLoc = r.bizLoc || null;
    const bName = (bLoc && bLoc.name) || r.biz || 'Negocio';
    const bDir = [bLoc && (bLoc.at || bLoc.barrio), bLoc && bLoc.town].filter(Boolean).join(' · ') || 'Ver punto exacto en el mapa';
    const gUrl = (bLoc && bLoc.mapUrl) || (bLoc && bLoc.lat != null && bLoc.lng != null ? `https://www.google.com/maps/dir/?api=1&destination=${+bLoc.lat},${+bLoc.lng}` : 'https://www.google.com/maps');

    show(`Pedido ${nro(r.num ? r : { id })}`,
      (r.wait
        ? '<div class="dlhold-banner wait" role="status">⏳ <b>En espera.</b> Otro repartidor lo está revisando. Si lo rechaza o vence el tiempo, pasa a ti automáticamente.</div>'
        : `<div class="dlhold-banner" role="status">⏱️ Tienes <b data-hold-sec>${Math.max(1, +r.secs || 90)}</b> s para revisar dónde recogerlo y confirmar.</div>`)
      + `<div class="dlhold-box">
          <div class="dlhold-sec">
            <small class="dlhold-k">📍 DÓNDE DEBES RECOGER EL PEDIDO</small>
            <b class="dlhold-name">${e(bName)}</b>
            <span class="dlhold-dir">${e(bDir)}</span>
            <small class="dlhold-dist" data-hold-dist>${bLoc && bLoc.hasCoords ? 'Calculando distancia desde tu ubicación…' : 'Revisa la dirección o ábrela en Google Maps'}</small>
          </div>
          <div class="dlmap dllivemap dlhold-map" data-hold-map></div>
          <a class="btn b4 dlhold-gmaps" target="_blank" rel="noopener" href="${e(gUrl)}">🗺️ Ver ubicación de recogida en Google Maps</a>
        </div>`
      + `<div class="dlhold-meta">
          <div><span>📦 Entregar en</span><b>${e(r.barrio || '—')}</b></div>
          <div><span>💵 Cobro al cliente</span><b>${+r.paid ? 'Ya pagado ($0)' : $(+(r.subtotal || 0) + +(r.fee || 0))}</b></div>
          <div><span>🛵 Tu ganancia</span><b class="dlhold-gain">${$(r.fee || 0)}</b></div>
        </div>`
      + err
      + `<div class="dlhold-acts">
          <button type="button" class="btn dlno" data-rej>Rechazar pedido</button>
          ${r.wait ? '' : '<button type="button" class="btn dlok" data-ok>Aceptar pedido</button>'}
        </div>`);

    const mark = box.querySelector('[data-err]');
    let cleaned = false, hMap = null, hWatch = null, secIv = null, t = null;
    const stopHoldUi = () => {
      if (cleaned) return;
      cleaned = true;
      if (t) { clearTimeout(t); t = null; }
      if (secIv) { clearInterval(secIv); secIv = null; }
      if (hWatch != null && navigator.geolocation) { try { navigator.geolocation.clearWatch(hWatch); } catch (_) {} hWatch = null; }
      if (hMap) { try { hMap.remove(); } catch (_) {} hMap = null; }
    };

    const mapEl = box.querySelector('[data-hold-map]'), distEl = box.querySelector('[data-hold-dist]');
    let bizMk = null, meMk = null, fitted = false;
    const mkIcon = (cls, lbl) => L2.divIcon({
      className: 'dlpin-wrap',
      html: `<div class="dlpin ${cls}"><i></i><span>${e(lbl)}</span></div>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });
    const fitHold = myCoords => {
      if (!hMap || !L2) return;
      if (myCoords && bLoc && bLoc.hasCoords) {
        const d = distMetros(bLoc.lat, bLoc.lng, myCoords.lat, myCoords.lng);
        if (distEl) distEl.textContent = `Estás a ${fmtDist(d)} del negocio`;
      }
      if (myCoords) {
        if (!meMk) meMk = L2.marker([myCoords.lat, myCoords.lng], { icon: mkIcon('peer', 'Tú') }).addTo(hMap);
        else meMk.setLatLng([myCoords.lat, myCoords.lng]);
      }
      if (!fitted) {
        const pts = [bizMk && bizMk.getLatLng(), meMk && meMk.getLatLng()].filter(Boolean);
        if (pts.length >= 2) { fitted = true; hMap.fitBounds(L2.latLngBounds(pts), { padding: [30, 30], maxZoom: 17 }); }
      }
    };
    leaflet().then(() => {
      if (cleaned || !box.open || !mapEl.isConnected) return;
      const la0 = bLoc && bLoc.hasCoords ? +bLoc.lat : +((bLoc && bLoc.townLat) || 5.692);
      const ln0 = bLoc && bLoc.hasCoords ? +bLoc.lng : +((bLoc && bLoc.townLng) || -76.658);
      hMap = L2.map(mapEl).setView([la0, ln0], bLoc && bLoc.hasCoords ? 16 : 14);
      L2.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'origin', attribution: '© OpenStreetMap' }).addTo(hMap);
      const lbl = bLoc && bLoc.hasCoords ? bName : (bName + ' (zona)');
      bizMk = L2.marker([la0, ln0], { icon: mkIcon('biz', lbl) }).addTo(hMap);
      setTimeout(() => { if (hMap && !cleaned) hMap.invalidateSize(); }, 90);
    }).catch(() => { if (mapEl) mapEl.textContent = 'Usa el botón de Google Maps para revisar la ubicación.'; });

    if (navigator.geolocation) {
      hWatch = navigator.geolocation.watchPosition(p => {
        if (cleaned) return;
        fitHold({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) });
      }, () => {
        if (distEl && bLoc && bLoc.hasCoords) distEl.textContent = 'Punto exacto del negocio en el mapa';
      }, { enableHighAccuracy: true, maximumAge: 6000, timeout: 10000 });
    }

    if (r.wait) {
      t = setTimeout(() => {
        if (box.open && mark.isConnected) { stopHoldUi(); run(() => take(id)); }
      }, 3000);
    } else {
      let left = Math.max(1, +r.secs || 90);
      secIv = setInterval(() => {
        if (!box.open || !mark.isConnected) return stopHoldUi();
        left--;
        const sEl = box.querySelector('[data-hold-sec]');
        if (sEl) sEl.textContent = String(Math.max(0, left));
        if (left <= 0) {
          stopHoldUi();
          run(async () => { await DB.call('dl.release', { id, reject: true }).catch(() => {}); await volver(); });
        }
      }, 1000);
    }

    const rejectOrder = async notifyToast => {
      stopHoldUi();
      if (!r.wait) await DB.call('dl.release', { id, reject: true });
      await volver();
      if (notifyToast && !r.wait) toast('Pedido rechazado · Se notificó de nuevo a los repartidores');
    };

    box.querySelector('[data-rej]').onclick = safe(async () => {
      box.querySelector('[data-rej]').disabled = true;
      const okB = box.querySelector('[data-ok]'); if (okB) okB.disabled = true;
      await rejectOrder(true);
    });
    box.querySelector('[data-atras]').onclick = () => run(() => rejectOrder(false));
    box.querySelector('[data-x]').onclick = () => {
      stopHoldUi();
      box.close();
      if (!r.wait) DB.call('dl.release', { id, reject: true }).catch(() => {});
    };
    box.querySelector('[data-ok]')?.addEventListener('click', safe(async () => {
      const btnOk = box.querySelector('[data-ok]'), btnRej = box.querySelector('[data-rej]');
      btnOk.disabled = true; if (btnRej) btnRej.disabled = true;
      let res;
      try { res = await DB.call('dl.claim', { id }); }
      catch (x) { btnOk.disabled = false; if (btnRej) btnRej.disabled = false; throw x; }
      stopHoldUi();
      if (repVista) repVista = 'curso';
      await volver();
      abrirMapaNegocio(id, (res && res.bizLoc) || bLoc || null, 'repartidor');
    }));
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
  let enNegocios = false, filtro = '', modFiltro = '';
  const setEnNegocios = v => { enNegocios = !!v; window.__egEnNegocios = enNegocios; if (!enNegocios) { modFiltro = ''; window.__egFiltrarNegocios = null; } };
  /** Busca negocios/empresas por nombre, usuario, giro, ciudad/departamento, módulos O por cualquier producto/sección/descripción de su catálogo (kw), aunque no se vea en la tarjeta. */
  function shopMatch(b, rawQ, dep, mun, modF) {
    if (dep && b.dc && b.dc !== dep) return false;
    if (mun && b.mc && b.mc !== mun) return false;
    if (modF === 'cat' && b.hasCatalog === false) return false;
    if (modF === 'bil' && !b.hasBilling) return false;
    if (modF === 'quo' && !b.hasQuotes) return false;
    const q = llano(rawQ || '').trim();
    if (!q) return true;
    const hay = llano([b.name, b.uname, b.categoryName, b.town, b.dep, b.kw].filter(Boolean).join(' '));
    return q.split(/\s+/).filter(Boolean).every(w => hay.includes(w));
  }
  function shopModPills(b) {
    const out = [];
    if (b.hasCatalog !== false) out.push('<span class="dlmpill cat">Catálogo</span>');
    if (b.hasBilling) out.push('<span class="dlmpill bil">Pago de facturas</span>');
    if (b.hasQuotes) out.push('<span class="dlmpill quo">Servicios</span>');
    return out.length ? `<div class="dlshop-mods">${out.join('')}</div>` : '';
  }
  function shopSubLine(b) {
    if (b.hasCatalog !== false) {
      return `${b.open ? '<span class="dlopen">● Abierto</span>' : 'Cerrado'}${b.count ? ` · ${b.count} ${b.count === 1 ? 'producto' : 'productos'}` : (b.categoryName ? ' · ' + e(b.categoryName) : '')}`;
    }
    const parts = [];
    if (b.categoryName) parts.push(e(b.categoryName));
    if (b.hasBilling) parts.push('Recaudo y planes');
    else if (b.hasQuotes) parts.push('Cotizaciones y citas');
    return `<span class="dlopen">● Disponible</span>${parts.length ? ' · ' + parts.join(' · ') : ''}`;
  }
  const shopCardHTML = b => `<article class="card dlshop" tabindex="0" role="button" data-biz="${b.id}">`
    + `<div class="dlshop-media">${b.photo ? `<img src="${e(b.photo)}" alt="">` : `<div class="dlshop-ini">${e((b.name || '?').charAt(0))}</div>`}${townBadge(b.town)}</div>`
    + `<div class="dlshop-body">${shopModPills(b)}<b>${e(b.name)}</b><small>${shopSubLine(b)}</small>${b.hasBilling && !(S.me && String(S.me.id) === String(b.id)) ? `<button type="button" class="btn dlok dlshop-pay" data-pay-biz="${b.id}">${ic('tag', 15)} Pagar factura / plan</button>` : ''}</div></article>`;

  const render0 = window.render;
  window.render = function () { const r = render0.apply(this, arguments); tabs(); run(menu); marcarRep(); if (enNegocios && S.tab === 'home') run(seccionNegocios); else if (S.tab === 'home' && S.sec === 'emp') run(seccionEmpresas); return r; };
  tabs(); run(menu);

  // Lo que publican los negocios en su catálogo sale en Inicio, igual para todos.
  async function productos() {
    if (S.tab !== 'home' || S.sec !== 'all') return;
    if (Date.now() - feedAt > 60000) { feedAt = Date.now(); feed = DB.call('dl.feed').catch(() => []); }
    const list = await feed, m = document.querySelector('#m');
    if (!list.length || S.tab !== 'home' || S.sec !== 'all' || m.querySelector('[data-feed]')) return;
    const el = document.createElement('section'); el.dataset.feed = '1'; el.className = 'wrap'; el.style.cssText = 'flex:none;padding-top:16px';
    el.innerHTML = '<h2>Pide a los negocios</h2><div class="dlfeed">' + list.map(p => `<div class="box dlfcard">${townBadge(p.town)}${ph(p, 'wide')}<b>${e(p.title)}</b><br><small>${e(p.shop)}</small><br>${$(p.price)}${p.bajo ? ' <small class="dltag bajo">Bajo pedido</small>' : ''}<br><button type="button" class="btn" data-shop="${p.biz}" data-title="${e(p.title)}">Pedir</button></div>`).join('') + '</div>';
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
    let qShop = '', mShop = '';
    const hasBilAny = list.some(b => b.hasBilling), hasQuoAny = list.some(b => b.hasQuotes);
    const pillsHtml = (hasBilAny || hasQuoAny) ? `<div class="dlsecs" data-shop-mods style="margin:0 0 10px"><button type="button" class="on" data-smod="">Todos</button><button type="button" data-smod="cat">Con catálogo</button>${hasBilAny ? '<button type="button" data-smod="bil">Pago de facturas</button>' : ''}${hasQuoAny ? '<button type="button" data-smod="quo">Servicios</button>' : ''}</div>` : '';
    show('Negocios y empresas', (S.me ? '<button class="btn b4" data-mine>Mis pedidos</button>' : '')
      + (list.length ? `<label class="sq dlbusca-box" style="margin:8px 0 10px">${ic('search', 18)}<input type="search" class="dlbusca" data-shop-q placeholder="Buscar empresa, producto de catálogo, factura o servicio…" aria-label="Buscar negocio, factura o producto" autocomplete="off"><small class="dlbcnt" data-shop-cnt>${list.length}</small></label>${pillsHtml}` : '')
      + err + '<div data-shop-list></div>');
    box.querySelector('[data-mine]')?.addEventListener('click', safe(orders));
    const paintShops = () => {
      const l = list.filter(b => shopMatch(b, qShop, '', '', mShop));
      const cnt = box.querySelector('[data-shop-cnt]'); if (cnt) cnt.textContent = (qShop.trim() || mShop) ? `${l.length} de ${list.length}` : String(list.length);
      const wrap = box.querySelector('[data-shop-list]');
      wrap.innerHTML = l.length ? '<div class="dlcat">' + l.map(shopCardHTML).join('') + '</div>'
        : `<p>${list.length ? 'Ningún negocio o empresa coincide con esa búsqueda.' : 'Todavía no hay negocios ni empresas verificadas.'}</p>`;
      wrap.querySelectorAll('[data-pay-biz]').forEach(btn => {
        btn.onclick = ev => { ev.stopPropagation(); window.egPayBill(+btn.dataset.payBiz); };
      });
      wrap.querySelectorAll('[data-biz]').forEach(d => {
        d.onclick = () => { box.close(); pv(String(d.dataset.biz)); };
        d.onkeydown = ev => { if (ev.key === 'Enter' && ev.target === d) d.onclick(); };
      });
    };
    const sq = box.querySelector('[data-shop-q]');
    if (sq) sq.oninput = () => { qShop = sq.value; paintShops(); };
    box.querySelectorAll('[data-smod]').forEach(btn => {
      btn.onclick = () => {
        mShop = btn.dataset.smod || '';
        box.querySelectorAll('[data-smod]').forEach(x => x.classList.toggle('on', x === btn));
        paintShops();
      };
    });
    paintShops();
  }
  async function catalog() {
    const { allowed, items } = await DB.call('dl.config', {});
    if (!allowed) return config();
    show('Catálogo', '<div class="dltop"><button class="btn b4" data-back>Volver</button><button class="btn" data-new>Agregar producto</button></div>' + err
      + busca(items) + (items.length ? '<div class="dlcat">' + items.map(p => `<article class="dlitem" data-citem data-sec="${e(p.section || '')}" data-q="${itemQ(p)}">${ph(p, 'wide') || '<div class="dlnoph">Sin foto</div>'}<div>${p.section ? `<small class="dlsec-lbl">${e(p.section)}</small>` : ''}<b>${e(p.title)}</b><strong>${$(p.price)}</strong>${stockInfo(p)}<button class="btn b4" data-ed="${p.id}">Editar</button></div></article>`).join('') + '</div>'
        : '<p>Tu catálogo está vacío. Agrega tu primer producto.</p>'));
    const form = p => {
      let fotos = [...(p.photos || [])];
      const esBajo0 = !!p.bajo;
      show(p.id ? 'Editar producto' : 'Nuevo producto', inp('name', 'Nombre', p.title || '') + inp('section', 'Sección (ej. Salchipapas, Bebidas)', p.section || '') + inp('desc', 'Descripción (opcional)', p.desc || '') + inp('price', 'Precio', p.price || '', 'number')
        + '<fieldset class="dlmodo" id="dl_inv_fs"><legend>Disponibilidad del producto</legend>'
        + `<label><input type="radio" name="dl_inv" value="qty"${!esBajo0 ? ' checked' : ''}> Por cantidad</label>`
        + `<label><input type="radio" name="dl_inv" value="bajo"${esBajo0 ? ' checked' : ''}> Bajo pedido <small style="color:var(--mut);font-weight:400">(se prepara al pedirlo)</small></label>`
        + '</fieldset>'
        + `<div id="dl_stock_w"${esBajo0 ? ' hidden' : ''}>` + inp('stock', 'Cantidad disponible (vacío = sin límite)', esBajo0 ? '' : (p.stock ?? ''), 'number') + '</div>'
        + '<p><b>Fotos</b> (hasta 6). La primera es la portada.</p><div class="dlfotos" data-fotos></div><input type="file" accept="image/*" multiple id="dl_photo" hidden><p><label><input type="checkbox" id="dl_av"' + (p.available === false ? '' : ' checked') + '> Disponible</label></p>' + err
        + '<div class="dlsave"><button class="btn b4" data-back>Volver</button>' + (p.id ? '<button class="btn b4" data-del>Eliminar</button>' : '') + '<button class="btn dlok" data-save>Guardar</button></div>');
      const grid = box.querySelector('[data-fotos]'), file = box.querySelector('#dl_photo'), stockW = box.querySelector('#dl_stock_w');
      const isBajo = () => box.querySelector('[name="dl_inv"][value="bajo"]').checked;
      box.querySelectorAll('[name="dl_inv"]').forEach(r => r.onchange = () => { stockW.hidden = isBajo(); });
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
        const btn = box.querySelector('[data-save]'), bajo = isBajo(); btn.disabled = true;
        try { await cargando; await DB.call('dl.itemSave', { id: p.id, name: v('name'), section: v('section'), desc: v('desc'), price: +v('price'), bajo, stock: bajo ? '' : v('stock'), available: box.querySelector('#dl_av').checked, photos: fotos }); }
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
      b.onclick = () => { filtro = ''; S.q = ''; S.sec = 'all'; if (S.tab !== 'home') go('home'); setEnNegocios(true); render(); document.querySelector('#m').scrollTop = 0; };
      after.after(b);
    });
  }

  let pendientes = 0, pendFacturas = 0, nuevos = null, nuevasFacturas = null, firmaRep = '';
  function paintBadge() {
    const tot = pendientes + pendFacturas;
    document.querySelectorAll('[data-dlp]').forEach(b => {
      let i = b.querySelector('.dlbdg');
      if (!tot) return i?.remove();
      if (!i) { i = document.createElement('i'); i.className = 'dlbdg'; b.appendChild(i); }
      i.textContent = tot;
    });
  }
  function badge(list) {
    if (list) {
      pendientes = list.filter(o => (role === 'biz' ? !o.mine : o.mine) && !['entregado', 'rechazado', 'cancelado', 'no entregado'].includes(o.status)).length;
      const n = list.filter(o => !o.mine && o.status === 'creado').map(o => o.id);
      if (nuevos && n.some(id => !nuevos.includes(id))) toast('Tienes un pedido nuevo');
      nuevos = n;
    }
    paintBadge();
  }
  function badgeBills(list) {
    if (Array.isArray(list)) {
      pendFacturas = list.filter(b => (role === 'biz' ? !b.mine : b.mine) && b.status === 'pendiente').length;
      const n = list.filter(b => !b.mine && b.status === 'pendiente').map(b => b.id);
      if (nuevasFacturas && n.some(id => !nuevasFacturas.includes(id))) toast('Nuevo pago de factura reportado');
      nuevasFacturas = n;
    }
    paintBadge();
  }
  const escribiendo = () => document.activeElement?.matches('input:not([type=checkbox]),textarea,select');
  let ocupado = false;
  /* R4: se integra en el latido único app.pulse de app.js en vez de abrir otro setInterval de red cada 8 s */
  window.__egDlMode = () => {
    if (!S.me || !roleFor) return '';
    if (role === 'courier') return (repVista && !escribiendo()) ? 'courier' : '';
    return 'orders';
  };
  window.__egDlApply = async r => {
    if (!r || ocupado || !S.me) return;
    ocupado = true;
    try {
      if (role === 'courier') {
        if (r.courier && repVista && !escribiendo()) {
          const f = JSON.stringify(r.courier);
          if (firmaRep && f !== firmaRep && repVista && !escribiendo()) await pintarRep();
          firmaRep = f;
        }
      } else {
        if (Array.isArray(r.orders)) {
          badge(r.orders);
          syncBizLiveGps(r.orders);
          checkAutoPopupListo(r.orders);
          syncFastOrderPulse(r.orders);
          if (box?.open && box.dataset.v === 'orders' && box.dataset.sig !== JSON.stringify(r.orders) && !escribiendo() && !document.querySelector('#lb')) {
            const y = box.scrollTop; await orders(); box.scrollTop = y;
          }
        }
        if (Array.isArray(r.bills)) {
          badgeBills(r.bills);
          if (box?.open && box.dataset.v === 'bills' && box.dataset.bsig !== JSON.stringify(r.bills) && !escribiendo()) {
            const y = box.scrollTop; await billsView(); box.scrollTop = y;
          }
        }
      }
    } finally { ocupado = false; }
  };
  async function refrescar() {
    if (typeof window.egPulse === 'function') return window.egPulse(true);
  }

  async function menu() {
    if (!S.me) return;
    if (roleFor !== S.me.id) { roleFor = S.me.id; rolePending = DB.call('dl.role').catch(x => { roleFor = null; throw x; }); }
    role = await rolePending;
    if (role === 'biz' && window.F0 && (!F0.flags || !F0.flags.me)) { try { await F0.load(); } catch (_) {} }
    setTimeout(() => { badge(); if (nuevos === null) refrescar(); }, 0);
    const bizLbl = myBizLabel();
    const label = role === 'courier' ? 'Entregas' : role === 'biz' ? bizLbl : 'Pedidos';
    const open = () => role === 'courier' ? abrirRep('entregas') : run(orders);
    // .nbtm es la barra inferior del celular; .nuser es la parte derecha del encabezado en computador.
    for (const [place, cls] of [['#nav .nbtm', 'nb'], ['#nav .nuser', 'nlk']]) {
      const at = document.querySelector(place);
      if (!at) continue;
      const prev = at.querySelector('[data-dl]');
      if (prev) {
        if (role === 'biz') {
          const sp = prev.querySelector('span');
          if (sp) sp.textContent = bizLbl; else prev.textContent = bizLbl;
        }
        continue;
      }
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.dl = '1'; b.className = cls; b.onclick = open;
      if (role === 'courier') { at.querySelector(`[data-onclick="go('favs')"]`)?.remove(); barraRep(at, cls); continue; }
      if (role === 'biz') at.querySelector(`[data-onclick="go('favs')"]`)?.remove();
      if (role === 'biz' && cls === 'nb') { barraNegocio(at, bizLbl); continue; }
      b.innerHTML = cls === 'nb' ? ic('case', 22) + '<span>' + label + '</span>' : label;
      if (role !== 'biz') { b.dataset.dlp = '1'; const chat = at.querySelector(`[data-onclick="go('chat')"]`); chat ? chat.after(b) : cls === 'nb' ? at.appendChild(b) : at.prepend(b); }   // el negocio tiene su propio botón «Mi empresa» / «Mi negocio»
      if (role === 'biz') {
        const c = document.createElement('button');
        c.type = 'button'; c.dataset.dl = '1'; c.dataset.dlp = '1'; c.className = cls; c.onclick = () => run(orders);
        c.innerHTML = cls === 'nb' ? ic('case', 22) + '<span>' + bizLbl + '</span>' : bizLbl;
        cls === 'nb' ? at.appendChild(c) : at.prepend(c);
      }
    }
  }

  // Barra del celular del negocio: Inicio, Publicar, Mi empresa / Mi negocio, Mensajes, Mi perfil.
  function barraNegocio(at, bizLbl) {
    const q = t => at.querySelector(`[data-onclick="go('${t}')"]`);
    const c = document.createElement('button');
    c.type = 'button'; c.dataset.dl = '1'; c.dataset.dlp = '1'; c.className = 'nb'; c.onclick = () => run(orders);
    c.innerHTML = ic('case', 22) + '<span>' + (bizLbl || myBizLabel()) + '</span>';
    q('pub')?.after(c);
  }

  // Negocios es una sección como las demás (también sin cuenta).
  for (const n of ['setSec', 'go']) {
    const f0 = window[n];
    window[n] = function (t) { setEnNegocios(false); cerrarRep(); return f0.apply(this, arguments); };
  }
  async function seccionNegocios() {
    setEnNegocios(true);
    const m = document.querySelector('#m'), lay = m.querySelector('.cw.lay');
    document.querySelectorAll('.ntabs button, .mtabs button').forEach(b => b.classList.toggle('on', !!b.dataset.shoptab));
    if (!lay) return;
    lay.style.display = 'block';
    lay.innerHTML = '<section class="res"><p>Cargando negocios y empresas…</p></section>';
    const titulo = m.querySelector('.sbox .bh'), q = m.querySelector('#q');
    if (titulo) titulo.textContent = 'Negocios, catálogos, facturas y servicios';
    if (q) { q.value = filtro; q.placeholder = 'Buscar empresa, producto de catálogo, pago de facturas o servicio…'; q.setAttribute('aria-label', q.placeholder); }
    const list = await DB.call('dl.shops');
    if (!enNegocios || !lay.isConnected) return;
    const hasBilAny = list.some(b => b.hasBilling), hasQuoAny = list.some(b => b.hasQuotes);
    const pintarLista = () => {
      if (q) filtro = q.value;
      const l = list.filter(b => shopMatch(b, filtro, S.dep, S.mun, modFiltro));
      const filterBar = (hasBilAny || hasQuoAny) ? `<div class="dlsecs" style="margin:0 0 14px"><button type="button" class="${!modFiltro ? 'on' : ''}" data-smod="">Todos (${list.filter(b => shopMatch(b, filtro, S.dep, S.mun, '')).length})</button><button type="button" class="${modFiltro === 'cat' ? 'on' : ''}" data-smod="cat">Con catálogo</button>${hasBilAny ? `<button type="button" class="${modFiltro === 'bil' ? 'on' : ''}" data-smod="bil">Pago de facturas</button>` : ''}${hasQuoAny ? `<button type="button" class="${modFiltro === 'quo' ? 'on' : ''}" data-smod="quo">Servicios y citas</button>` : ''}</div>` : '';
      lay.innerHTML = `<section class="res"><div class="rh"><div class="rtw"><h2 class="rtt">Negocios y empresas</h2><span>${l.length}${l.length === 1 ? ' resultado' : ' resultados'}</span></div>${S.me ? `<button class="btn b4" data-mine style="width:auto">${role === 'biz' ? myBizLabel() : 'Mis pedidos'}</button>` : ''}</div>${filterBar}`
        + (l.length ? '<div class="grid">' + l.map(shopCardHTML).join('') + '</div>'
          : `<div class="empty">${list.length ? 'Ningún negocio o empresa coincide con tu búsqueda.' : 'Todavía no hay negocios ni empresas verificadas.'}</div>`) + '</section>';
      lay.querySelector('[data-mine]')?.addEventListener('click', () => run(orders));
      lay.querySelectorAll('[data-smod]').forEach(btn => {
        btn.onclick = () => { modFiltro = btn.dataset.smod || ''; pintarLista(); };
      });
      lay.querySelectorAll('[data-pay-biz]').forEach(btn => {
        btn.onclick = ev => { ev.stopPropagation(); window.egPayBill(+btn.dataset.payBiz); };
      });
      lay.querySelectorAll('[data-biz]').forEach(c => {
        c.onclick = () => pv(String(c.dataset.biz));
        c.onkeydown = ev => { if (ev.key === 'Enter' && ev.target === c) c.onclick(); };
      });
    };
    window.__egFiltrarNegocios = pintarLista;
    if (q) q.oninput = () => { filtro = q.value; pintarLista(); };
    pintarLista();
  }

  // Sección Empresas: las empresas verificadas con sus categorías; al tocar una se abre su perfil.
  let empresas = null, empresasAt = 0, empCat = '', pintarEmpresas = null;
  // Al cambiar departamento o municipio solo se llama a hl(): hay que repintar también las empresas.
  const hl0 = window.hl;
  window.hl = function () { const r = hl0.apply(this, arguments); pintarEmpresas?.(); return r; };
  async function seccionEmpresas() {
    if (!empresas || Date.now() - empresasAt > 60000) { empresas = await DB.call('dl.empresas'); empresasAt = Date.now(); }
    const lay = document.querySelector('#m .cw.lay');
    if (!lay || enNegocios || S.tab !== 'home' || S.sec !== 'emp' || !empresas.length) return;
    let box = document.querySelector('#m [data-empresas]');
    if (!box) { box = document.createElement('section'); box.className = 'cw'; box.dataset.empresas = '1'; lay.before(box); }
    const pintar = () => {
      const q = llano(document.querySelector('#q')?.value || S.q || '').trim();
      const zona = empresas.filter(b => (!S.dep || b.dc === S.dep) && (!S.mun || b.mc === S.mun) && (!q || llano([b.name, b.town, ...b.cats, b.kw].join(' ')).includes(q)));
      const cats = [...new Set(zona.flatMap(b => b.cats))].sort((a, b) => (a === 'Otros') - (b === 'Otros') || a.localeCompare(b, 'es'));
      if (empCat && !cats.includes(empCat)) empCat = '';
      const l = zona.filter(b => !empCat || b.cats.includes(empCat));
      box.innerHTML = `<div class="rh"><div class="rtw"><h2 class="rtt">Empresas</h2><span>${l.length}${l.length === 1 ? ' resultado' : ' resultados'}</span></div></div>`
        + (cats.length ? `<div class="dlsecs" style="margin:0 0 14px">${['', ...cats].map(c => `<button type="button" class="${empCat === c ? 'on' : ''}" data-ec="${e(c)}">${c ? e(c) : 'Todas'}</button>`).join('')}</div>` : '')
        + `<div class="grid" style="margin-bottom:18px">${l.map(b => `<article class="card dlshop" tabindex="0" role="button" data-emp="${b.id}"><div class="dlshop-media">${b.photo ? `<img src="${e(b.photo)}" alt="">` : `<div class="dlshop-ini">${e((b.name || '?').charAt(0))}</div>`}${townBadge(b.town)}</div><div class="dlshop-body">${b.cats.length ? `<div class="dlshop-mods">${b.cats.map(c => `<span class="dlmpill cat">${e(c)}</span>`).join('')}</div>` : ''}<b>${e(b.name)}</b><span class="cbtn">Ver perfil</span></div></article>`).join('')}</div>`;
      box.querySelectorAll('[data-ec]').forEach(x => { x.onclick = () => { empCat = x.dataset.ec; pintar(); }; });
      box.querySelectorAll('[data-emp]').forEach(c => {
        c.onclick = () => pv(String(c.dataset.emp));
        c.onkeydown = ev => { if (ev.key === 'Enter' && ev.target === c) c.onclick(); };
      });
    };
    pintarEmpresas = () => { if (S.sec === 'emp' && box.isConnected) pintar(); };
    pintar();
    const inp = document.querySelector('#q');
    if (inp && !inp.dataset.emp) { inp.dataset.emp = '1'; inp.addEventListener('input', () => pintarEmpresas?.()); }
  }

  // Pantallas del repartidor, iguales al boceto.
  let repVista = null, repEl = null;
  function barraRep(at, cls) {
    const q = t => at.querySelector(`[data-onclick="go('${t}')"]`);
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
        + (curso ? boton(`Ver entregas en curso (${d.mine.filter(o => STEPS[o.status]).length})`, 'data-curso') : '') + sub(d.blocked ? 'El administrador bloqueó tus pedidos.' : 'Pedidos listos para recoger')
        + (d.free.map(o => caja(`<b>${e(o.biz)}</b><br>Entrega en: ${e(o.barrio)}<br>${+o.paid ? 'Ya pagado: el negocio te paga el domicilio' : `Cobras: ${$(+o.subtotal + +o.fee)}`} · Ganas: <b style="color:#0a7d3c">${$(o.fee)}</b><div style="margin-top:8px">${boton('Aceptar entrega', `data-take="${o.id}"`)}</div>`)).join('') || caja('No hay pedidos listos.'));
    } else if (v === 'curso') {
      titulo = 'Entregas en curso';
      h = d.mine.filter(o => STEPS[o.status]).map(o => {
        const paso = { asignado: 0, recogido: 1, 'en camino': 2 }[o.status], adv = (t, to, lleno = true) => boton(t, `data-adv="${to}" data-id="${o.id}"`, lleno);
        const no = `<button data-adv="no entregado" data-id="${o.id}" class="btn dlno">No pude entregar</button>`;
        const dirNeg = o.bizLoc && o.bizLoc.at ? ` (${e(o.bizLoc.at)})` : '';
        const btnsMapa = paso === 0
          ? boton('📍 Ubicación del negocio (Abrir mapa)', `data-bizmap="${o.id}"`, false) + (o.lat ? boton('Ver mapa de entrega del cliente', `data-mapa="${o.id}"`, false) : '')
          : (o.lat ? boton('📍 Mapa del cliente (Entregar)', `data-mapa="${o.id}"`, false) : '') + boton('Ver ubicación del negocio', `data-bizmap="${o.id}"`, false);
        return caja(`<b style="font-size:17px">${e(o.client)}</b><br>Pedido ${nro(o)} · <b>${e(o.biz)}</b>${dirNeg}<br>${o.items.map(i => i.qty + ' × ' + e(i.title)).join(', ')}<br>Entregar en: ${e(o.barrio)} · ${e(o.ref)}<br>${+o.paid ? `<b>Ya está pagado: no le cobres al cliente.</b> El negocio te paga ${$(o.fee)} al recoger.` : `Cobras: <b>${$(+o.subtotal + +o.fee)}</b>`}`
          + '<div style="display:flex;flex-direction:column;gap:10px;margin-top:12px">' + btnsMapa
          + (paso === 0 ? campo('rep_code_' + o.id, `Código de recogida (pídelo a ${e(o.biz)})`, '4 dígitos') + adv('Recogí el pedido', 'recogido')
            : paso === 1 ? adv('Voy en camino', 'en camino') + no
            : campo('rep_code_' + o.id, `Código de entrega (pídelo a ${e(o.client)})`, '4 dígitos') + (+o.paid ? adv('Entregado', 'entregado') : campo('rep_amount_' + o.id, 'Dinero cobrado', $(+o.subtotal + +o.fee)) + adv('Entregado y cobrado', 'entregado')) + no) + '</div>');
      }).join('') || caja('No tienes entregas en curso.');
    } else {
      titulo = 'Mi dinero';
      const dato = (n, t) => `<div style="${CAJA};flex:1"><b style="font-size:24px">${$(n)}</b><div style="font-size:13px;color:#5f6b64">${t}</div></div>`;
      const debo = cuentas.list.filter(r => +r.courier === +d.me && +r.owed > 0);
      const hechas = d.mine.filter(o => o.status === 'entregado');
      h = `<div style="display:flex;gap:10px">${dato(d.won.today, 'Ganado hoy')}${dato(d.won.total, 'Ganado en total')}</div>` + sub('Por entregar a los negocios')
        + (debo.map(r => fila(e(r.bname), `Debes ${$(+r.owed)} · tope ${$(cuentas.cap)}`, r.late ? 'Atrasado' : '')).join('') || caja('No debes dinero.'))
        + (debo.length ? boton('Rendir dinero', 'data-rendir') : '') + sub('Historial de entregas')
        + (hechas.map(o => fila(`Pedido ${nro(o)}`, `${e(o.biz)} · ${e(String(o.created_at).slice(0, 10))}`, $(o.fee))).join('') || caja('Aún no hay entregas.'));
    }
    const escrito = [...el.querySelectorAll('input[id]')].map(i => [i.id, i.value]);
    el.innerHTML = `<div style="background:#064d27;color:#fff;padding:20px"><h1 style="margin:0;font-size:22px">${titulo}</h1></div><div style="padding:16px;display:flex;flex-direction:column;gap:12px;max-width:560px;margin:0 auto">${h}</div>`;
    escrito.forEach(([id, val]) => { const i = el.querySelector('#' + id); if (i) i.value = val; });
    el.querySelector('[data-on]')?.addEventListener('change', ev => run(async () => { await DB.call('dl.active', { on: ev.target.checked }); await pintarRep(); }));
    el.querySelector('[data-curso]')?.addEventListener('click', () => { repVista = 'curso'; run(pintarRep); });
    el.querySelectorAll('[data-take]').forEach(b => b.onclick = () => run(() => take(+b.dataset.take)));
    el.querySelectorAll('[data-bizmap]').forEach(b => b.onclick = () => {
      const o = d.mine.find(x => +x.id === +b.dataset.bizmap);
      abrirMapaNegocio(+b.dataset.bizmap, o ? o.bizLoc : null, 'repartidor');
    });
    el.querySelectorAll('[data-mapa]').forEach(b => b.onclick = () => { const o = d.mine.find(x => +x.id === +b.dataset.mapa); window.open(`https://maps.google.com/?q=${+o.lat},${+o.lng}`, '_blank', 'noopener'); });
    el.querySelector('[data-rendir]')?.addEventListener('click', () => toast('Entrega el efectivo al negocio. Él confirma que lo recibió.'));
    el.querySelectorAll('[data-adv]').forEach(b => b.onclick = () => run(async () => {
      const to = b.dataset.adv, data = { id: +b.dataset.id, status: to };
      if (to === 'recogido' || to === 'entregado') data.code = el.querySelector('#rep_code_' + data.id).value.trim();
      if (to === 'entregado') data.amount = +(el.querySelector('#rep_amount_' + data.id)?.value.replace(/\D/g, '') || 0);
      if (to === 'no entregado') { data.reason = prompt('Motivo'); if (data.reason === null) return; }
      await DB.call('dl.advance', data);
      if ((to === 'entregado' || to === 'no entregado') && d.mine.filter(o => STEPS[o.status]).length < 2) repVista = 'entregas';
      await pintarRep();
    }));
  }

  // Perfil de la empresa o negocio: muestra acciones de Pago de facturas / Cotizaciones y, si usa catálogo con productos, su catálogo.
  const pvR0 = window.pvR;
  window.pvR = function (id) { const r = pvR0.apply(this, arguments); run(() => catalogoPerfil(id)); return r; };
  async function catalogoPerfil(id) {
    const c = await DB.call('dl.profile', { biz: +id });
    const at = document.querySelector('#ov .pvc');
    if (!c || S.pvId !== id || !at || at.querySelector('[data-catp]')) return;
    const hasItems = c.hasCatalog !== false && Array.isArray(c.items) && c.items.length > 0;
    const hasModsCard = !!c.hasBilling || !!c.hasQuotes;
    if (!hasItems && !hasModsCard) return;
    const own = S.me && String(S.me.id) === String(id);
    // Actualizar chip "Empresa" -> "Negocio" en el encabezado si corresponde
    if (c.kind === 'negocio') {
      document.querySelectorAll('#ov .pvm .chip').forEach(ch => {
        if (ch.textContent.trim() === 'Empresa' && ch.lastChild) ch.lastChild.textContent = ' Negocio';
      });
    }
    const el = document.createElement('div'); el.dataset.catp = '1';
    let html = '';
    if (hasModsCard) {
      html += `<div class="box dlpv-mods"><div class="dlcat-hd" style="margin:0 0 8px"><div class="dlmod-pills">${c.categoryName ? `<span class="dlmpill">${e(c.categoryName)}</span>` : ''}${c.hasBilling ? '<span class="dlmpill bil">Pago de facturas / planes</span>' : ''}${c.hasQuotes ? '<span class="dlmpill quo">Servicios y cotizaciones</span>' : ''}</div>${!hasItems ? townBadge(c.town, 'inline') : ''}</div>`
        + `<p style="margin:0 0 ${own ? '0' : '10px'};font-size:13.5px;color:var(--mut)">${c.hasBilling && c.hasQuotes ? 'Esta empresa recibe pagos o reportes de facturas/planes y atiende cotizaciones o citas.' : c.hasBilling ? 'Esta empresa recibe pagos o consultas de facturas, mensualidades, planes o cuotas.' : 'Solicita una cotización o agenda tu servicio directo con esta empresa.'}</p>`
        + (own ? '' : `<div class="dlpv-btns">${c.hasBilling ? `<button type="button" class="btn dlok" data-pv-bill="${e(id)}">${ic('tag', 17)} Pagar o consultar factura / plan</button>` : ''}${c.hasQuotes ? `<button type="button" class="btn ${c.hasBilling ? 'b4' : 'b3'}" data-pv-quo="${e(id)}">${ic('wrench', 17)} Cotizar o agendar servicio</button>` : ''}</div>`)
        + '</div>';
    }
    if (hasItems) {
      html += `<div class="dlcat-hd"><h2 style="margin:0">Catálogo</h2>${townBadge(c.town, 'inline')}</div>`
        + busca(c.items)
        + (c.direct
          ? '<div class="dlcat">' + c.items.map(p => `<button type="button" class="dlitem dltap" data-citem data-sec="${e(p.section || '')}" data-q="${itemQ(p)}"${c.orders && !own && (p.bajo || p.stock !== 0) ? ` data-pedir-neg="${p.id}"` : ''}>${p.photo ? `<img src="${e(p.photo)}" alt="">` : '<span class="dlnoph">Sin foto</span>'}${p.section ? `<small class="dlsec-lbl">${e(p.section)}</small>` : ''}<b>${e(p.title)}</b><strong>${$(p.price)}</strong>${stockInfo(p)}</button>`).join('') + '</div>'
          : c.items.map(p => `<div class="box" data-citem data-sec="${e(p.section || '')}" data-q="${itemQ(p)}"><div class="dlrow">${ph(p)}<div class="dlinfo">${p.section ? `<small class="dlsec-lbl">${e(p.section)}</small>` : ''}<b>${e(p.title)}</b> · <strong>${$(p.price)}</strong>${p.desc ? `<small>${e(p.desc)}</small>` : ''}${stockInfo(p)}</div></div>${own || !c.orders || (!p.bajo && p.stock === 0) ? '' : `<button type="button" class="btn dlok dluno" data-pedir-neg="${p.id}">Hacer pedido</button>`}</div>`).join(''))
        + (own ? '' : c.orders ? '' : '<p>Este negocio aún no recibe pedidos.</p>');
    }
    el.innerHTML = html;
    el.querySelector('[data-pv-bill]')?.addEventListener('click', () => {
      if (typeof window.egPayBill === 'function') return window.egPayBill(+id, c);
      run(() => egChatDraft(id, 'Hola, quiero pagar o consultar mi factura / plan. Mi número de referencia o cédula es: '));
    });
    el.querySelector('[data-pv-quo]')?.addEventListener('click', () => {
      run(() => egChatDraft(id, 'Hola, me gustaría solicitar una cotización o agendar un servicio: '));
    });
    el.querySelectorAll('[data-pedir-neg]').forEach(b => b.onclick = () => run(async () => {
      if (!S.me) return needAcc();
      const m = await DB.call('dl.menu', { biz: +id });
      if (!m) throw new Error('Este negocio ya no recibe pedidos');
      ov(); cart(m, b.dataset.pedirNeg);
    }));
    at.prepend(el);
  }

  /* =====================================================================
   * Fase C (E6 & E7): Módulo «Pagar factura / plan / cuota»
   *  - window.egPayBill(bizId): formulario de pago con planes sugeridos o valor libre + comprobante imagen/PDF
   *  - billReceiptView(b): recibo con código único (EG-...)
   *  - billsView(): bandeja de recaudos (empresa) y mis pagos de facturas (cliente)
   *  - billConfigView(): configuración de referencia, planes frecuentes e instrucciones de pago
   * ===================================================================== */
  const BILL_METHODS = { transferencia: 'Transferencia / Nequi / Daviplata', efectivo: 'Efectivo / Punto físico', online: 'Pago en línea' };
  const BILL_ST = { pendiente: 'En verificación', confirmado: 'Confirmado', rechazado: 'Rechazado' };
  const fmtWhen = ts => ts ? new Date(ts).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }) : '';

  async function readProofFile(file) {
    if (file.type === 'application/pdf') {
      if (file.size > 5 * 1024 * 1024) throw new Error('El PDF es muy pesado (máx. 5 MB)');
      return file;   // db.js packPayload lo envía directo como Blob binario por multipart/form-data
    }
    if (!/^image\//.test(file.type)) throw new Error('Elige una foto (JPG, PNG, WEBP) o un PDF');
    return shrink(file);
  }

  function billReceiptView(b, fromPay = false) {
    box && (box.oninput = null);
    const stCls = b.status === 'confirmado' ? 'ok' : b.status === 'rechazado' ? 'rej' : 'pend';
    show('Recibo de pago', '<button class="btn b4" data-back>Volver</button>'
      + `<div class="box dlrcpt ${stCls}">`
      + `<div class="dlrcpt-hd"><span class="dlrcpt-st ${stCls}">${e(BILL_ST[b.status] || b.status)}</span><code class="dlrcpt-code">${e(b.receiptCode)}</code></div>`
      + (fromPay ? '<p style="margin:6px 0 10px;font-size:13.5px;color:var(--mut)">Tu reporte y comprobante fueron enviados a la empresa y quedaron registrados en su conversación de Mensajes.</p>' : '')
      + `<div class="dlrcpt-amt">${$(b.amount)}</div>`
      + `<dl class="dlrcpt-dl">`
      + `<div><dt>Empresa</dt><dd>${e(b.bizName)}</dd></div>`
      + `<div><dt>Concepto / Plan</dt><dd>${e(b.concept)}</dd></div>`
      + `<div><dt>Referencia</dt><dd>${e(b.refCode)}</dd></div>`
      + `<div><dt>Titular</dt><dd>${e(b.payerName)}</dd></div>`
      + `<div><dt>Medio</dt><dd>${e(BILL_METHODS[b.method] || b.method)}</dd></div>`
      + `<div><dt>Fecha reporte</dt><dd>${e(fmtWhen(b.createdTs) || b.createdAt)}</dd></div>`
      + (b.resolvedTs ? `<div><dt>Fecha respuesta</dt><dd>${e(fmtWhen(b.resolvedTs))}</dd></div>` : '')
      + (b.note ? `<div><dt>Nota</dt><dd>${e(b.note)}</dd></div>` : '')
      + (b.reason ? `<div><dt>Motivo rechazo</dt><dd style="color:#b42318;font-weight:700">${e(b.reason)}</dd></div>` : '')
      + `</dl>`
      + `<div class="dlacts" style="margin-top:12px">`
      + `<button type="button" class="btn b4" data-copy-rcpt>Copiar código</button>`
      + (b.proofUrl ? (b.proofPdf ? `<a class="btn b4" href="${e(b.proofUrl)}" target="_blank" rel="noopener">Ver comprobante PDF</a>` : `<button type="button" class="btn b4" data-ph="${e(JSON.stringify([b.proofUrl]))}">Ver comprobante</button>`) : '')
      + `<button type="button" class="btn dlok" data-go-bills>Ir a mis facturas</button>`
      + `</div></div>` + err);
    box.querySelector('[data-back]').onclick = safe(billsView);
    box.querySelector('[data-go-bills]').onclick = safe(billsView);
    box.querySelector('[data-copy-rcpt]').onclick = () => {
      const txt = `${b.receiptCode} · ${b.bizName} · ${b.concept} · ${$(b.amount)} · Ref. ${b.refCode}`;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => toast('Recibo copiado'), () => {});
      else toast(b.receiptCode);
    };
  }

  window.egPayBill = (bizId) => run(async () => {
    if (!S.me) return needAcc();
    if (typeof accOk === 'function' && !accOk()) return accStop();
    const info = await DB.call('bill.publicConfig', { biz: +bizId });
    const cfg = info.cfg || {};
    if (!cfg.active) throw new Error('Esta empresa pausó temporalmente la recepción de facturas');
    ov();
    const plans = Array.isArray(cfg.plans) ? cfg.plans : [];
    const allowCustom = cfg.allowCustom !== false || !plans.length;
    let proofPayload = '', selIdx = plans.length ? 0 : -1;

    show('Pagar a ' + e(info.name), '<button class="btn b4" data-back>Volver</button>'
      + (info.town ? `<div class="dlsubhead">${townBadge(info.town, 'inline')}</div>` : '')
      + (cfg.instructions ? `<div class="box dlmod-box"><b style="display:block;margin-bottom:4px">Medios e instrucciones de pago</b><div class="dlbill-inst">${e(cfg.instructions)}</div></div>` : '<p class="dlhint" style="margin-top:0">Realiza tu transferencia o pago a la empresa y adjunta aquí tu comprobante con el número de referencia.</p>')
      + (plans.length ? `<label>Elige tu plan o concepto<div class="dlbill-plans" data-bplans>`
        + plans.map((pl, idx) => `<button type="button" class="dlbplan${idx === 0 ? ' on' : ''}" data-pidx="${idx}"><b>${e(pl.name)}</b><strong>${$(pl.amount)}</strong></button>`).join('')
        + (allowCustom ? `<button type="button" class="dlbplan${selIdx === -1 ? ' on' : ''}" data-pidx="-1"><b>Otro valor o factura</b><small>Escribir concepto y monto</small></button>` : '')
        + `</div></label>` : '')
      + `<div id="dl_bcustom"${plans.length && selIdx >= 0 ? ' hidden' : ''}>`
      + inp('bconcept', 'Concepto de pago (ej.: Factura mayo, Cuota #3)', plans[0] ? plans[0].name : 'Pago de factura')
      + inp('bamount', 'Valor pagado (COP)', plans[0] ? plans[0].amount : '', 'number')
      + `</div>`
      + inp('bref', cfg.refLabel || 'Cédula, contrato o referencia de pago', '')
      + (cfg.refHint ? `<small class="dlhint" style="display:block;margin:-8px 0 10px">${e(cfg.refHint)}</small>` : '')
      + inp('bpayer', 'Nombre del titular', (S.me && S.me.name) || '')
      + `<fieldset class="dlmodo"><legend>Medio utilizado</legend>`
      + `<label><input type="radio" name="dl_bmeth" value="transferencia" checked> Transferencia / Nequi / Daviplata</label>`
      + `<label><input type="radio" name="dl_bmeth" value="efectivo"> Efectivo / Punto autorizado</label>`
      + `</fieldset>`
      + `<label>Comprobante de pago <small data-bproof-req style="font-weight:400;color:var(--mut)">(foto o PDF, máx. 5 MB)</small><input class="in" type="file" id="dl_bproof" accept="image/*,application/pdf"></label>`
      + `<small class="dlhint" data-bproof-note style="display:block;margin:-6px 0 10px"></small>`
      + inp('bnote', 'Nota opcional', '')
      + err
      + `<div class="dlbar"><button type="button" class="btn dlok" data-bsend>Enviar pago y generar recibo</button></div>`);

    box.querySelector('[data-back]').onclick = () => box.close();
    const custWrap = box.querySelector('#dl_bcustom');
    box.querySelectorAll('[data-pidx]').forEach(btn => {
      btn.onclick = () => {
        selIdx = +btn.dataset.pidx;
        box.querySelectorAll('[data-pidx]').forEach(x => x.classList.toggle('on', x === btn));
        if (selIdx >= 0 && plans[selIdx]) {
          custWrap.hidden = true;
          box.querySelector('#dl_bconcept').value = plans[selIdx].name;
          box.querySelector('#dl_bamount').value = plans[selIdx].amount;
        } else {
          custWrap.hidden = false;
          box.querySelector('#dl_bconcept').value = '';
          box.querySelector('#dl_bamount').value = '';
          box.querySelector('#dl_bconcept').focus();
        }
      };
    });

    const proofIn = box.querySelector('#dl_bproof'), proofNote = box.querySelector('[data-bproof-note]');
    let loadingProof = Promise.resolve();
    proofIn.onchange = () => {
      const f = proofIn.files && proofIn.files[0];
      proofPayload = '';
      if (!f) { proofNote.textContent = ''; return; }
      proofNote.textContent = 'Preparando comprobante…';
      loadingProof = readProofFile(f).then(res => {
        proofPayload = res;
        proofNote.textContent = 'Comprobante listo: ' + f.name;
      }).catch(x => {
        proofIn.value = '';
        proofNote.textContent = '';
        box.querySelector('[data-err]').textContent = x.message;
      });
    };

    box.querySelector('[data-bsend]').onclick = safe(async () => {
      const btn = box.querySelector('[data-bsend]');
      btn.disabled = true;
      try {
        await loadingProof;
        const method = box.querySelector('input[name="dl_bmeth"]:checked')?.value || 'transferencia';
        const chosen = (selIdx >= 0 && plans[selIdx]) ? plans[selIdx] : null;
        const concept = chosen ? chosen.name : v('bconcept');
        const amount = chosen ? +chosen.amount : +v('bamount');
        const res = await DB.call('bill.pay', {
          biz: +bizId,
          refCode: v('bref'),
          payerName: v('bpayer'),
          concept,
          amount,
          method,
          note: v('bnote'),
          proof: proofPayload
        });
        toast('Pago enviado · Recibo ' + res.receiptCode);
        billReceiptView(res, true);
      } finally {
        btn.disabled = false;
      }
    });
  });

  async function billsView() {
    box && (box.oninput = null);
    const list = await DB.call('bill.list', {});
    badgeBills(list);
    const mods = myMods(), isBiz = role === 'biz';
    const incoming = list.filter(b => !b.mine), outgoing = list.filter(b => b.mine);
    const pendIn = incoming.filter(b => b.status === 'pendiente').length;
    const sumOk = incoming.filter(b => b.status === 'confirmado').reduce((t, b) => t + b.amount, 0);

    const cardBill = b => {
      const stCls = b.status === 'confirmado' ? 'ok' : b.status === 'rechazado' ? 'rej' : 'pend';
      const proofBtn = b.proofUrl
        ? (b.proofPdf ? `<a class="btn b4" href="${e(b.proofUrl)}" target="_blank" rel="noopener">Ver PDF</a>` : `<button type="button" class="btn b4" data-ph="${e(JSON.stringify([b.proofUrl]))}">Ver comprobante</button>`)
        : '';
      return `<div class="box dlorder dlbill-row ${stCls}">`
        + `<span class="dlst ${stCls}">${e(BILL_ST[b.status] || b.status)}</span>`
        + `<b>${$(b.amount)}</b> · <span>${e(b.concept)}</span><br>`
        + `<small style="color:var(--mut)">Recibo <code>${e(b.receiptCode)}</code> · ${e(fmtWhen(b.createdTs) || b.createdAt)}</small><br>`
        + `${b.mine ? `Empresa: <b>${e(b.bizName)}</b>` : `Pagador: <b>${e(b.payerName)}</b>`}`
        + ` · Ref.: <b>${e(b.refCode)}</b> · ${e(BILL_METHODS[b.method] || b.method)}`
        + (b.note ? `<br><small>Nota: ${e(b.note)}</small>` : '')
        + (b.reason ? `<br><small style="color:#b42318;font-weight:700">Motivo rechazo: ${e(b.reason)}</small>` : '')
        + `<div class="dlacts">`
        + `${proofBtn}<button type="button" class="btn b4" data-rcpt="${b.id}">Recibo</button>`
        + (!b.mine && b.status === 'pendiente' ? `<button type="button" class="btn dlok" data-bdec="${b.id}" data-bok="1">Confirmar pago</button><button type="button" class="btn dlno" data-bdec="${b.id}" data-bok="">Rechazar</button>` : '')
        + `</div></div>`;
    };

    let body = '<div class="dltop"><button class="btn b4" data-back>Volver</button>'
      + (isBiz && mods.hasBilling ? '<button class="btn b4" data-bcfg>Configurar facturas</button>' : '')
      + '<button class="btn b4" data-r>Actualizar</button></div>' + err;

    if (isBiz && (mods.hasBilling || incoming.length)) {
      body += `<div class="box dlmod-box" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">`
        + `<div><small style="color:var(--mut)">Total recaudado confirmado</small><h2 style="margin:2px 0 0">${$(sumOk)}</h2></div>`
        + `<div><span class="dlmpill bil">${pendIn} por verificar</span></div></div>`
        + `<h3 class="dlh">Pagos recibidos (${incoming.length})</h3>`
        + (incoming.length ? incoming.map(cardBill).join('') : '<p style="color:var(--mut)">Aún no has recibido pagos de facturas o planes.</p>');
    }
    if (!isBiz || outgoing.length) {
      body += `<h3 class="dlh">Mis pagos enviados (${outgoing.length})</h3>`
        + (outgoing.length ? outgoing.map(cardBill).join('') : '<p style="color:var(--mut)">Aún no has pagado facturas desde Easify Go. Busca una empresa con insignia <b>Pago de facturas</b> en Negocios.</p>');
    }

    show(isBiz && mods.hasBilling ? 'Facturas y recaudos' : 'Mis facturas', body);
    box.dataset.v = 'bills';
    box.dataset.bsig = JSON.stringify(list);
    box.querySelector('[data-back]').onclick = safe(orders);
    box.querySelector('[data-r]').onclick = safe(billsView);
    box.querySelector('[data-bcfg]')?.addEventListener('click', safe(billConfigView));
    box.querySelectorAll('[data-rcpt]').forEach(btn => {
      btn.onclick = () => {
        const found = list.find(x => x.id === +btn.dataset.rcpt);
        if (found) billReceiptView(found, false);
      };
    });
    box.querySelectorAll('[data-bdec]').forEach(btn => {
      btn.onclick = safe(async () => {
        const ok = !!btn.dataset.bok;
        let reason = '';
        if (!ok) {
          reason = prompt('Escribe el motivo del rechazo (ej.: comprobante ilegible o referencia no coincide):');
          if (reason === null) return;
          if (reason.trim().length < 3) throw new Error('Escribe un motivo claro para el cliente');
        }
        await DB.call('bill.decide', { id: +btn.dataset.bdec, ok, reason: reason.trim() });
        toast(ok ? 'Pago confirmado y recibo emitido' : 'Pago rechazado');
        await billsView();
      });
    });
  }

  async function billConfigView() {
    box && (box.oninput = null);
    const { verified, cfg } = await DB.call('bill.myConfig', {});
    if (!verified) {
      show('Configurar facturas', '<button class="btn b4" data-back>Volver</button><p>Disponible cuando tu empresa o negocio esté aprobado y con insignia <b>Verificado</b>.</p>');
      box.querySelector('[data-back]').onclick = safe(orders);
      return;
    }
    const plansTxt = (cfg.plans || []).map(p => `${p.name}: ${p.amount}`).join('\n');
    const parsePlans = raw => raw.split('\n').map(l => l.match(/^(.+?):\s*\$?([\d.]+)\s*$/)).filter(Boolean).map(m => ({ name: m[1].trim(), amount: +m[2].replace(/\./g, '') }));

    show('Configurar facturas y planes', '<button class="btn b4" data-back>Volver</button>'
      + `<p><label><input type="checkbox" id="dl_b_act"${cfg.active ? ' checked' : ''}> Recibir pagos y reportes de facturas / planes</label></p>`
      + inp('b_lbl', '¿Qué dato le pides al cliente para identificar su pago?', cfg.refLabel || 'Cédula, contrato o referencia de pago')
      + inp('b_hint', 'Ejemplo o ayuda debajo del campo (opcional)', cfg.refHint || 'Ej.: Cédula del titular o Contrato #1045')
      + `<label>Planes o conceptos frecuentes (opcional, uno por línea: <code>Nombre: valor</code>)<textarea class="in" id="dl_b_plans" rows="5" placeholder="Plan Fibra 100 Mbps: 65000&#10;Mensualidad completa: 80000">${e(plansTxt)}</textarea></label>`
      + `<p><label><input type="checkbox" id="dl_b_cust"${cfg.allowCustom ? ' checked' : ''}> Permitir que el cliente también escriba otro valor manual de factura</label></p>`
      + `<label>Instrucciones y cuentas para transferir (Nequi, Bancolombia, Daviplata, punto físico)<textarea class="in" id="dl_b_inst" rows="4" placeholder="Ej.: Nequi 310 000 0000 a nombre de Mi Empresa SAS · Ahorros Bancolombia 123-456789-00">${e(cfg.instructions || '')}</textarea></label>`
      + err + '<button class="btn dlok" data-save>Guardar configuración</button>');

    box.querySelector('[data-back]').onclick = safe(orders);
    box.querySelector('[data-save]').onclick = safe(async () => {
      const btn = box.querySelector('[data-save]'); btn.disabled = true;
      try {
        await DB.call('bill.saveConfig', {
          active: box.querySelector('#dl_b_act').checked,
          refLabel: v('b_lbl'),
          refHint: v('b_hint'),
          plans: parsePlans(v('b_plans')),
          allowCustom: box.querySelector('#dl_b_cust').checked,
          instructions: v('b_inst')
        });
        if (window.F0) await F0.load();
        toast('Configuración de facturas guardada');
        btn.textContent = 'Guardado ✓';
      } finally {
        btn.disabled = false;
      }
    });
  }

  const route0 = window.nfRoute;
  window.nfRoute = function (d) {
    route0.apply(this, arguments);
    if (d && S.me && (!d.to || String(d.to) === String(S.me.id))) {
      if (d.bill) run(billsView);
      else if (d.openBizMap) {
        vistosListo.add(+d.openBizMap);
        run(async () => { await orders(); abrirMapaNegocio(+d.openBizMap, null, 'cliente'); });
      } else if (d.dl) d.rep ? abrirRep('entregas') : run(orders);
    }
  };
})();