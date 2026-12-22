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
    box.innerHTML = `<div class="dlhead"><h2>${title}</h2><button class="btn b4" data-x>Cerrar</button></div>${html}`;
    box.querySelector('[data-x]').onclick = () => box.close();
    if (!box.open) box.showModal();
  }
  // Dentro de un <dialog> modal los toast quedan detrás: los errores se muestran aquí.
  const safe = f => async () => { const out = box.querySelector('[data-err]'); out.textContent = ''; try { await f(); } catch (x) { out.textContent = x.message; } };
  const err = '<p data-err role="alert" style="color:#c00"></p>';
  const inp = (id, label, val = '', type = 'text') => `<label>${label}<input class="in" id="dl_${id}" type="${type}" value="${e(val)}"></label>`;
  const v = id => box.querySelector('#dl_' + id).value.trim();

  function cart(m) {
    let pos = {};
    show(e(m.name), (m.open ? '' : `<p><b>Cerrado ahora.</b> Horario: ${m.from} a ${m.to}</p>`)
      + m.items.map(p => `<p>${p.photo ? `<img src="${e(p.photo)}" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:10px;vertical-align:middle"> ` : ''}<small>${e(p.section)}</small> <b>${e(p.title)}</b> · ${$(p.price)}<br>${e(p.desc)} <input class="in" type="number" min="0" max="20" value="0" data-p="${p.id}" data-price="${p.price}" aria-label="Cantidad de ${e(p.title)}"> <button type="button" class="btn b4" data-pedir="${p.id}">Pedir</button></p>`).join('')
      + `<label>Barrio<select class="in" id="dl_barrio">${m.zones.map(z => `<option value="${e(z.name)}" data-fee="${z.fee}">${e(z.name)} (${$(z.fee)})</option>`).join('')}</select></label>`
      + inp('ref', 'Referencia (ej. frente a la tienda X)') + '<button class="btn b4" data-geo>Usar mi ubicación</button><p>Toca el mapa o arrastra el pin hasta tu puerta.</p><div data-map style="height:220px"></div><p data-sum></p>'
      + '<p>Pagas el total en efectivo al recibir.</p>' + err + `<button class="btn" data-go${m.open ? '' : ' disabled'}>Enviar pedido</button>`);
    const qs = () => [...box.querySelectorAll('[data-p]')];
    const sum = () => { const s = qs().reduce((t, i) => t + i.dataset.price * (+i.value || 0), 0), f = +box.querySelector('#dl_barrio').selectedOptions[0].dataset.fee; box.querySelector('[data-sum]').innerHTML = `Pedido ${$(s)} + domicilio ${$(f)} = <b>${$(s + f)}</b>`; };
    box.oninput = sum; sum();
    box.querySelectorAll('[data-pedir]').forEach(b => b.onclick = () => { const i = box.querySelector(`[data-p="${b.dataset.pedir}"]`); if (!+i.value) i.value = 1; sum(); b.textContent = 'Agregado ✓'; box.querySelector('#dl_barrio').scrollIntoView({ behavior: 'smooth' }); });
    let map, pin;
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
      try { await DB.call('dl.order', Object.assign({ biz: m.biz, barrio: v('barrio'), ref: v('ref'), qty: Object.fromEntries(qs().map(i => [i.dataset.p, +i.value])) }, pos)); }
      finally { btn.disabled = false; }
      box.oninput = null; await orders();
    });
  }

  const NEXT = { creado: ['aceptado', 'rechazado'], aceptado: ['listo', 'preparando', 'cancelado'], preparando: ['listo', 'cancelado'] };
  const LABEL = { aceptado: 'Confirmar', rechazado: 'Rechazar', preparando: 'Preparando', listo: 'Listo para recoger', cancelado: 'Cancelar' };
  async function orders() {
    const list = await DB.call('dl.list'); box && (box.oninput = null);
    show(role === 'biz' ? 'Mi negocio' : 'Mis pedidos', '<button class="btn b4" data-r>Actualizar</button> '
      + (role === 'biz' ? '<button class="btn b4" data-cat>Catálogo</button> <button class="btn b4" data-cfg>Horario y barrios</button> <button class="btn b4" data-shops>Ver negocios</button>' : '')
      + (role === 'admin' ? '<button class="btn b4" data-cfg>Barrios y tarifas</button> <button class="btn b4" data-rep>Repartidores</button>' : '')
      + (role === 'client' ? '<button class="btn b4" data-shops>Negocios</button> <button class="btn b4" data-rep>Soy repartidor</button>' : '')
      + (role === 'client' ? '' : ' <button class="btn b4" data-acc>Cuentas</button>') + err + (list.map(o => {
      const acts = o.mine ? (o.status === 'creado' ? ['cancelado'] : []) : NEXT[o.status] || [];
      return `<div class="box"><b>#${o.id} · ${e(o.status)}</b> · ${o.mine ? 'Tu pedido a ' : 'Pedido de '}${e(o.who)}<br>${o.items.map(i => i.qty + '× ' + e(i.title)).join(', ')}<br>${e(o.barrio)} · ${e(o.ref)}${o.lat ? ` · <a target="_blank" rel="noopener" href="https://maps.google.com/?q=${+o.lat},${+o.lng}">mapa</a>` : ''}<br>Pedido ${$(o.sub)} + domicilio ${$(o.fee)} = <b>${$(o.sub + o.fee)}</b> · pago en efectivo${o.reason ? '<br>Motivo: ' + e(o.reason) : ''}${o.code ? `<br><b>${o.mine ? 'Código de entrega (dáselo al repartidor al recibir)' : 'Código de recogida (dáselo al repartidor)'}: ${e(o.code)}</b>` : ''}<br>${acts.map(a => `<button class="btn b4" data-id="${o.id}" data-s="${a}">${LABEL[a]}</button>`).join(' ')}</div>`;
    }).join('') || '<p>Aún no hay pedidos.</p>'));
    box.querySelector('[data-r]').onclick = safe(orders);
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
  async function config(mun = '27001') {
    const { allowed, cfg: c, base, muns } = await DB.call('dl.config', { mun });
    const txt = z => e(z.map(x => x.name + ': ' + x.fee).join('\n'));
    const parse = s => s.split('\n').map(l => l.match(/^(.+):\s*\$?([\d.]+)\s*$/)).filter(Boolean).map(m => ({ name: m[1].trim(), fee: +m[2].replace(/\./g, '') }));
    if (S.role === 'admin') {
      show('Barrios y tarifas base', `<label>Municipio<select class="in" id="dl_mun">${muns.map(m => `<option value="${m.id}"${m.id === mun ? ' selected' : ''}>${e(m.name)}</option>`).join('')}</select></label><label>Uno por línea (Niño Jesús: 4000)<textarea class="in" id="dl_zones" rows="10">${txt(base)}</textarea></label>` + err + '<button class="btn" data-save>Guardar</button>');
      box.querySelector('[data-save]').onclick = safe(async () => { await DB.call('dl.baseSave', { mun, zones: parse(v('zones')) }); await orders(); });
      box.querySelector('#dl_mun').onchange = ev => run(() => config(ev.target.value));
      return;
    }
    if (!allowed) return show('Mis domicilios', '<p>Disponible para empresas y negocios aprobados y verificados.</p>');
    const chk = (id, label, on) => `<p><label><input type="checkbox" id="dl_${id}"${on ? ' checked' : ''}> ${label}</label></p>`;
    show('Mis domicilios', chk('active', 'Hago domicilios', c.active) + chk('open', 'Abierto (quítalo para cerrar ya)', c.openNow) + inp('from', 'Abre', c.from, 'time') + inp('to', 'Cierra', c.to, 'time') + inp('min', 'Pedido mínimo', c.min, 'number')
      + `<label>Barrios y tarifa, uno por línea (Niño Jesús: 4000)<textarea class="in" id="dl_zones" rows="5">${txt(c.zones.length ? c.zones : base)}</textarea></label>`
      + err + '<button class="btn" data-save>Guardar</button>');
    box.querySelector('[data-save]').onclick = safe(async () => {
      const zones = parse(v('zones'));
      await DB.call('dl.save', { active: box.querySelector('#dl_active').checked, openNow: box.querySelector('#dl_open').checked, from: v('from'), to: v('to'), min: +v('min'), zones });
      await orders();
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
    if (r.gone) { show('Pedido tomado', '<p>Otro repartidor ya confirmó este pedido.</p>' + err + '<button class="btn b4" data-back>Ver otros</button>'); box.querySelector('[data-back]').onclick = safe(courier); return; }
    show(`Pedido #${id}`, (r.wait ? '<p role="status"><b>En espera.</b> Otro repartidor lo está confirmando. Si no lo confirma, pasa a ti.</p>' : '<p>Tienes 90 segundos para confirmarlo.</p>') + err
      + (r.wait ? '' : '<button class="btn" data-ok>Confirmar que lo llevo</button> ') + '<button class="btn b4" data-back>Volver</button>');
    const mark = box.querySelector('[data-err]');
    const t = setTimeout(() => { if (box.open && mark.isConnected) run(() => r.wait ? take(id) : courier()); }, r.wait ? 4000 : r.secs * 1000);
    const free = async () => { clearTimeout(t); if (!r.wait) await DB.call('dl.release', { id }); };
    box.querySelector('[data-back]').onclick = safe(async () => { await free(); await courier(); });
    box.querySelector('[data-x]').onclick = () => { box.close(); free().catch(() => {}); };
    box.querySelector('[data-ok]')?.addEventListener('click', safe(async () => { await DB.call('dl.claim', { id }); clearTimeout(t); await courier(); }));
  }

  const STEPS = { asignado: ['recogido'], recogido: ['en camino', 'entregado', 'no entregado'], 'en camino': ['entregado', 'no entregado'] };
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
  window.render = function () { const r = render0.apply(this, arguments); tabs(); run(menu); run(bandeja); if (enNegocios && S.tab === 'home') run(seccionNegocios); return r; };
  tabs(); run(menu);

  // Lo que publican los negocios en su catálogo sale en Inicio, igual para todos.
  async function productos() {
    if (S.tab !== 'home' || S.sec !== 'all') return;
    if (Date.now() - feedAt > 60000) { feedAt = Date.now(); feed = DB.call('dl.feed').catch(() => []); }
    const list = await feed, m = document.querySelector('#m');
    if (!list.length || S.tab !== 'home' || S.sec !== 'all' || m.querySelector('[data-feed]')) return;
    const el = document.createElement('section'); el.dataset.feed = '1'; el.className = 'wrap'; el.style.cssText = 'flex:none;padding-top:16px';
    el.innerHTML = '<h2>Pide a los negocios</h2><div class="dlfeed">' + list.map(p => `<div class="box">${p.photo ? `<img src="${e(p.photo)}" alt="">` : ''}<b>${e(p.title)}</b><br><small>${e(p.shop)}</small><br>${$(p.price)}<br><button type="button" class="btn" data-shop="${p.biz}">Pedir</button></div>`).join('') + '</div>';
    el.querySelectorAll('[data-shop]').forEach(b => b.onclick = () => run(async () => {
      if (!S.me) return needAcc();
      const shop = await DB.call('dl.menu', { biz: +b.dataset.shop });
      if (shop) cart(shop);
    }));
    m.prepend(el);
  }

  async function accounts() {
    box && (box.oninput = null);
    const { cap, list } = await DB.call('dl.accounts');
    show('Cuentas', `<p>El efectivo se rinde una vez al día. Tope: ${$(cap)} por repartidor y negocio.</p>` + err + (list.map(r => `<div class="box"><b>${e(r.cname)}</b> → ${e(r.bname)}<br>Por rendir: <b>${$(+r.owed)}</b>${r.late ? ' · <b style="color:#c00">atrasado</b>' : ''}<br>${+r.n} entregados · vendido ${$(+r.sold)} · domicilios ${$(+r.fees)}${r.canConfirm ? `<br><button class="btn b4" data-pay="${+r.courier}" data-amount="${+r.owed}">Confirmar que recibí ${$(+r.owed)}</button>` : ''}</div>`).join('') || '<p>Aún no hay entregas.</p>'));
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
    show('Catálogo', '<button class="btn" data-new>Agregar producto</button> <button class="btn b4" data-back>Volver</button>' + err + items.map(p => `<div class="box">${p.photo ? `<img src="${e(p.photo)}" alt="" style="width:64px;height:64px;object-fit:cover"> ` : ''}<b>${e(p.title)}</b> · ${$(p.price)}${p.available ? '' : ' · Agotado'} <button class="btn b4" data-ed="${p.id}">Editar</button></div>`).join(''));
    const form = p => {
      show(p.id ? 'Editar producto' : 'Nuevo producto', inp('name', 'Nombre', p.title || '') + inp('section', 'Sección (ej. Salchipapas, Bebidas)', p.section || '') + inp('desc', 'Descripción', p.desc || '') + inp('price', 'Precio', p.price || '', 'number')
        + '<label>Foto<input class="in" type="file" accept="image/*" id="dl_photo"></label><p><label><input type="checkbox" id="dl_av"' + (p.available === false ? '' : ' checked') + '> Disponible</label></p>' + err
        + '<button class="btn" data-save>Guardar</button> <button class="btn b4" data-back>Volver</button>' + (p.id ? ' <button class="btn b4" data-del>Eliminar</button>' : ''));
      box.querySelector('[data-save]').onclick = safe(async () => {
        const f = box.querySelector('#dl_photo').files[0];
        await DB.call('dl.itemSave', { id: p.id, name: v('name'), section: v('section'), desc: v('desc'), price: +v('price'), available: box.querySelector('#dl_av').checked, photo: f ? await shrink(f) : '' });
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

  async function menu() {
    if (!S.me) return;
    if (roleFor !== S.me.id) { roleFor = S.me.id; rolePending = DB.call('dl.role').catch(x => { roleFor = null; throw x; }); }
    role = await rolePending;
    if (role === 'client') return;   // el cliente entra por la pestaña «Negocios»
    const label = role === 'courier' ? 'Entregas' : role === 'biz' ? 'Mi negocio' : 'Pedidos';
    const open = () => run(role === 'courier' ? courier : orders);
    // .nbtm es la barra inferior del celular; .nuser es la parte derecha del encabezado en computador.
    for (const [place, cls] of [['#nav .nbtm', 'nb'], ['#nav .nuser', 'nlk']]) {
      const at = document.querySelector(place);
      if (!at || at.querySelector('[data-dl]')) continue;
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.dl = '1'; b.className = cls; b.onclick = open;
      if (role === 'biz') at.querySelector(`[onclick="go('favs')"]`)?.remove();
      if (role === 'biz' && cls === 'nb') { barraNegocio(at); continue; }
      b.innerHTML = cls === 'nb' ? ic('case', 22) + '<span>' + label + '</span>' : label;
      cls === 'nb' ? at.appendChild(b) : at.prepend(b);
      if (role === 'biz') {
        const c = document.createElement('button');
        c.type = 'button'; c.dataset.dl = '1'; c.className = cls; c.onclick = () => run(catalog);
        c.innerHTML = cls === 'nb' ? ic('plus', 22) + '<span>Catálogo</span>' : 'Catálogo';
        cls === 'nb' ? at.appendChild(c) : b.after(c);
      }
    }
  }

  // Barra del celular del negocio: Inicio, Publicar, Catálogo, Mensajes, Mi perfil.
  function barraNegocio(at) {
    const q = t => at.querySelector(`[onclick="go('${t}')"]`);
    const c = document.createElement('button');
    c.type = 'button'; c.dataset.dl = '1'; c.className = 'nb'; c.onclick = () => run(catalog);
    c.innerHTML = ic('grid', 22) + '<span>Catálogo</span>';
    q('pub')?.after(c);
  }

  // Negocios es una sección como las demás (también sin cuenta).
  for (const n of ['setSec', 'go']) {
    const f0 = window[n];
    window[n] = function (t) { if (n === 'setSec' || t !== 'home') enNegocios = false; return f0.apply(this, arguments); };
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
        + (l.length ? '<div class="grid">' + l.map(b => `<article class="card" tabindex="0" role="button" data-biz="${b.id}">${b.photo ? `<img src="${e(b.photo)}" alt="" style="width:100%;aspect-ratio:4/3;object-fit:cover">` : '<div style="aspect-ratio:4/3;background:var(--gt)"></div>'}<div style="padding:12px 16px"><b>${e(b.name)}</b><br><small>${e(b.town || '')}${b.open ? ' · Abierto' : ''}</small></div></article>`).join('') + '</div>' : '<div class="empty">Todavía no hay negocios con catálogo.</div>') + '</section>';
      lay.querySelector('[data-mine]')?.addEventListener('click', () => run(orders));
      lay.querySelectorAll('[data-biz]').forEach(c => {
        c.onclick = () => pv(String(c.dataset.biz));
        c.onkeydown = ev => { if (ev.key === 'Enter') c.onclick(); };
      });
    };
    if (q) { q.value = filtro; q.placeholder = 'Nombre del negocio'; q.oninput = () => { filtro = q.value; pintarLista(); }; }
    pintarLista();
  }

  // Perfil del negocio: muestra su catálogo y permite pedir.
  const pvR0 = window.pvR;
  window.pvR = function (id) { const r = pvR0.apply(this, arguments); run(() => catalogoPerfil(id)); return r; };
  async function catalogoPerfil(id) {
    const c = await DB.call('dl.profile', { biz: +id });
    const at = document.querySelector('#ov .pvc');
    if (!c || !c.items.length || S.pvId !== id || !at || at.querySelector('[data-catp]')) return;
    const el = document.createElement('div'); el.dataset.catp = '1';
    el.innerHTML = '<h2 style="margin:18px 0 10px">Catálogo</h2>' + c.items.map(p => `<div class="box">${p.photo ? `<img src="${e(p.photo)}" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:10px;vertical-align:middle"> ` : ''}<b>${e(p.title)}</b> · ${$(p.price)}<br><small>${e(p.desc)}</small></div>`).join('')
      + (S.me && String(S.me.id) === id ? '' : c.orders ? '<button class="btn b3" data-pedir-neg>Hacer pedido</button>' : '<p>Este negocio aún no recibe pedidos.</p>');
    el.querySelector('[data-pedir-neg]')?.addEventListener('click', () => run(async () => {
      if (!S.me) return needAcc();
      const m = await DB.call('dl.menu', { biz: +id });
      if (!m) throw new Error('Este negocio ya no recibe pedidos');
      ov(); cart(m);
    }));
    at.prepend(el);
  }

  // Los pedidos llegan a Mensajes: pestañas Pedidos / Chats y el historial.
  let vista = 'pedidos';
  async function bandeja() {
    const m = document.querySelector('#m');
    if (!S.me || S.tab !== 'chat' || S.th) return;
    if (roleFor !== S.me.id) await menu();
    if (await rolePending !== 'biz' || S.tab !== 'chat' || S.th || m.querySelector('[data-bandeja]')) return;
    const el = document.createElement('section'); el.dataset.bandeja = '1';
    m.prepend(el);
    await pintar(el);
  }
  async function pintar(el) {
    const chats = el.parentNode.querySelector(':scope > .wrap');
    if (chats) chats.style.display = vista === 'chats' ? '' : 'none';
    el.style.cssText = 'padding:12px 16px' + (vista === 'chats' ? '' : ';flex:1;min-height:0;overflow:auto');
    const btn = (v, t) => `<button class="btn${vista === v ? '' : ' b4'}" data-v="${v}">${t}</button> `;
    const items = o => o.items.map(i => i.qty + '× ' + e(i.title)).join(', ');
    let html = btn('pedidos', 'Pedidos') + btn('chats', 'Chats') + btn('historial', 'Historial');
    const v0 = vista;
    if (v0 === 'pedidos') {
      const list = (await DB.call('dl.list')).filter(o => !o.mine && NEXT[o.status]);
      html += list.map(o => `<div class="box"><b>Pedido #${o.id} de ${e(o.who)}</b> · ${e(o.status)}<br>${items(o)}<br>Entrega: ${e(o.barrio)} · ${e(o.ref)}<br>Total: <b>${$(o.sub + o.fee)}</b><br>`
        + NEXT[o.status].map(s => `<button class="btn${s === 'rechazado' || s === 'cancelado' ? ' b4' : ''}" data-s="${s}" data-id="${o.id}">${LABEL[s]}</button> `).join('') + '</div>').join('') || '<p>No hay pedidos por atender.</p>';
      if (!(await DB.call('dl.config', {})).cfg.active) html += '<div class="box">Para recibir pedidos activa «Hago domicilios» y agrega tus barrios.<br><button class="btn" data-cfg>Activar domicilios</button></div>';
      html += '<p><button class="btn b4" data-mas>Opciones de mi negocio</button></p>';
    }
    if (v0 === 'historial') {
      const h = await DB.call('dl.history');
      html += `<div class="box">Total ganado (pedidos entregados)<h2>${$(h.total)}</h2></div>` + (h.orders.map(o => `<div class="box"><b>Pedido #${o.id}</b> · ${e(o.status)}<br>Cliente: ${e(o.who)}<br>${items(o)}<br>Entrega: ${e(o.barrio)} · ${e(o.ref)}<br>Fecha: ${e(o.date)}<br>Repartidor: <b>${e(o.courier || 'Aún sin asignar')}</b><br>Productos ${$(o.sub)} + domicilio ${$(o.fee)} = <b>${$(o.sub + o.fee)}</b></div>`).join('') || '<p>Aún no has confirmado pedidos.</p>');
    }
    if (v0 !== vista) return;
    el.innerHTML = html;
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { vista = b.dataset.v; run(() => pintar(el)); });
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => run(async () => {
      let reason = '';
      if (/rechazado|cancelado/.test(b.dataset.s)) { reason = prompt('Motivo'); if (reason === null) return; }
      await DB.call('dl.status', { id: +b.dataset.id, status: b.dataset.s, reason }); await pintar(el);
    }));
    el.querySelector('[data-mas]')?.addEventListener('click', () => run(orders));
    el.querySelector('[data-cfg]')?.addEventListener('click', () => run(() => config()));
  }

  const route0 = window.nfRoute;
  window.nfRoute = function (d) {
    route0.apply(this, arguments);
    if (d && d.dl && S.me && (!d.to || d.to === S.me.id)) run(d.rep ? courier : orders);
  };
})();