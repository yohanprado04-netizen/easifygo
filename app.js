const FW={},FWP={};let FWL=null,PPL={q:'',items:[]},PTAB='ads';
const APP_BASE=window.CM_BASE||'';
const PAGE_T='Easify Go · Clasificados Gratis en Colombia: Compra, Vende, Arrienda, Empleos y Servicios';
const live=x=>x.s==='ok'&&!x.paused&&!x.sold;
const IC={home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',building:'<path d="M5 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17M15 9h4a1 1 0 0 1 1 1v11M3 21h18M9 7h2M9 11h2M9 15h2"/>',tree:'<path d="M12 22v-7M12 15c-4 0-6-3-5-6 1-3 4-4 5-7 1 3 4 4 5 7 1 3-1 6-5 6z"/>',car:'<path d="M5 17H3v-5l2-5h14l2 5v5h-2M3 12h18"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/>',fridge:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M6 10h12M9 6v1M9 13v3"/>',phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',shirt:'<path d="M8 3L3 6l2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z"/>',case:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',heart:'<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>',plus:'<path d="M12 5v14M5 12h14"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',back:'<path d="M15 5l-7 7 7 7"/>',pin:'<path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',chat:'<path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-6.1A8 8 0 1 1 21 12z"/>',flag:'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',check:'<path d="M5 12l5 5 9-10"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',camera:'<path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="4"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',share:'<path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M7 11H6a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1h-1"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',megaphone:'<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12"/>',ban:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',tag:'<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.5" cy="7.5" r="1.5"/>',bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5L3 17.6 6.4 21l6.3-6.3a4 4 0 0 0 5-5.4l-2.4 2.4-2.6-.6-.6-2.6z"/>',utensils:'<path d="M6 3v8M9 3v8M6 7h3M7.5 11v10M17 3c-2 2-3 5-3 8h3v10"/>',paw:'<circle cx="6" cy="10" r="1.8"/><circle cx="10" cy="6" r="1.8"/><circle cx="14" cy="6" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M12 12c-3 0-5 3-5 5 0 2 2 2 3.5 1.5.9-.3 1.1-.5 1.5-.5s.6.2 1.5.5c1.5.5 3.5.5 3.5-1.5 0-2-2-5-5-5z"/>',book:'<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>',music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="M12 3c3 3 3 15 0 18M3 12h18"/>',laptop:'<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 20h20"/>',sofa:'<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2"/>',gift:'<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-3-5 0 .5 1.3 3 1 5 0zM12 8c2-4 6-3 5 0-.5 1.3-3 1-5 0z"/>',bike:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-8h5l3 8M10 8H8M13 8l-2 8"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 21c0-3.6 3-5.5 7-5.5s7 1.9 7 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 15.7c2.4.6 4 2.2 4 5.3"/>',send:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>'};
const ic=(n,s=20,f='none')=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${f}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;
Object.assign(IC,{archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',bellOff:'<path d="M8.7 3A6 6 0 0 1 18 8c0 2.7.6 4.5 1.3 5.8M17 17H3s3-2 3-9c0-.7.1-1.4.3-2M10.3 21a1.94 1.94 0 0 0 3.4 0M2 2l20 20"/>',chkc:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/><path d="m9 12 2 2 4-4"/>'});
/* Marca oficial de Easify Go y activos institucionales de administración (Ultra-HD) */
const LOGO='<img class="lg" src="'+APP_BASE+'logo.png?v=3" width="32" height="32" alt="" decoding="async">';
const ADM_BANNER=APP_BASE+'fotos/admin-banner.jpg?v=2',ADM_AV=APP_BASE+'fotos/admin-avatar.png?v=2';
const CATS=[['arr','Arriendos','home'],['prop','Propiedades','building'],['sol','Solares','tree'],['veh','Vehículos','car'],['ele','Electro','fridge'],['cel','Celulares','phone'],['rop','Ropa','shirt'],['emp','Empleos','case'],['srv','Servicios','wrench'],['evt','Eventos','music'],['var','Variedad','grid'],['otros','Otros','tag']];
const BAR=['Centro','Cabí','Kennedy','Niño Jesús','Yesca Grande','Los Álamos','La Playita','Barrio Obapo'];/* respaldo: si el servidor entregó la lista, la reemplaza */
if(window.Store&&Store.barrios&&Store.barrios.length){BAR.length=0;Store.barrios.forEach(b=>BAR.push(b))}
/* Sugerencias de barrio según el municipio elegido en ese mismo formulario (nunca los de Quibdó si es otro). */
const BMUN={};
document.addEventListener('focusin',async ev=>{
  const el=ev.target;if(!el||el.tagName!=='INPUT'||!(el.id==='f_l'||el.id==='p_b'||el.id==='dl_barrio'||el.id.endsWith('_barrio')))return;
  let mun='';
  for(let n=el.parentElement;n&&!mun;n=n.parentElement){const s=[...n.querySelectorAll('select')].find(x=>/^\d{5}$/.test(x.value));if(s)mun=s.value;if(n.id==='m'||n.id==='ov'||n.tagName==='DIALOG')break}
  if(!mun)mun=(window.S&&S.me&&S.me.mc)||(typeof S!=='undefined'&&S.me&&S.me.mc)||'';
  let dl=document.getElementById('mun_barrios');
  if(!dl){dl=document.createElement('datalist');dl.id='mun_barrios'}
  (el.closest('dialog')||document.body).appendChild(dl);
  el.setAttribute('list','mun_barrios');dl.textContent='';
  if(!mun)return;
  try{BMUN[mun]=BMUN[mun]||await DB.call('catalog.barriosMun',{mun});dl.textContent='';BMUN[mun].forEach(b=>{const o=document.createElement('option');o.value=b;dl.appendChild(o)})}catch(e){}
});
/* Fotos comerciales en alta definición 4:4:4 para banners y carrusel de acceso (viven en fotos/) */
const FOTOS=[0,1,2,3,4].map(i=>APP_BASE+'fotos/demo-'+i+'.jpg?v=3');
const SL=[['Publica gratis','Compra, vende y conecta sin comisiones'],['Pide sin salir de casa','Domicilios y pedidos directos a negocios'],['Negocios en internet','Catálogo digital, pedidos y facturación'],['Promociones y ofertas','Descuentos reales por tiempo limitado'],['Servicios y empleos','Profesionales, técnicos y vacantes']];
let L=[];
const ST={get(k,d){if(window.Store&&Store.owns(k)){const v=Store.get(k);return v===undefined?d:v}try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){if(window.Store&&Store.owns(k))return;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let U=ST.get('cm_users',[]);
L=ST.get('cm_listings',[]);
let S={tab:'home',sec:'all',cs:[],dep:'',mun:'',pT:[],pD:0,pH:false,eT:[],eW:'',eG:false,lim:48,q:'',role:'user',fav:new Set(ST.get('cm_favs',[])),form:{sec:'prod',c:'arr',ph:false},dark:ST.get('cm_theme',null)===null?matchMedia('(prefers-color-scheme: dark)').matches:ST.get('cm_theme',null)==='dark',me:null,auth:'in',sl:0};
S.me=U.find(u=>u.id===Store.meId())||null;S.guest=!S.me;if(S.me){S.role=S.me.role;if(S.role==='admin')S.tab='admin'}
(function(){const r=window.__SEO_ROUTE;if(!r)return;if(r.sec&&['all','prod','srv','emp','evt','promo'].includes(r.sec)){S.sec=r.sec;if(r.sec==='promo')S.f={min:'',max:'',barrio:'',foto:false,vf:false,ord:'desc'};if(r.sec==='evt')S.f={min:'',max:'',barrio:'',foto:false,vf:false,ord:'prox'}}if(r.cat){S.sec=r.cat==='evt'?'evt':['srv','emp'].includes(r.cat)?'srv':'prod';S.cs=[r.cat]}if(r.dep)S.dep=r.dep;if(r.mun){S.mun=r.mun;if(!S.dep)S.dep=r.mun.slice(0,2)}if(r.q)S.q=r.q;if(r.lid||r.cat||r.mun||r.sec||r.q)S.tab='home'})();
document.documentElement.dataset.theme=S.dark?'dark':'light';
function save(){ST.set('cm_cats',CUST);ST.set('cm_rq',RQ);ST.set('cm_rvc',RC);ST.set('cm_reports',RP);ST.set('cm_avisos',AV);ST.set('cm_ads',ADS);ST.set('cm_rates',R);ST.set('cm_chats',C);ST.set('cm_listings',L);ST.set('cm_favs',[...S.fav]);ST.set('cm_dark',S.dark)}
const $=s=>document.querySelector(s);
const cat=k=>CATS.find(c=>c[0]===k)||['x','Otros','tag'];
const fmt=(p,c)=>p?(c==='srv'||c==='var'?'Desde ':'')+'$'+p.toLocaleString('es-CO')+(c==='arr'?' / mes':''):(c==='evt'?'Entrada libre':'A convenir');
/* ---- Promociones: x.p es el precio de hoy; si hay oferta vigente, x.op es el precio normal y x.pu el último día (AAAA-MM-DD) ---- */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const isPromo=x=>x.op>0&&x.p>0&&x.p<x.op&&!!x.pu&&x.pu>=today(),dsc=x=>isPromo(x)?Math.max(1,Math.round((x.op-x.p)/x.op*100)):0;
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],untilT=pu=>pu===today()?'Termina hoy':'Hasta el '+(+pu.slice(8))+' '+MES[+pu.slice(5,7)-1];
const oldP=x=>isPromo(x)?`<s class="old">$${x.op.toLocaleString('es-CO')}</s>`:'';
/* ---- Eventos: categoría 'evt'. x.ea = inicio 'AAAA-MM-DD HH:MM' (hora de Colombia), x.et = tipo, x.loc = lugar, x.p = entrada (0 = libre).
   Un evento sale en la pestaña Eventos hasta el día en que ocurre; después solo lo ve quien lo publicó. ---- */
const EVT=[['con','Conciertos','music'],['fer','Ferias','gift'],['cul','Cultura','book'],['dep','Deportes','ball'],['cur','Cursos y talleres','laptop'],['gas','Gastronomía','utensils'],['neg','Negocios','case'],['otr','Otros','tag']];
const EVW=[['','Cualquier fecha'],['hoy','Hoy'],['fin','Este fin de semana'],['sem','Próximos 7 días'],['mes','Próximos 30 días']];
const EVCF={con:3,fer:3,cul:1,gas:2};   /* foto ilustrativa por tipo cuando el evento no trae foto */
const DIA=['dom','lun','mar','mié','jue','vie','sáb'],DIAL=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'],MESL=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const capz=s=>s.charAt(0).toUpperCase()+s.slice(1),ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),dPlus=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const evK=k=>EVT.find(e=>e[0]===k)||EVT[EVT.length-1],evOn=x=>!!x.ea&&x.ea.slice(0,10)>=today();
const evHr=ea=>{const h=+ea.slice(11,13);return (h%12||12)+':'+ea.slice(14,16)+(h<12?' a. m.':' p. m.')};
function evT(x,full){if(!x.ea)return '';const day=x.ea.slice(0,10),d=new Date(+day.slice(0,4),+day.slice(5,7)-1,+day.slice(8,10));
if(full)return DIAL[d.getDay()]+' '+d.getDate()+' de '+MESL[d.getMonth()]+' de '+d.getFullYear()+' · '+evHr(x.ea);
return (day===today()?'Hoy':day===dPlus(1)?'Mañana':capz(DIA[d.getDay()])+' '+d.getDate()+' '+MES[d.getMonth()])+' · '+evHr(x.ea)}
/* rangos del filtro de fecha; el fin de semana va de viernes a domingo (igual que en el servidor) */
const evRange=w=>{const dw=new Date().getDay();return w==='hoy'?[today(),today()]:w==='sem'?[today(),dPlus(7)]:w==='mes'?[today(),dPlus(30)]:w==='fin'?(dw===0?[today(),today()]:[dPlus(Math.max(0,5-dw)),dPlus(7-dw)]):null};
const evIn=(x,w)=>{const r=evRange(w),d=(x.ea||'').slice(0,10);return !r||(d>=r[0]&&d<=r[1])};
const MIN_PH=4,MAX_PH=15;
/* Eventos y Empresas: las fotos son libres (de 0 a 15); en las demás secciones el mínimo sigue siendo MIN_PH */
const minPh=sec=>sec==='evt'||sec==='emp'?0:MIN_PH;
/* Documentos para revisión (los ven solo la persona y el equipo): [clave, nombre, ayuda, obligatorio, máximo de fotos] */
const DOCS={veh:[['tp','Tarjeta de propiedad','Foto clara de la tarjeta (frente y, si puedes, reverso).',1,2],['pl','Foto de la placa','La placa del vehículo debe verse completa y legible.',1,1],['soat','SOAT vigente','Opcional.',0,1],['tm','Revisión técnico-mecánica','Opcional.',0,1]],sol:[['ct','Certificado de tradición y libertad','Del predio y reciente. Si lo tienes en PDF, toma una captura de cada hoja.',1,3]]};
const docsFor=c=>DOCS[c]||null;
/* App instalada (pantalla de inicio del iPhone o PWA): ahí no se muestran listas desplegables, solo el buscador de municipio */
const APPMODE=(()=>{try{return !!navigator.standalone||matchMedia('(display-mode: standalone)').matches}catch(e){return false}})();
const maxPh=c=>MAX_PH;   /* fotos por anuncio (todas las categorías): mínimo 4, máximo 15 */
const bg=c=>'background:var(--soft);color:var(--ga)';   /* fondo liso cuando el anuncio no tiene foto */
const pend=()=>L.filter(x=>x.s==='pend').length;
function toast(m,k){document.querySelectorAll('.toast').forEach(x=>x.remove());const t=document.createElement('div');t.className='toast'+(k?' '+k:'');t.setAttribute('role',k==='err'?'alert':'status');t.textContent=m;$('#app').appendChild(t);setTimeout(()=>t.remove(),Math.min(7000,Math.max(2400,String(m).length*70)))}
function go(t){if(t!=='chat'&&typeof chResetCtx==='function')chResetCtx();if(S.tab==='pub'&&t!=='pub'&&!S.edit){keep();draftSave()}if(t!=='pub'&&S.edit){S.edit=null;S.form=draftLoad()}if(!S.me&&S.guest&&t!=='home'&&t!=='favs')return needAcc(t);if(S.me&&t==='pub'&&!canPub())return accStop();if(S.me&&S.me.ob&&(t==='pub'||t==='chat')&&!$('#ob'))return obCheck(1);if(t==='chat'&&S.tab==='chat'){chResetCtx();S.th=null}S.tab=t;ov();render();$('#m').scrollTop=0}
function card(x,i){const nw=!!x.ts&&Date.now()-x.ts<864e5,sr=rt(x.uid),u=U.find(u=>u.id===x.uid),on=S.fav.has(x.id),lsec=lSec(x),sv=lsec==='srv',em=lsec==='emp',pr=isPromo(x),inP=pr&&S.tab==='home'&&S.sec==='promo',ev=lsec==='evt'||x.c==='evt',inE=ev&&!inP&&S.tab==='home'&&S.sec==='evt',
P=pr&&(S.sec==='promo'||x.c==='var')?`<div><s class="old" style="margin:0">$${x.op.toLocaleString('es-CO')}</s></div><div class="price">$${x.p.toLocaleString('es-CO')} <small>-${dsc(x)}%</small></div>`:`<div class="price">${fmt(x.p,x.c)}${oldP(x)}</div>`,
UN=pr?`<div class="until">${ic('clock',14)} <span>${untilT(x.pu)}</span></div>`:'',WH=ev&&x.ea?`<div class="until">${ic('cal',14)} <span>${evT(x)}</span></div>`:'',LOC=`<div class="loc">${ic('pin',14)} <span>${ev&&x.loc?esc(x.loc+' · '+(x.mun||'')):cardLoc(x)}</span></div>`,TR=`<div class="trust"><span class="sn">${u?esc(u.name):''}</span>${admB(u)}${sr.n?`<span class="st">${ic('star',14,'currentColor')} ${sr.a.toFixed(1)} <small>(${sr.n})</small></span>`:''}</div>`;
const secBadge=S.tab==='home'&&S.sec==='all'?(em?'<span class="tag t-emp">Empresa</span>':sv?`<span class="tag t-srv">${x.c==='emp'?'Empleo':'Servicio'}</span>`:ev?'<span class="tag t-evt">Evento</span>':''):'';
/* En Promociones la tarjeta sigue el orden de una oferta: vendedor, precio con el anterior tachado, hasta cuándo y el botón */
return `<article class="card${inP||inE?' pm':''}" tabindex="0" style="animation-delay:${Math.min(i,11)*35}ms" data-onclick="open_(${x.id})" data-onkeydown="if(event.key==='Enter'&&event.target===this)open_(${x.id})">${imgBox(x,52)}<div class="tags">${pr?`<span class="pct">-${dsc(x)}%</span>`:''}${secBadge}${inP?'':(!secBadge?`<span class="tag${em?' t-emp':''}">${inE?evK(x.et)[1]:em?'Empresa · '+cat(x.c)[1]:cat(x.c)[1]}</span>`:'')}${nw&&!pr?'<span class="nw">Nuevo hoy</span>':''}</div><button class="fav ${on?'on':''}" aria-label="${on?'Quitar de favoritos':'Guardar en favoritos'}" data-onclick="event.stopPropagation();fv(${x.id})">${ic('heart',20,on?'currentColor':'none')}</button><div class="info"><h3><a href="${listingPath(x,x.id)}" data-onclick="event.preventDefault()" style="color:inherit;text-decoration:none">${esc(x.t)}</a></h3>${descSnip(x)}${inP?TR+P+UN+WH+LOC+'<span class="cbtn" aria-hidden="true">Ver oferta</span>':inE?TR+P+UN+WH+LOC+'<span class="cbtn" aria-hidden="true">Ver evento</span>':P+UN+WH+LOC+TR+(em?'<span class="cbtn" aria-hidden="true">Ver de empresa</span>':sv?`<span class="cbtn" aria-hidden="true">${x.c==='emp'?'Ver vacante':'Ver servicio'}</span>`:'')}${x.pedir&&S.tab==='home'&&(S.sec==='prod'||S.sec==='promo')&&!(S.me&&S.me.id===x.uid)?`<button type="button" class="cbtn" style="width:100%;background:var(--g);color:#fff;font-family:inherit;cursor:pointer" data-onclick="event.stopPropagation();egPedirVar(${x.id})">Pedir</button>`:''}</div></article>`}
function feed(list){return list.length?list.map(card).join(''):'<div class="empty">No encontramos nada por aquí.<br>Sé el primero en publicar.</div>'}
const nz=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function fold1(s){let o='';for(const c of String(s||'')){const f=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();o+=f.length===c.length?f:c}return o}
function esStem(w){w=nz(w);const n=w.length;if(n>=7){const m=w.match(/^(.*er)(?:ia|io|os|as|o|a)$/);if(m&&m[1].length>=6)return m[1]}if(n>=9){const m=w.match(/^(.*)(?:ista|istas|idad|idades)$/);if(m&&m[1].length>=6)return m[1]}if(n>=5&&w.endsWith('ces'))return w.slice(0,-3);if(n>=5&&/[rlndj]es$/.test(w)&&n-2>=3)return w.slice(0,-2);if(n>=4&&w.endsWith('s')&&!w.endsWith('ss'))return w.slice(0,-1);return w}
const STOP=new Set(['de','el','la','los','las','en','un','una','con','para','y','a','por','del','al','que','se','mi','busco','quiero','necesito']);
function descSnip(x){if(S.tab!=='home'||!S.q||!S.q.trim())return '';const T=nz(S.q).split(/[^a-z0-9]+/).filter(t=>t.length>1&&!STOP.has(t));if(!T.length)return '';
const raw=[x.d&&x.d!=='Sin descripción.'?x.d:'',...((x.it||[]).map(i=>(i&&i.d)||''))].filter(Boolean).join(' · ').replace(/\s+/g,' ').trim();if(!raw)return '';
const fd=fold1(raw),stems=[...new Set(T.map(esStem).concat(T))].sort((a,b)=>b.length-a.length);
let pos=-1,ml=0;for(const k of stems){const p=fd.indexOf(k);if(p>=0){pos=p;ml=k.length;break}}if(pos<0)return '';
let a=Math.max(0,pos-26),b=Math.min(raw.length,pos+ml+54);
if(a>0){const sp=raw.indexOf(' ',a);if(sp>0&&sp<pos)a=sp+1}
if(b<raw.length){const sp=raw.lastIndexOf(' ',b);if(sp>pos+ml)b=sp}
const sub=raw.slice(a,b),fsub=fold1(sub);
const marks=[];for(const k of stems){if(k.length<2)continue;let i=0;while((i=fsub.indexOf(k,i))>=0){let e=i+k.length;while(e<fsub.length&&/[a-z0-9]/.test(fsub[e]))e++;marks.push([i,e]);i=e}}
if(!marks.length)return `<p class="sub dsnip">${a>0?'…':''}${esc(sub)}${b<raw.length?'…':''}</p>`;
marks.sort((u,v)=>u[0]-v[0]||v[1]-u[1]);const merged=[];for(const m of marks){if(!merged.length||m[0]>merged[merged.length-1][1])merged.push(m);else if(m[1]>merged[merged.length-1][1])merged[merged.length-1][1]=m[1]}
let out='',c=0;for(const [s0,e0] of merged){out+=esc(sub.slice(c,s0))+'<mark class="dsmark">'+esc(sub.slice(s0,e0))+'</mark>';c=e0}out+=esc(sub.slice(c));
return `<p class="sub dsnip">${a>0?'…':''}${out}${b<raw.length?'…':''}</p>`}
const SYN={servicio:['srv'],servicios:['srv'],plomero:['srv'],plomeria:['srv'],electricista:['srv'],pintor:['srv'],pintura:['srv'],carpintero:['srv'],carpinteria:['srv'],mecanico:['srv'],taller:['srv'],peluqueria:['srv'],peluquera:['srv'],barbero:['srv'],barberia:['srv'],manicure:['srv'],unas:['srv'],costurera:['srv'],modista:['srv'],sastre:['srv'],jardinero:['srv'],albanil:['srv'],constructor:['srv'],soldador:['srv'],tecnico:['srv'],reparacion:['srv'],reparaciones:['srv'],domicilio:['srv'],fotografo:['srv'],fotografia:['srv'],catering:['srv'],limpieza:['srv'],aseo:['srv'],mudanza:['srv'],flete:['srv'],fletes:['srv'],clases:['srv'],profesor:['srv'],tutor:['srv'],abogado:['srv'],contador:['srv'],diseno:['srv'],cerrajero:['srv'],lavanderia:['srv'],zapatero:['srv'],casa:['arr','prop'],casas:['arr','prop'],apartamento:['arr','prop'],apto:['arr','prop'],habitacion:['arr'],cuarto:['arr'],alquiler:['arr'],renta:['arr'],arriendo:['arr'],lote:['sol'],terreno:['sol'],solar:['sol'],finca:['sol','prop'],carro:['veh'],moto:['veh'],motocicleta:['veh'],vehiculo:['veh'],camioneta:['veh'],bicicleta:['veh'],lancha:['veh'],nevera:['ele'],lavadora:['ele'],televisor:['ele'],tv:['ele'],estufa:['ele'],celular:['cel'],telefono:['cel'],movil:['cel'],ropa:['rop'],vestido:['rop'],camisa:['rop'],zapatos:['rop'],trabajo:['emp'],empleo:['emp'],vacante:['emp'],mesero:['emp']};
function lev(a,b){const m=a.length,n=b.length,d=[];for(let i=0;i<=m;i++){d[i]=[i];}for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
function srch(l,q){const T=nz(q).split(/[^a-z0-9]+/).filter(t=>t.length>1&&!STOP.has(t));if(!T.length)return{ex:l,near:[]};
const sc=l.map(x=>{const tTxt=nz(x.t||''),dTxt=nz([x.d,(x.it||[]).map(i=>i.d).join(' ')].join(' ')),mTxt=nz([x.loc,cat(x.c)[1],x.mun,depN(x.mc),x.o].join(' ')),txt=tTxt+' '+dTxt+' '+mTxt,W=txt.split(/[^a-z0-9]+/).filter(Boolean);let tot=0,all=true;
T.forEach(t=>{const st=esStem(t);let v=0;
if(tTxt.includes(t)||(st.length>=3&&tTxt.includes(st)))v=5;
else if(dTxt.includes(t)||(st.length>=3&&dTxt.includes(st)))v=4;
else if(mTxt.includes(t)||(st.length>=3&&mTxt.includes(st)))v=3;
else{const m=t.length>=7?2:t.length>=4?1:0;if(m&&W.some(w=>Math.abs(w.length-t.length)<=m&&lev(w,t)<=m))v=2;else if(t.length>=5&&W.some(w=>w.startsWith(t.slice(0,4))))v=2;else{const k=Object.keys(SYN).find(k=>k===t||(t.length>=4&&lev(k,t)<=1));if(k&&SYN[k].includes(x.c))v=1}}if(v<2)all=false;tot+=v});return{x,tot,all}});
return{ex:sc.filter(o=>o.all).sort((a,b)=>b.tot-a.tot).map(o=>o.x),near:sc.filter(o=>!o.all&&o.tot>0).sort((a,b)=>b.tot-a.tot).map(o=>o.x)}}
let FM='';
const sortL=l=>{const o=S.f.ord;if(o==='menor')return l.slice().sort((a,b)=>(a.p||9e15)-(b.p||9e15));if(o==='mayor')return l.slice().sort((a,b)=>b.p-a.p);if(o==='desc')return l.slice().sort((a,b)=>dsc(b)-dsc(a));if(o==='fin')return l.slice().sort((a,b)=>(a.pu||'9').localeCompare(b.pu||'9'));if(o==='prox')return l.slice().sort((a,b)=>(a.ea||'9').localeCompare(b.ea||'9'));return l};
/* ===== Secciones del inicio (v5): Todo (portada unificada) · Productos · Servicios y empleos · Empresas · Eventos · Ofertas ===== */
const SRVC=['srv','emp'],SECS=[['all','Todo','grid'],['prod','Productos','bag'],['srv','Servicios y empleos','wrench'],['emp','Empresas','building'],['evt','Eventos','cal'],['promo','Promociones','tag']],SECSH={all:'Todo',srv:'Servicios',promo:'Ofertas'};   /* SECSH: rótulo corto en celular */
const secOf=c=>c==='evt'?'evt':SRVC.includes(c)?'srv':'prod';
const lSec=x=>(x&&['prod','srv','emp','evt'].includes(x.sec))?x.sec:secOf(x?x.c:'');
const secLbl=s=>({all:'Todo',prod:'Productos',srv:'Servicios y empleos',emp:'Empresas',evt:'Eventos',promo:'Ofertas'})[s]||'Productos';
const secCats=()=>S.sec==='all'?catsOn():S.sec==='emp'?catsOn().filter(c=>c[0]!=='evt'):catsOn().filter(c=>secOf(c[0])===S.sec);
const secsOn=()=>SECS.filter(s=>(s[0]!=='srv'||catsOn().some(c=>SRVC.includes(c[0])))&&(s[0]!=='evt'||catsOn().some(c=>c[0]==='evt')));
const pTypes=()=>[['prod','Productos'],['srv','Servicios'],['emp','Empresas']].concat(secsOn().some(s=>s[0]==='evt')?[['evt','Eventos']]:[]);
const secTabs=()=>secsOn().map(s=>{const on=S.tab==='home'&&S.sec===s[0];const sh=SECSH[s[0]]||s[1];return `<button class="${on?'on':''}" data-t="${s[1]}" data-s="${sh}" aria-label="${s[1]}" ${on?'aria-current="page" ':''}data-onclick="setSec('${s[0]}')"><span class="tl">${s[1]}</span><span class="ts" aria-hidden="true">${sh}</span></button>`}).join('');
/* Al cambiar de sección se sueltan los filtros propios de la anterior (la ubicación y lo escrito se conservan) */
function secReset(s){if(s===S.sec)return;const o=(S.f&&S.f.ord)||'rec';S.f={min:'',max:'',barrio:'',foto:false,vf:false,ord:s==='promo'?'desc':s==='evt'?'prox':(['desc','fin','prox'].includes(o)?'rec':o)};S.pT=[];S.pD=0;S.pH=false;S.eT=[];S.eW='';S.eG=false}
function setSec(s){secReset(s);S.sec=s;S.cs=[];S.lim=48;if(S.tab!=='home')return go('home');render();$('#m').scrollTop=0}
function flt(){const f=S.f,q=S.q.trim(),on=secCats().map(c=>c[0]);let mn=+f.min||0,mx=+f.max||0;if(mn&&mx&&mn>mx)[mn,mx]=[mx,mn];S.cs=S.cs.filter(c=>on.includes(c));
let l=L.filter(x=>{if(!live(x)||bl(x.uid)||bx(x.uid))return false;if(S.mun&&x.mc!==S.mun)return false;if(S.dep&&String(x.mc||'').slice(0,2)!==S.dep)return false;const sx=lSec(x),isEv=sx==='evt'||x.c==='evt';
if(S.sec==='all'){if(isEv&&!evOn(x))return false}
else if(S.sec==='promo'){if(!isPromo(x)||(isEv&&!evOn(x)))return false;if(S.pT.length&&!S.pT.includes(sx))return false;if(S.pD&&dsc(x)<S.pD)return false;if(S.pH&&x.pu!==today())return false}
else if(S.sec==='evt'){if(!isEv||!evOn(x))return false;if(S.eT.length&&!S.eT.includes(x.et))return false;if(!evIn(x,S.eW))return false;if(S.eG&&x.p)return false}
else if(sx!==S.sec)return false;
return !S.cs.length||S.cs.includes(x.c)});
if(mn||mx)l=l.filter(x=>x.p>0&&(!mn||x.p>=mn)&&(!mx||x.p<=mx));
if(f.barrio)l=l.filter(x=>nz(x.loc).includes(nz(f.barrio)));
if(f.foto)l=l.filter(x=>x.ph&&x.ph.length);
if(f.vf)l=l.filter(x=>vfOk(U.find(u=>u.id===x.uid)));
FM='';
if(q){const r=srch(l,q);if(r.ex.length){l=r.ex;FM='ok'}else if(r.near.length){l=r.near;FM='near'}else{l=[];FM='none'}if(f.ord!=='rec')l=sortL(l)}else l=sortL(l);
return l}
const nF=()=>{const f=S.f;return (S.dep||S.mun?1:0)+(f.min?1:0)+(f.max?1:0)+(f.barrio?1:0)+(f.foto?1:0)+(f.vf?1:0)+S.cs.length+S.pT.length+(S.pD?1:0)+(S.pH?1:0)+S.eT.length+(S.eW?1:0)+(S.eG?1:0)};
function fChips(){const f=S.f,m=n=>'$'+(+n).toLocaleString('es-CO'),c=S.cs.map(k=>['c:'+k,cat(k)[1]]);if(S.dep||S.mun)c.unshift(['loc',esc(S.mun?munTxt((munBy(S.mun)||[''])[0],S.mun):depN(S.dep))]);if(f.min)c.push(['min','Desde '+m(f.min)]);if(f.max)c.push(['max','Hasta '+m(f.max)]);if(f.barrio)c.push(['barrio','Barrio: '+esc(f.barrio)]);if(f.foto)c.push(['foto','Con fotos']);if(f.vf)c.push(['vf','Vendedor verificado']);S.pT.forEach(t=>c.push(['pt:'+t,({prod:'Productos',srv:'Servicios',emp:'Empresas',evt:'Eventos'})[t]]));if(S.pD)c.push(['pd',S.pD+' % o más']);if(S.pH)c.push(['ph','Termina hoy']);S.eT.forEach(t=>c.push(['et:'+t,evK(t)[1]]));if(S.eW)c.push(['ew',(EVW.find(w=>w[0]===S.eW)||['',''])[1]]);if(S.eG)c.push(['eg','Entrada libre']);
return c.length?c.map(x=>`<button class="fc" data-onclick="fx('${x[0]}')">${x[1]} ${ic('x',12)}</button>`).join('')+'<button class="fc cl" data-onclick="fclear()">Limpiar</button>':''}
let FL=[],RN=0;   /* última lista filtrada y cuántos resultados hay (para «Ver más» y el contador) */
const cntL=()=>RN.toLocaleString('es-CO')+(RN===1?' resultado':' resultados'),secT=()=>S.sec==='all'?'Explora todo en Easify Go':S.sec==='emp'?'Publicaciones de empresas':(SECS.find(s=>s[0]===S.sec)||SECS[0])[1];
/* ---- Búsqueda en todo el país ----
   El arranque trae solo los anuncios más recientes. Cada combinación de filtros se consulta también en el servidor (listings.page):
   lo que devuelve se suma a L y el contador pasa a ser el total real. Mientras tanto la lista se pinta al instante con lo que ya hay. */
let SRV={k:'',total:null,n:0,busy:0};
function srvQ(){const f=S.f;let mn=+f.min||0,mx=+f.max||0;if(mn&&mx&&mn>mx)[mn,mx]=[mx,mn];return {sec:S.sec,q:S.q.trim(),cats:S.cs.slice(),dep:S.mun?'':S.dep,mun:S.mun,min:mn,max:mx,barrio:f.barrio||'',foto:f.foto?1:0,vf:f.vf?1:0,ord:f.ord||'rec',tipos:S.sec==='promo'?S.pT.slice():[],disc:S.sec==='promo'?S.pD:0,hoy:S.sec==='promo'&&S.pH?1:0,etipos:S.sec==='evt'?S.eT.slice():[],cuando:S.sec==='evt'?S.eW:'',gratis:S.sec==='evt'&&S.eG?1:0}}
const srvOn=()=>S.tab==='home'&&!!(window.DB&&DB.listings&&DB.listings.page);
const srvWait=()=>srvOn()&&(!!SRV.busy||JSON.stringify(srvQ())!==SRV.k);
const srvMoreOk=()=>srvOn()&&!srvWait()&&SRV.total!=null&&SRV.n<SRV.total;
function srvGo(){pplGo();if(!srvOn())return;const o=srvQ(),k=JSON.stringify(o);if(k===SRV.k)return;SRV={k,total:null,n:0,busy:1};clearTimeout(srvGo.t);srvGo.t=setTimeout(()=>srvGet(o,k,0),250)}
function srvGet(o,k,off){SRV.busy=1;DB.listings.page(Object.assign({limit:96,offset:off},o)).then(r=>{if(k!==SRV.k)return;const it=(r&&r.items)||[];it.forEach(x=>{const l=Store.listing(x);if(!L.some(a=>a.id===l.id))L.push(l);if(x.seller&&!U.some(u=>u.id===l.uid))U.push(Store.user(x.seller))});SRV.total=(r&&r.total)||0;SRV.n=off+it.length;if(!it.length)SRV.n=SRV.total;SRV.busy=0;hl()}).catch(()=>{if(k===SRV.k){SRV.busy=0;SRV.total=null;hl()}})}
const moreHTML=()=>(FL.length>S.lim||srvMoreOk())?`<div class="more" id="mr"><span>Mostrando ${Math.min(S.lim,FL.length).toLocaleString('es-CO')} de ${RN.toLocaleString('es-CO')}</span><button class="btn b4" data-onclick="more()">Ver más anuncios</button></div>`:'';
function more(){const g=$('#gr'),m=$('#mr');if(!g)return;const a=S.lim,ok=srvMoreOk();S.lim+=48;g.insertAdjacentHTML('beforeend',FL.slice(a,S.lim).map(card).join(''));if(m)m.outerHTML=moreHTML();if(ok&&S.lim+48>SRV.n)srvGet(srvQ(),SRV.k,SRV.n)}
function empCard(a,i){const ph=(a.ph&&a.ph[0])||a.img,cf=!ph&&a.f!=null;return `<article class="card emp" tabindex="0" style="animation-delay:${Math.min(i,11)*35}ms" data-onclick="adv('${a.id}')" data-onkeydown="if(event.key==='Enter')adv('${a.id}')"><div class="img${cf?' cf'+a.f:''}" style="${ph||cf?'':bg()}">${ph?`<img class="pi" loading="lazy" decoding="async" width="640" height="480" src="${ph}" alt="${esc(a.t)}">`:cf?'':ic('megaphone',52)}</div><div class="tags"><span class="tag t-emp">Negocio destacado</span></div><div class="info"><h3>${esc(a.t)}</h3>${a.m?`<p class="sub">${esc(a.m)}</p>`:''}${a.addr?`<div class="loc">${ic('pin',14)} <span>${esc(a.addr)}</span></div>`:''}<span class="cbtn" aria-hidden="true">Ver empresa</span></div></article>`}
function empDirMatches(q){const T=nz(q||'').split(/[^a-z0-9]+/).filter(t=>t.length>1&&!STOP.has(t));return ADS.filter(a=>{if(!a.on||dEx(a))return false;if((S.dep&&S.dep!=='27')||(S.mun&&S.mun!=='27001'&&nz(a.addr||'').includes('quibdo')))return false;if(!T.length)return true;const hay=nz([a.t,a.m,a.d,a.addr].filter(Boolean).join(' '));return T.every(t=>{const st=esStem(t);return hay.includes(t)||(st.length>=3&&hay.includes(st))})})}
function resHTML(){const q=S.q.trim();
const l=flt(),act=fChips(),w=srvWait();
const empAds=(S.sec==='emp'||(S.sec==='all'&&!nF()))?empDirMatches(q):[];
FL=l;const baseN=(w||SRV.total==null||SRV.n>=SRV.total||FM==='near')?l.length:Math.max(SRV.total,l.length);
RN=baseN+(S.sec==='emp'?empAds.length:0);let body;
const empStrip=empAds.length&&S.sec==='emp'?`<div class="grid" style="margin-bottom:${l.length?'18px':'0'}">${empAds.map(empCard).join('')}</div>`:'';
if(!l.length&&!empStrip&&w)body=`<div class="nofd"><b>Buscando en todo el país…</b><span>Estamos consultando los anuncios que cumplen estos filtros.</span></div>`;
else if(!l.length&&!empStrip)body=`<div class="nofd"><b>${q?'No se encontró lo buscado':S.sec==='promo'?'No hay ofertas con estos filtros':S.sec==='evt'?'No hay eventos con estos filtros':S.sec==='emp'?'Aún no hay publicaciones de empresas con estos filtros':'No hay anuncios con estos filtros'}</b><span>${q?`No hay resultados para «${esc(q)}». Prueba con otra palabra, quita los filtros o explora todo.`:(S.sec==='promo'?'Prueba con otro descuento u otra ubicación, o quita «Termina hoy».':S.sec==='evt'?'Prueba con otra fecha, otro tipo de evento u otra ubicación.':S.sec==='emp'?'Aquí aparecen las publicaciones de cuentas verificadas como Empresa.':'Prueba cambiando la ubicación, el precio o la categoría.')}</span>${q||nF()||S.sec!=='all'?`<button class="btn b3" data-onclick="${S.sec!=='all'&&!q&&!nF()?"setSec('all')":'clearAll()'}">${S.sec!=='all'&&!q&&!nF()?'Ver todo en Easify Go':'Limpiar búsqueda y filtros'}</button>`:''}</div>`;
else body=(FM==='near'?`<div class="nres">${ic('search',18)}<div><b>No encontramos «${esc(q)}» exactamente</b><span>Te mostramos opciones parecidas o cercanas.</span></div></div>`:'')+empStrip+(l.length?`<div class="grid" id="gr">${l.slice(0,S.lim).map(card).join('')}</div>${moreHTML()}`:'');
const pp=pplOn();if(!pp)PTAB='ads';if(pp&&PTAB==='ppl')return pplTabs()+pplList();
return `${pp?pplTabs():''}${act?`<div class="fch">${act}</div>`:''}${body}`}
function fx(k){if(k==='loc'){S.dep='';S.mun=''}else if(k.indexOf('et:')===0)S.eT=S.eT.filter(t=>t!==k.slice(3));else if(k==='ew')S.eW='';else if(k==='eg')S.eG=false;else if(k.indexOf('pt:')===0)S.pT=S.pT.filter(t=>t!==k.slice(3));else if(k==='pd')S.pD=0;else if(k==='ph')S.pH=false;else if(k.indexOf('c:')===0)S.cs=S.cs.filter(c=>c!==k.slice(2));else S.f[k]=(k==='foto'||k==='vf')?false:'';S.lim=48;fsync()}
function tgPT(t){S.pT=t?(S.pT.includes(t)?S.pT.filter(x=>x!==t):S.pT.concat(t)):[];if(S.pT.length>=pTypes().length)S.pT=[];S.lim=48;fsync()}
function tgET(t){S.eT=t?(S.eT.includes(t)?S.eT.filter(x=>x!==t):S.eT.concat(t)):[];if(S.eT.length>=EVT.length)S.eT=[];S.lim=48;fsync()}
function setEW(w){S.eW=w;S.lim=48;fsync()}
function setEG(v){S.eG=!!v;S.lim=48;fsync()}
function setPD(n){S.pD=n;S.lim=48;fsync()}
function setPH(v){S.pH=!!v;S.lim=48;fsync()}
function fclear(){S.cs=[];S.dep='';S.mun='';S.pT=[];S.pD=0;S.pH=false;S.eT=[];S.eW='';S.eG=false;S.f={min:'',max:'',barrio:'',foto:false,vf:false,ord:S.f.ord||'rec'};S.lim=48;const o=$('#md');if(o)o.remove();fsync()}
function clearAll(){S.q='';const i=$('#q');if(i)i.value='';fclear()}
function setDep(v){S.dep=v;S.mun='';S.lim=48;fsync()}
function setMun(v){S.mun=v;S.lim=48;fsync()}
function setF(k,v,el){S.f[k]=typeof v==='string'?v.trim():v;S.lim=48;fsync(el)}
function setP(a,b){S.f.min=a?String(a):'';S.f.max=b?String(b):'';S.lim=48;fsync()}
/* Lista de categorías de los filtros con buscador: se escribe y se filtra la lista (las marcadas siempre se ven). Hay dos copias del panel (barra y hoja): se mantienen iguales. */
function catFl(){const q=nrm(S.cfq||''),cs=secCats().filter(c=>!q||nrm(c[1]).includes(q)||S.cs.includes(c[0])),ck=(a,l)=>`<label class="ck"><input type="checkbox" ${a}><span>${l}</span></label>`;return ck(`data-c="" ${S.cs.length?'':'checked'} data-onchange="tgCat('')"`,'Todas')+cs.map(c=>ck(`data-c="${c[0]}" ${S.cs.includes(c[0])?'checked':''} data-onchange="tgCat('${c[0]}')"`,esc(c[1]))).join('')+(q&&!cs.some(c=>nrm(c[1]).includes(q))?'<small class="fnote">Ninguna categoría coincide.</small>':'')}
function catFq(v){S.cfq=v;document.querySelectorAll('.cfl').forEach(e=>{e.innerHTML=catFl()});document.querySelectorAll('.cfq input').forEach(i=>{if(i.value!==v)i.value=v})}
function tgCat(c){S.cs=c?(S.cs.includes(c)?S.cs.filter(x=>x!==c):S.cs.concat(c)):[];S.lim=48;fsync()}
/* Pone los controles de filtro al día con S (hay dos copias: barra lateral y hoja) y vuelve a pintar los resultados. «el» es el campo que se está escribiendo: ese no se toca. */
function fsync(el){document.querySelectorAll('[data-c]').forEach(e=>{const k=e.dataset.c;e.checked=k?S.cs.includes(k):!S.cs.length});document.querySelectorAll('[data-f]').forEach(e=>{if(e===el)return;const v=S.f[e.dataset.f];if(e.type==='checkbox')e.checked=!!v;else e.value=v||''});document.querySelectorAll('[data-et]').forEach(e=>{const k=e.dataset.et;e.checked=k?S.eT.includes(k):!S.eT.length});document.querySelectorAll('[data-ew]').forEach(e=>{e.checked=e.dataset.ew===S.eW});document.querySelectorAll('[data-eg]').forEach(e=>{e.checked=S.eG});document.querySelectorAll('[data-pt]').forEach(e=>{const k=e.dataset.pt;e.checked=k?S.pT.includes(k):!S.pT.length});document.querySelectorAll('[data-pd]').forEach(e=>{e.checked=+e.dataset.pd===S.pD});document.querySelectorAll('[data-ph]').forEach(e=>{e.checked=S.pH});document.querySelectorAll('[data-loc]').forEach(e=>{if(e.dataset.loc==='dep')e.value=S.dep;else{e.innerHTML=munOpts(S.dep,S.mun,'Todos los municipios');e.disabled=!S.dep;const w=e.closest('.smun');if(w)w.hidden=!S.dep}});hl()}
const sortSel=c=>`<select ${c?`class="${c}" `:''}data-f="ord" aria-label="Ordenar por" data-onchange="setF('ord',this.value,this)">${(S.sec==='promo'?[['desc','Mayor descuento'],['fin','Termina pronto']]:S.sec==='evt'?[['prox','Próximos primero']]:[]).concat([['rec','Más recientes'],['menor','Menor precio'],['mayor','Mayor precio']]).map(o=>`<option value="${o[0]}" ${S.f.ord===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>`;
let FN=0;
function filtersHTML(){const f=S.f,cs=secCats(),ck=(a,l)=>`<label class="ck"><input type="checkbox" ${a}><span>${l}</span></label>`,pi=(k,l)=>`<label class="pin"><input type="number" inputmode="numeric" min="0" autocomplete="off" placeholder="${l}" aria-label="Precio ${l.toLowerCase()}" data-f="${k}" value="${f[k]||''}" data-oninput="setF('${k}',this.value,this)"><i>$</i></label>`;
/* Eventos: tipo, fecha y entrada. La fecha es de una sola elección (cada copia del panel lleva su propio grupo, como en Promociones). */
if(S.sec==='evt'){const g='ew'+(++FN);return `<div class="fg"><h3>Tipo de evento</h3>${ck(`data-et="" ${S.eT.length?'':'checked'} data-onchange="tgET('')"`,'Todos')}${EVT.map(t=>ck(`data-et="${t[0]}" ${S.eT.includes(t[0])?'checked':''} data-onchange="tgET('${t[0]}')"`,t[1])).join('')}</div><div class="fg"><h3>Fecha</h3>${EVW.map(d=>`<label class="ck rd"><input type="radio" name="${g}" data-ew="${d[0]}" ${S.eW===d[0]?'checked':''} data-onchange="setEW('${d[0]}')"><span>${d[1]}</span></label>`).join('')}</div><div class="fg"><h3>Entrada</h3>${ck(`data-eg ${S.eG?'checked':''} data-onchange="setEG(this.checked)"`,'Entrada libre')}${ck(`data-f="vf" ${f.vf?'checked':''} data-onchange="setF('vf',this.checked,this)"`,'Organizador verificado')}</div>`}
/* Promociones tiene sus propios filtros. Las opciones de descuento son de una sola elección y, como hay dos copias del panel (barra lateral y hoja), cada copia lleva su propio grupo. */
if(S.sec==='promo'){const g='pd'+(++FN);return `<div class="fg"><h3>Tipo de oferta</h3>${ck(`data-pt="" ${S.pT.length?'':'checked'} data-onchange="tgPT('')"`,'Todas')}${pTypes().map(t=>ck(`data-pt="${t[0]}" ${S.pT.includes(t[0])?'checked':''} data-onchange="tgPT('${t[0]}')"`,t[1])).join('')}</div><div class="fg"><h3>Descuento</h3>${[[0,'Cualquier descuento'],[10,'10 % o más'],[25,'25 % o más'],[50,'50 % o más']].map(d=>`<label class="ck rd"><input type="radio" name="${g}" data-pd="${d[0]}" ${S.pD===d[0]?'checked':''} data-onchange="setPD(${d[0]})"><span>${d[1]}</span></label>`).join('')}</div><div class="fg"><h3>Vigencia</h3>${ck(`data-ph ${S.pH?'checked':''} data-onchange="setPH(this.checked)"`,'Termina hoy')}</div>`}
return `${cs.length>1?`<div class="fg"><h3>Categoría</h3>${cs.length>5?`<label class="sq cfq">${ic('search',16)}<input type="search" placeholder="Buscar categoría" aria-label="Buscar categoría" autocomplete="off" value="${esc(S.cfq||'')}" data-oninput="catFq(this.value)"></label>`:''}<div class="cfl">${catFl()}</div></div>`:''}<div class="fg"><h3>Precio</h3><div class="fpr">${pi('min','Mínimo')}<span>–</span>${pi('max','Máximo')}</div><div class="fq">${[['Hasta 100 mil',0,100000],['100 mil a 1 millón',100000,1000000],['1 a 10 millones',1000000,10000000],['Más de 10 millones',10000000,0]].map(p=>`<button type="button" data-onclick="setP(${p[1]},${p[2]})">${p[0]}</button>`).join('')}</div></div><div class="fg"><h3>Barrio o sector</h3><input class="in" data-f="barrio" placeholder="Escribe el barrio" aria-label="Barrio o sector" value="${esc(f.barrio||'')}" autocomplete="off" data-oninput="setF('barrio',this.value,this)"></div><div class="fg">${ck(`data-f="foto" ${f.foto?'checked':''} data-onchange="setF('foto',this.checked,this)"`,'Solo con fotos reales')}${ck(`data-f="vf" ${f.vf?'checked':''} data-onchange="setF('vf',this.checked,this)"`,'Vendedor verificado')}</div>`}
function fopen(){let o=$('#md');if(!o){o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o)}
o.onclick=e=>{if(e.target===o)o.remove()};
o.innerHTML=`<div class="mdc fsheet"><h3>Filtros</h3><div class="fg"><h3>Ordenar por</h3>${sortSel('in')}</div>${filtersHTML()}<div class="row2"><button class="btn b4" data-onclick="fclear()">Limpiar</button><button class="btn b3" data-onclick="this.closest('.md').remove()">Ver resultados</button></div></div>`}
/* ---- Banner publicitario del inicio: mínimo 5 posiciones que rotan ----
   Maquetación vectorial HTML/CSS/SVG (nitidez nativa 100 % en celular Retina y PC) + fotos comerciales Ultra-HD 4:4:4. */
const HB_HOUSE=[
  {g:1,th:'t1',h1:'Compra, vende y',h2:'publica ',hl:'gratis hoy.',line:1,m:'Sube tus productos, vehículos o inmuebles en minutos y conecta con compradores reales sin comisiones.',b:'Publicar gratis',a:"go('pub')",ph:FOTOS[0],f:0},
  {g:1,th:'t2',h1:'Pide sin',h2:'salir de casa',chips:['A domicilio','Recoge en el negocio','Efectivo o transferencia'],b:'Ver negocios',a:"hbBiz()",ph:FOTOS[1],f:1},
  {g:1,th:'t6',adPromo:1,h1:'Anuncia tu',h2:'negocio ',hl:'aquí hoy.',line:1,m:'Destaca tu marca en la portada principal con tus fotos, dirección y contacto directo a WhatsApp.',b:'Quiero anunciar',a:"hbAd()",f:1},
  {g:1,th:'t3',inlineLogo:1,h1:'Tu negocio,',hl:'en internet.',hlBr:1,m:'Catálogo virtual, pedidos, cotizaciones y facturas organizados en una sola plataforma comercial.',cap:'Catálogo digital · Pedidos · Facturación',b:'Ver empresas',a:"hbCat('emp',[])",ph:FOTOS[2],f:2},
  {g:1,th:'t4',kicker:'EASIFY GO · PROMOCIONES Y OFERTAS',h1:'LAS MEJORES',h2:'OFERTAS ESTÁN',h3:'AQUÍ HOY',m:'Descuentos reales por tiempo limitado en tecnología, hogar, moda y comercios verificados.',b:'Ver promociones',a:"hbCat('promo',[])",ph:FOTOS[3],f:3},
  {g:1,th:'t5',h1:'¿Quién lo hace?',hl:'Aquí lo encuentras.',hlBr:1,chips:['Servicios técnicos','Empleos','Profesionales'],b:'Ver servicios',a:"hbCat('srv',[])",ph:FOTOS[4],f:4}
];
let hbP=0,hbT0=0,hbX=0;
function hbSlides(){const ads=ADS.filter(a=>a.on&&!dEx(a)).slice(0,8).map(a=>({ad:1,t:a.t,m:a.m,b:'Ver más',a:`adv('${a.id}')`,ph:(a.ph&&a.ph[0])||a.img||'',f:a.f==null?0:a.f})),used=new Set(ads.filter(x=>!x.ph).map(x=>+x.f)),hs=HB_HOUSE.slice(0,Math.max(0,HB_HOUSE.length-ads.length)).map(h=>Object.assign({},h));
hs.forEach(h=>{if(!h.ph&&!h.adPromo){if(used.has(h.f))h.f=-1;else used.add(h.f)}});hs.forEach(h=>{if(!h.ph&&!h.adPromo&&h.f<0){const fr=FOTOS.map((_,i)=>i).filter(i=>!used.has(i));h.f=fr.length?fr[0]:0;used.add(h.f)}});return ads.concat(hs)}
function hbGraphicHTML(s,i){
  const lg=`<img src="${APP_BASE}logo.png?v=3" width="24" height="24" alt="" decoding="async">`;
  const bd=s.kicker?`<div class="hgk">${lg}<span>${esc(s.kicker)}</span></div>`:s.inlineLogo?`<div class="hgl inl">${lg}<span>Easify <b>Go</b></span></div>`:`<div class="hgl">${lg}<span>Easify <b>Go</b></span>${s.adPromo?'<i class="hgtag">PUBLICIDAD</i>':''}</div>`;
  const hd=`<p class="hgh">${esc(s.h1)}${s.h2?`<br>${esc(s.h2)}`:''}${s.hl?`${s.hlBr?'<br>':''}<em>${esc(s.hl)}</em>`:''}${s.h3?`<br>${esc(s.h3)}`:''}</p>`;
  const dv=s.line?'<span class="hgline"></span>':'';
  const ch=s.chips?`<div class="hgchips">${s.chips.map(c=>`<span>${esc(c)}</span>`).join('')}</div>`:'';
  const sb=s.m?`<p class="hgm">${esc(s.m)}</p>`:'';
  const bt=`<button type="button" class="hgbtn">${esc(s.b)} <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></button>`;
  let md='';
  if(s.adPromo){
    md=`<div class="hgspot"><div class="hgspot-top"><span class="hgspot-dots"><i></i><i></i><i></i></span><span class="hgspot-pill">★ DESTACADO</span></div><div class="hgspot-body"><div class="hgspot-ic">${ic('megaphone',22)}</div><div class="hgspot-inf"><b>Tu marca o negocio aquí</b><span>Portada · Fotos · Dirección · WhatsApp</span></div></div><div class="hgspot-ft"><span>${ic('eye',13)} Miles de visitas</span><em>easifygo@gmail.com</em></div></div>`;
  }else{
    const im=`<img class="hgimg" width="1600" height="1200" ${i?'loading="lazy" ':'fetchpriority="high" '}decoding="async" src="${s.ph}" alt="">`;
    md=s.th==='t3'?`<div class="hgcard"><div class="hgcard-ph">${im}</div><b>${esc(s.cap)}</b></div>`:s.th==='t5'?`<div class="hgring"><div class="hgring-in">${im}</div></div>`:`<div class="hgcut">${im}</div>`;
  }
  return `<span class="hgdeco" aria-hidden="true"></span><div class="cw hgwrap"><div class="hgtxt">${bd}${hd}${dv}${ch}${sb}${bt}</div><div class="hgmed">${md}</div></div>`;
}
function hbHTML(){const sl=hbSlides(),n=sl.length;if(!n)return '';const cur=S.hs=Math.min(S.hs||0,n-1),hasAd=sl.some(s=>!s.g);hbP=0;
return `<section class="pbn${hasAd?' has-ad':''}" id="hb" aria-roledescription="carrusel" aria-label="Destacados y publicidad" data-onpointerenter="if(event.pointerType==='mouse')hbP=1" data-onpointerleave="hbP=0" data-onfocusin="hbT0=Date.now()+9000" data-ontouchstart="hbX=event.touches[0].clientX" data-ontouchend="hbSw(event)">${sl.map((s,i)=>`<div class="hbi${s.g?' hbgf '+s.th:''}${i===cur?' on':''}" role="group" aria-roledescription="diapositiva" aria-label="${i+1} de ${n}" ${i===cur?'':'aria-hidden="true"'} data-onclick="${s.a}">${s.g?hbGraphicHTML(s,i):`${s.ph?`<img class="hbg" width="1600" height="1200" ${i?'loading="lazy" ':''}decoding="async" src="${s.ph}" alt="">`:`<span class="hbg cf${s.f}"></span>`}<div class="cw hbc">${s.ad?'<span class="hbt">Publicidad</span>':''}<p class="hbh">${esc(s.t)}</p>${s.m?`<p class="hbm">${esc(s.m)}</p>`:''}<button type="button" class="hbb">${s.b} ${ic('back',13)}</button></div>`}</div>`).join('')}${n>1?`<button type="button" class="hba hbp" aria-label="Anterior" data-onclick="hbGo(S.hs-1,1)">${ic('back',20)}</button><button type="button" class="hba hbn" aria-label="Siguiente" data-onclick="hbGo(S.hs+1,1)">${ic('back',20)}</button><div class="hbd">${sl.map((s,i)=>`<button type="button" class="${i===cur?'on':''}" ${i===cur?'aria-current="true" ':''}aria-label="Ir a la posición ${i+1} de ${n}" data-onclick="hbGo(${i},1)"></button>`).join('')}</div>`:''}</section>`}
function hbGo(i,user){const el=$('#hb');if(!el)return;const it=el.querySelectorAll('.hbi'),n=it.length;if(!n)return;S.hs=((i%n)+n)%n;it.forEach((e,k)=>{e.classList.toggle('on',k===S.hs);if(k===S.hs)e.removeAttribute('aria-hidden');else e.setAttribute('aria-hidden','true')});el.querySelectorAll('.hbd button').forEach((e,k)=>{e.classList.toggle('on',k===S.hs);if(k===S.hs)e.setAttribute('aria-current','true');else e.removeAttribute('aria-current')});if(user)hbT0=Date.now()+9000}
function hbTick(){if(hbP||document.hidden||Date.now()<hbT0||S.tab!=='home'||$('#md')||($('#ov')&&$('#ov').firstChild))return;hbGo((S.hs||0)+1)}
function hbSw(e){const d=e.changedTouches[0].clientX-hbX;if(Math.abs(d)>40)hbGo(S.hs+(d<0?1:-1),1)}
function hbCat(sec,cs){const t=secsOn().some(s=>s[0]===sec)?sec:'all';secReset(t);S.sec=t;S.cs=cs.filter(c=>secCats().some(x=>x[0]===c));S.lim=48;render();const r=$('.rh');if(r)r.scrollIntoView({behavior:'smooth',block:'start'})}
function hbBiz(){const b=document.querySelector('[data-shoptab]');if(b){b.click();setTimeout(()=>{const r=$('.lay');if(r)r.scrollIntoView({behavior:'smooth',block:'start'})},60);return}hbCat('emp',[])}
function hbAd(){const sub=encodeURIComponent('Quiero anunciar mi negocio en Easify Go'),body=encodeURIComponent('Hola equipo de Easify Go,\n\nMe interesa anunciar mi marca o negocio en el banner publicitario principal.\n\nNombre del negocio: \nCiudad / Municipio: \nTeléfono o WhatsApp: ');location.href='mailto:'+CONTACT_MAIL+'?subject='+sub+'&body='+body}
if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))setInterval(hbTick,5500);
function home(){if(!secsOn().some(s=>s[0]===S.sec))S.sec='all';const H={all:['¿Qué necesitas hoy?','Busca productos, servicios, ofertas o lo que digan en su descripción...'],prod:['¿Qué producto buscas?','Busca por producto o por lo mencionado en la descripción...'],srv:['Encuentra un servicio','Busca servicio, empleo o lo mencionado en la descripción...'],emp:['Publicaciones de empresas','Nombre del negocio, producto o descripción...'],evt:['Encuentra eventos','Concierto, feria, lugar o descripción...'],promo:['Encuentra ofertas','Busca ofertas por producto o descripción...']}[S.sec],body=resHTML(),n=nF();setTimeout(()=>srvGo(),0);
return `<div class="mtop"><div class="logo">${LOGO}<span>Easify <b>Go</b></span></div><button class="pill2" aria-label="Cambiar entre tema claro y oscuro" data-onclick="theme()">${ic(S.dark?'sun':'moon',16)}</button></div><div class="mtabs" role="navigation" aria-label="Secciones">${secTabs()}</div>
${hbHTML()}<div class="cw sbw"><div class="sbox"><h1 class="bh">${H[0]}</h1><form class="sbar" role="search" data-onsubmit="event.preventDefault();S.lim=48;hl();document.getElementById('q').blur()"><span class="si">${ic('search',22)}</span><input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="${H[1]}" aria-label="${H[1]}" value="${esc(S.q)}" data-oninput="S.q=this.value;S.lim=48;hl()"><label class="sloc">${ic('pin',20)}<select id="qd" data-loc="dep" aria-label="Departamento" data-onchange="setDep(this.value)">${depOpts(S.dep,'Todos los departamentos')}</select></label><label class="sloc smun" ${S.dep?'':'hidden'}><select id="qm" data-loc="mun" aria-label="Municipio" data-onchange="setMun(this.value)">${munOpts(S.dep,S.mun,'Todos los municipios')}</select></label><button class="sgo" type="submit">Buscar</button></form></div></div>
<div class="cw lay"><aside class="side" aria-label="Filtros"><h2>Filtros</h2>${filtersHTML()}<button class="lnk fcl" ${n?'':'hidden'} data-onclick="fclear()">Limpiar filtros</button></aside><section class="res">${avisosHTML()}<div class="rh"><div class="rtw"><h2 class="rtt">${secT()}</h2><span id="rc">${cntL()}</span></div><button class="fbtn" data-onclick="fopen()">${ic('filter',17)} Filtros<i ${n?'':'hidden'}>${n}</i></button><label class="ord"><span>Ordenar por:</span>${sortSel()}</label></div>
<div id="rs">${body}</div></section></div>`}
function hl(){if(window.__egEnNegocios){if(typeof window.__egFiltrarNegocios==='function')window.__egFiltrarNegocios();return}const r=$('#rs');if(!r)return;r.innerHTML=resHTML();const c=$('#rc'),n=nF();if(c)c.textContent=cntL();document.querySelectorAll('.fbtn i').forEach(e=>{e.textContent=n;e.hidden=!n});document.querySelectorAll('.fcl').forEach(e=>e.hidden=!n);srvGo()}
function fv(id){if(!S.me){toast('Crea tu cuenta para guardar favoritos');return needAcc('home')}const _x=L.find(a=>a.id===id),on=S.fav.has(id);if(on){S.fav.delete(id);if(_x&&_x.fv>0)_x.fv--}else{S.fav.add(id);track('f');if(_x)_x.fv=(_x.fv||0)+1}const o=S.ovId;render();if(o)open_(o,1);(on?DB.favorites.remove(id):DB.favorites.add(id)).catch(e=>{if(on){S.fav.add(id);if(_x)_x.fv=(_x.fv||0)+1}else{S.fav.delete(id);if(_x&&_x.fv>0)_x.fv--}const o2=S.ovId;render();if(o2)open_(o2,1);toast((e&&e.message)||'No se pudo guardar el favorito')})}
function favs(){return `<div class="pad"><h1>Favoritos</h1><p>Lo que te gustó, siempre a la mano.</p></div><div class="grid">${feed(L.filter(x=>S.fav.has(x.id)&&live(x)))}</div>`}
function open_(id,re){const x=L.find(a=>a.id===id);if(!re)S._pvBack=null;S.pvId=null;S.ovId=id;if(x){document.title=x.t+(x.mun?' en '+x.mun:'')+' · Easify Go';if(!re&&live(x)){try{const np=listingPath(x,x.id);if(location.pathname!==np)history.replaceState(null,'',np+location.search)}catch(e){}}}if(!re){if(x&&!(S.me&&x.uid===S.me.id)){x.vw=(x.vw||0)+1;if(live(x))DB.listings.bumpView(x.id)}track('a');if(!S.oa){S.oa=1;track('ao')}ST.set('cm_opens',(+ST.get('cm_opens',0)||0)+1)}const sel=U.find(u=>u.id===x.uid),mineL=!!S.me&&x.uid===S.me.id;const st={ok:['Anuncio revisado','check'],pend:['En revisión','clock'],rej:['Rechazado','x']}[x.s];
const admBtns=S.role==='admin'&&!mineL?`<button class="btn b4" data-onclick="admDel(${x.id})">${ic('trash',18)} Eliminar anuncio</button>${!sel||sel.role==='admin'?'':`<button class="btn b4" data-onclick="blk('${x.uid}')">${ic('ban',18)} ${sel&&sel.blocked?'Desbloquear cuenta':'Bloquear cuenta'}</button>`}`:'';
const chat=mineL?'':`${x.pedir?`<button class="btn b3" data-onclick="egPedirVar(${x.id})">${ic('bag',18)} Pedir</button>`:''}<button class="btn b1" data-onclick="openChat(${x.id})">${ic('chat',18)} ${S.role==='admin'?'Escribir al vendedor':'Chatear con el vendedor'}</button>`;
$('#ov').innerHTML=`<div class="sheet"><button class="back" data-onclick="ov()" aria-label="Cerrar">${ic('back',20)}</button><div class="dg"><div class="gl">${carHTML(x)}</div><div class="body">
<div class="chips0">${lSec(x)==='emp'?'<span class="chip ok">Empresa</span>':lSec(x)==='srv'?'<span class="chip">Servicio</span>':lSec(x)==='evt'?'<span class="chip">Evento</span>':''}<span class="chip">${cat(x.c)[1]}</span><span class="chip ${x.s}">${ic(st[1],12)} ${st[0]}</span></div>
<h1>${esc(x.t)}</h1><div class="price">${fmt(x.p,x.c)}${oldP(x)}</div>${isPromo(x)?`<div class="until"><span class="pct">-${dsc(x)}%</span>${ic('clock',14)} <span>${untilT(x.pu)}</span></div>`:''}${x.c==='evt'&&x.ea?`<div class="until">${ic('cal',14)} <span>${evT(x,1)}${evOn(x)?'':' · Este evento ya pasó'}</span></div>`:''}<div class="loc">${ic('pin',13)} ${esc([x.loc,munTxt(x.mun,x.mc)].filter(Boolean).join(', '))}</div>
${x.c==='var'&&x.it&&x.it.length?varList(x):''}${x.c==='var'&&x.d==='Sin descripción.'?'':`<div class="box"><b class="bt">Descripción</b>${esc(x.d)}</div>`}
<div class="box seller"${sel?` data-onclick="pv('${sel.id}')" style="cursor:pointer"`:''}>${avh(sel||{name:x.o},44)}<div style="flex:1;min-width:0"><b>${esc(x.o)}</b>${admB(sel)}${sel?` ${stars(sel.id)}`:''}<small style="color:var(--mut)">${sel?esc([sel.barrio,munTxt(sel.mun,sel.mc)].filter(Boolean).join(', ')):'Vendedor en Easify Go'}</small>${sel&&sel.bio?`<br><small>${esc(sel.bio)}</small>`:''}</div>${fwSellerBtn(sel,mineL)}<button class="fav ${S.fav.has(x.id)?'on':''}" style="position:static;box-shadow:var(--sh)" data-onclick="event.stopPropagation();fv(${x.id})">${ic('heart',16,S.fav.has(x.id)?'currentColor':'none')}</button></div>
${vfOk(sel)?'':`<div class="box vfw">${ic('shield',20)}<span><b>Vendedor sin verificar.</b> Easify Go revisó el anuncio, pero no ha confirmado la identidad de esta persona. No adelantes dinero y reúnete en un lugar público. <button class="lnk" style="margin:0" data-onclick="vfInfo()">¿Qué significa?</button></span></div>`}<div class="box safe">${ic('shield',22)}<span><b>Compra seguro:</b> reúnete en lugares públicos, no adelantes dinero y revisa el producto antes de pagar.</span></div>
<a class="btn b4" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(x.t+' · '+fmt(x.p,x.c)+' en Easify Go: '+shareUrl(x.id))}" data-onclick="track('w')">${ic('chat',16)} Compartir por WhatsApp</a><div class="dcta">${chat}</div>${admBtns}${mineL||S.role==='admin'?'':`<button class="rep" data-onclick="rpt('ad',${x.id})">${ic('flag',15)} Reportar anuncio</button>`}</div></div>${chat?`<div class="mcta">${chat}</div>`:''}</div>`}
/* ===== Vendedor verificado ===== */
const vfOk=u=>!!u&&u.vf==='ok';
const vfPend=()=>U.filter(u=>u.vf==='pend').length;
const VF_SEAL='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M23.40 12.00 L23.29 12.59 L22.98 13.15 L22.51 13.66 L21.96 14.12 L21.42 14.52 L20.95 14.91 L20.61 15.31 L20.43 15.75 L20.38 16.27 L20.44 16.88 L20.54 17.55 L20.61 18.25 L20.58 18.95 L20.40 19.56 L20.06 20.06 L19.56 20.40 L18.95 20.58 L18.25 20.61 L17.55 20.54 L16.88 20.44 L16.27 20.38 L15.75 20.43 L15.31 20.61 L14.91 20.95 L14.52 21.42 L14.12 21.96 L13.66 22.51 L13.15 22.98 L12.59 23.29 L12.00 23.40 L11.41 23.29 L10.85 22.98 L10.34 22.51 L9.88 21.96 L9.48 21.42 L9.09 20.95 L8.69 20.61 L8.25 20.43 L7.73 20.38 L7.13 20.44 L6.45 20.54 L5.75 20.61 L5.05 20.58 L4.44 20.40 L3.94 20.06 L3.60 19.56 L3.42 18.95 L3.39 18.25 L3.46 17.55 L3.56 16.88 L3.62 16.27 L3.57 15.75 L3.39 15.31 L3.05 14.91 L2.58 14.52 L2.04 14.12 L1.49 13.66 L1.02 13.15 L0.71 12.59 L0.60 12.00 L0.71 11.41 L1.02 10.85 L1.49 10.34 L2.04 9.88 L2.58 9.48 L3.05 9.09 L3.39 8.69 L3.57 8.25 L3.62 7.73 L3.56 7.13 L3.46 6.45 L3.39 5.75 L3.42 5.05 L3.60 4.44 L3.94 3.94 L4.44 3.60 L5.05 3.42 L5.75 3.39 L6.45 3.46 L7.12 3.56 L7.73 3.62 L8.25 3.57 L8.69 3.39 L9.09 3.05 L9.48 2.58 L9.88 2.04 L10.34 1.49 L10.85 1.02 L11.41 0.71 L12.00 0.60 L12.59 0.71 L13.15 1.02 L13.66 1.49 L14.12 2.04 L14.52 2.58 L14.91 3.05 L15.31 3.39 L15.75 3.57 L16.27 3.62 L16.88 3.56 L17.55 3.46 L18.25 3.39 L18.95 3.42 L19.56 3.60 L20.06 3.94 L20.40 4.44 L20.58 5.05 L20.61 5.75 L20.54 6.45 L20.44 7.13 L20.38 7.73 L20.43 8.25 L20.61 8.69 L20.95 9.09 L21.42 9.48 L21.96 9.88 L22.51 10.34 L22.98 10.85 L23.29 11.41Z" fill="#1fa855"/><path d="M7.4 12.4l3.1 3.1 6.1-6.4" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function vfBadge(u){return vfOk(u)?`<span class="vfs" role="img" aria-label="Verificado" title="Verificado" data-onclick="event.stopPropagation();vfInfo()">${VF_SEAL}</span>`:''}
function vfInfo(){let o=$('#md');if(o)o.remove();o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o);o.onclick=e=>{if(e.target===o)o.remove()};
o.innerHTML=`<div class="mdc"><h3>¿Qué es un vendedor verificado?</h3><div class="vfx ok"><span class="vfb ok">${ic('check',11)} Vendedor verificado</span><p>Un administrador comprobó su identidad con un documento y una foto de la persona. Sabemos quién es y puede ser contactado si hay un problema.</p></div><div class="vfx"><span class="vfb no">${ic('shield',11)} Sin verificar</span><p>Aún no ha enviado su identidad. Su anuncio sí fue revisado, pero no sabemos quién es la persona. Puede ser un vendedor honesto, así que ten más cuidado.</p></div><div class="box safe" style="margin:12px 0">${ic('shield',22)}<span>Con cualquier vendedor: <b>no adelantes dinero</b>, reúnete en un lugar público y revisa el producto antes de pagar.</span></div><button class="btn b3" data-onclick="this.closest('.md').remove()">Entendido</button></div>`}
function vfPanel(u){if(u.role==='admin'||!canPub())return '';
if(u.vf==='ok')return '';
if(u.vf==='pend')return `<div class="vfp">${ic('clock',20)}<span><b>Verificación en revisión</b>La revisamos en 24 a 48 horas y te avisamos por mensaje. Al terminar, tus fotos se eliminan automáticamente.</span></div>`;
return `<div class="vfp">${ic('shield',20)}<span><b>${u.vf==='rej'?'No pudimos verificarte':'Sin verificar'}</b>${u.vf==='rej'&&u.vfWhy?esc(u.vfWhy)+'. ':''}Los compradores ven que no estás verificado. Verifica tu identidad para generar más confianza.<button class="btn b3" style="margin-top:10px" data-onclick="vfAsk()">${ic('check',16)} ${u.vf==='rej'?'Intentar de nuevo':'Verificar mi cuenta'}</button></span></div>`}
function vfAsk(){S.vfD=S.vfS=null;let o=$('#md');if(o)o.remove();o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o);o.onclick=e=>{if(e.target===o)o.remove()};
o.innerHTML=`<div class="mdc"><h3>Verifica tu identidad</h3><p>Sube dos fotos. Solo las ve el equipo de Easify Go.</p><div class="box safe" style="margin:8px 0">${ic('clock',22)}<span>La revisamos en <b>24 a 48 horas</b>. Cuando terminemos, o a los <b>7 días</b> si no alcanzamos, <b>tus fotos se eliminan automáticamente</b>.</span></div><label>1. TU DOCUMENTO (cédula, por el frente)</label><button class="btn b4" id="vf_d" data-onclick="$('#vf_df').click()">${ic('camera',16)} Subir foto del documento</button><input type="file" id="vf_df" accept="image/*" hidden data-onchange="vfPick(this,'D')"><label>2. TU SELFIE SOSTENIENDO EL DOCUMENTO</label><button class="btn b4" id="vf_s" data-onclick="$('#vf_sf').click()">${ic('user',16)} Subir selfie</button><input type="file" id="vf_sf" accept="image/*" capture="user" hidden data-onchange="vfPick(this,'S')"><button class="btn b3" style="margin-top:16px" data-onclick="vfSend()">Enviar solicitud</button><button class="btn b4" style="margin-top:8px" data-onclick="this.closest('.md').remove()">Cancelar</button></div>`}
function vfPick(i,k){const f=i.files[0];if(!f)return;rs(f,2000,.92).then(function(r){S['vf'+k]=r;const b=$(k==='D'?'#vf_d':'#vf_s');b.innerHTML=ic('check',16)+' Foto cargada';b.classList.add('vfdone')})}
function vfSend(){if(!S.vfD||!S.vfS)return toast('Sube las dos fotos');const u=S.me,d=S.vfD,s=S.vfS;return busy(async()=>{await DB.verification.request(d,s);u.vf='pend';delete u.vfWhy;S.vfD=S.vfS=null;const m=$('#md');m&&m.remove();render();vfSentModal()})}
function vfSentModal(){let o=$('#md');if(o)o.remove();o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o);o.onclick=e=>{if(e.target===o)o.remove()};o.innerHTML=`<div class="mdc" style="text-align:center"><span class="tic" style="margin:0 auto 10px;display:grid;width:52px;height:52px;border-radius:16px;background:var(--g);color:#fff;place-items:center">${ic('check',28)}</span><h3>¡Solicitud enviada!</h3><p>La estamos revisando. Tarda entre <b>24 y 48 horas</b> y te avisaremos por mensaje.</p><div class="box safe" style="margin:10px 0;text-align:left">${ic('shield',22)}<span>Tus fotos solo las ve el equipo de Easify Go y se <b>eliminan automáticamente</b> al terminar la revisión (máximo a los 7 días).</span></div><button class="btn b3" data-onclick="this.closest('.md').remove()">Entendido</button></div>`}
/* vfPurge: el vencimiento de solicitudes (7 días) y el borrado de las fotos lo hace el servidor (cron_limpieza.php) */
/* vfMsg: el aviso de aprobada/rechazada al usuario lo crea el servidor al revisar */
function vfSet(id,v,why){const u=U.find(x=>x.id===id);if(!u)return;const rid=u.vfReq;return busy(async()=>{if(rid)await DB.verification.review(rid,v==='ok',why||'');else if(v==='ok')await DB.verification.setVerified(id,true);else throw new Error('La solicitud ya no está pendiente');u.vf=v;if(v==='rej')u.vfWhy=why||'';delete u.vfDoc;delete u.vfSelfie;delete u.vfReq;logAct(v==='ok'?'vf':'vfr',(v==='ok'?'Verificó a ':'Rechazó la verificación de ')+u.name);toast(v==='ok'?'Vendedor verificado':'Solicitud rechazada');render()})}

function vfToggle(id){const u=U.find(x=>x.id===id);if(!u)return;if(!vfOk(u))return vfSet(id,'ok');return busy(async()=>{await DB.verification.setVerified(id,false);logAct('vfx','Quitó la verificación a '+u.name);delete u.vf;toast('Verificación quitada');render()})}
function vfZoom(id,k){const u=U.find(x=>x.id===id),src=u&&(k==='D'?u.vfDoc:u.vfSelfie);if(!src)return;CUR=[src];lb(0)}
function vrfList(){const q=nrm(S.vq),f=u=>!q||nrm([u.name,u.mail,u.uname,u.tel].filter(Boolean).join(' ')).includes(q),pe=U.filter(u=>u.vf==='pend'&&f(u)).sort((a,b)=>(a.vfTs||0)-(b.vfTs||0)),ok=U.filter(u=>vfOk(u)&&f(u)).sort(byName);
return `<h2 style="margin:18px 0 10px">Solicitudes (${pe.length})</h2>${pe.length?pe.map(u=>`<div class="box"><div class="seller">${avh(u,44)}<div style="flex:1;min-width:0"><b>${esc(u.name)}</b><br><small style="color:var(--mut)">${esc(u.mail)}${u.tel?' · '+esc(u.tel):''}</small>${u.vfTs?`<br><small style="color:var(--g);font-weight:700">Solicitó ${ageT(u.vfTs)}</small>`:''}</div></div><div class="vfimgs"><button data-onclick="vfZoom('${u.id}','D')"><img src="${u.vfDoc}" alt="Documento"><small>Documento</small></button><button data-onclick="vfZoom('${u.id}','S')"><img src="${u.vfSelfie}" alt="Selfie"><small>Selfie</small></button></div><label>MOTIVO (solo si rechazas)</label><select class="in" id="vr_${u.id}"><option value="">Selecciona un motivo</option><option>Documento ilegible</option><option>La selfie no coincide con el documento</option><option>Faltan datos en las fotos</option></select><div class="row2" style="margin-top:12px"><button class="btn b4" data-onclick="vfRej('${u.id}')">Rechazar</button><button class="btn b3" data-onclick="vfSet('${u.id}','ok')">${ic('check',16)} Verificar</button></div></div>`).join(''):`<div class="box" style="text-align:center;color:var(--mut)">${q?'Ninguna solicitud coincide con la búsqueda.':'No hay solicitudes pendientes.'}</div>`}
<h2 style="margin:18px 0 10px">Verificados (${ok.length})</h2>${ok.length?ok.map(u=>`<div class="mine" data-onclick="pv('${u.id}')" style="cursor:pointer">${avh(u,40)}<div style="flex:1;min-width:0"><b style="font-size:13px">${esc(u.name)}${admB(u)}</b></div><div class="ua"><button class="btn b4" data-onclick="event.stopPropagation();vfToggle('${u.id}')">Quitar</button></div></div>`).join(''):`<div class="box" style="text-align:center;color:var(--mut)">${q?'Ningún verificado coincide con la búsqueda.':'Aún no hay vendedores verificados.'}</div>`}`}
function vfSearch(v){S.vq=v;const e=$('#vfl');if(e)e.innerHTML=vrfList()}
function vrfV(){const pe=U.filter(u=>u.vf==='pend').sort((a,b)=>a.vfTs-b.vfTs),ok=U.filter(vfOk),un=U.filter(u=>u.role==='user'&&!vfOk(u)).length;
return `<div class="pad"><h1>Verificación de vendedores</h1><p>Confirma la identidad de quien vende. Los compradores ven la insignia en cada anuncio y perfil; quien no la tiene aparece como "Sin verificar".</p>
<div class="stats"><div class="stat"><b>${ok.length}</b><small>Verificados</small></div><div class="stat"><b>${pe.length}</b><small>Solicitudes</small></div><div class="stat"><b>${un}</b><small>Sin verificar</small></div></div>
<label class="sq">${ic('search',18)}<input readonly data-onfocus="this.removeAttribute('readonly')" id="vf_q" type="search" placeholder="Buscar por nombre, correo o teléfono" value="${esc(S.vq||'')}" data-oninput="vfSearch(this.value)" autocomplete="off"></label><div id="vfl">${vrfList()}</div></div>`}
function vfRej(id){const m=$('#vr_'+id).value;if(!m)return toast('Elige un motivo');vfSet(id,'rej',m)}
function ov(force){if(!force&&S.pvId&&S._pvBack){const lid=S._pvBack;S._pvBack=null;S.pvId=null;if(L.some(a=>a.id===lid)){open_(lid,1);return}}const had=!!S.ovId;document.title=PAGE_T;S._pvBack=null;S.pvId=null;S.ovId=null;$('#ov').innerHTML='';if(had&&/\/anuncio\/\d+/.test(location.pathname)){try{history.replaceState(null,'',(APP_BASE||'/')+location.search)}catch(e){}}}
/* ---- Borrador local de publicación (por usuario) + elección de sección, portada y municipio por anuncio ---- */
let _pd=-1;
const isEmpAcc=()=>!!(S.me&&(S.role==='admin'||S.me.tp==='empresa'));
const pubCatsFor=sec=>{const all=catsOn();if(sec==='evt')return [['evt','Eventos','cal']];if(sec==='srv')return all.filter(c=>SRVC.includes(c[0]));if(sec==='emp')return all.filter(c=>c[0]!=='evt'&&c[0]!=='var');return all.filter(c=>!SRVC.includes(c[0])&&c[0]!=='evt')};
const defCatFor=sec=>{const cs=pubCatsFor(sec);return cs.length?cs[0][0]:(sec==='evt'?'evt':sec==='srv'?'srv':'arr')};
function emptyForm(){const mc=(S.me&&S.me.mc)||'27001',sec=isEmpAcc()?'emp':'prod';return{sec,c:defCatFor(sec),promo:0,ph:[],t:'',p:'',pp:'',pu:'',et:'',ea:'',l:'',d:'',dep:String(mc).slice(0,2),mc,dc:{},it:[],_du:S.me?S.me.id:''}}
function draftHas(f){if(!f)return false;const defMc=(S.me&&S.me.mc)||'27001',defSec=isEmpAcc()?'emp':'prod';return !!((Array.isArray(f.ph)&&f.ph.length)||(f.t&&f.t.trim())||f.p||f.pp||f.pu||f.et||f.ea||(f.l&&f.l.trim())||(f.d&&f.d.trim())||(f.sec&&f.sec!==defSec)||(f.c&&f.c!==defCatFor(f.sec||'prod'))||(f.mc&&f.mc!==defMc))}
function draftBarUpd(){const b=$('#drbar');if(b)b.hidden=!!S.edit||!draftHas(S.form)}
function draftSave(){if(!S.me||S.edit)return;const k='cm_draft_'+S.me.id,f=S.form;if(!draftHas(f)){try{localStorage.removeItem(k)}catch(e){}draftBarUpd();return}const phs=Array.isArray(f.ph)?f.ph:[],big=phs.reduce((t,x)=>t+String(x).length,0)>2500000;const o={vd:f.vd?1:0,vu:f.vu||'',sec:f.sec||'prod',c:f.c||'arr',promo:f.promo?1:0,ph:big?[]:phs,t:f.t||'',p:f.p||'',pp:f.pp||'',pu:f.pu||'',et:f.et||'',ea:f.ea||'',l:f.l||'',d:f.d||'',dep:f.dep||'',mc:f.mc||'',it:(Array.isArray(f.it)&&!big)?f.it:[]};try{localStorage.setItem(k,JSON.stringify(o))}catch(e){try{localStorage.setItem(k,JSON.stringify(Object.assign({},o,{ph:[],it:[]})))}catch(_){}}draftBarUpd()}
function draftLoad(){const base=emptyForm();if(!S.me)return base;try{const raw=localStorage.getItem('cm_draft_'+S.me.id);if(!raw)return base;const d=JSON.parse(raw);if(!d||typeof d!=='object')return base;const hasMc=!!(d.mc&&munBy(d.mc)),dep=hasMc?String(d.mc).slice(0,2):(DEPS.some(x=>x[0]===d.dep)?d.dep:base.dep),mc=hasMc?d.mc:(dep===base.dep?base.mc:'');
let sec=['prod','srv','emp','evt'].includes(d.sec)?d.sec:(d.c==='evt'?'evt':SRVC.includes(d.c)?'srv':'prod');
if(sec==='emp'&&!isEmpAcc())sec='prod';
const cs=pubCatsFor(sec),c=cs.some(x=>x[0]===d.c)?d.c:defCatFor(sec),pp=String(d.pp||''),pu=String(d.pu||'');
return Object.assign(base,{vd:d.vd?1:0,vu:String(d.vu||''),sec,c,promo:(d.promo||pp||pu)?1:0,ph:Array.isArray(d.ph)?d.ph.slice(0,maxPh(c)):[],t:String(d.t||''),p:String(d.p||''),pp,pu,et:String(d.et||''),ea:String(d.ea||''),l:String(d.l||''),d:String(d.d||''),dep,mc,it:Array.isArray(d.it)?d.it.slice(0,MAX_PH).map(x=>({p:String((x&&x.p)||''),d:String((x&&x.d)||''),q:String((x&&x.q)??''),b:x&&x.b?1:0,o:String((x&&x.o)||'')})):[]})}catch(e){return base}}
function draftClear(ask){if(ask&&!confirm('¿Limpiar el formulario? Se borrarán los textos y fotos del borrador actual.'))return;clearTimeout(S._drT);if(S.me){try{localStorage.removeItem('cm_draft_'+S.me.id)}catch(e){}}S.form=emptyForm();if(S.tab==='pub')render();if(ask)toast('Borrador descartado')}
function draftHit(){clearTimeout(S._drT);S._drT=setTimeout(()=>{if(S.tab==='pub'&&!S.edit){keep();draftSave()}},250)}
const draftFlush=()=>{if(S.me&&S.tab==='pub'&&!S.edit&&$('#f_t')){keep();draftSave()}};
addEventListener('pagehide',draftFlush);document.addEventListener('visibilitychange',()=>{if(document.hidden)draftFlush()});
function pubDep(v){keep();S.form.dep=v;const ms=munsOf(v);S.form.mc=ms.length===1?ms[0][3]:'';const e=$('#f_m');if(e){e.innerHTML=munOpts(v,S.form.mc,v?'Elige el municipio':'Elige primero el departamento');e.disabled=!v}draftSave()}
/* Buscar el municipio escribiendo: al elegirlo se completa solo el departamento (los 2 primeros dígitos del código DIVIPOLA) */
function pbSug(){const e=$('#f_mss'),i=$('#f_ms');if(!e||!i)return;if(APPMODE){const cu=munBy(S.form.mc);if(cu&&i.value!==munTxt(cu[0],cu[3])){S.form.mc='';S.form.dep='';const sl=$('#f_sel');if(sl)sl.textContent='Escribe el municipio y elígelo de la lista: el departamento se completa solo.'}}const q=nrm(i.value);if(!q){e.innerHTML='';return}const f=m=>nrm(munTxt(m[0],m[3]));e.innerHTML=MUN.filter(m=>m[3]&&f(m).includes(q)).sort((a,b)=>nrm(b[0]).startsWith(q)-nrm(a[0]).startsWith(q)).slice(0,6).map(m=>`<button type="button" data-onclick="pbPick('${m[3]}')">${esc(munTxt(m[0],m[3]))}</button>`).join('')||'<small class="fnote">No encontramos ese municipio</small>'}
function pbPick(c){const m=munBy(c);if(!m)return;keep();S.form.mc=c;S.form.dep=String(c).slice(0,2);const d=$('#f_dp'),mu=$('#f_m'),i=$('#f_ms'),e=$('#f_mss');if(d)d.value=S.form.dep;if(mu){mu.innerHTML=munOpts(S.form.dep,c,'Elige el municipio');mu.disabled=false}if(i)i.value=munTxt(m[0],m[3]);if(e)e.innerHTML='';const sl=$('#f_sel');if(sl)sl.innerHTML='Departamento: <b>'+esc(depN(c))+'</b>';draftSave()}
/* ---- Variedad: cada foto lleva su precio (it[i].p) y su descripción (it[i].d), siempre en el mismo orden que las fotos (máximo 15) ---- */
function itFix(){const f=S.form,n=Array.isArray(f.ph)?f.ph.length:0;if(!Array.isArray(f.it))f.it=[];while(f.it.length<n)f.it.push({p:'',d:'',q:'',b:0,o:''});f.it.length=n;return f.it}
function itKeep(){const f=S.form;if(!f||f.c!=='var'||!Array.isArray(f.ph))return;itFix().forEach((x,i)=>{const p=document.getElementById('it_p'+i),d=document.getElementById('it_d'+i);if(p)x.p=p.value;if(d)x.d=d.value;const c=document.getElementById('it_q'+i);if(c)x.q=c.value;const b=document.getElementById('it_b'+i);if(b)x.b=b.checked?1:0;const o=document.getElementById('it_o'+i);if(o)x.o=o.value})}
function itBajo(i,on){const c=document.getElementById('it_q'+i);if(c){c.disabled=on;c.style.opacity=on?.4:'';if(on)c.value=''}draftHit()}
function itDesc(i){const p=+document.getElementById('it_p'+i).value||0,o=Math.floor(+document.getElementById('it_o'+i)?.value||0),e=document.getElementById('it_f'+i);if(e)e.textContent=p>0&&o>0&&o<100?'Queda en $'+Math.max(1,Math.round(p*(100-o)/100)).toLocaleString('es-CO'):''}
function vdTog(on){keep();S.form.vd=on?1:0;draftSave();render()}
function vdBox(f){return `<div class="pdisc"><label class="chk" style="margin:0"><input type="checkbox" id="f_vd" ${f.vd?'checked':''} data-onchange="vdTog(this.checked)"> <span><b>¿Tienes descuentos?</b> <small style="display:block;color:var(--mut)">Márcalo y pon el porcentaje debajo del precio de cada producto. Saldrá también en <b>Ofertas</b>.</small></span></label>${f.vd?`<label>VÁLIDOS HASTA</label><input class="in" id="f_vu" type="date" min="${today()}" value="${f.vu||''}" data-oninput="draftHit()">`:''}</div>`}
function itemsBox(ph){const it=itFix();return ph.length?`<div class="vbox"><b>Precio y descripción de cada foto</b><small class="fnote" style="margin:4px 0 10px">Cada foto es un producto: ponle su precio, descripción y cantidad, o marca «Bajo pedido». Si eres un negocio sin repartidor, son obligatorios para que te puedan pedir desde Productos. Máximo ${MAX_PH} fotos.</small>${ph.map((p,i)=>`<div class="vit"><div class="vth"><img src="${p}" alt="Foto ${i+1}"><span>${i+1}</span></div><div class="vfd"><input class="in" id="it_p${i}" type="number" inputmode="numeric" min="1" autocomplete="off" placeholder="Precio en COP" aria-label="Precio de la foto ${i+1}" value="${esc(String(it[i].p||''))}" data-oninput="draftHit();itDesc(${i})">${S.form.vd?`<input class="in" id="it_o${i}" type="number" inputmode="numeric" min="0" max="99" step="1" autocomplete="off" placeholder="Descuento % (ej: 10)" aria-label="Descuento en porcentaje de la foto ${i+1}" value="${esc(String(it[i].o||''))}" data-oninput="draftHit();itDesc(${i})"><small class="fnote" id="it_f${i}" style="margin:0 0 8px">${+it[i].p>0&&+it[i].o>0&&+it[i].o<100?'Queda en $'+Math.max(1,Math.round(it[i].p*(100-it[i].o)/100)).toLocaleString('es-CO'):''}</small>`:''}<input class="in" id="it_q${i}" type="number" inputmode="numeric" min="0" autocomplete="off" placeholder="Cantidad disponible" aria-label="Cantidad de la foto ${i+1}" value="${esc(String(it[i].q??''))}" data-oninput="draftHit()"${it[i].b?' disabled style="opacity:.4"':''}><label class="chk" style="margin:0 0 8px"><input type="checkbox" id="it_b${i}"${it[i].b?' checked':''} data-onchange="itBajo(${i},this.checked)"> <span><b>Bajo pedido</b> <small style="display:block;color:var(--mut)">Se prepara cuando lo piden; no lleva cantidad.</small></span></label><textarea class="in" id="it_d${i}" rows="2" maxlength="300" autocomplete="off" placeholder="Descripción" aria-label="Descripción de la foto ${i+1}" data-oninput="draftHit()">${esc(it[i].d||'')}</textarea></div></div>`).join('')}</div>`:`<div class="box safe" style="margin:10px 0 0">${ic('grid',22)}<span><b>Variedad:</b> sube tus fotos y a cada una le pones su precio y, si quieres, una descripción (máximo ${MAX_PH}).</span></div>`}
function vPrecio(o){const n=v=>'$'+v.toLocaleString('es-CO');return o.o?`<s class="old" style="display:block;margin:0">${n(+o.p)}</s><b class="vpr">${n(Math.max(1,Math.round(o.p*(100-o.o)/100)))} · -${o.o}%</b>`:`<b class="vpr">${n(+o.p)}</b>`}
function varList(x){return `<div class="box vlist"><b class="bt">Productos (${x.it.length})</b>${x.it.map((o,i)=>`<div class="vrow"><button type="button" class="vth" data-onclick="lb(${i})" aria-label="Ampliar foto ${i+1}">${x.ph[i]?`<img src="${x.ph[i]}" alt="" loading="lazy">`:''}</button><div class="vtx">${vPrecio(o)}${o.d?`<span>${esc(o.d)}</span>`:''}${o.b?'<small><b>Bajo pedido</b></small>':o.q!=null?`<small>${o.q>0?'Disponibles: '+o.q:'Agotado'}</small>`:''}</div></div>`).join('')}</div>`}
function covPh(i){keep();const a=S.form.ph;if(!Array.isArray(a)||i<=0||i>=a.length)return;const q=itFix(),qi=q.splice(i,1)[0];q.unshift(qi);const it=a.splice(i,1)[0];a.unshift(it);draftSave();render();toast('Foto elegida como portada')}
function mvPh(i,d){keep();const a=S.form.ph,j=i+d;if(!Array.isArray(a)||i<0||j<0||i>=a.length||j>=a.length)return;const q=itFix(),tq=q[i];q[i]=q[j];q[j]=tq;const t=a[i];a[i]=a[j];a[j]=t;draftSave();render()}
function ptDrop(j){if(_pd<0||_pd===j||!Array.isArray(S.form.ph))return;keep();const a=S.form.ph,q=itFix(),qi=q.splice(_pd,1)[0];q.splice(j,0,qi);const it=a.splice(_pd,1)[0];a.splice(j,0,it);_pd=-1;draftSave();render()}
function pubSecPick(sec){
  if(sec==='emp'&&!isEmpAcc()){
    accMd(`<span class="acic">${ic('building',26)}</span><h3>Sección exclusiva para cuentas de Empresa</h3><p>En <b>Empresas</b> solo pueden publicar negocios registrados con cuenta de Empresa (con NIT y responsable). Tu cuenta actual es de <b>${actN(S.me&&S.me.tp)}</b>.</p><button class="btn b3" data-onclick="accEdit()">Cambiar mi cuenta a Empresa</button>${accX('Seguir publicando en otra sección')}`);
    return;
  }
  keep();
  S.form.sec=sec;
  const cs=pubCatsFor(sec);
  if(!cs.some(x=>x[0]===S.form.c))S.form.c=defCatFor(sec);
  if(S.form.c==='emp'){S.form.promo=0;S.form.pp='';S.form.pu=''}
  draftSave();render();
}
function pubPromoTog(on){keep();S.form.promo=on?1:0;if(!on){S.form.pp='';S.form.pu=''}draftSave();render()}
function pubBizPreset(k){
  if(k==='cat'){if(typeof window.egOpenCatalog==='function')window.egOpenCatalog();return}
  keep();
  const f=S.form;
  if(k==='emp'){f.sec='emp';if(f.c==='evt'||f.c==='var')f.c=defCatFor('emp')}
  else if(k==='plan'||k==='srv'){f.sec='srv';f.c='srv'}
  else if(k==='var'){f.sec='prod';f.c='var'}
  else if(k==='job'){f.sec='srv';f.c='emp';f.promo=0;f.pp='';f.pu=''}
  else if(k==='promo'){if(!['prod','srv','emp','evt'].includes(f.sec))f.sec='emp';if(f.c==='emp')f.c=defCatFor(f.sec);if(f.sec==='prod'&&f.c==='var')f.vd=1;else f.promo=1}
  else if(k==='evt'){f.sec='evt';f.c='evt'}
  const cs=pubCatsFor(f.sec);if(!cs.some(x=>x[0]===f.c))f.c=defCatFor(f.sec);
  draftSave();render();
}
function pubBizGuideHTML(f){
  if(!S.me||S.me.tp!=='empresa'||S.edit)return '';
  const m=(window.F0&&F0.flags&&F0.flags.me)||null;
  const hc=!m||m.hasCatalog!==false,hb=!!(m&&m.hasBilling),hq=!!(m&&m.hasQuotes),neg=m&&m.kind==='negocio';
  const btns=[];
  if(hc)btns.push(['cat','grid','Subir al catálogo',0]);
  if(hb)btns.push(['plan','tag','Plan o tarifa',f.sec==='srv'&&f.c==='srv']);
  if(hq&&!hb)btns.push(['srv','wrench','Servicio',f.sec==='srv'&&f.c==='srv']);
  btns.push(['emp','building',neg?'Anuncio de negocio':'Anuncio de empresa',f.sec==='emp']);
  if(hc)btns.push(['var','bag','Variedad (varias fotos)',f.sec==='prod'&&f.c==='var']);
  btns.push(['promo','tag','Oferta / descuento',!!(f.promo||f.vd)]);
  btns.push(['job','case','Vacante de empleo',f.sec==='srv'&&f.c==='emp']);
  btns.push(['evt','cal','Evento',f.sec==='evt']);
  return `<div class="box pguide"><div class="pguide-hd">${ic('building',18)}<b>Publicar como ${neg?'negocio':'empresa'} · Accesos rápidos</b></div><small class="fnote" style="margin:2px 0 8px">${hc?'Sube productos a tu catálogo permanente o crea un anuncio público en portada:':hb?'Publica tus planes, tarifas, avisos de recaudo, ofertas, vacantes o eventos:':'Elige qué quieres publicar hoy a nombre de tu empresa:'}</small><div class="pguide-chips">${btns.map(b=>`<button type="button" class="pgbtn${b[3]?' on':''}${b[0]==='cat'?' cat':''}" data-onclick="pubBizPreset('${b[0]}')">${ic(b[1],15)}<span>${b[2]}</span></button>`).join('')}</div></div>`;
}

/* Documentos para revisión al publicar (vehículos: tarjeta de propiedad y placa; solares: certificado de tradición y libertad) */
function docsBox(f,ev){const cfg=ev?null:docsFor(f.c);if(!cfg)return '';f.dc=f.dc||{};
return `<div class="box docbox"><b>${ic('check',16)} Documentos para revisión</b><small class="fnote" style="margin:4px 0 8px">Solo los ves tú y el equipo de Easify Go para verificar el anuncio. <b>No se publican.</b> ${f.c==='veh'?'La tarjeta de propiedad y la foto de la placa son obligatorias; el SOAT y la técnico-mecánica son opcionales.':'El certificado es obligatorio.'}</small>${cfg.map(d=>{const l=f.dc[d[0]]||[];return `<label>${d[1].toUpperCase()} · ${d[3]?'OBLIGATORIO':'OPCIONAL'}</label><div class="pgrid">${l.map((p,i)=>`<div class="pt"><img src="${p}" alt="${esc(d[1])} ${i+1}"><button type="button" class="ptx" aria-label="Quitar" data-onclick="delDoc('${d[0]}',${i})">${ic('x',12)}</button></div>`).join('')}${l.length<d[4]?`<button type="button" class="pt add" data-onclick="$('#dc_${d[0]}').click()">${ic('camera',22)}<span>Agregar</span></button>`:''}</div><small class="fnote" style="margin:4px 0 0">${d[2]}</small><input type="file" id="dc_${d[0]}" accept="image/*" multiple hidden data-onchange="addDoc('${d[0]}',this)">`}).join('')}</div>`}
function addDoc(k,i){keep();const d=(docsFor(S.form.c)||[]).find(x=>x[0]===k);if(!d)return;S.form.dc=S.form.dc||{};const l=S.form.dc[k]=S.form.dc[k]||[],left=d[4]-l.length,fs=Array.prototype.slice.call(i.files,0,left);if(i.files.length>left)toast('Máximo '+d[4]+(d[4]>1?' fotos':' foto')+' en este documento');i.value='';let p=Promise.resolve();fs.forEach(f=>{p=p.then(()=>rs(f,2000,.92)).then(r=>{l.push(r)})});p.then(()=>render())}
function delDoc(k,i){keep();const l=(S.form.dc||{})[k];if(l){l.splice(i,1);render()}}
function pub(){if(!S.edit&&S.me&&S.form._du!==S.me.id)S.form=draftLoad();
const f=S.form;
if(!['prod','srv','emp','evt'].includes(f.sec))f.sec=f.c==='evt'?'evt':SRVC.includes(f.c)?'srv':'prod';
if(f.sec==='emp'&&!isEmpAcc())f.sec='prod';
const cs=pubCatsFor(f.sec);if(!cs.some(x=>x[0]===f.c))f.c=defCatFor(f.sec);
if(f.promo===undefined)f.promo=(f.pp||f.pu)?1:0;
const psec=f.sec,vr=f.c==='var'&&psec==='prod',sv=psec==='srv',em=psec==='emp',ev=psec==='evt',mx=maxPh(f.c),ph=Array.isArray(f.ph)?f.ph:[],ed=S.edit?L.find(a=>a.id===S.edit):null,edOk=!!(ed&&ed.s==='ok'),empOk=isEmpAcc();
if(f.dep===undefined){const def=(S.me&&S.me.mc)||'27001';f.mc=(f.mc&&munBy(f.mc))?f.mc:def;f.dep=String(f.mc).slice(0,2)}
const dp=f.dep||'';
const secCards=[
  ['prod','bag','Productos','Vende o arrienda artículos, vehículos, inmuebles y más.',1],
  ['srv','wrench','Servicios','Ofrece tu oficio, negocio técnico o publica una vacante.',1],
  ['emp','building','Empresas',empOk?'Publica a nombre de tu empresa verificada.':'Exclusivo para cuentas de Empresa.',empOk],
  ['evt','cal','Eventos','Conciertos, ferias, cursos, talleres y actividades.',1]
];
const discPct=(+f.p>0&&+f.pp>0&&+f.pp<+f.p)?Math.max(1,Math.round((+f.p-+f.pp)/+f.p*100)):0;
return `<div class="pad"><h1>${S.edit?'Editar anuncio':'Publicar gratis'}</h1><p>${S.edit?(edOk?'Si solo bajas el precio, activas un descuento o cambias el orden de tus fotos actuales, seguirá publicado al instante. Otros cambios pasan por revisión.':'Al guardar, el administrador lo revisará antes de publicarlo.'):'Tu publicación saldrá en la portada principal («Todo») y en la sección que elijas una vez aprobada.'}</p>
${S.edit?'':`<div class="drbar" id="drbar" ${draftHas(f)?'':'hidden'}><span>${ic('check',14)} Borrador guardado en este dispositivo</span><button type="button" class="lnk" data-onclick="draftClear(1)">Limpiar formulario</button></div>`}${pubBizGuideHTML(f)}
<label>1. ¿EN QUÉ SECCIÓN QUIERES PUBLICAR?</label><div class="psecg" role="radiogroup" aria-label="Sección del anuncio">${secCards.map(s=>`<button type="button" role="radio" aria-checked="${psec===s[0]}" class="psecc${psec===s[0]?' on':''}${s[4]?'':' lock'}" data-onclick="pubSecPick('${s[0]}')"><span class="pseci">${ic(s[1],20)}</span><div class="psect"><b>${s[2]}${s[4]?'':' <span class="pseclk">Solo Empresa</span>'}</b><small>${s[3]}</small></div></button>`).join('')}</div>
${ev?'':`<label>2. CATEGORÍA ${em?'DE LO QUE OFRECE TU EMPRESA':sv?'DEL SERVICIO O EMPLEO':'DEL PRODUCTO'}</label>${cs.length>=6?`<label class="sq cfq pcq">${ic('search',16)}<input type="search" id="pcq" placeholder="Buscar categoría" aria-label="Buscar categoría" autocomplete="off" value="${esc(S.pcq||'')}" data-oninput="pubCq(this.value)"></label>`:''}<div class="chips" id="pcc">${pubChips(cs,f)}</div>${f.c==='otros'?`<div class="box sugb"><label for="f_sug" style="margin-top:0">¿QUÉ VENDES U OFRECES?</label><input class="in" id="f_sug" maxlength="22" autocomplete="off" placeholder="Ej: Mascotas" value="${esc(f.sug||'')}" data-oninput="draftHit()"><small class="fnote">Tu anuncio sale en «Otros». Si hay más personas que piden esta categoría, el administrador la crea y tu anuncio pasa a ella solo.</small></div>`:''}`}
${sv?`<div class="box safe" style="margin:10px 0 0">${ic('wrench',22)}<span><b>Muestra tu trabajo o tu negocio.</b> Cuéntanos qué haces, tu experiencia, horarios y zonas donde atiendes. Sube entre ${MIN_PH} y ${mx} fotos reales.</span></div>`:em?`<div class="box safe" style="margin:10px 0 0">${ic('building',22)}<span><b>Publicando como Empresa (${esc(S.me.name)}).</b> Este anuncio aparecerá en la portada <b>Todo</b> y en la sección <b>Empresas</b>${f.promo?' (y también en <b>Ofertas</b>)':''}.</span></div>`:''}
${vr?vdBox(f):''}
<label>${sv?'FOTOS DE TU TRABAJO O NEGOCIO':em?'FOTOS DE TU EMPRESA, PRODUCTO O SERVICIO':ev?'FOTOS O AFICHE DEL EVENTO':'FOTOS REALES DEL PRODUCTO'} (${minPh(psec)?'mínimo '+minPh(psec)+', ':'opcional, '}máximo ${mx})</label><div class="pgrid">${ph.map((p,i)=>`<div class="pt${i===0?' cov':''}" draggable="true" data-ondragstart="_pd=${i}" data-ondragover="event.preventDefault()" data-ondrop="event.preventDefault();ptDrop(${i})"><img src="${p}" alt="Foto ${i+1}"><button type="button" class="pte" aria-label="Editar foto ${i+1}" data-onclick="editPh(${i})">Editar</button>${i===0?'<span class="ptb">Portada</span>':`<button type="button" class="ptc" title="Usar como foto principal" data-onclick="covPh(${i})">Portada</button>`}<button type="button" class="ptx" aria-label="Quitar foto" data-onclick="delPh(${i})">${ic('x',12)}</button>${ph.length>1?`<div class="ptnav">${i>0?`<button type="button" class="ptm" aria-label="Mover antes" title="Mover antes" data-onclick="mvPh(${i},-1)">${ic('back',12)}</button>`:'<span></span>'}${i<ph.length-1?`<button type="button" class="ptm r" aria-label="Mover después" title="Mover después" data-onclick="mvPh(${i},1)">${ic('back',12)}</button>`:'<span></span>'}</div>`:''}</div>`).join('')}${ph.length<mx?`<button class="pt add" data-onclick="$('#ph').click()">${ic('camera',22)}<span>Agregar</span></button>`:''}</div>${ph.length>1?'<small class="fnote" style="margin:6px 0 0">La primera foto es la portada del anuncio. Toca «Portada» o usa las flechas para ordenarlas.</small>':''}<input type="file" id="ph" accept="image/jpeg,image/png,image/webp" multiple hidden data-onchange="addPh(this)">${vr?itemsBox(ph):''}
<label>TÍTULO</label><input autocomplete="off" class="in" id="f_t" data-oninput="draftHit()" placeholder="${sv?'Ej: Plomería y reparaciones a domicilio':em?'Ej: Ferretería El Pacífico · Materiales y herramientas':ev?'Ej: Festival de música del Pacífico':'Ej: Casa 3 hab. en Cabí'}" value="${esc(f.t||'')}">
${ev?`<label>TIPO DE EVENTO</label><div class="chips">${EVT.map(t=>`<button type="button" class="${f.et===t[0]?'on':''}" data-onclick="keep();S.form.et='${t[0]}';draftSave();render()">${t[1]}</button>`).join('')}</div><label>FECHA Y HORA DE INICIO</label><input class="in" id="f_ea" type="datetime-local" min="${today()}T00:00" value="${f.ea||''}" data-oninput="draftHit()">`:''}${vr?'':`<label>${sv?'DESDE CUÁNTO COBRAS (COP) · OPCIONAL':ev?'VALOR DE LA ENTRADA (COP)':'PRECIO NORMAL (COP)'}</label><input autocomplete="off" class="in" id="f_p" type="number" inputmode="numeric" data-oninput="draftHit()" placeholder="${ev?'0 = entrada libre':'0 = a convenir'}" value="${f.p||''}">${f.c==='emp'?'':`<div class="pdisc"><label class="chk" style="margin:0"><input type="checkbox" id="f_pon" ${f.promo?'checked':''} data-onchange="pubPromoTog(this.checked)"> <span><b>¿Tiene descuento / oferta?</b> <small style="display:block;color:var(--mut)">Si activas un descuento, se publica automáticamente en <b>${secLbl(psec)}</b> y también en <b>Ofertas</b>.</small></span></label>${f.promo?`<div class="pdiscf"><div class="row2" style="margin-top:10px"><div><label style="margin-top:0">PRECIO CON DESCUENTO (COP)</label><input autocomplete="off" class="in" id="f_pp" type="number" inputmode="numeric" data-oninput="draftHit()" placeholder="Menor al precio normal" value="${f.pp||''}"></div><div><label style="margin-top:0">VÁLIDO HASTA</label><input class="in" id="f_pu" type="date" min="${today()}" value="${f.pu||''}" data-oninput="draftHit()"></div></div><small class="fnote" style="margin:8px 0 0">${discPct?`<b style="color:var(--ga)">-${discPct}% de descuento</b> · Saldrá en <b>Todo</b>, en <b>${secLbl(psec)}</b> y en <b>Ofertas</b> hasta esa fecha.`:'Cuando pase la fecha límite, el anuncio seguirá activo en su sección con su precio normal.'}</small></div>`:''}</div>`}`}
<label>UBICACIÓN DEL ANUNCIO (DEPARTAMENTO Y MUNICIPIO)</label><input class="in" id="f_ms" placeholder="Busca tu municipio (ej: Quibdó)" aria-label="Buscar municipio" autocomplete="off" autocapitalize="words" value="${f.mc&&munBy(f.mc)?esc(munTxt(munBy(f.mc)[0],f.mc)):''}" data-oninput="pbSug()"><div id="f_mss" class="gms"></div>${APPMODE?`<small class="fnote" id="f_sel" style="margin:6px 0 0">${f.mc&&munBy(f.mc)?'Departamento: <b>'+esc(depN(f.mc))+'</b>':'Escribe el municipio y elígelo de la lista: el departamento se completa solo.'}</small>`:`<div class="row2" style="margin-top:8px"><select class="in" id="f_dp" aria-label="Departamento del anuncio" data-onchange="pubDep(this.value)">${depOpts(dp,'Elige el departamento')}</select><select class="in" id="f_m" aria-label="Municipio del anuncio" ${dp?'':'disabled'} data-onchange="keep();draftSave()">${munOpts(dp,f.mc||'',dp?'Elige el municipio':'Elige primero el departamento')}</select></div>`}
<label>${sv?'BARRIO O SECTOR DONDE ATIENDES':em?'DIRECCIÓN, BARRIO O SEDE':ev?'LUGAR DEL EVENTO':'BARRIO O SECTOR'}</label><input class="in" id="f_l" data-oninput="draftHit()" placeholder="${ev?'Ej: Coliseo cubierto, parque principal':em?'Ej: Calle 25 # 3-14, Centro':'Escribe el barrio o sector'}" value="${esc(f.l||'')}" autocomplete="off">
<label>${sv?'CUÉNTANOS SOBRE TU TRABAJO':em?'DESCRIPCIÓN DE LO QUE OFRECE TU EMPRESA':ev?'DESCRIPCIÓN DEL EVENTO':vr?'DESCRIPCIÓN GENERAL (OPCIONAL)':'DESCRIPCIÓN'}</label><textarea autocomplete="off" class="in" id="f_d" rows="${sv||em?6:4}" data-oninput="draftHit()" placeholder="${sv?'Qué haces, años de experiencia, horarios, zonas donde trabajas, cómo contactarte...':em?'Describe tus productos o servicios, horarios de atención, garantías, entregas...':ev?'Programa, invitados, cómo llegar, dónde se consigue la entrada...':'Cuéntanos los detalles...'}">${esc(f.d||'')}</textarea>
${docsBox(f,ev)}
<button class="btn b3" style="margin-top:20px" data-onclick="send()">${(sv&&f.c==='srv')?(S.edit?'Guardar cambios':'Publicar servicio'):(S.edit&&edOk)?'Guardar cambios':'Enviar a revisión'}</button>${S.edit?`<button class="btn b4" style="margin-top:8px" data-onclick="go('profile')">Cancelar edición</button>`:''}</div>`}
/* Cambiar de categoría en el formulario; si ya hay más fotos de las que admite la nueva, se recortan */
/* Categorías al publicar: con buscador; si lo escrito no existe, se ofrece publicar en «Otros» y sugerirla */
function pubChips(cs,f){const q=nrm(S.pcq||''),l=cs.filter(c=>!q||c[0]==='otros'||nrm(c[1]).includes(q)||c[0]===f.c),none=q.length>=2&&cs.some(c=>c[0]==='otros')&&!cs.some(c=>c[0]!=='otros'&&nrm(c[1]).includes(q));return l.map(c=>`<button type="button" class="${f.c===c[0]?'on':''}" data-onclick="pubCat('${c[0]}')">${esc(c[1])}</button>`).join('')+(none?`<div class="cfn">No hay una categoría para «${esc((S.pcq||'').trim())}». <button type="button" class="lnk" style="margin:0" data-onclick="pubOther()">Publicar en «Otros» y sugerirla</button></div>`:'')}
function pubCq(v){S.pcq=v;const e=$('#pcc');if(e)e.innerHTML=pubChips(pubCatsFor((S.form&&S.form.sec)||'prod'),S.form)}
function pubOther(){keep();S.form.c='otros';S.form.sug=(S.pcq||'').trim().slice(0,22);S.pcq='';draftSave();render()}
function pubCat(id){keep();S.form.c=id;if(id==='emp'){S.form.promo=0;S.form.pp='';S.form.pu=''}const m=maxPh(id);if((S.form.ph||[]).length>m){S.form.ph=S.form.ph.slice(0,m);toast('Esta categoría admite hasta '+m+' fotos')}draftSave();render()}
function keep(){const g=i=>document.getElementById(i);if(g('f_t')){itKeep();Object.assign(S.form,{t:g('f_t').value,p:g('f_p')?g('f_p').value:S.form.p,l:g('f_l').value,d:g('f_d').value});if(g('f_pon'))S.form.promo=g('f_pon').checked?1:0;if(g('f_pp'))Object.assign(S.form,{pp:g('f_pp').value,pu:g('f_pu').value});if(g('f_ea'))S.form.ea=g('f_ea').value;if(g('f_vu'))S.form.vu=g('f_vu').value;if(g('f_sug'))S.form.sug=g('f_sug').value;if(g('f_dp'))S.form.dep=g('f_dp').value;if(g('f_m'))S.form.mc=g('f_m').value}}
function send(){keep();const f=S.form,psec=['prod','srv','emp','evt'].includes(f.sec)?f.sec:'prod';
if(psec==='emp'&&!isEmpAcc())return pubSecPick('emp');
if(!f.t||!f.t.trim())return toast('Ponle un título al anuncio');if(minPh(psec)&&(!Array.isArray(f.ph)||f.ph.length<minPh(psec)))return toast('Agrega mínimo '+minPh(psec)+' fotos reales (llevas '+(Array.isArray(f.ph)?f.ph.length:0)+')');
{const dcg=psec==='evt'?null:docsFor(f.c);if(dcg)for(const d of dcg)if(d[3]&&!((f.dc&&f.dc[d[0]])||[]).length)return toast('Falta subir: '+d[1].toLowerCase()+' (obligatorio para revisar el anuncio)')}
if(!f.mc||!munBy(f.mc)){const mi=document.getElementById('f_ms'),mm=mi&&mnFind(mi.value);if(mm){f.mc=mm[3];f.dep=String(mm[3]).slice(0,2)}}
if(!f.mc||!munBy(f.mc))return toast(APPMODE?'Busca tu municipio y elígelo de la lista':'Elige el departamento y el municipio del anuncio');
const isV=psec==='prod'&&f.c==='var';let its=[];if(isV){its=itFix().map(x=>({p:Math.round(+x.p)||0,d:String(x.d||'').trim(),q:x.b?'':String(x.q??'').trim(),b:x.b?1:0,o:f.vd?Number(x.o||0):0}));const bad=its.findIndex(x=>x.p<=0);if(bad>-1)return toast('Foto '+(bad+1)+': escribe el precio')}
if(isV&&f.vd){if(its.some(x=>!Number.isInteger(x.o)||x.o<0||x.o>99))return toast('El descuento es un número entero entre 1 y 99');if(!its.some(x=>x.o>0))return toast('Pon el porcentaje de al menos un producto o desmarca los descuentos');if(!f.vu||f.vu<today())return toast('Indica hasta qué día valen los descuentos')}
const wantPromo=f.c!=='emp'&&f.c!=='var'&&!!f.promo;
if(wantPromo&&!(+f.pp>0))return toast('Escribe el precio con descuento o desactiva la casilla de oferta');
const pp=wantPromo?(+f.pp||0):0;
if(pp){if(!(+f.p>0)||pp>=+f.p)return toast('El precio con descuento debe ser menor que el precio normal');if(!f.pu)return toast('Indica hasta qué día vale el descuento');if(f.pu<today())return toast('El descuento debe terminar hoy o después')}
const ev=psec==='evt';if(ev){if(!f.et)return toast('Elige el tipo de evento');if(!f.ea)return toast('Indica la fecha y la hora del evento');if(new Date(f.ea)<new Date())return toast('La fecha del evento ya pasó');if(!f.l||!f.l.trim())return toast('Indica el lugar del evento')}
const ed=S.edit?L.find(a=>a.id===S.edit):null;if(S.edit&&!ed)return toast('No encontramos el anuncio');if(f.c==='otros'&&!ev&&(f.sug||'').trim().length<2&&!(ed&&ed.c==='otros'))return toast('Escribe qué vendes u ofreces para ponerlo en «Otros»');const o={sec:psec,c:ev?'evt':f.c,sug:(f.c==='otros'&&!ev)?(f.sug||'').trim().slice(0,22):'',t:f.t.trim(),p:isV?Math.min(...its.map(x=>x.p)):(+f.p||0),it:isV?its:[],vd:isV&&f.vd?1:0,vu:isV&&f.vd?f.vu:'',pp:pp,pu:pp?f.pu:'',et:ev?f.et:'',ea:ev?f.ea:'',loc:f.l||'Centro',d:f.d||'Sin descripción.',mun:f.mc,ph:(f.ph&&f.ph.length)?f.ph:(ed?ed.ph:[]),dc:(psec!=='evt'&&docsFor(f.c))?(f.dc||{}):{}};
return busy(async()=>{if(ed){const wasOk=ed.s==='ok',r=Store.listing(await DB.listings.update(ed.id,o)),k=L.findIndex(a=>a.id===ed.id);if(k<0)L.unshift(r);else L[k]=r;S.edit=null;S.form=draftLoad();toast(r.s==='pend'?'Cambios enviados a revisión':(wasOk?'¡Cambios publicados al instante!':'Cambios guardados'));go('profile');return}
track('p');const r=Store.listing(await DB.listings.create(o));L.unshift(r);draftClear(0);toast(r.s==='ok'?'¡Publicado en '+secLbl(psec)+(pp?' y en Ofertas':'')+'!':'Enviado a revisión para '+secLbl(psec)+(pp?' y Ofertas':''));go('profile')})}
function prof(){const mine=L.filter(x=>x.uid===S.me.id),ad=S.role==='admin',sec=ad?null:(S.psec||null);
if(sec){const xs=sec==='ps_fol'?folBox():sec==='ps_nf'?nfBox():sec==='ps_legal'?legalBox():sec==='ps_del'?profDanger():'';
return `<div class="pad"><div class="pmw">${pMenu()}</div><button class="btn b4" style="width:auto;padding:9px 16px;margin:0 0 6px" data-onclick="pSec(null)">${ic('back',16)} Regresar</button>${profForm(sec)}${xs}</div>`}
return `<div class="pad"><div class="pmw">${pMenu()}</div><h1>Mi perfil</h1><p>Administra tu cuenta, tus datos y tu seguridad.</p>
${profForm(null)}${ad?'':accBox()}
${ad?`${nfBox()}<button class="btn b4" data-onclick="logout()">${ic('out',18)} Cerrar sesión</button>${legalBox()}`:`<h2 style="margin:18px 0 10px" id="ps_pub">Mis publicaciones</h2>${mine.length?mine.map(myL).join(''):'<div class="box" style="text-align:center;color:var(--mut)">Aún no has publicado. Anímate.</div>'}<button class="btn b4" style="margin:16px 0 4px" data-onclick="logout()">${ic('out',18)} Cerrar sesión</button>`}</div>`}
/* Tarjeta de revisión: el administrador ve todo lo que publicó la persona (todas las fotos, descripción, ubicación, evento y vendedor) */
function revLbD(id,k,i){const x=L.find(a=>a.id===id);const l=x&&x.docs&&x.docs[k];if(!l||!l.length)return;CUR=l.filter(Boolean);lb(i)}
const revChk=x=>{const ex=x.c==='veh'?'Placa y tarjeta de propiedad coinciden con el anuncio':x.c==='sol'?'Certificado de tradición y libertad a nombre de quien vende':'';return ['Fotos reales y propias','Vendedor contactado y confirmado','Precio coherente con el mercado'].concat(ex?[ex]:[]).map(t=>`<label><input type="checkbox"> ${t}</label>`).join('')};
function revLb(id,i){const x=L.find(a=>a.id===id);if(!x||!x.ph||!x.ph.length)return;CUR=x.ph.filter(Boolean);CURV={l:CUR,it:x.c==='var'&&x.it&&x.it.length?x.it:null};lb(i)}
function revDocs(x){const cfg=docsFor(x.c);if(!cfg)return '';const dc=x.docs||{};
return `<div class="rvdoc"><b class="rvl">Documentos (solo equipo)</b>${cfg.map(d=>{const l=dc[d[0]]||[];return `<div class="rvdr"><span>${esc(d[1])}${d[3]?'':' <i style="font-weight:400;color:var(--mut)">(opcional)</i>'}</span>${l.length?`<div class="rvdi">${l.map((p,i)=>`<button type="button" class="rvp sm" data-onclick="revLbD(${x.id},'${d[0]}',${i})" aria-label="Ampliar ${esc(d[1])}"><img class="pi" loading="lazy" decoding="async" width="640" height="480" src="${p}" alt=""></button>`).join('')}</div>`:`<em class="${d[3]?'rvmiss':''}" style="font-style:normal;color:var(--mut)">${d[3]?'Falta (obligatorio)':'No enviado'}</em>`}</div>`}).join('')}</div>`}
function revInfo(x){const u=U.find(a=>a.id===x.uid)||{},ph=(x.ph||[]).filter(Boolean),sc=lSec(x),pr=isPromo(x);
const row=(k,v)=>v?`<dt>${k}</dt><dd>${v}</dd>`:'';
const ubi=[x.loc&&sc!=='evt'?esc(x.loc):'',x.mun?esc(x.mun):''].filter(Boolean).join(' · ');
return `<div class="rvph">${ph.length?ph.map((p,i)=>`<button type="button" class="rvp" data-onclick="revLb(${x.id},${i})" aria-label="Ampliar foto ${i+1} de ${ph.length}"><img class="pi" loading="lazy" decoding="async" width="640" height="480" src="${p}" alt=""></button>`).join(''):`<div class="rvno" style="${bg(x.c)}">${ic(cat(x.c)[2],28)}<span>Sin fotos</span></div>`}</div>
<div class="rvh"><h3>${esc(x.t)}</h3><p><b>${secLbl(sc)}</b> · ${cat(x.c)[1]} · ${ph.length} ${ph.length===1?'foto':'fotos'}${pr?` · <span style="color:var(--ga);font-weight:700">-${dsc(x)}% Oferta</span>`:''}</p>${x.ts?`<p style="color:var(--g);font-weight:700">En espera ${ageT(x.ts)}</p>`:''}</div>
<div class="rvd"><dl class="rvg">${row('Precio',pr?`${fmt(x.p,x.c)} <s style="color:var(--mut);font-weight:500">${fmt(x.op,x.c)}</s>`:fmt(x.p,x.c))}${row(sc==='evt'?'Lugar':'Ubicación',sc==='evt'?[x.loc?esc(x.loc):'',x.mun?esc(x.mun):''].filter(Boolean).join(' · '):ubi)}${sc==='evt'?row('Cuándo',x.ea?esc(evT(x,true)):'')+row('Tipo',x.et?esc(evK(x.et)[1]||x.et):''):''}${row('Vendedor',esc(u.name||x.o||'')+(u.uname?` <span style="color:var(--mut);font-weight:500">@${esc(u.uname)}</span>`:'')+(u.vf==='ok'?' · verificado':''))}${row('Cuenta',u.tp?esc(actN(u.tp)):'')}</dl>
${x.c==='var'&&x.it&&x.it.length?`<b class="rvl">Precio y descripción de cada foto</b>`+x.it.map((o,i)=>`<p class="rvt"><b>${i+1}. $${(+o.p).toLocaleString('es-CO')}</b> ${o.d?' · '+esc(o.d):''}</p>`).join(''):''}${revDocs(x)}<b class="rvl">Descripción</b><p class="rvt">${x.d&&String(x.d).trim()?esc(x.d):'<i style="color:var(--mut)">Sin descripción</i>'}</p></div>`}
function adm(){adLc();const q=L.filter(x=>x.s==='pend').sort((a,b)=>(a.ts||0)-(b.ts||0));
return `<div class="pad"><h1>Panel de revisión</h1><p>Verifica que cada anuncio sea real antes de publicarlo.</p>
<div class="stats"><div class="stat"><b>${q.length}</b><small>Pendientes</small></div><div class="stat"><b>${S.lc?S.lc.ok:L.filter(x=>x.s==='ok').length}</b><small>Aprobados</small></div><div class="stat"><b>${S.lc?S.lc.rej:L.filter(x=>x.s==='rej').length}</b><small>Rechazados</small></div></div>
${q.length?q.map(x=>`<div class="q rv">${revInfo(x)}
<div class="chk">${revChk(x)}</div>
<div class="acts">${x.uid?`<button class="btn b4" data-onclick="openChatUser('${x.uid}',${x.id})">${ic('chat',16)} Escribir</button>`:''}<button class="btn b4" data-onclick="dec(${x.id},'rej')">${ic('x',16)} Rechazar</button><button class="btn b3" data-onclick="dec(${x.id},'ok')">${ic('check',16)} Aprobar</button></div></div>`).join(''):'<div class="box" style="text-align:center">Todo al día. No hay anuncios pendientes.</div>'}</div>`}
function dec(id,s){const _l=L.find(x=>x.id===id);if(!_l)return;busy(async()=>{await DB.listings.decide(id,s);if(S.lc){if(S.lc[_l.s]>0)S.lc[_l.s]--;S.lc[s]=(S.lc[s]||0)+1;S.lcK=JSON.stringify(S.lc)}_l.s=s;logAct(s==='ok'?'ok':'rej',(s==='ok'?'Aprobó':'Rechazó')+' el anuncio «'+_l.t+'»');toast(s==='ok'?'Anuncio aprobado y publicado':'Anuncio rechazado');render()})}
function adLc(){if(S.lcT&&Date.now()-S.lcT<2e4)return;S.lcT=Date.now();DB.listings.counts().then(c=>{const k=JSON.stringify(c);if(k===S.lcK)return;S.lcK=k;S.lc=c;if(S.tab==='admin'&&S.role==='admin'&&!S.ovId)render()}).catch(()=>{})}
let C=ST.get('cm_chats',[]);
Object.assign(IC,{
  reply:'<path d="M9 17l-5-5 5-5"/><path d="M4 12h11a5 5 0 0 1 5 5v2"/>',
  fwd:'<path d="M15 17l5-5-5-5"/><path d="M20 12H9a5 5 0 0 0-5 5v2"/>',
  copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash:'<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
  mpin:'<path d="M12 17v5"/><path d="M9 3h6l-1 6 3 3v2H7v-2l3-3z"/>',
  chev:'<path d="m6 9 6 6 6-6"/>',
  sel:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m9 12 2 2 4-4"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
});
const CH_EMOJIS=['👍','❤️','😂','😮','😢','🙏','🔥','👏'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hm=t=>new Date(t).toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'});
const hideAdm=u=>!!(u&&u.role==='admin'&&S.role!=='admin'),uCv=u=>u&&u.role==='admin'?ADM_BANNER:(u&&u.cv)||'';
const avh=(u,s=40)=>{const src=hideAdm(u)?ADM_AV:(u&&u.av);return src?`<img src="${src}" width="${s}" height="${s}" style="border-radius:50%;object-fit:cover;flex:none;background:#fff" alt="">`:`<div class="av" style="width:${s}px;height:${s}px;font-size:${Math.round(s*.4)}px">${((u&&u.name)||'?')[0].toUpperCase()}</div>`};
const oth=t=>{const id=t.a===S.me.id?t.b:t.a,u=U.find(x=>x.id===id);return [id,hideAdm(u)?'Administrador':((u&&u.name)||(t.a===S.me.id?t.bn:t.an))]};
const myT=()=>C.filter(t=>t.a===S.me.id||t.b===S.me.id);
const nUn=t=>t.m.filter((m,i)=>m.u!==S.me.id&&!m.del&&i>=(t.seen[S.me.id]||0)).length;
const unr=()=>myT().reduce((n,t)=>n+nUn(t),0);
function chResetCtx(){S.cvs=null;S.chRp=null;S.chEd=null;S.chSel=null;S.chStOnly=0;chMenuClose()}
function mkTh(a,an,b,bn,lid){let t=C.find(t=>t.lid===lid&&((t.a===a&&t.b===b)||(lid===null&&t.a===b&&t.b===a)));if(!t){t={id:'t'+Date.now(),lid,a,an,b,bn,m:[],seen:{}};C.unshift(t)}return t}
function openChat(lid){if(!S.me)return needAcc('chat',lid);if(!accOk()){const _l=L.find(a=>a.id===lid),_o=_l&&U.find(u=>u.id===_l.uid);if(!_o||_o.role!=='admin')return accStop()}if(S.me.ob&&!$('#ob'))return obCheck(1);track('c');if(!S.oc){S.oc=1;track('co')}const x=L.find(a=>a.id===lid),sid=x.uid;if(sid===S.me.id)return toast('Este es tu anuncio');if(bx(sid))return toast('No puedes escribir a esta persona');const n0=C.length;return busy(async()=>{const t=await thOpen(sid,x.o,lid);if(C.length>n0)x.ch=(x.ch||0)+1;if(S.th!==t.id)chResetCtx();S.th=t.id;S.tab='chat';ov(1);render()})}
function openChatUser(uid,lid){if(!S.me)return needAcc('chat');if(!accOk()){const _o=U.find(x=>x.id===uid);if(!_o||_o.role!=='admin')return accStop()}if(S.me.ob&&!$('#ob'))return obCheck(1);const u=U.find(x=>x.id===uid);if(bx(uid))return toast('No puedes escribir a esta persona');return busy(async()=>{const t=await thOpen(uid,u?u.name:'Usuario',lid||null);if(S.th!==t.id)chResetCtx();S.th=t.id;S.tab='chat';ov(1);render()})}
function openTh(id){if(S.th!==id)chResetCtx();S.th=id;render();if(window.DB&&DB.chat&&DB.chat.poke)DB.chat.poke()}
function rr(){const i=$('#ci'),v=i?i.value:'',f=i&&document.activeElement===i,ms=$('#msgs'),atBot=!ms||(ms.scrollHeight-ms.clientHeight-ms.scrollTop<70),prevY=ms?ms.scrollTop:0;const qq=$('#cvq'),qf=qq&&document.activeElement===qq;render();const ms2=$('#msgs');if(ms2&&!atBot)ms2.scrollTop=prevY;if(qf){const q2=$('#cvq');if(q2){q2.focus();const n=q2.value.length;try{q2.setSelectionRange(n,n)}catch(_){}}}const j=$('#ci');if(j){if(v){j.value=v;chatBtn()}if(f)j.focus()}}
function chGrow(){const i=$('#ci');if(!i)return;i.style.height='auto';i.style.height=Math.min(i.scrollHeight+3,135)+'px'}
function chKey(e){if(e.key==='Escape'&&(S.chEd||S.chRp)){e.preventDefault();e.stopPropagation();chCancelCtx();return}if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){e.preventDefault();sendMsg()}}
function chatBtn(){const i=$('#ci'),b=$('#cbtn');if(!i||!b)return;chGrow();const ed=!!(S.chEd&&S.chEd.tid===S.th),tx=ed||!!i.value.trim();b.innerHTML=ic(ed?'check':tx?'send':'image',18);const lbl=ed?'Guardar edición':tx?'Enviar mensaje':'Enviar imagen';b.setAttribute('aria-label',lbl);b.title=lbl}
function chatAct(){const i=$('#ci');if(S.chEd&&S.chEd.tid===S.th)return sendMsg();if(i&&i.value.trim())sendMsg();else{const f=$('#cimg');if(f)f.click()}}
const mmap=x=>(window.Store&&Store.message)?Store.message(x):Object.assign({id:x.id,u:String(x.u),t:x.t||'',ts:x.ts},x.img?{img:x.img}:{});
const seenOf=(m,un,me)=>{let k=un,i=m.length;while(i>0&&k>0){i--;if(m[i].u!==me&&!m[i].del)k--}return un>0?i:m.length};
async function thOpen(b,bn,lid){const me=S.me.id;lid=lid||null;const pr=x=>((x.a===me&&x.b===b)||(x.b===me&&x.a===b))&&/^\d+$/.test(x.id);let t=C.find(x=>x.lid===lid&&pr(x))||C.find(pr);if(t)return t;   /* si ya hablaron antes (de este u otro anuncio) se abre ESE chat, no uno nuevo */const id=String(await DB.chat.open(b,lid));t=C.find(x=>x.id===id);if(!t){const m=(await DB.chat.messages(id)).map(mmap);t={id,lid,a:me,an:S.me.name,b,bn,m,pin:null,seen:{[me]:m.length}};C.unshift(t)}return t}
function chSend(t,m,fn,txt){m.p=1;t.m.push(m);C.splice(C.indexOf(t),1);C.unshift(t);if(S.tab==='chat'){render();const ms=$('#msgs');if(ms)ms.scrollTop=ms.scrollHeight}fn().then(id=>{delete m.p;const k=t.m.indexOf(m);if(t.m.some(x=>x!==m&&x.id===id)){if(k>-1)t.m.splice(k,1)}else m.id=id;if(S.tab==='chat')chRdPaint()}).catch(e=>{const k=t.m.indexOf(m);if(k>-1)t.m.splice(k,1);if(S.tab==='chat'){rr();if(txt){const j=$('#ci');if(j&&!j.value){j.value=txt;chatBtn()}}}toast((e&&e.message)||'No se pudo enviar el mensaje')})}
let CHS=null,_chOpen=false;const CHP={};
function chatStop(){if(CHS){CHS();CHS=null}_chOpen=false}
function chatStart(){chatStop();if(S.me){_chOpen=!!(S.tab==='chat'&&S.th);CHS=DB.chat.subscribe(chatIn,chatRd,chatUpd,()=>S.tab==='chat'&&!!S.th)}}
function chatSync(){if(!CHS||!window.DB||!DB.chat||!DB.chat.poke)return;const on=!!(S.me&&S.tab==='chat'&&S.th);if(on!==_chOpen){_chOpen=on;DB.chat.poke()}}
/* "Visto", mensajes fijados y ediciones/reacciones en vivo: se repinta sin mover la pantalla ni perder lo que se escribe. */
function chatRd(list){let ch=0;(list||[]).forEach(x=>{const t=C.find(z=>z.id===String(x.id));if(!t)return;if(x.rd>(t.rd||0)){t.rd=x.rd;ch=1}if(x.dv>(t.dv||0)){t.dv=x.dv;ch=1}const np=x.pin||null;if((t.pin||null)!==np){t.pin=np;ch=1}});if(ch)chRdPaint()}
function chatUpd(items){if(!S.me)return;let ch=0;(items||[]).forEach(u=>{const cid=String(u.conversation_id),t=C.find(x=>x.id===cid);if(!t)return;const nm=mmap(u),k=t.m.findIndex(x=>x.id===nm.id);if(k>-1){const prevSt=t.m[k].st;t.m[k]=nm;if(prevSt&&!nm.del)t.m[k].st=prevSt;if(nm.del&&t.pin===nm.id)t.pin=null;ch=1}});if(ch)chRdPaint()}
function chPinHTML(cur){if(!cur||!cur.pin)return '';const pm=cur.m.find(x=>x.id===cur.pin&&!x.del);if(!pm)return '';const who=pm.u===S.me.id?'Tú':oth(cur)[1],txt=pm.t?pm.t:(pm.img?'📷 Imagen':'Mensaje');return `<div class="cpin" id="cpin"><button type="button" class="cpinb" data-onclick="chJump('${cur.id}',${pm.id})"><span class="cpini">${ic('mpin',15)}</span><div class="cpint"><b>Mensaje fijado · ${esc(who)}</b><span>${esc(txt)}</span></div></button><button type="button" class="cpinx" title="Desfijar mensaje" aria-label="Desfijar mensaje" data-onclick="chPin('${cur.id}',0)">${ic('x',15)}</button></div>`}
function chRdPaint(){if(S.tab!=='chat')return;const e=$('#cll');if(e)e.innerHTML=chList();const ms=$('#msgs'),cur=C.find(t=>t.id===S.th);if(!ms||!cur||!S.me)return;const pb=$('#cpinw');if(pb)pb.innerHTML=chPinHTML(cur);if($('#chmenu'))return;const ou=U.find(u=>u.id===oth(cur)[0])||{name:oth(cur)[1]},y=ms.scrollTop,bot=ms.scrollHeight-ms.clientHeight-y<60;ms.innerHTML=cur.m.length?msgsHTML(cur,S.me.id,ou):'<div class="empty">Escribe el primer mensaje.</div>';ms.scrollTop=bot?ms.scrollHeight:y;if(S.cvs&&S.cvs.tid===cur.id)cvsPaint(0,0)}
setInterval(()=>{if(S.me&&S.tab==='chat'&&S.th&&!document.hidden)chRdPaint()},30000);   /* "Visto hace X min" se mantiene al día */
function admB(u){if(!u)return '';if(u.role==='admin')return '<img class="admb" src="'+(typeof APP_BASE==='string'?APP_BASE:'')+'logo-gold.png?v=3" alt="Administrador" title="Administrador de Easify Go" width="18" height="18">';return vfBadge(u)}
/* Estado de un mensaje mío, como WhatsApp: 1 check = enviado (la otra persona aún no lo recibe, p. ej. sin conexión) · 2 grises = le llegó · 2 azules = lo leyó */
const tkSt=(m,t)=>m.ts<=(t.rd||0)?'rd':(m.ts<=(t.dv||0)?'dv':'st');
function tkH(m,cur){if(m.p||m.del)return '';const k=tkSt(m,cur),lb={rd:'Leído',dv:'Entregado',st:'Enviado'}[k];return `<span class=\"rt ${k}\" aria-label=\"${lb}\" title=\"${lb}\">${ic('check',14)}${k==='st'?'':ic('check',14)}</span>`}
function chatBadge(){const n=unr();document.querySelectorAll('#nav button').forEach(b=>{if(((b.getAttribute('data-onclick')||b.getAttribute('onclick')||'').indexOf("go('chat')")<0))return;let d=b.querySelector('i.dot');if(n){if(!d){d=document.createElement('i');d.className='dot';b.appendChild(d)}d.textContent=n}else if(d)d.remove()});nfBadge()}
function chatIn(m){if(!S.me)return;const bodyTxt=String(m&&(m.body||m.t)||'');if(/^Pedido #/i.test(bodyTxt))setTimeout(()=>egPulse(true),60);const cid=String(m.conversation_id),t=C.find(x=>x.id===cid);if(!t){chatPull(cid);return}if(t.m.some(x=>x.id===m.id))return;t.m.push(mmap(m));C.splice(C.indexOf(t),1);C.unshift(t);if(S.tab==='chat')rr();else chatBadge()}
async function chatPull(cid){if(CHP[cid])return;CHP[cid]=1;try{const li=await DB.chat.list(),c=li.find(x=>String(x.id)===cid);if(!c||!S.me||C.some(t=>t.id===cid))return;const m=(await DB.chat.messages(c.id)).map(mmap),me=S.me.id,o=String(c.other.id);if(!U.some(u=>u.id===o))U.push(Store.user(c.other));C.unshift({id:cid,lid:c.lid||null,a:me,an:S.me.name,b:o,bn:c.other.name||'Usuario',m,rd:c.rd||0,dv:c.dv||0,pn:c.pn?1:0,ar:c.ar?1:0,mu:c.mu?1:0,pin:c.pin||null,seen:{[me]:seenOf(m,c.unread,me)}});if(S.tab==='chat')rr();else chatBadge()}catch(e){}finally{delete CHP[cid]}}

/* ---- Citas, respuestas, edición y acciones sobre mensajes ---- */
function chReplyObj(t,mid){const m=t&&t.m.find(x=>x.id===mid);if(!m)return null;return{id:m.id,u:m.u,t:m.del?'':(m.t||'').slice(0,140),img:(!m.del&&m.img)||'',del:m.del?1:0}}
function chWho(cur,uid){return uid===S.me.id?'Tú':(oth(cur)[1]||'Usuario')}
function chPreviewTxt(m){if(!m)return 'Sin mensajes';if(m.del)return '🚫 Mensaje eliminado';if(m.img&&!m.t)return '📷 Imagen';return m.t||''}
function chSetReply(tid,mid){const t=C.find(x=>x.id===String(tid)),m=t&&t.m.find(x=>x.id===+mid);chMenuClose();if(!t||!m||m.del||m.p)return;S.chEd=null;S.chRp={tid:t.id,id:m.id};render();const i=$('#ci');if(i)i.focus()}
function chStartEdit(tid,mid){const t=C.find(x=>x.id===String(tid)),m=t&&t.m.find(x=>x.id===+mid);chMenuClose();if(!t||!m||m.del||m.p||m.u!==S.me.id||!m.t)return;S.chRp=null;S.chEd={tid:t.id,id:m.id};render();const i=$('#ci');if(i){i.value=m.t;chatBtn();i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
function chCancelCtx(){const wasEd=!!S.chEd;S.chRp=null;S.chEd=null;const i=$('#ci'),v=(!wasEd&&i)?i.value:'';render();const j=$('#ci');if(j){if(v){j.value=v;chatBtn()}j.focus()}}

function sendMsg(){const i=$('#ci'),v=i?i.value.trim():'';if(!v)return;const t=C.find(t=>t.id===S.th);if(!t)return;if(bx(oth(t)[0]))return toast('No puedes escribir a esta persona');if(!/^\d+$/.test(t.id))return toast('Este chat es solo informativo');
if(S.chEd&&S.chEd.tid===t.id){const mid=S.chEd.id,m=t.m.find(x=>x.id===mid);S.chEd=null;i.value='';i.style.height='';if(!m||m.del)return rr();if(m.t===v){rr();return}const oldT=m.t,oldEd=m.ed;m.t=v;m.ed=Date.now()+((window.Store&&Store.skew)||0);rr();DB.chat.edit(mid,v).then(r=>{if(r&&r.ed)m.ed=r.ed;chRdPaint()}).catch(e=>{m.t=oldT;if(oldEd)m.ed=oldEd;else delete m.ed;rr();toast((e&&e.message)||'No se pudo editar el mensaje','err')});return}
const rp=(S.chRp&&S.chRp.tid===t.id)?S.chRp.id:null,rpo=rp?chReplyObj(t,rp):null;S.chRp=null;i.value='';i.style.height='';const msg={u:S.me.id,t:v,ts:Date.now()+((window.Store&&Store.skew)||0)};if(rp){msg.rp=rp;if(rpo)msg.rpo=rpo}chSend(t,msg,()=>DB.chat.send(t.id,v,{replyTo:rp}),v);const j=$('#ci');if(j)j.focus()}
function sendImg(i){const f=i.files&&i.files[0];if(!f)return;const tid=S.th,t=C.find(x=>x.id===tid);i.value='';if(!t)return;if(bx(oth(t)[0]))return toast('No puedes escribir a esta persona');if(!/^\d+$/.test(t.id))return toast('Este chat es solo informativo');rs(f,2000,.92).then(r=>{const th=C.find(x=>x.id===tid);if(!th||bx(oth(th)[0]))return;imgAsk(r,tid)}).catch(()=>toast('No se pudo leer la imagen'))}
function imgAsk(r,tid){const old=$('#imgq');if(old)old.remove();const o=document.createElement('div');o.id='imgq';o.className='md';o.style.zIndex=210;o.onclick=e=>{if(e.target===o)imgNo()};o.innerHTML=`<div class="mdc"><h3>¿Enviar esta foto?</h3><p>Puedes girarla o recortarla antes de enviarla.</p><img class="imgprev" alt="Vista previa de la foto"><button type="button" class="btn b4 imged" data-onclick="imgEdit()">Editar foto (girar y recortar)</button><div class="row2"><button class="btn b4" data-onclick="imgNo()">Cancelar</button><button class="btn b3" data-onclick="imgGo()">Enviar</button></div></div>`;o.querySelector('img').src=r;document.body.appendChild(o);S._img={r,tid}}
function imgNo(){const o=$('#imgq');if(o)o.remove();S._img=null}
function imgGo(){const x=S._img;imgNo();if(!x)return;const th=C.find(t=>t.id===x.tid);if(!th||bx(oth(th)[0]))return;const rp=(S.chRp&&S.chRp.tid===th.id)?S.chRp.id:null,rpo=rp?chReplyObj(th,rp):null;S.chRp=null;const msg={u:S.me.id,img:x.r,ts:Date.now()+((window.Store&&Store.skew)||0)};if(rp){msg.rp=rp;if(rpo)msg.rpo=rpo}chSend(th,msg,()=>DB.chat.sendImage(th.id,x.r,{replyTo:rp}))}
/* Editor de fotos antes de enviar: girar a izquierda/derecha y recortar arrastrando el marco (esquinas, bordes o mover).
   src = dataURL; done(nuevoDataURL). Si no se cambió nada devuelve la foto original (sin volver a comprimirla). */
function imgEdit(){const x=S._img;if(!x)return;const q=$('#imgq');if(q)q.style.display='none';phEdit(x.r,d=>{x.r=d;const p=$('#imgq img.imgprev');if(p)p.src=d;if(q)q.style.display=''},()=>{if(q)q.style.display=''})}
function phEdit(src,done,cancel){
const im=new Image();im.onerror=()=>{toast('No se pudo abrir la foto');cancel&&cancel()};
im.onload=()=>{const old=$('#phe');if(old)old.remove();
let base=document.createElement('canvas');base.width=im.naturalWidth;base.height=im.naturalHeight;base.getContext('2d').drawImage(im,0,0);
let ch=false,cr={x:0,y:0,w:base.width,h:base.height},k=1,dr=null;
const o=document.createElement('div');o.id='phe';
o.innerHTML='<div class="pheb"><h3>Editar foto</h3><div class="phew"><div class="phes" id="phes"><canvas id="phec"></canvas><div class="phex" id="phex"><i data-h="m" class="phem"></i><i data-h="nw"></i><i data-h="n"></i><i data-h="ne"></i><i data-h="e"></i><i data-h="se"></i><i data-h="s"></i><i data-h="sw"></i><i data-h="w"></i></div></div></div><p>Arrastra el marco para recortar.</p><div class="phet"><button type="button" class="btn b4" id="phel">Girar ⟲</button><button type="button" class="btn b4" id="pher">Girar ⟳</button><button type="button" class="btn b4" id="phez">Restablecer</button></div><div class="avcr"><button type="button" class="btn b4" id="phex1">Cancelar</button><button type="button" class="btn b3" id="phes1">Listo</button></div></div>';
document.body.appendChild(o);
const cv=$('#phec'),st=$('#phes'),bx_=$('#phex');
const fit=()=>{const mw=Math.min(innerWidth*.88,420),mh=innerHeight*.5;k=Math.min(mw/base.width,mh/base.height);cv.width=Math.round(base.width*k);cv.height=Math.round(base.height*k);const c=cv.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(base,0,0,cv.width,cv.height);st.style.width=cv.width+'px';st.style.height=cv.height+'px';box()};
const box=()=>{bx_.style.left=cr.x*k+'px';bx_.style.top=cr.y*k+'px';bx_.style.width=cr.w*k+'px';bx_.style.height=cr.h*k+'px'};
const rot=a=>{const n=document.createElement('canvas');n.width=base.height;n.height=base.width;const c=n.getContext('2d');c.translate(n.width/2,n.height/2);c.rotate(a*Math.PI/180);c.drawImage(base,-base.width/2,-base.height/2);base=n;cr={x:0,y:0,w:base.width,h:base.height};ch=true;fit()};
$('#phel').onclick=()=>rot(-90);$('#pher').onclick=()=>rot(90);
$('#phez').onclick=()=>{base=document.createElement('canvas');base.width=im.naturalWidth;base.height=im.naturalHeight;base.getContext('2d').drawImage(im,0,0);cr={x:0,y:0,w:base.width,h:base.height};ch=false;fit()};
const MIN=48;
bx_.onpointerdown=e=>{const h=e.target.dataset&&e.target.dataset.h;if(!h)return;e.preventDefault();try{bx_.setPointerCapture(e.pointerId)}catch(_){}dr={h,px:e.clientX,py:e.clientY,r:{...cr}}};
bx_.onpointermove=e=>{if(!dr)return;const dx=(e.clientX-dr.px)/k,dy=(e.clientY-dr.py)/k,r=dr.r,W=base.width,H=base.height;let l=r.x,t=r.y,rr=r.x+r.w,b=r.y+r.h;
if(dr.h==='m'){const nx=Math.min(W-r.w,Math.max(0,r.x+dx)),ny=Math.min(H-r.h,Math.max(0,r.y+dy));l=nx;t=ny;rr=nx+r.w;b=ny+r.h}
else{if(dr.h.includes('w'))l=Math.min(rr-MIN,Math.max(0,r.x+dx));if(dr.h.includes('e'))rr=Math.max(l+MIN,Math.min(W,r.x+r.w+dx));if(dr.h.includes('n'))t=Math.min(b-MIN,Math.max(0,r.y+dy));if(dr.h.includes('s'))b=Math.max(t+MIN,Math.min(H,r.y+r.h+dy))}
cr={x:l,y:t,w:rr-l,h:b-t};box()};
bx_.onpointerup=bx_.onpointercancel=()=>{if(dr&&(cr.x!==dr.r.x||cr.y!==dr.r.y||cr.w!==dr.r.w||cr.h!==dr.r.h))ch=true;dr=null};
const close=()=>{removeEventListener('resize',fit);o.remove()};
addEventListener('resize',fit);
$('#phex1').onclick=()=>{close();cancel&&cancel()};
$('#phes1').onclick=()=>{if(!ch){close();done(src);return}
const c=document.createElement('canvas');c.width=Math.round(cr.w);c.height=Math.round(cr.h);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(base,cr.x,cr.y,cr.w,cr.h,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',.92);close();done(d)};
fit()};
im.src=src}
function zoomChat(tid,idx){if(S.chSel&&S.chSel.tid===String(tid)){const t0=C.find(x=>x.id===String(tid)),m0=t0&&t0.m[idx];if(m0&&!m0.p)chSelTog(tid,m0.id);return}const t=C.find(x=>x.id===tid);if(!t)return;const imgs=[];let k=0;t.m.forEach((m,i)=>{if(m.img&&!m.del){if(i===idx)k=imgs.length;imgs.push(m.img)}});if(imgs.length){CUR=imgs;lb(k)}}

/* ---- Acciones del menú desplegable de mensaje ---- */
function chMenuClose(){const o=$('#chmenu');if(o)o.remove();document.querySelectorAll('.bub.mopen').forEach(b=>b.classList.remove('mopen'))}
function chJump(tid,mid){const t=C.find(x=>x.id===String(tid));if(!t)return;if(S.chStOnly){S.chStOnly=0;render()}const el=document.getElementById('cm_'+mid);if(!el){toast('Ese mensaje es anterior a los cargados en pantalla');return}el.scrollIntoView({behavior:'smooth',block:'center'});const b=el.querySelector('.bub');if(b){b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash');setTimeout(()=>b.classList.remove('flash'),1500)}}
function chCopyText(texts){chMenuClose();const s=(Array.isArray(texts)?texts:[texts]).filter(Boolean).join('\n').trim();if(!s)return toast('No hay texto para copiar');const ok=()=>toast('Texto copiado');const fb=()=>{try{const ta=document.createElement('textarea');ta.value=s;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();ok()}catch(_){toast('No se pudo copiar el texto','err')}};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(ok,fb);else fb()}
function chCopy(tid,mid){const t=C.find(x=>x.id===String(tid)),m=t&&t.m.find(x=>x.id===+mid);if(!m||!m.t||m.del)return chMenuClose();chCopyText(m.t)}
function chDlImg(tid,mid){chMenuClose();const t=C.find(x=>x.id===String(tid)),m=t&&t.m.find(x=>x.id===+mid);if(!m||!m.img||m.del)return;const u=m.img.indexOf('api.php?')>-1?(m.img+'&dl=1'):m.img;const a=document.createElement('a');a.href=u;a.download='easifygo-chat-'+m.id+'.jpg';document.body.appendChild(a);a.click();a.remove();toast('Descargando imagen…')}
function chReact(tid,mid,em){chMenuClose();const t=C.find(x=>x.id===String(tid)),m=t&&t.m.find(x=>x.id===+mid);if(!t||!m||m.del||m.p)return;const me=S.me.id,prev=Array.isArray(m.rx)?m.rx.slice():[];const mine=prev.find(r=>r.u===me), rest=prev.filter(r=>r.u!==me);m.rx=(em&&(!mine||mine.e!==em))?rest.concat({u:me,e:em}):rest;chRdPaint();DB.chat.react(m.id,em).then(r=>{if(r&&Array.isArray(r.rx))m.rx=r.rx.map(x=>({u:String(x.u),e:x.e}));chRdPaint()}).catch(e=>{m.rx=prev;chRdPaint();toast((e&&e.message)||'No se pudo guardar la reacción','err')})}
function chStar(tid,mids,force){chMenuClose();const t=C.find(x=>x.id===String(tid));if(!t)return;const ids=(Array.isArray(mids)?mids:[+mids]).filter(Boolean),ms=t.m.filter(x=>ids.includes(x.id)&&!x.del&&!x.p);if(!ms.length)return;const next=force!==undefined?!!force:!ms.every(x=>x.st);const prev=new Map(ms.map(x=>[x.id,!!x.st]));ms.forEach(x=>{if(next)x.st=1;else delete x.st});if(S.chSel)S.chSel=null;rr();toast(next?(ms.length>1?'Mensajes destacados':'Mensaje destacado'):(ms.length>1?'Quitados de destacados':'Quitado de destacados'));DB.chat.star(ms.map(x=>x.id),next).catch(e=>{ms.forEach(x=>{if(prev.get(x.id))x.st=1;else delete x.st});rr();toast((e&&e.message)||'No se pudo actualizar destacado','err')})}
function chPin(tid,mid){chMenuClose();const t=C.find(x=>x.id===String(tid));if(!t)return;const next=(+mid&&t.pin!==+mid)?+mid:null,old=t.pin||null;t.pin=next;chRdPaint();toast(next?'Mensaje fijado en el chat':'Mensaje desfijado');DB.chat.pin(t.id,next).catch(e=>{t.pin=old;chRdPaint();toast((e&&e.message)||'No se pudo fijar el mensaje','err')})}
const CH_EDIT_MS=15*60*1000,CH_DELALL_MS=48*3600*1000,chAge=m=>Date.now()-(m.ts||0);
function chDelAsk(tid,mids,prefMode){chMenuClose();const t=C.find(x=>x.id===String(tid));if(!t)return;const ids=(Array.isArray(mids)?mids:[+mids]).filter(Boolean),ms=t.m.filter(x=>ids.includes(x.id)&&!x.p);if(!ms.length)return;const canAll=ms.every(x=>x.u===S.me.id&&!x.del&&chAge(x)<=CH_DELALL_MS);S._chDel={tid:t.id,ids:ms.map(x=>x.id)};
let o=$('#md');if(o)o.remove();o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o);o.onclick=e=>{if(e.target===o)o.remove()};
const n=ms.length,ttl=n>1?`¿Eliminar ${n} mensajes?`:'¿Eliminar mensaje?';
if(prefMode==='me'&&!canAll){o.innerHTML=`<div class="mdc"><h3>${ttl}</h3><p>Se quitará de tu vista en este chat. La otra persona seguirá viéndolo.</p><div class="row2"><button class="btn b4" data-onclick="$('#md').remove()">Cancelar</button><button class="btn b3" data-onclick="chDelGo('me')">Eliminar para mí</button></div></div>`;return}
if(prefMode==='all'&&canAll){o.innerHTML=`<div class="mdc"><h3>${ttl}</h3><p>Se eliminará para todas las personas de esta conversación. Esta acción no se puede deshacer.</p><div class="row2"><button class="btn b4" data-onclick="$('#md').remove()">Cancelar</button><button class="btn b3 chdanger" data-onclick="chDelGo('all')">Eliminar para todos</button></div></div>`;return}
o.innerHTML=`<div class="mdc"><h3>${ttl}</h3><p>${canAll?'Elige cómo quieres eliminarlo de esta conversación.':'Se quitará únicamente de tu vista en este chat.'}</p><div class="chdacts">${canAll?`<button class="btn b3 chdanger" data-onclick="chDelGo('all')">${ic('trash',16)} Eliminar para todos</button>`:''}<button class="btn ${canAll?'b4':'b3'}" data-onclick="chDelGo('me')">${ic('trash',16)} Eliminar para mí</button><button class="btn b4" data-onclick="$('#md').remove()">Cancelar</button></div></div>`}
function chDelGo(mode){const ctx=S._chDel;S._chDel=null;const md=$('#md');if(md)md.remove();if(!ctx)return;const t=C.find(x=>x.id===ctx.tid);if(!t)return;return busy(async()=>{const r=await DB.chat.delete(ctx.ids,mode);const done=(r&&r.ids)||ctx.ids;if(mode==='all'){t.m.forEach(x=>{if(done.includes(x.id)){x.del=1;x.t='';delete x.img;delete x.rx;delete x.st;delete x.rp;delete x.rpo;delete x.ed;delete x.fw}if(x.rpo&&done.includes(x.rpo.id)){x.rpo.del=1;x.rpo.t='';x.rpo.img=''}});if(t.pin&&done.includes(t.pin))t.pin=null}else{t.m=t.m.filter(x=>!done.includes(x.id));if(t.pin&&done.includes(t.pin))t.pin=null;t.seen[S.me.id]=t.m.length}if(S.chRp&&done.includes(S.chRp.id))S.chRp=null;if(S.chEd&&done.includes(S.chEd.id))S.chEd=null;if(S.chSel)S.chSel=null;render();toast(mode==='all'?(done.length>1?'Mensajes eliminados para todos':'Mensaje eliminado para todos'):(done.length>1?'Mensajes eliminados para ti':'Mensaje eliminado para ti'))})}

/* ---- Información detallada del mensaje ---- */
function fmtFullDt(ts){if(!ts)return '—';return new Date(ts).toLocaleString('es-CO',{weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}
function chInfo(tid,mid){chMenuClose();const t=C.find(x=>x.id===String(tid)),m=t&&t.m.find(x=>x.id===+mid);if(!t||!m||m.p)return;
return busy(async()=>{const inf=await DB.chat.info(m.id);let o=$('#md');if(o)o.remove();o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o);o.onclick=e=>{if(e.target===o)o.remove()};
const mi=m.u===S.me.id,ou=U.find(u=>u.id===oth(t)[0])||{name:oth(t)[1]};
o.innerHTML=`<div class="mdc"><h3>Info del mensaje</h3><div class="chinf-prev"><div class="bub ${mi?'me':''}${m.img?' imgm':''}">${m.img?`<img class="cimg" src="${m.img}" alt="">`:''}${m.t?esc(m.t):''}<small>${hm(m.ts)}${mi?tkH(m,t):''}</small></div></div>
<div class="box chinf-box"><div class="chinf-row"><span>${ic('send',15)} Enviado</span><b>${esc(fmtFullDt(inf.sentTs))}</b></div>
<div class="chinf-row"><span>${ic('check',15)}${inf.seenTs?ic('check',15):''} ${mi?'Visto por '+esc(ou.name.split(' ')[0]):'Leído'}</span><b>${inf.seenTs?esc(fmtFullDt(inf.seenTs)):'Aún sin leer'}</b></div>
${inf.editedTs?`<div class="chinf-row"><span>${ic('edit',15)} Editado</span><b>${esc(fmtFullDt(inf.editedTs))}</b></div>`:''}
${inf.forwarded?`<div class="chinf-row"><span>${ic('fwd',15)} Origen</span><b>Mensaje reenviado</b></div>`:''}
${inf.starred?`<div class="chinf-row"><span>${ic('star',15,'currentColor')} Destacado</span><b>Sí (solo visible para ti)</b></div>`:''}
${inf.pinned?`<div class="chinf-row"><span>${ic('mpin',15)} Fijado</span><b>Fijado en esta conversación</b></div>`:''}</div>
${inf.reactions&&inf.reactions.length?`<div class="box chinf-box"><b class="bt">Reacciones (${inf.reactions.length})</b>${inf.reactions.map(r=>`<div class="chinf-row"><span>${esc(r.u==+S.me.id?'Tú':r.name)}</span><b style="font-size:18px">${esc(r.e)}</b></div>`).join('')}</div>`:''}
<button class="btn b3" data-onclick="$('#md').remove()">Cerrar</button></div>`})}

/* ---- Reenviar uno o varios mensajes a otras conversaciones ---- */
function chFwdOpen(tid,mids){chMenuClose();const t=C.find(x=>x.id===String(tid));if(!t)return;const ids=(Array.isArray(mids)?mids:[+mids]).filter(Boolean),ms=t.m.filter(x=>ids.includes(x.id)&&!x.del&&!x.p&&(x.t||x.img));if(!ms.length)return toast('No se puede reenviar este mensaje');
const targets=myT().filter(x=>/^\d+$/.test(x.id)&&!bx(oth(x)[0]));
if(!targets.length)return toast('No tienes conversaciones activas para reenviar');
S._chFwd={tid:t.id,ids:ms.map(x=>x.id),sel:new Set(),q:''};
let o=$('#md');if(o)o.remove();o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o);o.onclick=e=>{if(e.target===o){S._chFwd=null;o.remove()}};
chFwdPaint()}
function chFwdListHTML(){const st=S._chFwd;if(!st)return '';const q=nrm(st.q),targets=myT().filter(x=>/^\d+$/.test(x.id)&&!bx(oth(x)[0])).filter(x=>{if(!q)return true;const on=oth(x)[1],l=L.find(a=>a.id===x.lid);return nrm([on,l&&l.t].filter(Boolean).join(' ')).includes(q)});
if(!targets.length)return '<div class="empty" style="padding:18px 8px">Ninguna conversación coincide.</div>';
return targets.map(x=>{const [oid,on]=oth(x),u=U.find(z=>z.id===oid)||{name:on},l=L.find(a=>a.id===x.lid),onS=st.sel.has(x.id);return `<button type="button" class="chfwi${onS?' on':''}" data-onclick="chFwdTog('${x.id}')">${avh(u,40)}<div class="chfwm"><b>${esc(on)}${admB(u)}</b><small>${l?esc(l.t):'Mensaje directo'}</small></div><span class="chfwc">${onS?ic('check',14):''}</span></button>`}).join('')}
function chFwdPaint(){const o=$('#md'),st=S._chFwd;if(!o||!st)return;const n=st.ids.length;o.innerHTML=`<div class="mdc"><h3>Reenviar ${n>1?n+' mensajes':'mensaje'}</h3><p>Elige a qué conversación quieres enviarlo${n>1?'s':''}.</p><label class="sq" style="margin:0 0 10px">${ic('search',17)}<input type="search" autocomplete="off" placeholder="Buscar contacto o anuncio" value="${esc(st.q)}" data-oninput="S._chFwd.q=this.value;$('#chfwl').innerHTML=chFwdListHTML()"></label><div class="chfwl" id="chfwl">${chFwdListHTML()}</div><div class="row2"><button class="btn b4" data-onclick="S._chFwd=null;$('#md').remove()">Cancelar</button><button class="btn b3" id="chfwgo" ${st.sel.size?'':'disabled'} data-onclick="chFwdGo()">${ic('send',16)} Enviar${st.sel.size?' ('+st.sel.size+')':''}</button></div></div>`}
function chFwdTog(cid){const st=S._chFwd;if(!st)return;if(st.sel.has(cid))st.sel.delete(cid);else if(st.sel.size>=15)return toast('Máximo 15 conversaciones a la vez');else st.sel.add(cid);const l=$('#chfwl');if(l)l.innerHTML=chFwdListHTML();const b=$('#chfwgo');if(b){b.disabled=!st.sel.size;b.innerHTML=ic('send',16)+' Enviar'+(st.sel.size?' ('+st.sel.size+')':'')}}
function chFwdGo(){const st=S._chFwd;if(!st||!st.sel.size)return;const tids=[...st.sel],mids=st.ids;S._chFwd=null;const md=$('#md');if(md)md.remove();
return busy(async()=>{const r=await DB.chat.forward(mids,tids.map(Number));const sent=(r&&r.sent)||{};Object.keys(sent).forEach(cid=>{const t=C.find(x=>x.id===String(cid));if(!t)return;(sent[cid]||[]).forEach(raw=>{const nm=mmap(raw);if(!t.m.some(x=>x.id===nm.id))t.m.push(nm)});t.seen[S.me.id]=t.m.length;C.splice(C.indexOf(t),1);C.unshift(t)});if(S.chSel)S.chSel=null;if(tids.length===1)S.th=String(tids[0]);render();toast(tids.length>1?'Reenviado a '+tids.length+' conversaciones':'Mensaje reenviado')})}

/* ---- Selección múltiple de mensajes ---- */
function chSelStart(tid,mid){chMenuClose();const t=C.find(x=>x.id===String(tid)),m=t&&t.m.find(x=>x.id===+mid);if(!t||!m||m.p)return;S.chSel={tid:t.id,ids:new Set([m.id])};render()}
function chSelTog(tid,mid){if(!S.chSel||S.chSel.tid!==String(tid))return;const id=+mid;if(S.chSel.ids.has(id))S.chSel.ids.delete(id);else S.chSel.ids.add(id);if(!S.chSel.ids.size)S.chSel=null;rr()}
function chSelExit(){S.chSel=null;rr()}
function chSelIds(cur){return (S.chSel&&cur&&S.chSel.tid===cur.id)?[...S.chSel.ids]:[]}
function chSelCopy(tid){const t=C.find(x=>x.id===String(tid));if(!t)return;const ids=chSelIds(t),txts=t.m.filter(x=>ids.includes(x.id)&&!x.del&&x.t).map(x=>x.t);S.chSel=null;rr();chCopyText(txts)}

/* ---- Menú desplegable del mensaje (clic derecho en PC, mantener pulsado en móvil, flechita ▾) ---- */
function chMenuOpen(tid,mid,anchorEl,cx,cy){if(S.chSel)return;const t=C.find(x=>x.id===String(tid)),m=t&&t.m.find(x=>x.id===+mid);if(!t||!m||m.p)return;
chMenuClose();
const mi=m.u===S.me.id,del=!!m.del,blk=bx(oth(t)[0]),isReal=/^\d+$/.test(t.id),pinned=t.pin===m.id;
const bub=(anchorEl&&anchorEl.closest&&anchorEl.closest('.bub'))||document.querySelector('#cm_'+m.id+' .bub');
if(bub)bub.classList.add('mopen');
const myRx=(Array.isArray(m.rx)&&m.rx.find(r=>r.u===S.me.id))?.e||'';
const items=[];
if(!del){
  if(isReal&&!blk)items.push(['reply','Responder',`chSetReply('${t.id}',${m.id})`]);
  if(m.t)items.push(['copy','Copiar texto',`chCopy('${t.id}',${m.id})`]);
  if(m.img)items.push(['dl','Descargar imagen',`chDlImg('${t.id}',${m.id})`]);
  if(mi&&m.t&&isReal&&!blk&&chAge(m)<=CH_EDIT_MS)items.push(['edit','Editar mensaje',`chStartEdit('${t.id}',${m.id})`]);
  if(isReal)items.push(['fwd','Reenviar',`chFwdOpen('${t.id}',[${m.id}])`]);
  if(isReal)items.push(['star',m.st?'Quitar destacado':'Destacar mensaje',`chStar('${t.id}',[${m.id}])`]);
  if(isReal)items.push(['mpin',pinned?'Desfijar mensaje':'Fijar mensaje',`chPin('${t.id}',${pinned?0:m.id})`]);
  if(isReal)items.push(['info','Info del mensaje',`chInfo('${t.id}',${m.id})`]);
}
if(isReal)items.push(['sel','Seleccionar varios',`chSelStart('${t.id}',${m.id})`]);
if(!mi&&!del&&isReal&&S.role!=='admin'){const ou=U.find(u=>u.id===oth(t)[0]);if(!ou||ou.role!=='admin')items.push(['flag','Reportar mensaje',`chMenuClose();rpt('msg',${m.id})`,1])}
if(isReal){
  items.push(['trash','Eliminar para mí',`chDelAsk('${t.id}',[${m.id}],'me')`,1]);
  if(mi&&!del&&chAge(m)<=CH_DELALL_MS)items.push(['trash','Eliminar para todos',`chDelAsk('${t.id}',[${m.id}],'all')`,1]);
}
const wrap=document.createElement('div');wrap.id='chmenu';wrap.className='chmw';
wrap.onclick=e=>{if(e.target===wrap)chMenuClose()};
wrap.oncontextmenu=e=>{e.preventDefault();if(e.target===wrap)chMenuClose()};
wrap.innerHTML=`<div class="chmn" id="chmn" role="menu" aria-label="Opciones del mensaje">${!del&&isReal?`<div class="chrxbar" role="group" aria-label="Reaccionar con emoji">${CH_EMOJIS.map(em=>`<button type="button" class="${myRx===em?'on':''}" aria-label="Reaccionar con ${em}" data-onclick="chReact('${t.id}',${m.id},'${em}')">${em}</button>`).join('')}</div>`:''}<div class="chml">${items.map(it=>`<button type="button" role="menuitem" class="${it[3]?'dng':''}" data-onclick="${it[2]}">${ic(it[0],17)}<span>${it[1]}</span></button>`).join('')}</div></div>`;
document.body.appendChild(wrap);
const mn=$('#chmn'),mob=window.innerWidth<640;
if(!mob&&mn){
  const rect=mn.getBoundingClientRect(),vw=window.innerWidth,vh=window.innerHeight;
  let x=typeof cx==='number'?cx:0,y=typeof cy==='number'?cy:0;
  if(!x&&!y&&anchorEl){const ar=anchorEl.getBoundingClientRect();x=mi?ar.right-rect.width:ar.left;y=ar.bottom+6}
  else if(x||y){if(mi&&x-rect.width>12)x=x-rect.width}
  x=Math.max(12,Math.min(vw-rect.width-12,x));
  if(y+rect.height>vh-12)y=Math.max(12,(anchorEl?anchorEl.getBoundingClientRect().top-rect.height-6:vh-rect.height-12));
  mn.style.left=x+'px';mn.style.top=Math.max(12,y)+'px';
}}

/* ---- Gestos globales en la lista de mensajes: clic derecho (PC), mantener pulsado (móvil) y deslizar para responder ---- */
(function(){
  let lpTimer=0,pt=null;
  const cancelLp=()=>{if(lpTimer){clearTimeout(lpTimer);lpTimer=0}};
  const resetSwipe=()=>{if(pt&&pt.row){pt.row.style.transition='transform .18s ease';pt.row.style.transform='';const ico=pt.row.querySelector('.mswi');if(ico)ico.classList.remove('on','go');const r=pt.row;setTimeout(()=>{if(r)r.style.transition=''},200)}};

  document.addEventListener('contextmenu',e=>{
    const bub=e.target.closest&&e.target.closest('#msgs .bub');
    if(!bub)return;
    const row=bub.closest('.mr[data-mid]');
    if(!row||S.chSel)return;
    e.preventDefault();
    chMenuOpen(row.dataset.tid,row.dataset.mid,bub,e.clientX,e.clientY);
  });

  document.addEventListener('touchstart',e=>{
    if(e.touches.length!==1||S.chSel||$('#chmenu'))return;
    const t0=e.touches[0];
    if(t0.clientX<=28)return;   /* borde izquierdo reservado al gesto de retroceder tipo iPhone */
    const row=e.target.closest&&e.target.closest('#msgs .mr[data-mid]');
    if(!row)return;
    if(e.target.closest('.bchev,.mrx button,.mrq,.chmap'))return;
    const bub=e.target.closest('.bub');
    pt={row,bub,tid:row.dataset.tid,mid:+row.dataset.mid,del:row.dataset.del==='1',x0:t0.clientX,y0:t0.clientY,dx:0,swiping:0,fired:0};
    if(bub){
      cancelLp();
      lpTimer=setTimeout(()=>{
        lpTimer=0;
        if(!pt||pt.swiping)return;
        pt.fired=1;
        try{if(navigator.vibrate)navigator.vibrate(14)}catch(_){}
        chMenuOpen(pt.tid,pt.mid,pt.bub);
      },460);
    }
  },{passive:true});

  document.addEventListener('touchmove',e=>{
    if(!pt||pt.fired||e.touches.length!==1)return;
    const t0=e.touches[0],dx=t0.clientX-pt.x0,dy=t0.clientY-pt.y0;
    if(Math.abs(dx)>10||Math.abs(dy)>10)cancelLp();
    if(!pt.swiping){
      if(Math.abs(dy)>Math.abs(dx)||dx<12||pt.del)return;
      const th=C.find(x=>x.id===String(pt.tid));
      if(!th||!/^\d+$/.test(th.id)||bx(oth(th)[0]))return;
      pt.swiping=1;
      pt.row.style.transition='none';
    }
    if(pt.swiping){
      if(e.cancelable)e.preventDefault();
      const pull=Math.max(0,Math.min(76,dx-8));
      pt.dx=pull;
      pt.row.style.transform=`translateX(${pull}px)`;
      const ico=pt.row.querySelector('.mswi');
      if(ico){ico.classList.toggle('on',pull>10);ico.classList.toggle('go',pull>=54)}
    }
  },{passive:false});

  const endTouch=e=>{
    cancelLp();
    if(!pt)return;
    const cur=pt;pt=null;
    if(cur.fired){if(e&&e.cancelable)e.preventDefault();return}
    if(cur.swiping){
      const trigger=cur.dx>=54;
      cur.row.style.transition='transform .18s ease';
      cur.row.style.transform='';
      const ico=cur.row.querySelector('.mswi');if(ico)ico.classList.remove('on','go');
      setTimeout(()=>{if(cur.row)cur.row.style.transition=''},200);
      if(trigger){try{if(navigator.vibrate)navigator.vibrate(10)}catch(_){}chSetReply(cur.tid,cur.mid)}
    }
  };
  document.addEventListener('touchend',endTouch);
  document.addEventListener('touchcancel',()=>{cancelLp();resetSwipe();pt=null});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#chmenu')){e.stopPropagation();chMenuClose()}},true);
})();

const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()};
function dayLbl(t){const d=new Date(t),n=new Date();if(dkey(t)===dkey(n))return 'Hoy';if(dkey(t)===dkey(Date.now()-864e5))return 'Ayer';const o={weekday:'long',day:'numeric',month:'long'};if(d.getFullYear()!==n.getFullYear())o.year='numeric';const x=d.toLocaleDateString('es-CO',o);return x.charAt(0).toUpperCase()+x.slice(1)}
const shortT=t=>dkey(t)===dkey(Date.now())?hm(t):dkey(t)===dkey(Date.now()-864e5)?'Ayer':new Date(t).toLocaleDateString('es-CO',{day:'2-digit',month:'2-digit'});
function chRxHTML(cur,m){if(m.del||!Array.isArray(m.rx)||!m.rx.length)return '';const g=new Map();m.rx.forEach(r=>{const a=g.get(r.e)||{n:0,mine:0};a.n++;if(r.u===S.me.id)a.mine=1;g.set(r.e,a)});return `<div class="mrx">${[...g.entries()].map(([em,v])=>`<button type="button" class="${v.mine?'on':''}" data-onclick="event.stopPropagation();chReact('${cur.id}',${m.id},'${em}')" title="${v.mine?'Toca para quitar tu reacción':'Reaccionar con '+em}"><span>${em}</span>${v.n>1?`<i>${v.n}</i>`:''}</button>`).join('')}</div>`}
function chQuoteHTML(cur,m){if(m.del||!m.rp)return '';const src=cur.m.find(x=>x.id===m.rp)||m.rpo;if(!src)return '';const who=chWho(cur,src.u),hasImg=!src.del&&!!src.img,txt=src.del?'🚫 Mensaje eliminado':(src.t||(hasImg?'Foto':'Mensaje'));return `<button type="button" class="mrq${hasImg?' hasimg':''}" data-onclick="event.stopPropagation();chJump('${cur.id}',${src.id||m.rp})"><span class="mrqt"><b>${esc(who)}</b><span>${hasImg&&!src.t?ic('camera',12)+' ':''}${esc(txt)}</span></span>${hasImg?`<img class="mrqi" src="${src.img}" alt="" loading="lazy" decoding="async">`:''}</button>`}
function fmtChatTxt(txt,hq){const s=String(txt||''),re=/https:\/\/(?:www\.)?(?:google\.com\/maps\/[^\s<>"']+|maps\.google\.com\/[^\s<>"']+)/g;if(!re.test(s))return hq?hlTxt(s,hq):esc(s);re.lastIndex=0;let out='',last=0,m;while((m=re.exec(s))){const pre=s.slice(last,m.index);if(pre)out+=hq?hlTxt(pre,hq):esc(pre);const url=m[0].replace(/[.,;:!?)]+$/,''),tail=m[0].slice(url.length);out+=`<a class="chmap" href="${esc(url)}" target="_blank" rel="noopener">${ic('pin',14)}<span>Abrir ubicación en el mapa</span></a>`;if(tail)out+=esc(tail);last=re.lastIndex}const rest=s.slice(last);if(rest)out+=hq?hlTxt(rest,hq):esc(rest);return out}
function msgsHTML(cur,me,ou){let h='',pd='';const hq=S.cvs&&S.cvs.tid===cur.id?cvFold(S.cvs.q.trim()):'';const selMode=!!(S.chSel&&S.chSel.tid===cur.id),list=S.chStOnly?cur.m.filter(x=>x.st&&!x.del):cur.m;
if(S.chStOnly&&!list.length)return '<div class="empty">Aún no tienes mensajes destacados en esta conversación.<br><button class="lnk" data-onclick="S.chStOnly=0;render()">Ver todos los mensajes</button></div>';
list.forEach((m)=>{const i=cur.m.indexOf(m),k=dkey(m.ts);if(k!==pd){h+=`<div class="dsep"><span>${dayLbl(m.ts)}</span></div>`;pd=k}if(m.k==='rv')return;const mi=m.u===me,nx=list[list.indexOf(m)+1],last=!nx||nx.u!==m.u||dkey(nx.ts)!==k,onSel=selMode&&S.chSel.ids.has(m.id),pinned=!m.del&&cur.pin===m.id;
h+=`<div class="mr ${mi?'me':''}${selMode?' selm':''}${onSel?' sel':''}" id="cm_${m.id||('p'+i)}" ${m.id&&!m.p?`data-tid="${cur.id}" data-mid="${m.id}" data-del="${m.del?1:0}"`:''} ${selMode&&m.id&&!m.p?`data-onclick="chSelTog('${cur.id}',${m.id})"`:''}><span class="mswi" aria-hidden="true">${ic('reply',16)}</span>${selMode?`<span class="mselc">${onSel?ic('check',13):''}</span>`:''}${last?`<button class="mav" data-onclick="event.stopPropagation();pv('${m.u}')">${avh(mi?S.me:ou,28)}</button>`:'<span class="mav"></span>'}<div class="mbw"><div class="bub ${mi?'me':''}${m.img&&!m.del?' imgm':''}${m.del?' delm':''}">${m.id&&!m.p&&!selMode?`<button type="button" class="bchev" aria-label="Opciones del mensaje" title="Opciones" data-onclick="event.stopPropagation();chMenuOpen('${cur.id}',${m.id},this)">${ic('chev',14)}</button>`:''}${m.del?`<span class="mdelt">${ic('ban',13)} ${mi?'Eliminaste este mensaje':'Este mensaje fue eliminado'}</span>`:`${m.fw?`<span class="mfw">${ic('fwd',12)} Reenviado</span>`:''}${chQuoteHTML(cur,m)}${m.img?`<img class="cimg" src="${m.img}" alt="Imagen" data-onclick="event.stopPropagation();zoomChat('${cur.id}',${i})">`:''}${m.t?`<span class="mtxt">${fmtChatTxt(m.t,hq)}</span>`:''}`}<small>${pinned?`<i class="mpic" title="Fijado">${ic('mpin',11)}</i>`:''}${!m.del&&m.st?`<i class="mstc" title="Destacado">${ic('star',11,'currentColor')}</i>`:''}${!m.del&&m.ed?'<em class="medt">editado</em> · ':''}${hm(m.ts)}${mi?tkH(m,cur):''}</small></div>${chRxHTML(cur,m)}</div></div>`});
const lm=cur.m.filter(x=>x.k!=='rv'&&!x.del).pop();if(!S.chStOnly&&lm&&lm.u===me&&!lm.p&&lm.ts<=(cur.rd||0))h+=`<div class="seenl">Visto ${ageT(cur.rd-((window.Store&&Store.skew)||0))}</div>`;return h}
/* Fila de una conversación (también se usa, sin acciones, en la tarjeta del menú al mantener presionada) */
function chRow(t,clone){const [oid,on]=oth(t),last=t.m[t.m.length-1],n=nUn(t),l=L.find(x=>x.id===t.lid);
return `<div class="ci ${t.id===S.th&&!clone?'on':''}${clone?' cxrow':''}" ${clone?'':`data-tid="${t.id}" data-onclick="openTh('${t.id}')"`}>${avh(U.find(u=>u.id===oid)||{name:on},46)}<div class="cm"><b>${esc(on)}${admB(U.find(u=>u.id===oid))}</b><small>${l?esc(l.t):'Mensaje directo'}</small><span>${last&&last.u===S.me.id?tkH(last,t):''}${last?(last.del?'🚫 Mensaje eliminado':(last.img&&!last.t?`${ic('image',12)} Imagen`:esc(last.t))):'Sin mensajes'}</span></div><div class="cr">${last?`<time>${shortT(last.ts)}</time>`:''}<div class="cflags">${t.pn?`<i class="cfl" title="Anclado">${ic('mpin',12)}</i>`:''}${t.mu?`<i class="cfl" title="Silenciado">${ic('bellOff',12)}</i>`:''}${n?`<i class="dot2${t.mu?' mu':''}">${n}</i>`:''}</div></div></div>`}
function chList(){const all=myT(),q=nrm(S.cq),inArc=!!S.cArc&&!q;
let ts=q?all.filter(t=>{const on=oth(t)[1],l=L.find(x=>x.id===t.lid);return nrm([on,l&&l.t].concat(t.m.filter(m=>!m.del).map(m=>m.t)).filter(Boolean).join(' ')).includes(q)}):all.filter(t=>inArc?t.ar:!t.ar);
ts=ts.map((t,i)=>[t,i]).sort((a,b)=>(b[0].pn?1:0)-(a[0].pn?1:0)||a[1]-b[1]).map(x=>x[0]);   /* anclados arriba, el resto por último mensaje */
let head='';
if(!q){if(inArc)head=`<button type="button" class="ci arc" data-onclick="S.cArc=0;chRdPaint()"><span class="arci">${ic('back',20)}</span><div class="cm"><b>Chats archivados</b></div></button>`;
else{const na=all.filter(t=>t.ar);if(na.length){const nu=na.reduce((s,t)=>s+nUn(t),0);head=`<button type="button" class="ci arc" data-onclick="S.cArc=1;chRdPaint()"><span class="arci">${ic('archive',20)}</span><div class="cm"><b>Archivados</b><small>${na.length} conversación${na.length===1?'':'es'}</small></div><div class="cr">${nu?`<i class="dot2">${nu}</i>`:''}</div></button>`}}}
return head+(ts.length?ts.map(t=>chRow(t)).join(''):(q?'<div class="empty">Ninguna conversación coincide con la búsqueda.</div>':(inArc?'<div class="empty">No tienes chats archivados.</div>':'<div class="empty">Aún no tienes conversaciones.<br>Entra a un anuncio y toca Chatear con el vendedor.</div>')))}
/* Menú de una conversación: mantener presionada la fila (celular) o clic derecho (PC) */
function chCtxClose(){const o=$('#cxm');if(o)o.remove()}
function chCtxOpen(tid){if(!S.me)return;const t=C.find(x=>x.id===String(tid));if(!t||!/^\d+$/.test(t.id))return;chCtxClose();const el=document.querySelector(`#cll .ci[data-tid="${t.id}"]`);if(!el)return;
const r=el.getBoundingClientRect(),oid=oth(t)[0],ou=U.find(u=>u.id===oid),adm=S.role==='admin',oAdm=!!ou&&ou.role==='admin';
const it=[[t.pn?'Desanclar':'Anclar','mpin',`chPref('${t.id}','pin')`]];
if(nUn(t)>0)it.push(['Marcar como leído','chkc',`chMarkRd('${t.id}')`]);   /* sin mensajes nuevos no aparece */
it.push([t.ar?'Desarchivar':'Archivar','archive',`chPref('${t.id}','archive')`],[t.mu?'Activar sonido':'Silenciar','bellOff',`chPref('${t.id}','mute')`]);
if(!adm&&!oAdm){const b=((S.me.blk)||[]).includes(oid);it.push([b?'Desbloquear':'Bloquear','ban',`chCtxClose();blkU('${oid}')`],['Denunciar','flag',`chCtxClose();rpt('user','${oid}')`])}
it.push(['Eliminar','trash',`chDelConv('${t.id}')`,1]);
const vw=innerWidth,vh=innerHeight,mw=Math.min(290,vw-32),mh=it.length*50+12,gap=10;let top=r.top;if(top+r.height+gap+mh>vh-14)top=Math.max(14,vh-14-mh-gap-r.height);
const o=document.createElement('div');o.id='cxm';o.className='cxm';o.setAttribute('role','dialog');o.setAttribute('aria-label','Opciones de la conversación');
o.innerHTML=`<div class="cxr" style="top:${top}px;left:${r.left}px;width:${r.width}px">${chRow(t,1)}</div><div class="cxmenu" role="menu" style="top:${top+r.height+gap}px;left:${Math.max(16,Math.min(r.left,vw-mw-16))}px;width:${mw}px">${it.map(x=>`<button type="button" role="menuitem" class="cxi${x[3]?' dng':''}" data-onclick="${x[2]}">${ic(x[1],22)}<span>${x[0]}</span></button>`).join('')}</div>`;
o.onpointerdown=e=>{if(e.target===o)chCtxClose()};document.body.appendChild(o);if(navigator.vibrate)try{navigator.vibrate(12)}catch(e){}}
function chPref(id,k){const t=C.find(x=>x.id===String(id));chCtxClose();if(!t)return;const f={pin:'pn',archive:'ar',mute:'mu'}[k],v=t[f]?0:1,old={pn:t.pn,ar:t.ar,mu:t.mu},extra=[];t[f]=v;
if(k==='archive'&&v&&t.pn){t.pn=0;extra.push('pin')}if(k==='pin'&&v&&t.ar){t.ar=0;extra.push('archive')}
if(S.cArc&&!myT().some(x=>x.ar))S.cArc=0;chRdPaint();toast({pin:v?'Chat anclado':'Chat desanclado',archive:v?'Chat archivado':'Chat desarchivado',mute:v?'Chat silenciado':'Sonido activado'}[k]);
Promise.all([DB.chat.setPref(t.id,k,v)].concat(extra.map(e=>DB.chat.setPref(t.id,e,0)))).catch(e=>{t.pn=old.pn;t.ar=old.ar;t.mu=old.mu;chRdPaint();toast((e&&e.message)||'No se pudo guardar el cambio')})}
function chMarkRd(id){const t=C.find(x=>x.id===String(id));chCtxClose();if(!t)return;t.seen[S.me.id]=t.m.length;chatBadge();chRdPaint();DB.chat.markRead(t.id).catch(()=>{})}
function chDelConv(id){const t=C.find(x=>x.id===String(id));chCtxClose();if(!t)return;if(!confirm('¿Eliminar la conversación con '+oth(t)[1]+'? Se borra solo para ti; la otra persona la conserva.'))return;
return busy(async()=>{await DB.chat.hide(t.id);const k=C.indexOf(t);if(k>-1)C.splice(k,1);if(S.th===t.id)S.th=null;if(S.cArc&&!myT().some(x=>x.ar))S.cArc=0;toast('Conversación eliminada');chatBadge();render()})}
(function(){let tm=0,sx=0,sy=0,fired=0;const row=e=>e.target&&e.target.closest?e.target.closest('#cll .ci[data-tid]'):null,cancel=()=>{if(tm){clearTimeout(tm);tm=0}};
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;const r=row(e);if(!r)return;sx=e.clientX;sy=e.clientY;cancel();tm=setTimeout(()=>{tm=0;fired=Date.now();chCtxOpen(r.dataset.tid)},480)},{passive:true});
document.addEventListener('pointermove',e=>{if(tm&&Math.hypot(e.clientX-sx,e.clientY-sy)>9)cancel()},{passive:true});
['pointerup','pointercancel','scroll'].forEach(k=>document.addEventListener(k,cancel,{passive:true,capture:true}));
document.addEventListener('click',e=>{if(Date.now()-fired<700){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('contextmenu',e=>{const r=row(e);if(!r)return;e.preventDefault();if(Date.now()-fired>700){fired=Date.now();cancel();chCtxOpen(r.dataset.tid)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')chCtxClose()});addEventListener('resize',chCtxClose)})();
/* ---- Buscar dentro de la conversación (lupa del encabezado): resalta las coincidencias y salta entre ellas ---- */
function cvFold(s){let o='';for(const c of String(s||'')){const f=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();o+=f.length===c.length?f:c}return o}
function hlTxt(t,q){if(!q)return esc(t);const f=cvFold(t);let o='',p=0,k;while((k=f.indexOf(q,p))>=0){o+=esc(t.slice(p,k))+'<mark class="sm">'+esc(t.slice(k,k+q.length))+'</mark>';p=k+q.length}return o+esc(t.slice(p))}
function cvsCount(){const c=S.cvs;if(!c||!c.q.trim())return '';return c.n?`${c.i+1} de ${c.n}`:'Sin resultados'}
function cvsHTML(){return `<div class="cvs" id="cvs"><label class="cvl">${ic('search',16)}<input id="cvq" type="search" autocomplete="off" placeholder="Buscar en esta conversación" value="${esc(S.cvs.q)}" data-oninput="cvsType(this.value)" data-onkeydown="cvsKey(event)"></label><span class="cvn" id="cvn">${esc(cvsCount())}</span><button type="button" class="hb" title="Resultado anterior" aria-label="Resultado anterior" data-onclick="cvsStep(-1)"><span class="cvup">${ic('chev',18)}</span></button><button type="button" class="hb" title="Resultado siguiente" aria-label="Resultado siguiente" data-onclick="cvsStep(1)">${ic('chev',18)}</button><button type="button" class="hb" title="Cerrar búsqueda" aria-label="Cerrar búsqueda" data-onclick="cvsClose()">${ic('x',18)}</button></div>`}
function cvsOpen(){if(S.cvs&&S.cvs.tid===S.th){cvsClose();return}if(!S.th)return;S.cvs={tid:S.th,q:'',i:-1,n:0};rr();const q=$('#cvq');if(q)q.focus()}
function cvsClose(){if(!S.cvs)return;S.cvs=null;rr()}
function cvsPaint(repaint,go){const c=S.cvs,cur=c&&C.find(t=>t.id===S.th),ms=$('#msgs');if(!cur||!ms)return;
if(repaint){const ou=U.find(u=>u.id===oth(cur)[0])||{name:oth(cur)[1]};ms.innerHTML=cur.m.length?msgsHTML(cur,S.me.id,ou):'<div class="empty">Escribe el primer mensaje.</div>'}
const mk=ms.querySelectorAll('mark.sm');c.n=mk.length;if(c.i<0||c.i>=mk.length)c.i=mk.length-1;mk.forEach(x=>x.classList.remove('cur'));
if(mk.length){const m=mk[c.i];m.classList.add('cur');if(go)m.scrollIntoView({block:'center',behavior:repaint?'auto':'smooth'})}
const n=$('#cvn');if(n)n.textContent=cvsCount()}
function cvsType(v){if(!S.cvs)return;S.cvs.q=v;S.cvs.i=-1;cvsPaint(1,1)}
function cvsStep(d){const c=S.cvs;if(!c||!c.n)return;c.i=(c.i+d+c.n)%c.n;cvsPaint(0,1)}
function cvsKey(e){if(e.key==='Enter'){e.preventDefault();cvsStep(e.shiftKey?1:-1)}else if(e.key==='ArrowUp'){e.preventDefault();cvsStep(-1)}else if(e.key==='ArrowDown'){e.preventDefault();cvsStep(1)}}

/* ---- Calificar a la persona con la que chateas (sin tener que abrir su perfil) ---- */
function rateOpen(id){if(!S.me)return needAcc();id=String(id);if(id===S.me.id)return;const u=U.find(x=>x.id===id);
if(S.role==='admin')return toast('Las cuentas de administrador no califican a otras personas');
if(u&&u.role==='admin')return toast('Los administradores no reciben calificaciones');
if(!canRate(id))return toast('Para calificar a esta persona primero conversa con ella en el chat');
const mine=R.find(x=>x.to===id&&x.from===S.me.id);S.rvN=mine?mine.n:0;
const old=$('#md');if(old)old.remove();const o=document.createElement('div');o.id='md';o.className='md';o.onclick=e=>{if(e.target===o)o.remove()};
o.innerHTML=`<div class="mdc"><h3>${mine?'Tu calificación':'Califica a '+esc(((u&&u.name)||'esta persona').split(' ')[0])}</h3><p>Es anónima: la otra persona no verá quién la dio.</p><div class="rin" id="rin">${rinH()}</div><textarea autocomplete="off" class="in" id="r_t" rows="3" maxlength="280" placeholder="Cuenta cómo fue tu experiencia (opcional)" style="margin-top:10px">${esc(mine?mine.t:'')}</textarea><div class="row2" style="margin-top:12px"><button type="button" class="btn b4" data-onclick="$('#md').remove()">Cancelar</button><button type="button" class="btn b3" data-onclick="rate('${id}')">${mine?'Actualizar':'Enviar calificación'}</button></div></div>`;document.body.appendChild(o)}
function chSearch(v){S.cq=v;const e=$('#cll');if(e)e.innerHTML=chList()}
function chCtxBarHTML(cur){if(!cur)return '';if(S.chEd&&S.chEd.tid===cur.id){const m=cur.m.find(x=>x.id===S.chEd.id);if(!m||m.del){S.chEd=null;return ''}return `<div class="cctx ed"><span class="cctxi">${ic('edit',16)}</span><div class="cctxt"><b>Editando mensaje</b><span>${esc(m.t)}</span></div><button type="button" class="cctxb" aria-label="Cancelar edición" data-onclick="chCancelCtx()">${ic('x',16)}</button></div>`}
if(S.chRp&&S.chRp.tid===cur.id){const m=cur.m.find(x=>x.id===S.chRp.id);if(!m||m.del){S.chRp=null;return ''}return `<div class="cctx"><span class="cctxi">${ic('reply',16)}</span><div class="cctxt"><b>Respondiendo a ${esc(chWho(cur,m.u))}</b><span>${esc(chPreviewTxt(m))}</span></div>${m.img?`<img class="cctximg" src="${m.img}" alt="">`:''}<button type="button" class="cctxb" aria-label="Cancelar respuesta" data-onclick="chCancelCtx()">${ic('x',16)}</button></div>`}return ''}
function chSelBarHTML(cur){const ids=chSelIds(cur);if(!ids.length)return '';const ms=cur.m.filter(x=>ids.includes(x.id)),hasTxt=ms.some(x=>!x.del&&x.t),canFwd=ms.some(x=>!x.del&&(x.t||x.img)),canStar=ms.some(x=>!x.del);
return `<div class="cselbar"><button type="button" class="hb" data-onclick="chSelExit()" aria-label="Cancelar selección">${ic('x',18)}</button><b>${ids.length} seleccionado${ids.length===1?'':'s'}</b><div class="cselacts">${hasTxt?`<button type="button" class="hb" title="Copiar texto" aria-label="Copiar texto" data-onclick="chSelCopy('${cur.id}')">${ic('copy',18)}</button>`:''}${canStar?`<button type="button" class="hb" title="Destacar" aria-label="Destacar" data-onclick="chStar('${cur.id}',[${ids.join(',')}])">${ic('star',18)}</button>`:''}${canFwd?`<button type="button" class="hb" title="Reenviar" aria-label="Reenviar" data-onclick="chFwdOpen('${cur.id}',[${ids.join(',')}])">${ic('fwd',18)}</button>`:''}<button type="button" class="hb dng" title="Eliminar" aria-label="Eliminar" data-onclick="chDelAsk('${cur.id}',[${ids.join(',')}])">${ic('trash',18)}</button></div></div>`}
function chatV(){const me=S.me.id,ts=myT(),cur=ts.find(t=>t.id===S.th);
const list=chList();
let cv='<div class="empty" style="margin:auto">Selecciona una conversación</div>';
if(cur){if(nUn(cur)>0&&/^\d+$/.test(cur.id))DB.chat.markRead(cur.id).catch(()=>{});cur.seen[me]=cur.m.length;const [oid,on]=oth(cur),l=L.find(x=>x.id===cur.lid),ou=U.find(u=>u.id===oid)||{name:on},selMode=!!(S.chSel&&S.chSel.tid===cur.id),nStars=cur.m.filter(x=>x.st&&!x.del).length;
cv=`${selMode?chSelBarHTML(cur):`<div class="ch"><button class="bk" data-onclick="chResetCtx();S.th=null;render()">${ic('back',20)}</button><button class="ph" data-onclick="pv('${oid}')" title="Ver perfil de ${esc(on)}" aria-label="Ver perfil de ${esc(on)}">${avh(ou,40)}<div class="phi"><div class="nm"><b>${esc(chNm(on))}</b>${admB(ou)}</div><small class="phs">${stars(oid)}<span>· ${l?esc(l.t):'Mensaje directo'}</span></small></div></button><button type="button" class="hb${S.cvs&&S.cvs.tid===cur.id?' on':''}" title="Buscar en la conversación" aria-label="Buscar en la conversación" data-onclick="cvsOpen()">${ic('search',18)}</button>${ou.id&&ou.id!==me?`<button type="button" class="hb rt" title="Calificar" aria-label="Calificar a esta persona" data-onclick="rateOpen('${oid}')">${ic('star',18)}</button>`:''}${(nStars||S.chStOnly)?`<button class="hb${S.chStOnly?' on':''}" title="${S.chStOnly?'Ver todos los mensajes':'Ver mensajes destacados ('+nStars+')'}" aria-label="Mensajes destacados" data-onclick="S.chStOnly=S.chStOnly?0:1;render()">${ic('star',18,S.chStOnly?'currentColor':'none')}</button>`:''}${ou.id&&ou.role==='user'&&S.role!=='admin'?`<button class="hb" title="Reportar usuario" data-onclick="rpt('user','${oid}')">${ic('flag',18)}</button><button class="hb" title="Bloquear usuario" data-onclick="blkU('${oid}')">${ic('ban',18)}</button>`:''}</div>`}${S.cvs&&S.cvs.tid===cur.id?cvsHTML():''}<div id="cpinw">${chPinHTML(cur)}</div><div class="msgs" id="msgs">${cur.m.length?msgsHTML(cur,me,ou):'<div class="empty">Escribe el primer mensaje.</div>'}</div>${bx(oid)?`<div class="cin"><div class="bxn">${(S.me.blk||[]).includes(oid)?'Bloqueaste a esta persona.':'No puedes escribir a esta persona.'}${(S.me.blk||[]).includes(oid)?` <button class="lnk" style="margin:0" data-onclick="blkU('${oid}')">Desbloquear</button>`:''}</div></div>`:`${chCtxBarHTML(cur)}<div class="cin"><textarea autocomplete="off" class="in" id="ci" rows="1" placeholder="${S.chEd&&S.chEd.tid===cur.id?'Edita tu mensaje...':'Escribe un mensaje...'}" data-oninput="chatBtn()" data-onkeydown="chKey(event)"></textarea><input type="file" id="cimg" accept="image/*" hidden data-onchange="sendImg(this)"><button class="btn b3" id="cbtn" data-onclick="chatAct()" aria-label="Enviar imagen" title="Enviar imagen">${ic('image',18)}</button></div>`}`}
return `<div class="chat ${cur?'open':''}"><div class="cl"><h2 style="margin:0 0 12px">Mensajes</h2>${ts.length?`<label class="sq">${ic('search',18)}<input id="ch_q" type="search" autocomplete="off" placeholder="Buscar conversaciones o mensajes" value="${esc(S.cq||'')}" data-oninput="chSearch(this.value)"></label>`:''}<div id="cll">${list}</div></div><div class="cv">${cv}</div></div>`}
function profForm(sec){const u=S.me,ad=S.role==='admin',sh=id=>ad||sec===id,mine=L.filter(x=>x.uid===u.id),r=rt(u.id),pw=(id,ph)=>`<div class="pw"><input class="in" id="${id}" type="password" placeholder="${ph}" autocomplete="new-password"><button type="button" data-onclick="const p=$('#${id}');p.type=p.type==='password'?'text':'password'">${ic('eye',18)}</button></div>`;
if(!ad)fwLoad(u.id);
return `${sec&&!ad?'':`<div class="pvh hc pf own">${covBtn(u)}<button type="button" class="pva" aria-label="Cambiar foto" data-onclick="$('#pf').click()">${avh(u,80)}</button><h1>${esc(u.name)}${admB(u)}</h1><div class="pvm"><span class="chip ${ad?'pend':'ok'}">${ic(ad?'shield':(ACT[u.tp]||ACT.persona)[1],12)} ${ad?'Administrador':actN(u.tp)}</span>${vfOk(u)?`<span class="chip ok">${ic('check',12)} Verificado</span>`:''}</div><div class="pvl">${u.uname?'@'+esc(u.uname)+' · ':''}${esc(u.mail)}</div>${[u.barrio,munTxt(u.mun,u.mc)].filter(Boolean).length?`<div class="pvl">${ic('pin',14)} ${esc([u.barrio,munTxt(u.mun,u.mc)].filter(Boolean).join(', '))}</div>`:''}${u.ts?`<div class="pvs">Miembro desde ${new Date(u.ts).toLocaleDateString('es-CO',{month:'long',year:'numeric'})}</div>`:''}
${ad?'':`<div class="pfs"><div><b data-fwc="${u.id}">${((FW[u.id]&&FW[u.id].n)||0).toLocaleString('es-CO')}</b><span>seguidores</span></div><div><b>${mine.filter(x=>x.s==='ok').length}</b><span>publicados</span></div><div><b>${r.n?r.a.toFixed(1).replace('.',',')+' ★':'-'}</b><span>calificación</span></div></div>`}</div>
<div class="box">${covNote(u)}
${vfPanel(u)}<button class="btn b4" style="margin-top:10px" data-onclick="$('#pf').click()">${ic('camera',18)} Cambiar foto</button>${u.av?`<button class="lnk" style="display:block;margin:2px 0 0" data-onclick="rmPhoto()">Quitar foto</button>`:''}<button class="btn b4" data-onclick="pv('${u.id}')">${ic('user',18)} Ver mi perfil público</button><input type="file" id="pf" accept="image/*" hidden data-onchange="photo(this)"></div>`}
${ad?adminBoxes():(sec==='ps_rend'?perfBox():'')}
${sh('ps_datos')?`<div class="box" id="ps_datos"><b class="bt">Datos personales</b><label>NOMBRE</label><input class="in" id="p_n" maxlength="40" autocomplete="off" value="${esc(u.name)}"><label>NOMBRE DE USUARIO</label><input class="in" id="p_u" name="cm_uname" maxlength="20" autocomplete="off" autocapitalize="none" value="${esc(u.uname||'')}" placeholder="ej. maria_gomez"><label>SOBRE TI</label><textarea autocomplete="off" class="in" id="p_d" rows="3" maxlength="240" placeholder="Cuenta qué vendes o buscas...">${esc(u.bio||'')}</textarea><button class="btn b3" style="margin-top:16px" data-onclick="saveProf()">Guardar cambios</button></div>`:''}
${sh('ps_contacto')?`<div class="box" id="ps_contacto"><b class="bt">Contacto y ubicación</b><label>TELÉFONO / WHATSAPP</label><input autocomplete="off" class="in" id="p_t" type="tel" value="${esc(u.tel||'')}" placeholder="300 000 0000"><label class="chk"><input type="checkbox" id="p_st" ${u.showTel?'checked':''}> Mostrar mi WhatsApp en mi perfil público</label><small class="fnote">Es privado por defecto: solo se muestra si activas la opción de arriba para que te contacten por WhatsApp.</small><label>DEPARTAMENTO</label><select class="in" id="p_dp" data-onchange="pDep(this.value)">${depOpts(String(u.mc||'27001').slice(0,2),'Elige el departamento')}</select><label>MUNICIPIO</label><select class="in" id="p_m">${munOpts(String(u.mc||'27001').slice(0,2),u.mc||'27001','Elige el municipio')}</select><label>BARRIO O SECTOR</label><input class="in" id="p_b" placeholder="Escribe tu barrio o sector" value="${esc(u.barrio||'')}" autocomplete="off"><button class="btn b3" style="margin-top:16px" data-onclick="saveProf()">Guardar cambios</button></div>`:''}
${sh('ps_seg')?`<div class="box" id="ps_seg"><b class="bt">Seguridad</b>${u.g?'':`<label>CONTRASEÑA ACTUAL</label>${pw('s_c','Tu contraseña actual')}`}<label>NUEVA CONTRASEÑA</label>${pw('s_n','Mínimo 8 caracteres')}<label>REPETIR NUEVA CONTRASEÑA</label>${pw('s_r','Repite la nueva contraseña')}<button class="btn b3" style="margin-top:14px" data-onclick="chgPw()">${ic('shield',16)} ${u.g?'Crear contraseña':'Cambiar contraseña'}</button>${u.g?'<small class="fnote">Creaste tu cuenta con Google: al crear una contraseña también podrás ingresar con correo y contraseña.</small>':''}</div>${glBox(pw)}${tfBox(pw)}${sessBox()}`:''}
${sh('ps_mail')?mailBox(pw):''}`}
let AL=ST.get('cm_actlog',[]);
function logAct(k,t){if(!S.me)return;AL.unshift({id:Date.now()+Math.random(),ts:Date.now(),by:S.me.id,bn:S.me.name,k,t});AL=AL.slice(0,200);ST.set('cm_actlog',AL)}
const stM={ok:'Publicado',pend:'En revisión',rej:'Rechazado'};
function lStat(x){return x.sold?['Vendido','ok']:x.paused?['Pausado','pend']:[stM[x.s],x.s]}
function lPause(id){const x=L.find(a=>a.id===id);if(!x)return;const v=!x.paused;x.paused=v;toast(v?'Anuncio pausado: ya no se muestra':'Anuncio reactivado');render();DB.listings.setPaused(id,v).catch(e=>{x.paused=!v;render();toast((e&&e.message)||'No se pudo cambiar el estado')})}
function lSold(id){const x=L.find(a=>a.id===id);if(!x)return;const v=!x.sold,p=x.paused;x.sold=v;x.paused=false;toast(v?'Marcado como vendido':'Anuncio vuelto a publicar');render();DB.listings.setSold(id,v).catch(e=>{x.sold=!v;x.paused=p;render();toast((e&&e.message)||'No se pudo cambiar el estado')})}
function lDel(id){const x=L.find(a=>a.id===id);if(!x||!confirm('¿Eliminar «'+x.t+'»? No se puede deshacer.'))return;busy(async()=>{await DB.listings.remove(id);L=L.filter(a=>a.id!==id);S.fav.delete(id);toast('Anuncio eliminado');render()})}
function lEdit(id){const x=L.find(a=>a.id===id);if(!x)return;if(S.tab==='pub'&&!S.edit){keep();draftSave()}const fd=(x.mc&&munBy(x.mc))||(x.mun&&mnFind(x.mun)),mc=fd?fd[3]:((S.me&&S.me.mc)||'27001'),pr=isPromo(x);S.edit=id;S.form={vd:(x.it||[]).some(o=>o.o)?1:0,vu:pr?x.pu:'',sec:lSec(x),c:x.c,promo:pr?1:0,ph:(x.ph||[]).slice(),t:x.t,p:(pr?x.op:x.p)||'',pp:pr?x.p:'',pu:pr?x.pu:'',et:x.et||'',ea:x.ea?x.ea.replace(' ','T'):'',l:x.loc,d:x.d,dep:String(mc).slice(0,2),mc,dc:JSON.parse(JSON.stringify(x.docs||{})),it:(x.it||[]).map(o=>({p:String(o.p||''),d:String(o.d||''),q:String(o.q??''),b:o.b?1:0,o:String(o.o||'')}))};go('pub')}
function myL(x){const st=lStat(x),ok=x.s==='ok',sx=lSec(x),pr=isPromo(x);return `<div class="mine2"><div class="mine" style="margin:0" data-onclick="open_(${x.id})"><div class="mini" style="${bg(x.c)}">${x.ph&&x.ph.length?`<img class="pi" loading="lazy" decoding="async" width="640" height="480" src="${x.ph[0]}" alt="">`:ic(cat(x.c)[2],24)}</div><div style="flex:1;min-width:0"><b style="font-size:13px">${esc(x.t)}</b><br><span class="chip ${st[1]}" style="margin:4px 4px 0 0">${st[0]}</span><span class="chip" style="margin:4px 4px 0 0">${secLbl(sx)}</span>${pr?'<span class="chip ok" style="margin:4px 0 0">En Ofertas (-'+dsc(x)+'%)</span>':''}${ok?`<small class="lst">${x.vw||0} vistas · ${x.ch||0} chats · ${x.fv||0} favoritos</small>`:''}</div></div>
<div class="lact"><button data-onclick="lEdit(${x.id})">Editar</button>${ok&&!x.sold?`<button data-onclick="lPause(${x.id})">${x.paused?'Reactivar':'Pausar'}</button>`:''}${ok?`<button data-onclick="lSold(${x.id})">${x.sold?'Republicar':'Vendido'}</button>`:''}<button class="del" data-onclick="lDel(${x.id})">Eliminar</button></div></div>`}
function perfBox(){const m=L.filter(x=>x.uid===S.me.id),t=k=>m.reduce((a,x)=>a+(x[k]||0),0),top=m.filter(x=>x.vw).sort((a,b)=>b.vw-a.vw).slice(0,3);
return `<div class="box" id="ps_rend"><b class="bt">Rendimiento de mis anuncios</b><div class="stats" style="margin:8px 0 0"><div class="stat"><b>${t('vw')}</b><small>Vistas</small></div><div class="stat"><b>${t('ch')}</b><small>Chats</small></div><div class="stat"><b>${t('fv')}</b><small>Favoritos</small></div></div>${top.length?'<small class="fnote">Tus anuncios más vistos</small>'+top.map(x=>`<div class="prow"><span>${esc(x.t)}</span><b>${x.vw} vistas</b></div>`).join(''):'<small class="fnote">Cuando los compradores vean tus anuncios, aquí verás vistas, chats y favoritos.</small>'}</div>`}
const aIc={ok:'check',rej:'x',vf:'check',vfr:'x',vfx:'x',aok:'check',arej:'x',blk:'shield',rep:'flag',adm:'user'};
function adminBoxes(){const me=S.me.id,mi=AL.filter(a=>a.by===me),c=k=>mi.filter(a=>a.k===k).length,tile=(n,l,tab)=>`<button class="stat tl" data-onclick="S.ptab='${tab}';go('admin')"><b>${n}</b><small>${l}</small></button>`,fmtT=ts=>new Date(ts).toLocaleString('es-CO',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
return `<div class="box" id="ps_resumen"><b class="bt">Resumen del día</b><div class="stats s4" style="margin:8px 0 0">${tile(pend(),'Anuncios por revisar','rev')}${tile(accPend(),'Cuentas por aprobar','cta')}${tile(openRep(),'Reportes','rep')}${tile(vfPend(),'Verificaciones','vrf')}</div><small class="fnote">Toca una tarjeta para ir directo al panel.</small></div>
<div class="box" id="ps_act"><b class="bt">Mi actividad</b><div class="stats" style="margin:8px 0 0"><div class="stat"><b>${c('ok')}</b><small>Aprobados</small></div><div class="stat"><b>${c('rej')}</b><small>Rechazados</small></div><div class="stat"><b>${c('vf')}</b><small>Verificados</small></div></div><small class="fnote">${c('rep')} reportes resueltos · ${c('blk')} cuentas bloqueadas o desbloqueadas</small></div>
<div class="box" id="ps_hist"><b class="bt">Historial de acciones</b>${AL.length?AL.slice(0,5).map(a=>`<div class="hrow"><i>${ic(aIc[a.k]||'check',13)}</i><div><span>${esc(a.t)}</span><small>${esc(a.by===me?'Tú':a.bn)} · ${fmtT(a.ts)}</small></div></div>`).join(''):'<small class="fnote">Aquí quedará registro de lo que hagan los administradores: aprobaciones, rechazos, verificaciones y bloqueos.</small>'}</div>`}
const CONTACT_MAIL='easifygo@gmail.com',LEGAL_DATE='diciembre de 2026';
const LG={
terms:['Términos y condiciones',`<p><b>Última actualización:</b> ${LEGAL_DATE}</p><h4>1. Qué es Easify Go</h4><p>Easify Go es una plataforma gratuita donde personas de toda Colombia publican anuncios y se contactan entre sí. Easify Go no es parte de las compras, ventas o arriendos que se acuerden entre usuarios y no garantiza los productos ni a las personas.</p><h4>2. Tu cuenta</h4><p>Al registrarte eliges el tipo de cuenta: persona, empresa o usuario limitado (este último no publica). Un administrador verifica cada cuenta nueva antes de que pueda publicar o conversar, y puede rechazarla si los datos no son correctos.</p><p>Debes dar datos verdaderos, ser mayor de edad y cuidar tu contraseña. Eres responsable de lo que se haga desde tu cuenta.</p><h4>3. Anuncios</h4><p>Cada anuncio es revisado por un administrador antes de publicarse. Están prohibidos los anuncios falsos, engañosos, de productos ilegales, armas, drogas, contenido sexual, estafas y cualquier cosa que viole la ley. Podemos rechazar, pausar o eliminar anuncios, y bloquear cuentas que incumplan estas reglas.</p><h4>4. Vendedor verificado</h4><p>La insignia significa que un administrador comprobó la identidad de la persona con un documento y una foto. No garantiza la calidad de lo que vende. Un vendedor sin insignia no ha verificado su identidad.</p><h4>5. Compra con seguridad</h4><p>Reúnete en lugares públicos, no adelantes dinero y revisa el producto antes de pagar.</p><h4>6. Conversaciones y calificaciones</h4><p>Sé respetuoso. Las calificaciones son anónimas y pueden ser eliminadas si son ofensivas o falsas.</p><h4>7. Responsabilidad</h4><p>Easify Go se ofrece tal como está y puede tener interrupciones. No respondemos por acuerdos, pagos o daños entre usuarios.</p><h4>8. Cambios</h4><p>Podemos actualizar estos términos. Si el cambio es importante, te lo avisaremos.</p><h4>9. Contacto</h4><p>${CONTACT_MAIL}</p>`],
privacy:['Política de privacidad',`<p><b>Última actualización:</b> ${LEGAL_DATE}</p><p>Esta política explica cómo se tratan tus datos personales, conforme a la Ley 1581 de 2012 y el Decreto 1377 de 2013 de Colombia (protección de datos personales).</p><h4>Responsable</h4><p>Easify Go. Contacto: ${CONTACT_MAIL}</p><h4>Qué datos recogemos</h4><p>Nombre, usuario, correo, contraseña, tipo de cuenta (y, si es una empresa, su NIT y el nombre de la persona responsable), celular (opcional), municipio y barrio, foto de perfil, tus anuncios, mensajes y calificaciones. Si usas Google, recibimos tu correo, nombre y foto.</p><h4>Para qué los usamos</h4><p>Crear tu cuenta, mostrar tus anuncios, permitir que los usuarios se contacten, recuperar tu contraseña, prevenir fraudes y mejorar la plataforma. No vendemos tus datos.</p><h4>Ubicación</h4><p>Si lo permites, usamos tu ubicación solo para sugerir tu municipio. Puedes negarla y elegirlo a mano.</p><h4>Verificación de identidad</h4><p>Las fotos de tu documento y tu selfie solo las ve el equipo de Easify Go para confirmar quién eres. Se <b>eliminan automáticamente</b> cuando termina la revisión o, como máximo, a los 7 días. No se publican ni se comparten.</p><h4>Qué ven los demás</h4><p>Tu nombre, foto, barrio, municipio, descripción y anuncios. Tu celular solo si activas mostrar tu WhatsApp. Nunca mostramos tu correo ni tu contraseña.</p><h4>Almacenamiento y cookies</h4><p>La app guarda información en tu dispositivo (almacenamiento local) para mantener tu sesión, tus favoritos y tus preferencias. No usamos cookies de publicidad.</p><h4>Tus derechos</h4><p>Puedes conocer, actualizar, corregir, descargar una copia y eliminar tus datos, o revocar tu autorización. Edita tu perfil, descarga tus datos desde "Legal y privacidad", elimina tu cuenta desde "Mi perfil" o escríbenos a ${CONTACT_MAIL}. Atendemos consultas en máximo 15 días hábiles.</p><h4>Seguridad y menores</h4><p>Aplicamos medidas para proteger tus datos. Easify Go es solo para mayores de edad.</p>`],
copy:['Derechos de autor',`<p>© ${new Date().getFullYear()} Easify Go. Todos los derechos reservados.</p><p>El nombre, el logo, el diseño y el código de Easify Go son de sus creadores y no pueden copiarse ni reutilizarse sin autorización.</p><h4>Tu contenido</h4><p>Las fotos y textos de tus anuncios son tuyos. Al publicarlos nos autorizas a mostrarlos en Easify Go y en los enlaces que se compartan. Solo publica contenido propio o con permiso: si alguien cree que violas sus derechos de autor, escríbenos a ${CONTACT_MAIL} y lo revisamos.</p><p>Las fotos de ambientación del Chocó son ilustrativas.</p>`]};
function legalOpen(k){const d=LG[k];if(!d)return;let o=$('#md');if(o)o.remove();o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o);o.onclick=e=>{if(e.target===o)o.remove()};
o.innerHTML=`<div class="mdc legal"><h3>${d[0]}</h3><div class="lgb">${d[1]}</div><div class="lgn">${['terms','privacy','copy'].filter(x=>x!==k).map(x=>`<button class="lnk" data-onclick="legalOpen('${x}')">${LG[x][0]}</button>`).join('')}</div><button class="btn b3" data-onclick="this.closest('.md').remove()">Cerrar</button></div>`}
const lgLinks=()=>`<button type="button" class="lnk" data-onclick="event.preventDefault();legalOpen('terms')">Términos</button> · <button type="button" class="lnk" data-onclick="event.preventDefault();legalOpen('privacy')">Privacidad</button> · <button type="button" class="lnk" data-onclick="event.preventDefault();legalOpen('copy')">Derechos de autor</button>`;
function legalBox(){return `<div class="box legalbox" id="ps_legal"><b class="bt">Legal y privacidad</b><button data-onclick="legalOpen('terms')"><span>Términos y condiciones</span>${ic('back',14)}</button><button data-onclick="legalOpen('privacy')"><span>Política de privacidad</span>${ic('back',14)}</button><button data-onclick="legalOpen('copy')"><span>Derechos de autor</span>${ic('back',14)}</button><small class="fnote" style="text-align:center">© ${new Date().getFullYear()} Easify Go · Todos los derechos reservados</small></div>${S.me?`<div class="box" id="ps_port"><b class="bt">${ic('dl',16)} Copia de mis datos (Ley 1581)</b><p style="font-size:13.5px;color:var(--mut);margin:8px 0 12px;line-height:1.5">Descarga un archivo JSON con la información de tu cuenta, tus anuncios, favoritos, conversaciones, calificaciones y actividad.</p><button class="btn b4" data-onclick="dlMyData()">${ic('dl',18)} Descargar copia de mis datos</button></div>`:''}`}
function dlMyData(){return busy(async()=>{const d=await DB.auth.exportData(),b=new Blob([JSON.stringify(d,null,2)],{type:'application/json;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='easifygo-mis-datos-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);toast('Copia de tus datos descargada')})}
function profSec(){return ''}
function pMenu(){const ad=S.role==='admin',it=[['ps_datos','user','Datos personales'],['ps_contacto','pin','Contacto y ubicación'],['ps_seg','shield','Seguridad y contraseña'],['ps_mail','chat','Correo de la cuenta']];if(!ad)it.push(['ps_fol','users','Siguiendo']);if(!ad)it.push(['ps_nf','bell','Notificaciones']);if(!ad)it.push(['ps_cta','users','Tipo y estado de la cuenta']);it.push(['ps_legal','shield','Legal y privacidad']);if(ad)it.unshift(['ps_resumen','shield','Resumen del día'],['ps_act','check','Mi actividad'],['ps_hist','clock','Historial de acciones']);else it.unshift(['ps_rend','star','Rendimiento']);if(!ad){it.push(['ps_pub','plus','Mis publicaciones']);if(S.me.id!=='adm')it.push(['ps_del','flag','Eliminar cuenta'])}
return `<button class="pmb" id="pmb" aria-label="Menú del perfil" data-onclick="event.stopPropagation();pTog()"><i></i><i></i><i></i></button><div class="pmenu" id="pmenu" data-onclick="event.stopPropagation()"><div class="pmh">${avh(S.me,36)}<div><b>${esc(S.me.name)}</b><small>${ad?'Administrador':'Ir a una sección'}</small></div></div>${it.map((x,i)=>`<button style="--i:${i}" data-onclick="pGo('${x[0]}')"><span class="pic">${ic(x[1],16)}</span><span>${x[2]}</span><svg class="pch" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg></button>`).join('')}<hr><button class="out" style="--i:${it.length}" data-onclick="pClose();logout()"><span class="pic">${ic('out',16)}</span><span>Cerrar sesión</span></button></div>`}
function pTog(){const m=$('#pmenu'),b=$('#pmb');if(!m)return;const on=!m.classList.contains('on');m.classList.toggle('on',on);b.classList.toggle('on',on)}
function pClose(){const m=$('#pmenu'),b=$('#pmb');m&&m.classList.remove('on');b&&b.classList.remove('on')}
function pGo(id){pClose();if(S.role!=='admin'){S.psec=id==='ps_pub'||id==='ps_cta'?null:id;render()}setTimeout(()=>{const e=document.getElementById(id);e&&e.scrollIntoView({behavior:'smooth',block:'start'})},40)}
function pSec(id){S.psec=id;render();const m=$('#m');if(m)m.scrollTop=0}
document.addEventListener('click',()=>pClose());
function profDanger(){const u=S.me;return `<div class="box dz" id="ps_del"><b class="bt">${ic('flag',16)} Eliminar mi cuenta</b><small class="fnote" style="margin:0 0 8px">Se borran tu perfil, tus anuncios, tus mensajes y tus calificaciones. No se puede deshacer.</small><input autocomplete="new-password" class="in" id="d_p" type="password" placeholder="Tu contraseña para confirmar"><button class="btn b4 dzb" style="margin-top:10px" data-onclick="delAcc()">Eliminar mi cuenta</button></div>`}
/* Cada sección del perfil se muestra sola: se guarda únicamente lo que está en pantalla. */
function saveProf(){const u=S.me,g=id=>{const e=$('#'+id);return e?e.value.trim():undefined},o={};
const n=g('p_n'),un=g('p_u'),tel=g('p_t');if(n!==undefined){if(!n)return toast('El nombre no puede estar vacío');o.name=n}
if(un!==undefined){if(un&&!unOk(un))return toast('Usuario: 3 a 20 letras, números, punto o _');o.uname=un}
if(tel!==undefined){if(tel&&digs(tel).length<7)return toast('Revisa tu teléfono');o.tel=tel}
if(g('p_d')!==undefined)o.bio=g('p_d');if(g('p_m')!==undefined){if(!munBy(g('p_m')))return toast('Elige tu departamento y tu municipio');o.mun=g('p_m')}if(g('p_b')!==undefined)o.barrio=g('p_b');if($('#p_st'))o.showTel=!!$('#p_st').checked;
return busy(async()=>{const p=await DB.profiles.update(o);await refreshMe(p);L.forEach(x=>{if(x.uid===u.id)x.o=u.name});toast('Perfil guardado');render()})}
function chgPw(){const u=S.me,c=($('#s_c')&&$('#s_c').value)||'',n=$('#s_n').value,r=$('#s_r').value;if(!c&&!u.g)return toast('Escribe tu contraseña actual');if(n.length<8)return toast('La nueva contraseña debe tener mínimo 8 caracteres');if(!u.g&&n===c)return toast('La nueva contraseña debe ser distinta');if(n!==r)return toast('Las contraseñas no coinciden');return busy(async()=>{await DB.auth.changePassword(c,n);if(u.g)delete u.g;if(Array.isArray(S.sess))S.sess=S.sess.filter(s=>s.current);S.sessAt=0;toast('Contraseña actualizada');render()})}
function mailBox(pw){const u=S.me,p=S.emPend;if(p)return `<div class="box" id="ps_mail"><b class="bt">Confirma tu nuevo correo</b><small class="fnote" style="margin:0 0 6px">Actual: ${esc(u.mail)}</small><p style="font-size:13.5px;color:var(--mut);margin:8px 0 10px">Enviamos un código de 6 dígitos a <b>${esc(p.email)}</b>. Vence en 15 minutos.</p><label>CÓDIGO DE VERIFICACIÓN</label><input autocomplete="one-time-code" class="in" id="e_c" inputmode="numeric" maxlength="6" placeholder="000000" style="letter-spacing:6px;text-align:center;font-size:20px" data-onkeydown="if(event.key==='Enter')chgMailOk()"><button class="btn b3" style="margin-top:14px" data-onclick="chgMailOk()">Confirmar y cambiar correo</button><button class="btn b4" style="margin-top:8px" data-onclick="chgMailCancel()">Corregir correo o pedir otro código</button></div>`;
return `<div class="box" id="ps_mail"><b class="bt">Correo de la cuenta</b><small class="fnote" style="margin:0 0 6px">Actual: ${esc(u.mail)}</small><label>NUEVO CORREO</label><input class="in" id="e_m" type="email" autocomplete="off" placeholder="nuevo@correo.com" autocapitalize="none">${u.g?'':`<label>CONTRASEÑA ACTUAL</label>${pw('e_p','Para confirmar el cambio')}`}<small class="fnote">Enviaremos un código de 6 dígitos al nuevo correo antes de reemplazarlo.</small><button class="btn b4" style="margin-top:14px" data-onclick="chgMail()">Enviar código de verificación</button></div>`}
function chgMail(){const u=S.me,m=($('#e_m').value||'').trim().toLowerCase(),p=($('#e_p')&&$('#e_p').value)||'';if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m))return toast('Revisa el correo');if(m===String(u.mail||'').toLowerCase())return toast('Escribe un correo distinto al actual');if(!p&&!u.g)return toast('Escribe tu contraseña');return busy(async()=>{const r=await DB.auth.requestEmailChange(m,p);S.emPend={email:(r&&r.email)||m};render();if(r&&r.code)fgShowCode(r.code);const c=$('#e_c');if(c)c.focus();toast('Enviamos un código a '+S.emPend.email)})}
function chgMailOk(){const u=S.me,c=(($('#e_c')&&$('#e_c').value)||'').replace(/\D/g,'');if(!S.emPend)return;if(c.length!==6)return toast('Escribe el código de 6 dígitos');return busy(async()=>{const r=await DB.auth.confirmEmailChange(c);u.mail=(r&&r.email)||S.emPend.email;S.emPend=null;fgReset0();toast('Correo actualizado');render()})}
function chgMailCancel(){const prev=S.emPend&&S.emPend.email;S.emPend=null;fgReset0();render();const i=$('#e_m');if(i&&prev){i.value=prev;i.focus()}}
/* Portada (banner) del perfil: 3:1, se recorta con el mismo editor de la foto de perfil y se guarda hasta 2000 px (JPEG 92) */
function cover(i){const f=i.files[0];i.value='';if(!f)return;avCrop(f,d=>busy(async()=>{const v=await DB.profiles.setCover(d);S.me.cv=v;const m=U.find(x=>x.id===S.me.id);if(m)m.cv=v;toast('Portada actualizada');render()}),{ratio:3,title:'Ajusta tu portada',desc:'Arrastra la imagen para moverla y usa el control para acercar. Se verá con proporción 3 a 1.',save:'Guardar portada',max:2000})}
function rmCover(){return busy(async()=>{await DB.profiles.removeCover();S.me.cv='';const m=U.find(x=>x.id===S.me.id);if(m)m.cv='';toast('Portada eliminada');render()})}
function zoomCov(id){const u=U.find(x=>x.id===id),cv=uCv(u);if(!cv)return;CUR=[cv];lb(0)}
const covEd=u=>u&&u.role==='admin'?`<div class="cvbx"><div class="pvcov cved"><img src="${ADM_BANNER}" alt="Portada oficial" decoding="async"></div><small class="fnote" style="margin:6px 0 14px">Portada oficial de administración (fija por seguridad).</small></div>`:`<div class="cvbx"><div class="pvcov cved">${u.cv?`<img src="${u.cv}" alt="Tu portada" decoding="async">`:'<span>Portada · 1500 × 500 px</span>'}<button type="button" class="cvbt" data-onclick="$('#pcv').click()">${ic('camera',16)} ${u.cv?'Cambiar portada':'Agregar portada'}</button></div>${u.cv?'<button class="lnk" style="display:block;margin:6px 0 0" data-onclick="rmCover()">Quitar portada</button>':''}<small class="fnote" style="margin:6px 0 14px">Se ve mejor con una imagen horizontal de 1500 × 500 px o más grande (3 a 1). Podrás recortarla antes de guardar.</small><input type="file" id="pcv" accept="image/*" hidden data-onchange="cover(this)"></div>`;
const covBtn=u=>u&&u.role==='admin'?`<div class="pvcov cved"><img src="${ADM_BANNER}" alt="Portada oficial" decoding="async"></div>`:`<div class="pvcov cved">${u.cv?`<img src="${u.cv}" alt="Tu portada" decoding="async">`:'<span>Portada · 1500 × 500 px</span>'}<button type="button" class="cvbt" data-onclick="$('#pcv').click()">${ic('camera',16)} ${u.cv?'Cambiar portada':'Agregar portada'}</button></div><input type="file" id="pcv" accept="image/*" hidden data-onchange="cover(this)">`;
const covNote=u=>u&&u.role==='admin'?'<small class="fnote" style="margin:0 0 10px">Portada oficial de administración: asignada a todo el equipo por seguridad.</small>':`${u.cv?'<button class="lnk" style="display:block;margin:0 0 6px" data-onclick="rmCover()">Quitar portada</button>':''}<small class="fnote" style="margin:0 0 10px">Portada: se ve mejor con una imagen horizontal de 1500 × 500 px o más grande (3 a 1). Podrás recortarla antes de guardar.</small>`;
function rmPhoto(){return busy(async()=>{await DB.profiles.removeAvatar();delete S.me.av;toast('Foto eliminada');render()})}
function delAcc(){const u=S.me,p=$('#d_p').value;if(!p&&!u.g)return toast('Escribe tu contraseña');if(!confirm('¿Seguro que quieres eliminar tu cuenta? No se puede deshacer.'))return;return busy(async()=>{await nfUnsub();await DB.auth.deleteAccount(p);await out('Tu cuenta fue eliminada')})}
function photo(i){const f=i.files[0];i.value='';if(!f)return;avCrop(f,d=>busy(async()=>{S.me.av=await DB.profiles.setAvatar(d);toast('Foto actualizada');render()}))}
const bl=id=>{const u=U.find(z=>z.id===id);return !!(u&&u.blocked)};
/* Reduce una foto para subirla sin perder nitidez: baja por mitades (no de golpe), suaviza en alta calidad y pone fondo blanco a PNG/WebP con transparencia.
   m = lado mayor en px, q = calidad JPEG. El navegador ya corrige la orientación de la cámara. */
function rs(f,m,q){return new Promise((ok,no)=>{const u0=(typeof f==='string')?f:URL.createObjectURL(f),r={result:u0},fin=()=>{if(typeof f!=='string')URL.revokeObjectURL(u0)};{const im=new Image();im.onerror=()=>{fin();no(new Error('No se pudo leer la imagen'))};im.onload=()=>{try{const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,k=Math.min(1,m/Math.max(w,h)),tw=Math.max(1,Math.round(w*k)),th=Math.max(1,Math.round(h*k));let src=im,sw=w,sh=h;
while(sw/2>=tw&&sh/2>=th){const c=document.createElement('canvas');c.width=Math.round(sw/2);c.height=Math.round(sh/2);const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);src=c;sw=c.width;sh=c.height}
const c=document.createElement('canvas');c.width=tw;c.height=th;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,tw,th);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(src,0,0,tw,th);fin();ok(c.toDataURL('image/jpeg',q))}catch(e){fin();no(e)}};im.src=r.result}})}
function addPh(i){keep();if(!Array.isArray(S.form.ph))S.form.ph=[];const mx=maxPh(S.form.c),left=mx-S.form.ph.length,all=Array.prototype.slice.call(i.files),fs=all.slice(0,left);if(all.length>left)toast('Máximo '+mx+' fotos');i.value='';let bad=0,p=Promise.resolve();
/* cada foto se procesa por separado: si una falla (por ejemplo un formato que el navegador no lee), las demás sí se cargan */
fs.forEach((f,n)=>{p=p.then(()=>new Promise(r=>setTimeout(r,40))).then(()=>{if(fs.length>1)toast('Cargando foto '+(n+1)+' de '+fs.length+'…');return rs(f,1600,.82)}).then(r=>{S.form.ph.push(r);itFix()},()=>{bad++})});
p.catch(e=>{console.error(e);bad=Math.max(bad,1)}).then(()=>{try{draftSave()}catch(e){console.error(e)}render();if(!bad&&fs.length>1)toast(fs.length+' fotos cargadas');if(bad)toast(bad===1?'No se pudo leer 1 foto. Prueba con otra en JPG o PNG.':'No se pudieron leer '+bad+' fotos. Prueba con otras en JPG o PNG.','err')})}
function editPh(i){keep();const p=S.form.ph&&S.form.ph[i];if(!p)return;phEdit(p,d=>{S.form.ph[i]=d;draftSave();render()})}
function delPh(i){keep();itFix().splice(i,1);S.form.ph.splice(i,1);draftSave();render()}
function sg(e){document.querySelector('#mi img').src=e.src;e.parentNode.querySelectorAll('img').forEach(x=>x.classList.toggle('on',x===e))}
function newAdm(){const n=$('#n_n').value.trim(),m=$('#n_m').value.trim().toLowerCase(),p=$('#n_p').value;if(!n)return toast('Escribe el nombre');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m))return toast('Revisa el correo');if(p.length<8)return toast('La contraseña debe tener mínimo 8 caracteres');if(U.some(x=>x.mail===m))return toast('Ese correo ya existe');return busy(async()=>{const r=await DB.admin.createAdmin(n,m,p,'');U.push(Store.user(r));logAct('adm','Creó el administrador '+n);toast('Administrador creado');render()})}
function admDel(id){const x=L.find(a=>a.id===id);if(!x||!confirm('¿Eliminar definitivamente «'+x.t+'»? No se puede deshacer.'))return;busy(async()=>{await DB.listings.remove(id);L=L.filter(a=>a.id!==id);S.fav.delete(id);logAct('rej','Eliminó el anuncio «'+x.t+'»');ov();toast('Anuncio eliminado');render()})}
function blk(id){const u=U.find(x=>x.id===id);if(!u||u.id===S.me.id||u.role==='admin')return;const v=!u.blocked;return busy(async()=>{await DB.admin.setBlocked(id,v);u.blocked=v;logAct('blk',(v?'Bloqueó':'Desbloqueó')+' la cuenta de '+u.name);toast(v?'Cuenta bloqueada':'Cuenta desbloqueada');render()})}
function usRow(u,me){const mi=u.id===me,pr=u.role==='admin';return `<div class="mine" data-onclick="pv('${u.id}')" style="cursor:pointer${u.blocked?';opacity:.65':''}">${avh(u,46)}<div style="flex:1;min-width:0"><b style="font-size:13px">${esc(u.name)}${admB(u)}${mi?' (tú)':''}</b><br><small style="color:var(--mut)">${esc(u.mail)} · ${u.nl!==undefined?u.nl:L.filter(x=>x.uid===u.id).length} anuncios · ${esc(munTxt(u.mun,u.mc))}</small><br><span class="chip ${u.role==='admin'?'pend':'ok'}" style="margin:4px 4px 0 0">${u.sup?'Super administrador':u.role==='admin'?'Administrador':'Usuario'}</span>${u.tf?'<span class="chip" style="margin:4px 4px 0 0">Dos pasos</span>':''}${u.role==='user'?`<span class="chip" style="margin:4px 4px 0 0">${actN(u.tp)}</span>${u.acs==='pend'?'<span class="chip pend" style="margin:4px 4px 0 0">Por aprobar</span>':u.acs==='rej'?'<span class="chip rej" style="margin:4px 4px 0 0">No aprobada</span>':''}`:''}${u.blocked?'<span class="chip rej" style="margin:4px 0 0">Bloqueada</span>':''}</div><div class="ua">${u.role==='user'?`<button class="btn ${vfOk(u)?'b1':'b4'}" data-onclick="event.stopPropagation();vfToggle('${u.id}')">${ic('check',15)} ${vfOk(u)?'Verificado':'Verificar'}</button>`:''}${mi?'':`<button class="btn b4" data-onclick="event.stopPropagation();openChatUser('${u.id}')">${ic('chat',15)}</button>`}${mi||pr?'':`<button class="btn ${u.blocked?'b1':'b4'}" data-onclick="event.stopPropagation();blk('${u.id}')">${u.blocked?'Desbloquear':'Bloquear'}</button>`}</div>${!mi&&!pr?`<div class="ua"><button class="btn ${u.blocked?'b1':'b4'}" data-onclick="event.stopPropagation();blk('${u.id}')">${u.blocked?'Desbloquear':'Bloquear'}</button></div>`:''}</div>`}
const byName=(a,b)=>String(a.name||'').localeCompare(String(b.name||''),'es',{sensitivity:'base',numeric:true});
function usList(){const me=S.me.id,q=nrm(S.uq),f=u=>!q||nrm([u.name,u.mail,u.uname,u.mun,u.tel].filter(Boolean).join(' ')).includes(q),ad=U.filter(u=>u.role==='admin'&&f(u)).sort(byName),us=U.filter(u=>u.role!=='admin'&&f(u)).sort(byName);
const sec=(t,a,e)=>`<h2 style="margin:18px 0 10px">${t} (${a.length})</h2>${a.length?a.map(u=>usRow(u,me)).join(''):`<div class="box" style="text-align:center;color:var(--mut)">${e}</div>`}`;
return sec('Administradores',ad,q?'Ningún administrador coincide con la búsqueda.':'No hay administradores.')+sec('Usuarios',us,q?'Ningún usuario coincide con la búsqueda.':'Aún no hay usuarios.')}
function usSearch(v){S.uq=v;const e=$('#usl');if(e)e.innerHTML=usList()}
function usersV(){
return `<div class="pad"><h1>Usuarios y administradores</h1><p>Consulta las cuentas, escribe a los usuarios, bloquea accesos o suma más administradores.</p>
<div class="stats"><div class="stat"><b>${U.length}</b><small>Cuentas</small></div><div class="stat"><b>${U.filter(u=>u.role==='admin').length}</b><small>Administradores</small></div><div class="stat"><b>${U.filter(u=>u.blocked).length}</b><small>Bloqueadas</small></div></div>
<div class="box"><b>Crear administrador</b><label>NOMBRE</label><input readonly data-onfocus="this.removeAttribute('readonly')" autocomplete="off" class="in" id="n_n" placeholder="Nombre"><label>CORREO</label><input readonly data-onfocus="this.removeAttribute('readonly')" autocomplete="off" class="in" id="n_m" type="email" placeholder="admin@correo.com"><label>CONTRASEÑA DEL NUEVO ADMINISTRADOR</label><div class="pw"><input readonly data-onfocus="this.removeAttribute('readonly')" autocomplete="new-password" class="in" id="n_p" type="password" placeholder="Mínimo 8 caracteres"><button type="button" aria-label="Mostrar u ocultar la contraseña" data-onclick="const p=$('#n_p');p.type=p.type==='password'?'text':'password'">${ic('eye',18)}</button></div><button class="btn b3" style="margin-top:14px" data-onclick="newAdm()">${ic('shield',18)} Crear administrador</button></div>
<label class="sq">${ic('search',18)}<input readonly data-onfocus="this.removeAttribute('readonly')" id="us_q" type="search" placeholder="Buscar por nombre, correo, usuario o municipio" value="${esc(S.uq||'')}" data-oninput="usSearch(this.value)" autocomplete="off"></label><div id="usl">${usList()}</div></div>`}
const CF={arr:0,prop:1,veh:2,rop:3,sol:4};
{const st=document.createElement('style');st.textContent=FOTOS.map((d,i)=>`.cf${i}{background:url(${d}) center/cover!important}`).join('');document.head.appendChild(st)}
const mini=u=>String(u).replace(/uploads\/listing\/((?:[A-Za-z0-9_-]+\/)?[A-Za-z0-9_-]+)\.(?:jpe?g|png|webp)$/i,'uploads/mini/$1.jpg');   // R6: miniatura servida directo por Apache/CDN (thumb.php la crea si aún no existe)
function imgBox(x,s,id){const ph=x.ph&&x.ph.length,ci=x.c==='evt'?EVCF[x.et]:CF[x.c],cf=false;return `<div class="img${cf?' cf'+ci:''}"${id?' id="mi"':''} style="${cf?'':bg(x.c)}">${ph?`<img class="pi" loading="lazy" decoding="async" width="640" height="480" src="${mini(x.ph[0])}" data-onerror="this.onerror=null;this.src='${x.ph[0]}'" alt="${esc((x.t||'')+(x.mun?' en '+x.mun:''))}">`:cf?'<span class="ilu">Foto ilustrativa</span>':ic(x.c==='evt'?evK(x.et)[2]:cat(x.c)[2],s)}</div>`}
const MUN=[['Quibdó',5.6822,-76.6381,'27001']];   /* DIVIPOLA: [nombre, lat, lng, código]; la lista completa (1122) llega con app.boot */
if(window.Store&&Store.mun&&Store.mun.length){MUN.length=0;Store.mun.forEach(m=>MUN.push(m))}
const DEPS=[['27','Chocó']];if(window.Store&&Store.deps&&Store.deps.length){DEPS.length=0;Store.deps.forEach(d=>DEPS.push(d))}
/* Los dos primeros dígitos del código del municipio son el departamento */
const depN=c=>{const k=String(c||'').slice(0,2),d=DEPS.find(x=>x[0]===k);return d?d[1]:''},munBy=c=>(c&&MUN.find(m=>m[3]===c))||null,munsOf=d=>d?MUN.filter(m=>m[3]&&m[3].slice(0,2)===d):[];
/* «Municipio, Departamento», sin repetir cuando se llaman igual (Bogotá, D.C.) */
const munTxt=(n,c)=>{const d=depN(c);n=n||'';return d&&d!==n?(n?n+', '+d:d):n};
const cardLoc=x=>esc(S.mun&&x.loc?x.loc+', '+(x.mun||''):munTxt(x.mun,x.mc));
const depOpts=(v,t)=>`<option value="">${t}</option>`+DEPS.map(d=>`<option value="${d[0]}" ${v===d[0]?'selected':''}>${esc(d[1])}</option>`).join('');
const munOpts=(d,v,t)=>`<option value="">${t}</option>`+munsOf(d).map(m=>`<option value="${m[3]}" ${v===m[3]?'selected':''}>${esc(m[0])}</option>`).join('');
const munHint=()=>S.dep?'Todos los municipios':'Elige primero el departamento';
function pDep(v){const e=$('#p_m');if(e){e.innerHTML=munOpts(v,'',v?'Elige el municipio':'Elige primero el departamento');e.disabled=!v}}
const hv=(a,b,c,d)=>{const t=x=>x*Math.PI/180,h=Math.pow(Math.sin(t(c-a)/2),2)+Math.cos(t(a))*Math.cos(t(c))*Math.pow(Math.sin(t(d-b)/2),2);return 12742*Math.asin(Math.sqrt(h))};
function geoStep(){return `<h2>¿Dónde estás?</h2><p>Antes de crear tu cuenta necesitamos saber en qué municipio estás. Así quien compre sabe de dónde es el vendedor. Solo guardamos el municipio, no tu ubicación exacta.</p><button class="btn b3" data-onclick="geoAsk()" ${S.geoBusy?'disabled':''}>${ic('pin',18)} ${S.geoBusy?'Buscando tu ubicación...':'Usar mi ubicación'}</button>${S.geoDeny?geoGuide():S.geoErr?`<div class="geo-err">${S.geoErr}</div>`:''}<div class="or">o elige tu municipio</div><input class="in" id="g_m" placeholder="Escribe tu municipio" autocomplete="off" autocapitalize="words" data-oninput="gmSug()" data-onkeydown="if(event.key==='Enter')geoPick()"><div id="gms" class="gms"></div><button class="btn b4" style="margin-top:10px" data-onclick="geoPick()">Continuar</button><button class="lnk" data-onclick="S.auth='in';render()">Ya tengo cuenta. Ingresar</button>`}
const nrm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
/* Municipio escrito a mano: vale el nombre solo si es único en el país, o «Municipio, Departamento» */
function mnFind(v){const q=nrm(v);if(!q)return null;const f=m=>nrm(munTxt(m[0],m[3])),a=MUN.filter(m=>f(m)===q||nrm(m[0])===q);if(a.length)return a.length===1?a[0]:null;const b=MUN.filter(m=>f(m).startsWith(q));if(b.length===1)return b[0];const c=MUN.filter(m=>f(m).includes(q));return c.length===1?c[0]:null}
function gmSug(){const e=$('#gms'),i=$('#g_m');if(!e||!i)return;delete i.dataset.c;const q=nrm(i.value);if(!q){e.innerHTML='';return}const f=m=>nrm(munTxt(m[0],m[3]));e.innerHTML=MUN.filter(m=>f(m).includes(q)).sort((a,b)=>nrm(b[0]).startsWith(q)-nrm(a[0]).startsWith(q)).slice(0,6).map(m=>`<button type="button" data-onclick="gmPick('${m[3]}')">${esc(munTxt(m[0],m[3]))}</button>`).join('')}
function gmPick(c){const i=$('#g_m'),e=$('#gms'),m=munBy(c);if(i&&m){i.value=munTxt(m[0],m[3]);i.dataset.c=c}if(e)e.innerHTML=''}
function ageT(t){if(!t)return '';const m=Math.max(0,Math.floor((Date.now()-t)/6e4));if(m<60)return 'hace '+Math.max(1,m)+' min';const h=Math.floor(m/60);if(h<24)return 'hace '+h+' h';const d=Math.floor(h/24);return 'hace '+d+(d===1?' día':' días')}
function geoPick(){const i=$('#g_m'),v=i?i.value.trim():'',m=(i&&munBy(i.dataset.c))||mnFind(v);if(!v)return toast('Escribe tu municipio');if(!m)return toast('Elige tu municipio de la lista: hay nombres que se repiten en varios departamentos');S.geoErr='';S.geoDeny=0;S.geo={mun:m[0],mc:m[3],auto:0};render()}
function geoGuide(){return `<div class="geo-err geo-deny"><b>${ic('pin',15)} El permiso de ubicación está bloqueado</b><p>Para activarlo, sigue los pasos según tu dispositivo y luego toca <b>Reintentar</b>:</p><ol><li><b>Android / Chrome:</b> toca el candado junto a la dirección › Permisos › Ubicación › Permitir.</li><li><b>iPhone / Safari:</b> Ajustes › Privacidad y seguridad › Localización › Safari › Preguntar o Mientras uso.</li><li><b>Computador:</b> clic en el candado de la barra de direcciones › Ubicación › Permitir.</li></ol><button class="btn b3" data-onclick="geoRetry()">${ic('pin',16)} Ya lo activé, reintentar</button></div>`}
function geoRetry(){S.geoDeny=0;geoAsk()}
function geoAsk(){if(!navigator.geolocation){S.geoErr='Este navegador no permite la ubicación. Elige tu municipio de la lista.';return render()}
S.geoBusy=1;S.geoErr='';S.geoDeny=0;render();
navigator.geolocation.getCurrentPosition(p=>{S.geoBusy=0;let best=null,d=1e9;MUN.forEach(m=>{const k=hv(p.coords.latitude,p.coords.longitude,m[1],m[2]);if(k<d){d=k;best=m}});if(d>200){S.geoErr='Parece que estás fuera de Colombia. Elige tu municipio de la lista.';return render()}S.geo={mun:best[0],mc:best[3],auto:1};render()},e=>{S.geoBusy=0;S.geoDeny=e.code===1;S.geoErr=e.code===1?'':'No pudimos obtener tu ubicación. Elige tu municipio de la lista.';render()},{timeout:12000,maximumAge:600000})}
const POOL={arr:[0,1,2],prop:[1,0],sol:[4,0],veh:[2],rop:[3]};
let CUR=[],LB=null;
const slides=x=>x.ph&&x.ph.length?x.ph:[];   /* sin fotos: se muestra el ícono de la categoría (imgBox), no fotos ilustrativas */
let CURV=null;   /* Variedad: precio y descripción de las fotos que está viendo el visor */
function carHTML(x){const sl=slides(x);CUR=sl;CURV={l:sl,it:x.c==='var'&&x.it&&x.it.length?x.it:null};if(!sl.length)return imgBox(x,96);
return `<div class="car"><div class="trk" id="trk" data-onscroll="cs()">${sl.map((u,i)=>`<div class="sl2" data-onclick="lb(${i})"><img src="${u}" alt="${esc((x.t||'Imagen')+' '+(i+1))}" draggable="false">${x.c==='var'&&x.it&&x.it[i]?`<span class="vtag">$${(+x.it[i].p).toLocaleString('es-CO')}</span>`:''}</div>`).join('')}</div>${sl.length>1?`<span class="cnt" id="cnt">1 / ${sl.length}</span><button class="ar2 l" data-onclick="cgo(-1)">${ic('back',20)}</button><button class="ar2 r" data-onclick="cgo(1)">${ic('back',20)}</button><div class="dts" id="dts">${sl.map((u,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}${x.ph&&x.ph.length?'':'<span class="ilu">Foto ilustrativa</span>'}<span class="zm">${ic('search',14)} Ampliar</span></div>`}
function cs(){const t=$('#trk'),c=$('#cnt');if(!t||!c)return;const i=Math.round(t.scrollLeft/t.clientWidth);c.textContent=(i+1)+' / '+t.children.length;document.querySelectorAll('#dts i').forEach((d,j)=>d.classList.toggle('on',j===i))}
function cgo(d){const t=$('#trk');t.scrollBy({left:d*t.clientWidth,behavior:'smooth'})}
function lb(i){LB={l:CUR,i,it:(CURV&&CURV.l===CUR)?CURV.it:null,z:1,x:0,y:0};drawLb()}
function lbClose(){const o=$('#lb');if(o)o.remove();LB=null}
function lbT(){const m=$('#lbi');if(m)m.style.transform=`translate(${LB.x}px,${LB.y}px) scale(${LB.z})`;const c=$('#lbcap');if(c)c.style.opacity=LB.z>1.05?'0':'1'}
function lbGo(d){const n=LB.i+d;if(n<0||n>=LB.l.length)return;LB.i=n;LB.z=1;LB.x=LB.y=0;drawLb()}
function drawLb(){let o=$('#lb');if(!o){o=document.createElement('div');o.id='lb';o.className='lb';document.body.appendChild(o)}
o.innerHTML=`<button class="lbx" data-onclick="lbClose()">${ic('x',22)}</button><div class="lbc">${LB.i+1} / ${LB.l.length}</div>${LB.l.length>1?`<button class="lbn p" data-onclick="lbGo(-1)">${ic('back',24)}</button><button class="lbn n" data-onclick="lbGo(1)">${ic('back',24)}</button>`:''}<div class="lbs" id="lbs"><img id="lbi" src="${LB.l[LB.i]}" alt="" draggable="false"></div>${lbCap()}`;lbBind()}
/* Variedad: precio y descripción de la foto que se está viendo, abajo y con fondo suave; desaparece al acercar la foto */
function lbCap(){const o=LB.it&&LB.it[LB.i];if(!o)return '';return `<div class="lbcap" id="lbcap">${vPrecio(o)}${o.d?`<span>${esc(o.d)}</span>`:''}${o.b?'<span><b>Bajo pedido</b></span>':''}</div>`}
/* Zoom del visor: siempre hacia el punto que señala la persona (cursor, dedos o doble toque), no hacia el centro. */
function lbClamp(){const m=$('#lbi'),s=$('#lbs');if(!m||!s)return;const mx=Math.max(0,(m.offsetWidth*LB.z-s.clientWidth)/2),my=Math.max(0,(m.offsetHeight*LB.z-s.clientHeight)/2);LB.x=Math.min(mx,Math.max(-mx,LB.x));LB.y=Math.min(my,Math.max(-my,LB.y))}
function lbZoomAt(nz,cx,cy,smooth){const s=$('#lbs'),m=$('#lbi');if(!s||!m)return;const r=s.getBoundingClientRect(),ox=cx-(r.left+r.width/2),oy=cy-(r.top+r.height/2);nz=Math.min(5,Math.max(1,nz));const k=nz/LB.z;LB.x=ox-(ox-LB.x)*k;LB.y=oy-(oy-LB.y)*k;LB.z=nz;if(nz<1.001){LB.z=1;LB.x=LB.y=0}lbClamp();if(smooth){m.style.transition='transform .2s';setTimeout(()=>{m.style.transition=''},220)}lbT()}
function lbBind(){const s=$('#lbs'),P=new Map();let last=0,sx=0,sy=0,moved=0,tx=0,ty=0,pd=1,pmx=0,pmy=0;const two=()=>{const a=[...P.values()];return{d:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1,x:(a[0][0]+a[1][0])/2,y:(a[0][1]+a[1][1])/2}};
s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const t=two();pd=t.d;pmx=t.x;pmy=t.y;moved=9}else{sx=e.clientX;sy=e.clientY;tx=LB.x;ty=LB.y;moved=0}};
s.onpointermove=e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const t=two();LB.x+=t.x-pmx;LB.y+=t.y-pmy;lbZoomAt(LB.z*t.d/pd,t.x,t.y);pd=t.d;pmx=t.x;pmy=t.y}else if(P.size===1){const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>6&&moved!==9)moved=1;if(LB.z>1){LB.x=tx+dx;LB.y=ty+dy;lbClamp();lbT()}}};
s.onpointerup=e=>{P.delete(e.pointerId);if(P.size){const r=[...P.values()][0];sx=r[0];sy=r[1];tx=LB.x;ty=LB.y;return}
const dx=e.clientX-sx,dy=e.clientY-sy;
if(LB.z===1&&moved!==9&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)){lbGo(dx<0?1:-1);return}
if(LB.z===1&&moved!==9&&dy>90&&dy>Math.abs(dx)){lbClose();return}
if(!moved){const t=Date.now();if(t-last<300){if(LB.z>1)lbZoomAt(1,e.clientX,e.clientY,1);else lbZoomAt(2.5,e.clientX,e.clientY,1);last=0}else last=t}};
s.onpointercancel=e=>P.delete(e.pointerId);
s.onwheel=e=>{e.preventDefault();lbZoomAt(LB.z*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)),e.clientX,e.clientY)}}
document.addEventListener('keydown',e=>{if(!LB)return;if(e.key==='Escape'){e.stopImmediatePropagation();lbClose();return}if(e.key==='ArrowRight')lbGo(1);if(e.key==='ArrowLeft')lbGo(-1)});
let R=ST.get('cm_rates',[]);

const rt=id=>{const a=R.filter(x=>x.to===id);return {n:a.length,a:a.length?a.reduce((t,x)=>t+x.n,0)/a.length:0}};
/** Nombre corto para cabeceras estrechas: si es largo se deja solo la primera palabra (la insignia de verificado queda a su lado) */
const chNm=n=>{n=String(n||'').trim();const w=n.split(/\s+/);return n.length>14&&w.length>1?w[0]:n};
const stars=id=>{const r=rt(id);return r.n?`<span class="st">${ic('star',13,'currentColor')} ${r.a.toFixed(1)} <small>(${r.n})</small></span>`:'<span class="st mut">Sin calificaciones</span>'};
const bigStars=a=>[1,2,3,4,5].map(i=>ic('star',20,i<=Math.round(a)?'currentColor':'none')).join('');
const canRate=id=>C.some(t=>((t.a===S.me.id&&t.b===id)||(t.b===S.me.id&&t.a===id))&&t.m.length>0)||!!(S.cr&&S.cr[id]);
function pvCr(id){if(!S.me||S.role==='admin'||id===S.me.id||canRate(id))return;DB.ratings.canRate(id).then(ok=>{if(!ok)return;S.cr=S.cr||{};S.cr[id]=1;if(S.pvId===id&&$('#ov').firstChild&&!($('#r_t')&&$('#r_t').value))pvR(id)}).catch(()=>{})}
const rinH=()=>[1,2,3,4,5].map(i=>`<button data-onclick="rv(${i})">${ic('star',32,i<=S.rvN?'currentColor':'none')}</button>`).join('');
function rv(n){S.rvN=n;$('#rin').innerHTML=rinH()}
function rate(id){if(!S.rvN)return toast('Elige de 1 a 5 estrellas');const n=S.rvN,t=($('#r_t').value||'').trim().slice(0,280);return busy(async()=>{await DB.ratings.rate(id,n,t);R=R.filter(x=>!(x.to===id&&x.from===S.me.id));R.push({id:'r'+Date.now(),to:id,from:S.me.id,n,t,ts:Date.now()});const wasPv=S.pvId===id&&$('#ov').firstChild,mdl=$('#md');if(mdl)mdl.remove();toast('Gracias por tu calificación');render();if(wasPv)pv(id)})}
function delRate(id){const k=+String(id).replace(/^r/,'');if(!k)return;return busy(async()=>{await DB.ratings.remove(k);R=R.filter(x=>x.id!==id);toast('Calificación eliminada');const o=S.pvId;render();if(o)pv(o)})}
function zoomAv(id){const u=U.find(x=>x.id===id),av=hideAdm(u)?ADM_AV:(u&&u.av);if(!av)return toast('Esta persona no tiene foto de perfil');CUR=[av];lb(0);const m=$('#lbi');if(m)m.classList.add('up')}
/** Perfil de otra persona: pinta lo que ya hay y lo completa con el servidor (perfil, anuncios activos y calificaciones). */
function pvSig(id){const u=U.find(x=>x.id===id);return JSON.stringify([u,FW[id],R.filter(x=>x.to===id).map(x=>[x.id,x.n,x.t]),L.filter(x=>x.uid===id).map(x=>[x.id,x.s,x.paused,x.sold,x.p,x.t])])}
async function pvLoad(id){const a=pvSig(id);const [p,ls,rt,fi]=await Promise.all([DB.profiles.get(id),DB.listings.bySeller(id),DB.ratings.forUser(id),DB.follows?DB.follows.info(id).catch(()=>null):null]);if(!p)return false;if(fi)FW[id]=fi;
const n=Store.user(p),i=U.findIndex(x=>x.id===id);if(i<0)U.push(n);else{const o=U[i],b=o.blk;Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,n);if(b)o.blk=b}
if(S.me&&id!==S.me.id){ls.map(Store.listing).forEach(x=>{const k=L.findIndex(y=>y.id===x.id);if(k<0)L.push(x);else Object.assign(L[k],x)});L.sort((a,b)=>b.ts-a.ts||b.id-a.id)}
const me=S.me?S.me.id:null;for(let k=R.length-1;k>=0;k--)if(R[k].to===id)R.splice(k,1);rt.forEach(r=>R.push(Store.rating(r,me,id)));
return pvSig(id)!==a}
function pv(id){S.pvt=null;if(U.find(x=>x.id===id)){pvR(id);pvCr(id);pvLoad(id).then(ch=>{if(ch&&S.pvId===id&&$('#ov').firstChild){const sh=$('#ov .sheet'),y=sh?sh.scrollTop:0,t=$('#r_t'),tv=t?t.value:'';pvR(id);const s2=$('#ov .sheet');if(s2)s2.scrollTop=y;const t2=$('#r_t');if(t2&&tv)t2.value=tv}}).catch(()=>{});return}
return busy(async()=>{if(!(await pvLoad(id)))return toast('Este vendedor aún no tiene perfil');pvR(id);pvCr(id)})}
function pvR(id){const u=U.find(x=>x.id===id);if(!u)return toast('Este vendedor aún no tiene perfil');if(S.ovId&&!S.pvId){S._pvBack=S.ovId;S.ovId=null}S.pvId=id;
const r=rt(id),rs=R.filter(x=>x.to===id).sort((a,b)=>b.ts-a.ts),mine=S.me&&R.find(x=>x.to===id&&x.from===S.me.id),own=!!S.me&&id===S.me.id,ls=L.filter(x=>x.uid===id&&live(x)),adm=S.role==='admin';
S.rvN=mine?mine.n:0;
const form=own||adm||!S.me||u.role==='admin'?'':canRate(id)?`<div class="box"><b>${mine?'Tu calificación':'Califica a '+esc(u.name.split(' ')[0])}</b><small class="fnote">Es anónima: la otra persona no verá quién la dio.</small><div class="rin" id="rin">${rinH()}</div><textarea autocomplete="off" class="in" id="r_t" rows="3" placeholder="Cuenta cómo fue tu experiencia (opcional)" style="margin-top:10px">${esc(mine?mine.t:'')}</textarea><button class="btn b3" style="margin-top:12px" data-onclick="rate('${id}')">${mine?'Actualizar calificación':'Enviar calificación'}</button></div>`:'<div class="box" style="font-size:13px;color:var(--mut)">Para calificar a esta persona primero conversa con ella en el chat.</div>';
const offs=ls.filter(isPromo),pt=u.role!=='admin'&&offs.length?(S.pvt||'offers'):'all',shown=pt==='offers'?offs:ls,cv=uCv(u),nm=hideAdm(u)?'Administrador':u.name,locTxt=hideAdm(u)?'':[u.barrio,munTxt(u.mun,u.mc)].filter(Boolean).join(', ');
$('#ov').innerHTML=`<div class="sheet"><button class="back" data-onclick="ov()" aria-label="Cerrar">${ic('back',20)}</button><div class="pvh hc${u.role==='admin'?'':' pf'}"><div class="pvcov"${cv?` role="button" tabindex="0" aria-label="Ver portada" data-onclick="zoomCov('${id}')"`:''}>${cv?`<img src="${cv}" alt="" decoding="async">`:''}</div><button class="pva" data-onclick="zoomAv('${id}')">${avh(u,u.role==='admin'?112:80)}</button><h1>${esc(nm)}${admB(u)}</h1><div class="pvm">${u.role==='admin'?`<span class="chip pend" style="color:#fff;border-color:#fff">${ic('shield',12)} Administrador</span>`:''}${u.blocked?'<span class="chip rej">Bloqueada</span>':''}${u.role!=='admin'&&u.tp==='empresa'?`<span class="chip">${ic('building',12)} Empresa</span>`:''}</div>${u.role==='admin'||vfOk(u)||own?'':`<div class="vfhint">Este vendedor no ha verificado su identidad. <button class="lnk" style="margin:0" data-onclick="vfInfo()">Ver qué significa</button></div>`}
${locTxt?`<div class="pvl">${ic('pin',14)} ${esc(locTxt)}</div>`:''}${u.ts?`<div class="pvs">Miembro desde ${new Date(u.ts).toLocaleDateString('es-CO',{month:'long',year:'numeric'})}</div>`:''}
${u.role==='admin'?'':pfStats(id,r,ls)+(own?'':pfRow(id))}${!hideAdm(u)&&u.bio?`<p class="pvb">${esc(u.bio)}</p>`:''}${!hideAdm(u)&&u.showTel&&digs(u.tel).length>=7&&!own?`<a class="btn b4 pvwa" target="_blank" rel="noopener" href="https://wa.me/${digs(u.tel).length===10?'57'+digs(u.tel):digs(u.tel)}">${ic('chat',16)} Escribir por WhatsApp</a>`:''}</div>
<div class="pvc">${own?`<button class="btn b3" data-onclick="ov();go('profile')">${ic('user',18)} Editar mi perfil</button>`:`<div class="pvact">${u.role==='admin'?`<button class="btn b3" data-onclick="openChatUser('${id}')">${ic('chat',18)} Enviar mensaje</button>`:''}${u.role==='admin'?'':adm?`<button class="btn ${u.blocked?'b1':'b4'}" data-onclick="blk('${id}');pv('${id}')">${ic('ban',18)} ${u.blocked?'Desbloquear cuenta':'Bloquear cuenta'}</button>`:`<button class="btn b4" data-onclick="if(!S.me)return needAcc();blkU('${id}')">${ic('ban',18)} ${((S.me&&S.me.blk)||[]).includes(id)?'Desbloquear':'Bloquear'}</button><button class="btn b4" data-onclick="rpt('user','${id}')">${ic('flag',18)} Reportar</button>`}</div>`}${form}
${u.role==='admin'?teamBox(id,own):`<h2 style="margin:18px 0 10px">Calificaciones (${r.n})</h2>${rs.length?`<div class="rvs" id="rvs" data-onscroll="rvSync()" data-onpointerdown="rvPause=Date.now()+9000">${rs.map(x=>{const own=!!S.me&&x.from===S.me.id;return `<div class="rvw"><div class="rh"><span class="anon">${ic('user',18)}</span><div style="flex:1;min-width:0"><b style="font-size:13px">Anónimo${own?' <span class="chip ok" style="margin:0 0 0 4px">Tu calificación</span>':''}</b><br><span class="st">${[1,2,3,4,5].map(i=>ic('star',12,i<=x.n?'currentColor':'none')).join('')}</span> <small>${dayLbl(x.ts)}</small></div>${adm?`<button class="btn b4" style="width:auto;margin:0;padding:6px 10px;font-size:12px" data-onclick="delRate('${x.id}')">Eliminar</button>`:''}</div>${x.t?`<p>${esc(x.t)}</p>`:''}</div>`}).join('')}</div>${rs.length>1?`<div class="adots" id="rvdots">${rs.map((_,i)=>`<i class="${i?'':'on'}" data-onclick="rvGo(${i},1)"></i>`).join('')}</div>`:''}`:'<div class="box" style="text-align:center;color:var(--mut)">Aún no tiene calificaciones.</div>'}
${u.role!=='admin'&&offs.length?`<div class="ptabs pft" role="tablist"><button type="button" role="tab" aria-selected="${pt==='offers'}" class="${pt==='offers'?'on':''}" data-onclick="pvTab('${id}','offers')">Ofertas (${offs.length})</button><button type="button" role="tab" aria-selected="${pt==='all'}" class="${pt==='all'?'on':''}" data-onclick="pvTab('${id}','all')">Todos los anuncios (${ls.length})</button></div>`:`<h2 style="margin:18px 0 10px">Anuncios (${ls.length})</h2>`}<div class="grid" style="padding:0 0 24px">${feed(shown)}</div>`}</div></div>`}
let RP=ST.get('cm_reports',[]);
let AV=ST.get('cm_avisos',null);if(!AV){AV=[{id:'v1',t:'Bienvenido a Easify Go',m:'Publica gratis y compra con seguridad. Un administrador revisa cada anuncio.',ts:Date.now()}];ST.set('cm_avisos',AV)}
let ADS=ST.get('cm_ads',null);if(!ADS){ADS=[{id:'d1',t:'Restaurante Atrato',m:'Pescado fresco y platos del Pacífico todos los días.',c:'',img:'',f:2,on:true},{id:'d2',t:'Anuncia tu negocio aquí',m:'Escríbenos y llega a todo el Chocó.',c:'',img:'',f:4,on:true}];ST.set('cm_ads',ADS)}
const openRep=()=>RP.filter(r=>r.s==='open').length;
const bx=id=>{if(!id||!S.me||S.role==='admin')return false;const u=U.find(z=>z.id===id);if(u&&u.role==='admin')return false;return (S.me.blk||[]).includes(id)||!!(u&&(u.blk||[]).includes(S.me.id))};
function blkU(id){const me=S.me;me.blk=me.blk||[];const had=me.blk.includes(id);return busy(async()=>{await (had?DB.profiles.unblock(id):DB.profiles.block(id));if(had)me.blk.splice(me.blk.indexOf(id),1);else me.blk.push(id);toast(had?'Persona desbloqueada':'Persona bloqueada');const o=S.pvId===id&&$('#ov').firstChild;render();if(o)pv(id)})}
const REAS=['Estafa o fraude','Anuncio falso o engañoso','Producto o servicio prohibido','Lenguaje ofensivo o acoso','Spam o publicidad','Otro motivo'];
function teamBox(id,own){return `<div class="box team"><span class="tic">${ic('shield',26)}</span><div><b>Equipo Easify Go</b><p>Los administradores revisan cada anuncio, verifican a los vendedores y atienden los reportes para que la comunidad sea segura.</p></div></div>${own||!S.me||S.role==='admin'?'':`<button class="btn b4" data-onclick="rpt('app',0)">${ic('flag',18)} Reportar un problema</button>`}`}
function rpt(type,target){if(!S.me)return needAcc();let msgOwner='';if(type==='msg'){myT().forEach(t=>{const m=t.m.find(x=>x.id===+target);if(m)msgOwner=m.u})}const nm=type==='app'?'':type==='ad'?(L.find(x=>x.id===target)||{}).t:type==='msg'?(U.find(u=>u.id===msgOwner)||{}).name:(U.find(u=>u.id===target)||{}).name;S.rp={type,target,owner:msgOwner,i:-1};let o=$('#md');if(!o){o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o)}
o.innerHTML=`<div class="mdc"><h3>${type==='app'?'Reportar un problema':type==='ad'?'Reportar anuncio':type==='msg'?'Reportar mensaje'+(nm?' de '+esc(nm):''):'Reportar a '+esc(nm||'esta persona')}</h3><p>Cuéntanos por qué. Un administrador lo revisará.</p><div class="rsn">${REAS.map((r,i)=>`<button id="rs${i}" data-onclick="rsel(${i})">${r}</button>`).join('')}</div><textarea autocomplete="off" class="in" id="rp_d" rows="3" maxlength="400" placeholder="Explica qué pasó (obligatorio)"></textarea>${(type==='user'||type==='msg')?'<label class="chk2"><input type="checkbox" id="rp_b"> Bloquear también a esta persona</label>':''}<div class="row2"><button class="btn b4" data-onclick="rpClose()">Cancelar</button><button class="btn b3" data-onclick="rpSend()">Enviar reporte</button></div></div>`}
function rsel(i){S.rp.i=i;REAS.forEach((r,j)=>$('#rs'+j).classList.toggle('on',j===i))}
function rpClose(){const o=$('#md');if(o)o.remove();S.rp=null}
function rpSend(){const p=S.rp,d=($('#rp_d').value||'').trim();if(p.i<0)return toast('Elige un motivo');if(d.length<10)return toast('Cuéntanos qué pasó (mínimo 10 letras)');const owner=p.type==='ad'?(L.find(x=>x.id===p.target)||{}).uid:p.type==='msg'?p.owner:p.target,b=$('#rp_b'),bk=!!(b&&b.checked&&owner&&(p.type==='user'||p.type==='msg')),why=REAS[p.i];return busy(async()=>{await DB.reports.create(p.type,p.type==='app'?0:p.target,why,d.slice(0,400));if(bk){try{await DB.profiles.block(owner);S.me.blk=S.me.blk||[];if(!S.me.blk.includes(owner))S.me.blk.push(owner)}catch(e){}}rpClose();toast('Reporte enviado a los administradores');render()})}
function rpDone(id){const r=RP.find(x=>x.id===id);if(!r)return;const done=r.s==='open';return busy(async()=>{await DB.reports.setDone(id,done);r.s=done?'done':'open';logAct('rep',(done?'Resolvió':'Reabrió')+' un reporte');render()})}
function rmAd(id){const x=L.find(a=>a.id===id);if(!x)return;return busy(async()=>{await DB.call('listings.decide',{id,status:'rej',retired:true});if(S.lc){if(S.lc[x.s]>0)S.lc[x.s]--;S.lc.rej=(S.lc.rej||0)+1;S.lcK=JSON.stringify(S.lc)}x.s='rej';logAct('rej','Retiró el anuncio «'+x.t+'»');toast('Anuncio retirado');render()})}
function repV(){const l2=RP.slice().sort((a,b)=>(a.s==='open'?0:1)-(b.s==='open'?0:1)||b.ts-a.ts),no=openRep();
return `<div class="pad"><h1>Reportados</h1><p>Reportes de usuarios sobre personas, mensajes y anuncios.</p><div class="stats"><div class="stat"><b>${no}</b><small>Abiertos</small></div><div class="stat"><b>${RP.length-no}</b><small>Resueltos</small></div><div class="stat"><b>${RP.length}</b><small>Total</small></div></div>
${l2.length?l2.map(r=>{const by=U.find(u=>u.id===r.by)||{name:'Usuario'},ow=U.find(u=>u.id===r.owner),ad=r.type==='ad'?L.find(x=>x.id===r.target):null,n=RP.filter(z=>z.type===r.type&&z.target===r.target).length;
return `<div class="q"><div class="top2"><div style="flex:1;min-width:0"><span class="chip ${r.s==='open'?'rej':'ok'}">${r.s==='open'?'Abierto':'Resuelto'}</span><span class="chip">${r.type==='ad'?'Anuncio':r.type==='app'?'Problema':r.type==='msg'?'Mensaje':'Persona'}</span>${n>1?`<span class="chip pend">${n} reportes</span>`:''}<h3 style="margin-top:4px">${r.type==='ad'?esc(ad?ad.t:'Anuncio eliminado'):r.type==='app'?'Problema en Easify Go':r.type==='msg'?'Mensaje de '+esc(ow?ow.name:'Usuario'):esc(ow?ow.name:'Usuario')}</h3><p>Reportado por ${esc(by.name)} · ${dayLbl(r.ts)}, ${hm(r.ts)}</p></div></div><div class="chk" style="padding-bottom:8px"><b>${esc(r.reason)}</b><br><span style="color:var(--mut);white-space:pre-wrap">${esc(r.detail)}</span></div><div class="acts">${ow?`<button class="btn b4" data-onclick="pv('${ow.id}')">Ver perfil</button><button class="btn b4" data-onclick="openChatUser('${ow.id}')">Escribir</button>${ow.role==='user'?`<button class="btn ${ow.blocked?'b1':'b4'}" data-onclick="blk('${ow.id}')">${ow.blocked?'Desbloquear cuenta':'Bloquear cuenta'}</button>`:''}`:''}${ad&&live(ad)?`<button class="btn b4" data-onclick="open_(${ad.id})">Ver anuncio</button><button class="btn b4" data-onclick="rmAd(${ad.id})">Quitar anuncio</button>`:''}<button class="btn b3" data-onclick="rpDone('${r.id}')">${r.s==='open'?'Marcar resuelto':'Reabrir'}</button></div></div>`}).join(''):'<div class="box" style="text-align:center;color:var(--mut)">No hay reportes. Todo tranquilo.</div>'}</div>`}
function avisosHTML(){const l=AV.filter(a=>!dEx(a));if(!l.length)return '';const m=l.length>1;return `<div class="avw" data-onpointerdown="avPause=Date.now()+10000" data-onmouseenter="avPause=Date.now()+8000"><div class="avs" id="avs" data-onscroll="avSc()">${l.map(a=>`<div class="av2" data-id="${a.id}">${ic('megaphone',20)}<div><b>${esc(a.t)}</b><span>${esc(a.m)}</span><button class="avm" hidden data-onclick="avFull('${a.id}')">Ver más</button></div></div>`).join('')}</div>${m?`<div class="avnav"><button class="avbtn" type="button" aria-label="Aviso anterior" data-onclick="avStep(-1)">${ic('back',13)}</button><div class="adots" id="avdots">${l.map((a,i)=>`<button type="button" aria-label="Aviso ${i+1}" class="${i?'':'on'}" data-onclick="avGo(${i},1)"></button>`).join('')}</div><button class="avbtn avnxt" type="button" aria-label="Siguiente aviso" data-onclick="avStep(1)">${ic('back',13)}</button></div>`:''}</div>`}
function adsHTML(){const l=ADS.filter(a=>a.on&&!dEx(a));if(!l.length)return '';return `<div class="adw" data-onpointerdown="adPause=Date.now()+10000" data-onmouseenter="adPause=Date.now()+8000"><div class="ads" id="ads" data-onscroll="adSc()">${l.map(a=>{const ph=(a.ph&&a.ph[0])||a.img,im=ph?`<img loading="lazy" decoding="async" src="${ph}" alt="">`:a.f!=null?`<span class="adi cf${a.f}"></span>`:'';return `<button class="ad" data-onclick="adv('${a.id}')">${im}<span class="adt">Publicidad</span><div class="adx"><b>${esc(a.t)}</b><span>${esc(a.m)}</span></div><span class="adm">Ver más ${ic('back',11)}</span></button>`}).join('')}</div>${l.length>1?`<div class="adots" id="adots">${l.map((a,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}</div>`}
function adv(id){const a=ADS.find(x=>x.id===id);if(!a)return;a.v=(a.v||0)+1;DB.content.bumpAd(id);
const ph=a.ph&&a.ph.length?a.ph:a.img?[a.img]:[],car=ph.length||a.f!=null?carHTML({ph,c:'f'+a.f}):`<div class="img" style="background:var(--gt);color:var(--ga)">${ic('megaphone',80)}</div>`;
const d=(a.c||'').replace(/\D/g,''),wa=d?'https://wa.me/'+(d.length===10?'57':'')+d:'',cta=wa?`<a class="btn b1" href="${wa}" target="_blank" rel="noopener">${ic('chat',18)} Escribir por WhatsApp</a>`:'';
$('#ov').innerHTML=`<div class="sheet"><button class="back" data-onclick="ov()" aria-label="Cerrar">${ic('back',20)}</button><div class="dg"><div class="gl">${car}</div><div class="body"><div class="chips0"><span class="chip">Publicidad</span></div><h1>${esc(a.t)}</h1>${a.addr?`<div class="loc">${ic('pin',13)} ${esc(a.addr)}</div>`:''}<div class="box"><b class="bt">Más información</b>${esc(a.d||a.m||'Sin más información.')}</div>${a.c?`<div class="box seller"><span style="color:var(--g)">${ic('chat',22)}</span><div><b>WhatsApp</b><br><small style="color:var(--mut)">${esc(a.c)}</small></div></div>`:''}<div class="dcta">${cta}</div></div></div>${cta?`<div class="mcta">${cta}</div>`:''}</div>`}
function addAv(){const t=$('#v_t').value.trim(),m=$('#v_m').value.trim(),days=+$('#v_u').value||0;if(!t||!m)return toast('Escribe el título y el mensaje');return busy(async()=>{await DB.content.addAnnouncement(t,m,days);await admSync();toast('Aviso publicado en el inicio');render()})}
function delAv(id){return busy(async()=>{await DB.content.removeAnnouncement(id);AV=AV.filter(a=>a.id!==id);toast('Aviso eliminado');render()})}
function adPh(i){S.adPh=S.adPh||[];var fs=Array.prototype.slice.call(i.files,0,4-S.adPh.length),p=Promise.resolve();fs.forEach(function(f){p=p.then(function(){return rs(f,2000,.92)}).then(function(r){S.adPh.push(r)})});p.then(function(){adPrev()})}
function adEdit(k){const p=(S.adPh||[])[k];if(!p)return;phEdit(p,d=>{S.adPh[k]=d;adPrev()})}
function adPrev(){$('#adp').innerHTML=`<div class="pgrid" style="margin-top:10px">${(S.adPh||[]).map((p,k)=>`<div class="pt"><img src="${p}" alt=""><button type="button" class="pte" aria-label="Editar foto" data-onclick="adEdit(${k})">Editar</button><button data-onclick="adDel(${k})">${ic('x',12)}</button></div>`).join('')}</div>`}
function adDel(k){S.adPh.splice(k,1);adPrev()}
function addAd(){const t=$('#d_t').value.trim(),m=$('#d_m').value.trim();if(!t)return toast('Escribe el título de la publicidad');const o={t,m,d:$('#d_d').value.trim(),addr:$('#d_a').value.trim(),c:$('#d_c').value.trim(),ph:S.adPh||[],days:+$('#d_u').value||0};return busy(async()=>{await DB.content.addAd(o);S.adPh=[];await admSync();toast('Publicidad publicada');render()})}
function togAd(id){const a=ADS.find(x=>x.id===id);if(!a)return;const v=!a.on;return busy(async()=>{await DB.content.setAdActive(id,v);a.on=v;render()})}
function delAd(id){return busy(async()=>{await DB.content.removeAd(id);ADS=ADS.filter(a=>a.id!==id);toast('Publicidad eliminada');render()})}
function pubV(){return `<div class="pad"><h1>Avisos y publicidad</h1><p>Los avisos salen al inicio. La publicidad sale arriba de las categorías, en tamaño pequeño. Si eliminas toda la publicidad, el inicio queda sin ese espacio.</p>
<div class="box"><b>Nuevo aviso para el inicio</b><label>TÍTULO</label><input autocomplete="off" class="in" id="v_t" maxlength="120" placeholder="Ej: Nuevo servicio de entregas"><label>MENSAJE</label><textarea autocomplete="off" class="in" id="v_m" rows="3" maxlength="600" placeholder="Escribe el aviso para todos los usuarios"></textarea><label>DURACIÓN</label><select class="in" id="v_u">${durOpts()}</select><button class="btn b3" style="margin-top:12px" data-onclick="addAv()">${ic('megaphone',18)} Publicar aviso</button></div>
${AV.map(a=>`<div class="mine" style="cursor:default"><span style="color:var(--g)">${ic('megaphone',22)}</span><div style="flex:1;min-width:0"><b style="font-size:13px">${esc(a.t)}</b><br><small style="color:var(--mut)">${esc(a.m)}</small><br><span class="chip ${dEx(a)?'rej':'ok'}" style="margin:4px 0 0">${dTxt(a)}</span></div><div class="ua">${a.exp?`<button class="btn b4" data-onclick="renew('av','${a.id}')">+7 días</button>`:''}<button class="btn b4" data-onclick="delAv('${a.id}')">Eliminar</button></div></div>`).join('')}
<div class="box" style="margin-top:18px"><b>Nueva publicidad</b><label>TÍTULO</label><input autocomplete="off" class="in" id="d_t" maxlength="40" placeholder="Nombre del negocio"><label>TEXTO CORTO (se ve en el banner)</label><input autocomplete="off" class="in" id="d_m" maxlength="80" placeholder="Qué ofrece"><label>DESCRIPCIÓN COMPLETA</label><textarea autocomplete="off" class="in" id="d_d" rows="3" maxlength="500" placeholder="Más información para quien abra la publicidad"></textarea><label>DIRECCIÓN O BARRIO (opcional)</label><input autocomplete="off" class="in" id="d_a" maxlength="80" placeholder="Ej: Malecón, Centro"><label>WHATSAPP (opcional)</label><input autocomplete="off" class="in" id="d_c" type="tel" placeholder="300 000 0000"><label>FOTOS (hasta 4)</label><button class="btn b4" data-onclick="$('#d_f').click()">${ic('camera',18)} Elegir fotos</button><input type="file" id="d_f" accept="image/*" multiple hidden data-onchange="adPh(this)"><div id="adp"></div><label>DURACIÓN</label><select class="in" id="d_u">${durOpts()}</select><button class="btn b3" style="margin-top:12px" data-onclick="addAd()">${ic('plus',18)} Publicar publicidad</button></div>
${ADS.length?ADS.map(a=>`<div class="mine" style="cursor:default${a.on&&!dEx(a)?'':';opacity:.6'}"><div class="mini" style="${(a.ph&&a.ph[0])||a.img?'':'background:var(--gt);color:var(--ga)'}">${(a.ph&&a.ph[0])||a.img?`<img class="pi" src="${(a.ph&&a.ph[0])||a.img}" alt="">`:a.f!=null?`<span class="adi cf${a.f}" style="position:static;display:block;width:100%;height:100%"></span>`:ic('megaphone',22)}</div><div style="flex:1;min-width:0"><b style="font-size:13px">${esc(a.t)}</b><br><small style="color:var(--mut)">${esc(a.m)} · ${a.v||0} vistas</small><br><span class="chip ${dEx(a)?'rej':a.on?'ok':'pend'}" style="margin:4px 4px 0 0">${dEx(a)?'Vencida':a.on?'Activa':'Pausada'}</span><span class="chip" style="margin:4px 0 0">${dTxt(a)}</span></div><div class="ua">${a.exp?`<button class="btn b4" data-onclick="renew('ad','${a.id}')">+7 días</button>`:''}<button class="btn b4" data-onclick="togAd('${a.id}')">${a.on?'Pausar':'Activar'}</button><button class="btn b4" data-onclick="delAd('${a.id}')">Eliminar</button></div></div>`).join(''):'<div class="box" style="text-align:center;color:var(--mut)">No hay publicidad. El inicio se ve sin ese espacio.</div>'}</div>`}
function admV(){const t=S.ptab||'rev',tb=[['rev','Revisión',pend()],['cta','Cuentas',accPend()],['rep','Reportados',openRep()],['pub','Publicidad',0],['rvw','Reseñas',0],['met','Métricas',0],['cat','Categorías',(S.sugs||[]).length],['vrf','Verificación',vfPend()],['usr','Usuarios',0]];
return `<div class="seg">${tb.map(x=>`<button class="${t===x[0]?'on':''}" data-onclick="S.ptab='${x[0]}';render()${x[0]==='rev'||x[0]==='rep'?'':';admRef()'}">${x[1]}${x[2]?`<i class="dot2">${x[2]}</i>`:''}</button>`).join('')}</div>${({rev:adm,rep:repV,pub:pubV,cta:ctaV,rvw:rvV,met:metV,cat:catV,vrf:vrfV,usr:usersV})[t]()}`}
POOL.f2=[2,0];POOL.f4=[4,0];
ADS.forEach(a=>{if(a.id==='d1'&&!a.d){a.d='Cocina del Pacífico frente al río Atrato: pescado fresco, sancocho, arroz con coco y jugos naturales. Atendemos todos los días. Pregunta por el menú del día y por pedidos para eventos.';a.addr='Malecón, Centro, Quibdó'}if(a.id==='d2'&&!a.d){a.d='¿Tienes un negocio en el Chocó? Escríbenos y lo mostramos aquí a todos los usuarios de Easify Go, con tus fotos, tu dirección y tu WhatsApp.';a.addr='Todo el Chocó'}});ST.set('cm_ads',ADS);
S.f=S.f||{min:'',max:'',barrio:'',foto:false,vf:false,ord:'rec'};
const DUR=[['1 día',1],['3 días',3],['7 días',7],['15 días',15],['30 días',30],['Sin límite',0]];
const durOpts=()=>DUR.map(d=>`<option value="${d[1]}" ${d[1]===7?'selected':''}>${d[0]}</option>`).join('');
const dexp=v=>+v?Date.now()+(+v)*864e5:0;
const dEx=a=>!!a.exp&&a.exp<=Date.now();
function dTxt(a){if(!a.exp)return 'Sin límite';const f=new Date(a.exp).toLocaleDateString('es-CO',{day:'numeric',month:'short'});if(dEx(a))return 'Venció el '+f;const h=a.exp-Date.now(),d=Math.ceil(h/864e5);return h<864e5?'Termina hoy':'Quedan '+d+' días · hasta '+f}
function renew(t,id){const a=(t==='av'?AV:ADS).find(x=>x.id===id);if(!a)return;return busy(async()=>{await DB.content.renew(t==='av'?'aviso':'ad',id,7);a.exp=Math.max(Date.now(),a.exp||0)+7*864e5;toast('Renovada 7 días más');render()})}
let RC=ST.get('cm_rvc',[]);
let RQ=ST.get('cm_rq',[]).filter(q=>!q.nm);
(function(){const old=RQ.filter(q=>!q.cid);if(old.length){RC.push({id:'c0',t:'¿Cómo ha sido tu experiencia en Easify Go?',sec:5,dts:Math.min(...old.map(q=>q.dts)),on:false});RQ.forEach(q=>{if(!q.cid)q.cid='c0'});}ST.set('cm_rvc',RC);ST.set('cm_rq',RQ)})();
const RQ_SECS=[5,8,10,15,30,60];
const RQ_MSGS=['Muy fácil de usar','Encontré lo que buscaba','Vendí rápido','Buena atención','Puede mejorar'];
window._rqM='';window._rqC=null;
const rcSeen=(uid,cid)=>RQ.some(q=>q.to===uid&&q.cid===cid);
function rqRec(uid,cid,o){RQ=RQ.filter(q=>!(q.to===uid&&q.cid===cid));RQ.push(Object.assign({id:'q'+Date.now()+Math.random().toString(36).slice(2,5),to:uid,cid,dts:Date.now()},o));if(S.me&&uid===S.me.id)(o.s==='done'?DB.reviews.answer(cid,o.n,o.t):DB.reviews.markShown(cid,o.s)).catch(()=>{})}
function rqClose(){clearTimeout(window._rqT);const e=$('#rqpush');if(e)e.remove()}
function rqPick(b){clearTimeout(window._rqT);const bar=$('#rqpush .rqbar');if(bar)bar.remove();const on=b.dataset.on!=='1';document.querySelectorAll('#rqpush .rqm').forEach(x=>{x.dataset.on='';x.style.background='none';x.style.color='var(--tx)'});window._rqM='';if(on){b.dataset.on='1';b.style.background='var(--g)';b.style.color='#fff';window._rqM=b.textContent}}
function rqSend(n){const cid=window._rqC;if(!S.me||!cid||!RC.some(c=>c.id===cid)||RQ.some(q=>q.to===S.me.id&&q.cid===cid&&q.s==='done'))return rqClose();const t=$('#rqpt');const tx=[window._rqM,((t&&t.value)||'').trim()].filter(Boolean).join(' · ').slice(0,300);rqRec(S.me.id,cid,{s:'done',n,t:tx});window._rqM='';rqClose();toast('Gracias por tu reseña')}
function rqExpire(){rqClose()}
function rqPush(){if(!S.me||S.me.ob||S.role==='admin'||S.me.blocked||$('#rqpush')||S.ovId||$('#md')||(+ST.get('cm_opens',0)||0)<3)return;
const pend=RC.filter(c=>c.on&&!rcSeen(S.me.id,c.id)).sort((a,b)=>b.dts-a.dts);if(!pend.length)return;const c=pend[0];
pend.slice(1).forEach(x=>{RQ.push({id:'q'+Date.now()+x.id,to:S.me.id,cid:x.id,dts:Date.now(),s:'miss'});DB.reviews.markShown(x.id,'miss').catch(()=>{})});
window._rqM='';window._rqC=c.id;rqRec(S.me.id,c.id,{s:'skip'});/* una sola vez por usuario y por reseña: se marca como mostrada de inmediato */
const ms=(c.sec||5)*1000;
const e=document.createElement('div');e.id='rqpush';e.className='rqpush';e.innerHTML=`<b>${ic('star',16,'currentColor')} ${esc(c.t)}</b><div class="rin">${[1,2,3,4,5].map(i=>`<button data-onclick="rqSend(${i})">${ic('star',28,'none')}</button>`).join('')}</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px;justify-content:center">${RQ_MSGS.map(m=>`<button class="rqm" data-onclick="rqPick(this)" style="border:1.5px solid var(--g);background:none;color:var(--tx);border-radius:99px;padding:5px 10px;font-size:12px;font-weight:600">${m}</button>`).join('')}</div><input autocomplete="off" class="in" id="rqpt" maxlength="300" placeholder="Comentario (opcional)" data-onfocus="clearTimeout(window._rqT)"><i class="rqbar" style="animation-duration:${ms}ms"></i>`;
$('#app').appendChild(e);window._rqT=setTimeout(rqExpire,ms)}
function rqWatch(){if(S.me&&S.role!=='admin')setTimeout(rqPush,1200)}
function rcAdd(){const t=($('#rc_t').value||'').trim(),sec=+$('#rc_s').value||5;if(!t)return toast('Escribe la pregunta');return busy(async()=>{await DB.reviews.add(t.slice(0,90),sec);await admSync();render();toast('Reseña publicada')})}
function rcTog(id){const c=RC.find(x=>x.id===id);if(!c)return;const v=!c.on;return busy(async()=>{await DB.reviews.setActive(id,v);c.on=v;render();toast(v?'Reseña activada':'Reseña pausada')})}
function rcDel(id){return busy(async()=>{await DB.reviews.remove(id);RC=RC.filter(c=>c.id!==id);RQ=RQ.filter(q=>q.cid!==id);render();toast('Reseña eliminada')})}
function rvV(){const cs=[...RC].sort((a,b)=>b.dts-a.dts);
const form=`<div class="box" style="margin-top:14px"><b style="font-size:14px">Nueva reseña</b><label>Pregunta para los usuarios</label><input autocomplete="off" class="in" id="rc_t" maxlength="90" value="¿Cómo ha sido tu experiencia en Easify Go?"><label>Cuánto dura en pantalla</label><select class="in" id="rc_s">${RQ_SECS.map(x=>`<option value="${x}" ${x===5?'selected':''}>${x} segundos</option>`).join('')}</select><button class="btn b3" style="margin-top:14px" data-onclick="rcAdd()">Publicar reseña</button><small class="fnote">Le llega una sola vez a cada usuario, aunque no responda.</small></div>`;
const anon=`<span style="width:30px;height:30px;border-radius:50%;background:var(--line);display:grid;place-items:center;color:var(--mut);flex:none">${ic('user',16)}</span>`;
const list=cs.map(c=>{const rs=RQ.filter(q=>q.cid===c.id&&q.s==='done').sort((a,b)=>b.dts-a.dts),shown=RQ.filter(q=>q.cid===c.id&&(q.s==='done'||q.s==='skip')).length,avg=rs.length?rs.reduce((t,q)=>t+q.n,0)/rs.length:0;
return `<div class="rvw" style="padding:14px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div style="min-width:0"><b style="font-size:14px;line-height:1.3">${esc(c.t)}</b><br><small>${dayLbl(c.dts)} · ${c.sec} s en pantalla</small></div><span class="chip ${c.on?'ok':'pend'}">${c.on?'Activa':'Pausada'}</span></div>
<div class="stats" style="margin:10px 0"><div class="stat"><b>${rs.length?avg.toFixed(1):'-'}</b><small>Promedio</small></div><div class="stat"><b>${rs.length}</b><small>Respuestas</small></div><div class="stat"><b>${shown}</b><small>Les apareció</small></div></div>
<div class="two"><button class="btn b4" style="margin-top:0" data-onclick="rcTog('${c.id}')">${c.on?'Pausar':'Activar'}</button><button class="btn b4" style="margin-top:0" data-onclick="rcDel('${c.id}')">Eliminar</button></div>
<div style="margin-top:10px">${rs.length?rs.map(q=>`<div style="border-top:1px solid var(--line);padding:9px 0 2px"><div style="display:flex;gap:9px;align-items:center">${anon}<div><span class="st">${[1,2,3,4,5].map(i=>ic('star',12,i<=q.n?'currentColor':'none')).join('')}</span> <small>Anónimo · ${dayLbl(q.dts)}</small></div></div>${q.t?`<p style="margin:6px 0 4px;font-size:13.5px">${esc(q.t)}</p>`:''}</div>`).join(''):'<div style="text-align:center;color:var(--mut);padding:10px 0 2px;font-size:13px">Aún nadie ha respondido.</div>'}</div></div>`}).join('');
return `<div class="pad"><h1>Reseñas de usuarios</h1><p>Publica las reseñas que quieras, cuando quieras. Cada una le llega como notificación una sola vez a cada usuario, aunque no responda, y dura el tiempo que elijas. Las respuestas aparecen agrupadas por reseña y son anónimas.</p>${form}<h2 style="margin:18px 0 10px">Tus reseñas</h2>${cs.length?list:'<div class="box" style="text-align:center;color:var(--mut)">Aún no has publicado reseñas.</div>'}</div>`}
function fitAv(){document.querySelectorAll('.av2[data-id]').forEach(e=>{const b=e.querySelector('b'),s=e.querySelector('span'),m=e.querySelector('.avm');if(!m||!b||!s)return;m.hidden=!(b.scrollHeight>b.clientHeight+1||s.scrollHeight>s.clientHeight+1)})}
function avFull(id){const a=AV.find(x=>x.id===id);if(!a)return;let o=$('#md');if(!o){o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o)}o.onclick=e=>{if(e.target===o)o.remove()};o.innerHTML=`<div class="mdc"><div class="chips0"><span class="chip">Aviso</span></div><h3 style="margin-top:6px">${esc(a.t)}</h3><p style="white-space:pre-wrap;color:var(--tx);font-size:14px;line-height:1.5">${esc(a.m)}</p><button class="btn b3" data-onclick="this.closest('.md').remove()">Cerrar</button></div>`}
addEventListener('resize',fitAv);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitAv);
const BASE=CATS.slice();let CUST=ST.get('cm_cats',[]);
const ICONS=['tag','bag','home','building','tree','car','bike','phone','laptop','fridge','sofa','shirt','case','wrench','utensils','paw','book','music','ball','gift'];
function rebuildCats(){CATS.length=0;BASE.forEach(c=>CATS.push(c));CUST.filter(c=>!c.base).forEach(c=>CATS.push([c.id,c.n,c.ic]));const o=CATS.findIndex(c=>c[0]==='otros');if(o>-1&&o<CATS.length-1)CATS.push(CATS.splice(o,1)[0])}   /* «Otros» siempre queda de última */
rebuildCats();
const catsOn=()=>CATS.filter(c=>{const k=CUST.find(z=>z.id===c[0]);return !k||k.on!==false});
function kIc(n){S.kIc=n;document.querySelectorAll('#icg button').forEach(b=>b.classList.toggle('on',b.dataset.n===n))}
function addCat(){const n=($('#k_n').value||'').trim();if(n.length<2)return toast('Escribe el nombre de la categoría');if(CATS.some(c=>nz(c[1])===nz(n)))return toast('Esa categoría ya existe');const nm=n.slice(0,22),k0=S.kIc||'tag';return busy(async()=>{const r=await DB.catalog.addCategory(nm,k0);CUST.push({id:String(r[0]),n:nm,ic:k0,on:true});S.kIc='';rebuildCats();toast('Categoría agregada');render()})}
/* Sugerencias de categorías: lo que escribió la gente que publicó en «Otros». Crear la categoría mueve esos anuncios a ella. */
function sugBox(){const l=S.sugs||[];return `<h2 style="margin:18px 0 4px">Sugerencias (${l.length})</h2><small class="fnote" style="margin:0 0 10px">Lo que escribió la gente que publicó en «Otros». Elige el ícono arriba y toca «Crear»: los anuncios pasan solos a la nueva categoría.</small>${l.length?l.map(x=>`<div class="mine" style="cursor:default"><div style="flex:1;min-width:0"><b style="font-size:13px">${esc(x.name)}</b><br><small style="color:var(--mut)">${x.people} persona${x.people===1?'':'s'} · ${x.ads} anuncio${x.ads===1?'':'s'}</small></div><div class="ua"><button class="btn b3" data-sn="${esc(x.name)}" data-onclick="sugOk(this)">Crear</button><button class="btn b4" data-sn="${esc(x.name)}" data-onclick="sugNo(this)">Descartar</button></div></div>`).join(''):'<div class="box" style="text-align:center;color:var(--mut)">No hay sugerencias pendientes.</div>'}`}
function sugOk(b){const n=b.dataset.sn;return busy(async()=>{const r=await DB.catalog.approveSuggestion(n,S.kIc||'tag');if(!CATS.some(c=>c[0]===String(r.id))){CUST.push({id:String(r.id),n:r.name,ic:r.icon,on:true});rebuildCats()}(r.ids||[]).forEach(i=>{const x=L.find(a=>a.id===i);if(x)x.c=String(r.id)});S.sugs=(S.sugs||[]).filter(x=>nz(x.name)!==nz(n));toast('Categoría «'+r.name+'» creada'+((r.ids||[]).length?' y '+r.ids.length+' anuncio'+(r.ids.length>1?'s movidos':' movido'):''));render()})}
function sugNo(b){const n=b.dataset.sn;return busy(async()=>{await DB.catalog.rejectSuggestion(n);S.sugs=(S.sugs||[]).filter(x=>nz(x.name)!==nz(n));toast('Sugerencia descartada');render()})}
function togCat(id){const k=CUST.find(z=>z.id===id);if(!k)return;const v=k.on===false;return busy(async()=>{await DB.catalog.setCategoryActive(id,v);k.on=v;toast(v?'Categoría visible':'Categoría oculta');render()})}
function delCat(id){const n=L.filter(x=>x.c===id).length;if(n)return toast('Tiene '+n+' anuncio'+(n>1?'s':'')+'. Ocúltala en lugar de eliminarla');return busy(async()=>{await DB.catalog.removeCategory(id);CUST=CUST.filter(z=>z.id!==id);rebuildCats();toast('Categoría eliminada');render()})}
function catV(){if(S.sugs==null&&!S.sugsL){S.sugsL=1;DB.catalog.suggestions().then(r=>{S.sugs=r}).catch(()=>{S.sugs=[]}).finally(()=>{S.sugsL=0;if(S.tab==='admin'&&S.ptab==='cat')render()})}
return `<div class="pad"><h1>Categorías</h1><p>Agrega las categorías que necesites. Salen en el inicio y al publicar un anuncio.</p>
<div class="box"><b>Nueva categoría</b><label>NOMBRE</label><input autocomplete="off" class="in" id="k_n" maxlength="22" placeholder="Ej: Mascotas"><label>ÍCONO</label><div class="icg" id="icg">${ICONS.map(n=>`<button data-n="${n}" class="${(S.kIc||'tag')===n?'on':''}" data-onclick="kIc('${n}')">${ic(n,22)}</button>`).join('')}</div><button class="btn b3" style="margin-top:14px" data-onclick="addCat()">${ic('plus',18)} Agregar categoría</button></div>
${sugBox()}<h2 style="margin:18px 0 10px">Categorías actuales (${CATS.length})</h2>${CATS.map(c=>{const k=CUST.find(z=>z.id===c[0]),n=L.filter(x=>x.c===c[0]).length,off=k&&k.on===false;return `<div class="mine" style="cursor:default${off?';opacity:.6':''}"><span class="ci2" style="width:44px;height:44px">${ic(c[2],22)}</span><div style="flex:1;min-width:0"><b style="font-size:13px">${esc(c[1])}</b><br><small style="color:var(--mut)">${n} anuncio${n===1?'':'s'}${k?'':' · Predeterminada'}${off?' · Oculta':''}</small></div>${k?`<div class="ua"><button class="btn b4" data-onclick="togCat('${k.id}')">${off?'Mostrar':'Ocultar'}</button><button class="btn b4" data-onclick="delCat('${k.id}')">Eliminar</button></div>`:''}</div>`}).join('')}</div>`}
let adPause=0;
function adSc(){const a=$('#ads');if(!a||!a.children.length)return;const w=a.children[0].offsetWidth+10,i=Math.round(a.scrollLeft/w);document.querySelectorAll('#adots i').forEach((d,j)=>d.classList.toggle('on',j===i))}
function adFit(){const a=$('#ads'),d=$('#adots');if(a&&d)d.style.display=a.scrollWidth<=a.clientWidth+4?'none':'flex'}
let avPause=0;
function avSc(){const a=$('#avs');if(!a||!a.children.length)return;const w=a.clientWidth||1,i=Math.round(a.scrollLeft/w);document.querySelectorAll('#avdots button').forEach((d,j)=>d.classList.toggle('on',j===i))}
/* Calificaciones del perfil: una a una en un carrusel (como la publicidad) para que el perfil no se estire */
let rvPause=0;
function rvGo(i,man){const a=$('#rvs');if(!a||!a.children.length)return;const n=a.children.length,idx=((i%n)+n)%n;if(man)rvPause=Date.now()+9000;a.scrollTo({left:idx*a.clientWidth,behavior:'smooth'})}
function rvSync(){const a=$('#rvs'),d=$('#rvdots');if(!a||!d)return;const i=Math.round(a.scrollLeft/(a.clientWidth||1));[...d.children].forEach((e,k)=>e.classList.toggle('on',k===i))}
function rvTick(){const a=$('#rvs');if(!a||Date.now()<rvPause||document.hidden||a.children.length<2)return;const i=Math.round(a.scrollLeft/(a.clientWidth||1));rvGo(i+1>=a.children.length?0:i+1)}
function avGo(i,man){const a=$('#avs');if(!a||!a.children.length)return;const n=a.children.length,idx=((i%n)+n)%n;if(man)avPause=Date.now()+9000;a.scrollTo({left:idx*a.clientWidth,behavior:'smooth'})}
function avStep(d){const a=$('#avs');if(!a||!a.children.length)return;const w=a.clientWidth||1;avGo(Math.round(a.scrollLeft/w)+d,1)}
function avTick(){const a=$('#avs');if(!a||Date.now()<avPause||document.hidden||a.children.length<2)return;const w=a.clientWidth||1,i=Math.round(a.scrollLeft/w);avGo(i+1>=a.children.length?0:i+1)}
function adTick(){const a=$('#ads');if(!a||Date.now()<adPause||document.hidden||a.scrollWidth<=a.clientWidth+4)return;const w=a.children[0].offsetWidth+10,i=Math.round(a.scrollLeft/w),mx=Math.round((a.scrollWidth-a.clientWidth)/w);a.scrollTo({left:i>=mx?0:(i+1)*w,behavior:'smooth'})}
if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){setInterval(adTick,4500);setInterval(avTick,5500);setInterval(rvTick,5000)}
addEventListener('resize',adFit);
function theme(){S.dark=!S.dark;ST.set('cm_theme',S.dark?'dark':'light');document.documentElement.dataset.theme=S.dark?'dark':'light';render()}
/* paisajes dibujados (se reemplazan con FOTOS) */
function scene(k){let t='';for(let i=0;i<16;i++){const x=(i*61+k*43)%800,y=372+(i*29+k*17)%80,r=14+(i*7)%18;t+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#03100a" opacity=".85"/>`}
if(k===0)for(let i=0;i<14;i++)t+=`<rect x="${40+i*52}" y="${322-(i*37)%34}" width="38" height="${40+(i*37)%34}" fill="#0b2418" opacity=".9"/>`;
return `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040705"/><stop offset="1" stop-color="#0a7d3c" stop-opacity=".6"/></linearGradient></defs><rect width="800" height="600" fill="url(#g${k})"/><circle cx="${580-k*80}" cy="${160+k*20}" r="44" fill="#fff" opacity=".88"/><path d="M0 360Q120 ${290+k*14} 260 340T520 ${320-k*10}T800 340V600H0z" fill="#0b3d22"/>${t}<path d="M0 430Q200 ${380+k*10} 400 425T800 ${415-k*8}V600H0z" fill="#064d27"/><path d="M0 490Q250 450 480 485T800 475V600H0z" fill="#0a7d3c" opacity=".9"/><path d="M0 545Q300 515 560 540T800 530V600H0z" fill="#050806"/></svg>`}
/* ---- TIPOS DE CUENTA Y REVISIÓN DE CUENTAS ----
   Al registrarse se elige persona, empresa o usuario limitado. Toda cuenta nueva queda pendiente (acs='pend')
   hasta que un administrador la aprueba, igual que un anuncio. El servidor es quien hace cumplir los límites. */
const ACT={persona:['Persona','user','Compra, publica y conversa a tu nombre.'],empresa:['Empresa','building','Publica y vende a nombre de tu negocio.'],limitado:['Usuario limitado','eye','Explora, guarda favoritos y escribe a vendedores. No publica.']};
const ACC_WHY=['Datos incompletos o falsos','El NIT no corresponde a la empresa','El nombre no está permitido','Cuenta duplicada','No pudimos confirmar los datos'];
const NIT_RE=/^\d{6,10}(-\d)?$/;
const actN=t=>(ACT[t]||ACT.persona)[0];
const accOk=()=>!S.me||S.role==='admin'||S.me.acs==='ok';
const canPub=()=>accOk()&&(!S.me||S.role==='admin'||S.me.tp!=='limitado');
const accPend=()=>U.filter(u=>u.role!=='admin'&&u.acs==='pend').length;
function actPick(p,cur){cur=ACT[cur]?cur:'persona';return `<div class="act" id="${p}_tp" data-v="${cur}" role="radiogroup" aria-label="Tipo de cuenta">${Object.keys(ACT).map(k=>`<button type="button" role="radio" aria-checked="${k===cur}" class="${k===cur?'on':''}" data-k="${k}" data-onclick="actSet('${p}','${k}')">${ic(ACT[k][1],20)}<span><b>${ACT[k][0]}</b><small>${ACT[k][2]}</small></span></button>`).join('')}</div>`}
function actEmp(p,u,up,cur){u=u||{};const t=x=>up?x.toUpperCase():x;return `<div id="${p}_emp"${(cur||u.tp)==='empresa'?'':' hidden'}><label for="${p}_nit">${t('NIT')}</label><input class="in" id="${p}_nit" inputmode="numeric" maxlength="14" autocomplete="off" placeholder="900123456-7" value="${esc(u.nit||'')}"><label for="${p}_ct">${t('Persona responsable')}</label><input class="in" id="${p}_ct" maxlength="60" autocomplete="off" placeholder="Nombre de quien responde por la empresa" value="${esc(u.contact||'')}"></div>`}
function actSet(p,k){const b=$('#'+p+'_tp');if(!b)return;b.dataset.v=k;if(p==='a')S.rt=k;b.querySelectorAll('button').forEach(x=>{const on=x.dataset.k===k;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});const e=$('#'+p+'_emp'),l=$('#'+p+'_nl'),n=$('#'+p+'_n'),d=k==='empresa'?'e':'p';if(e)e.hidden=k!=='empresa';if(l)l.textContent=l.dataset[d];if(n&&n.dataset[d])n.placeholder=n.dataset[d]}
function actVal(p){const k=$('#'+p+'_tp').dataset.v;if(k!=='empresa')return{tipo:k,nit:'',contact:''};const nit=$('#'+p+'_nit').value.replace(/[\s.]/g,''),ct=$('#'+p+'_ct').value.trim();if(!NIT_RE.test(nit)){toast('Revisa el NIT. Escríbelo así: 900123456-7');return null}if(ct.length<3){toast('Escribe el nombre de la persona responsable');return null}return{tipo:k,nit,contact:ct}}
function accMd(h){let o=$('#md');if(o)o.remove();o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o);o.onclick=e=>{if(e.target===o)o.remove()};o.innerHTML=`<div class="mdc">${h}</div>`;return o}
const accX=t=>`<button class="btn b4" style="margin-top:8px" data-onclick="this.closest('.md').remove()">${t}</button>`;
function accWelcome(){if(accOk())return;accMd(`<span class="acic">${ic('clock',26)}</span><h3>Tu cuenta quedó pendiente de verificación</h3><p>Un administrador revisa cada cuenta nueva, igual que revisa cada anuncio. Te avisaremos con una notificación cuando la apruebe.</p><div class="box safe" style="margin:10px 0 14px">${ic('eye',22)}<span>Mientras tanto puedes <b>explorar los anuncios y guardar tus favoritos</b>.</span></div><button class="btn b3" data-onclick="this.closest('.md').remove()">Entendido</button>`)}
function accStop(){const u=S.me;if(!accOk())return u.acs==='rej'?accMd(`<span class="acic no">${ic('x',26)}</span><h3>Tu cuenta no fue aprobada</h3><p>${u.acsWhy?esc(u.acsWhy)+'. ':''}Corrige tus datos y envíala otra vez a revisión.</p><button class="btn b3" data-onclick="accEdit()">Corregir mis datos</button>${accX('Ahora no')}`):accMd(`<span class="acic">${ic('clock',26)}</span><h3>Tu cuenta está pendiente de verificación</h3><p>Un administrador está revisando tus datos. Cuando la apruebe podrás ${u.tp==='limitado'?'escribir a los vendedores':'publicar y escribir a otros usuarios'}, y te avisaremos con una notificación.</p><button class="btn b3" data-onclick="this.closest('.md').remove()">Entendido</button>`);
return accMd(`<span class="acic">${ic('eye',26)}</span><h3>Tu cuenta es de usuario limitado</h3><p>Con esta cuenta puedes explorar, guardar favoritos y escribir a los vendedores, pero no publicar. Para publicar, cámbiala a persona o empresa; un administrador la revisará de nuevo.</p><button class="btn b3" data-onclick="accEdit()">Cambiar tipo de cuenta</button>${accX('Ahora no')}`)}
function accEdit(){const u=S.me;accMd(`<h3>Tipo de cuenta</h3><p>${u.acs==='rej'?'Corrige los datos y envía tu cuenta otra vez a revisión.':'Elige cómo quieres usar Easify Go.'}</p>${actPick('ae',u.tp)}${actEmp('ae',u,1)}<small class="fnote" style="margin-top:12px">${u.acs==='ok'?'Si pasas a persona o empresa, un administrador vuelve a verificar tu cuenta y mientras tanto no podrás publicar ni escribir a otros usuarios. ':''}El nombre que ve el público es el de «Datos personales»: si es una empresa, escribe ahí el nombre del negocio.</small><button class="btn b3" style="margin-top:14px" data-onclick="accSend()">${u.acs==='rej'?'Enviar a revisión':'Guardar'}</button>${accX('Cancelar')}`)}
function accSend(){const v=actVal('ae');if(!v)return;return busy(async()=>{const was=S.me.acs,p=await DB.accounts.resubmit(v);await refreshMe(p);const m=$('#md');m&&m.remove();render();toast(S.me.acs==='ok'?'Tipo de cuenta actualizado':was==='pend'?'Datos actualizados':'Cuenta enviada a revisión')})}
function accBox(){const u=S.me,st=u.acs||'pend',k=ACT[u.tp]?u.tp:'persona',T={ok:['Cuenta aprobada','check',k==='limitado'?'Puedes explorar, guardar favoritos y escribir a los vendedores.':'Puedes publicar, conversar y calificar.'],pend:['Pendiente de verificación','clock','Un administrador está revisando tus datos y te avisaremos cuando la apruebe. Mientras tanto puedes explorar y guardar favoritos.'],rej:['Cuenta no aprobada','x',(u.acsWhy?esc(u.acsWhy)+'. ':'')+'Corrige tus datos y envíala otra vez a revisión.']}[st];
return `<div class="box" id="ps_cta"><b class="bt">Tipo y estado de la cuenta</b><div class="vfp${st==='ok'?' ok':''}" style="margin-top:8px">${ic(T[1],20)}<span><b>${T[0]}</b>${T[2]}</span></div><div class="acct">${ic(ACT[k][1],20)}<span><b>${ACT[k][0]}</b><small>${ACT[k][2]}</small>${k==='empresa'?`<small>NIT ${esc(u.nit||'sin dato')} · Responsable: ${esc(u.contact||'sin dato')}</small>`:''}</span></div><button class="btn ${st==='rej'?'b3':'b4'}" style="margin-top:12px" data-onclick="accEdit()">${st==='rej'?'Corregir y enviar a revisión':'Cambiar tipo de cuenta'}</button></div>`}
function accBar(){if(accOk()||S.tab==='chat'||S.tab==='profile')return '';const rej=S.me.acs==='rej';return `<div class="accb${rej?' rej':''}" role="status">${ic(rej?'x':'clock',18)}<span><b>${rej?'Tu cuenta no fue aprobada.':'Tu cuenta está pendiente de verificación.'}</b> ${rej?'Corrige tus datos y envíala otra vez.':'Puedes explorar y guardar favoritos mientras un administrador la aprueba.'}</span><button data-onclick="S.psec=null;go('profile');pGo('ps_cta')">Ver estado</button></div>`}
/* cola del administrador */
function ctaRow(u){const k=ACT[u.tp]?u.tp:'persona',chat=`<button class="btn b4" data-onclick="openChatUser('${u.id}')">${ic('chat',16)} Escribirle</button>`;
return `<div class="box"><div class="seller">${avh(u,44)}<div style="flex:1;min-width:0"><b>${esc(u.name)}</b><br><span class="chip" style="margin:4px 0">${ic(ACT[k][1],12)} ${ACT[k][0]}</span><br><small style="color:var(--mut)">${esc(u.mail)}${u.tel?' · '+esc(u.tel):''}</small><br><small style="color:var(--mut)">${esc(munTxt(u.mun,u.mc))}${u.uname?' · @'+esc(u.uname):''}</small>${u.ts?`<br><small style="color:var(--ga);font-weight:700">Se registró ${ageT(u.ts)}</small>`:''}</div></div>${k==='empresa'?`<dl class="accd"><div><dt>NIT</dt><dd>${esc(u.nit||'Sin dato')}</dd></div><div><dt>Responsable</dt><dd>${esc(u.contact||'Sin dato')}</dd></div></dl>`:''}${u.acs==='rej'?`<small class="fnote" style="margin-top:10px">Motivo del rechazo: ${esc(u.acsWhy||'sin motivo')}</small><div class="row2">${chat}<button class="btn b3" data-onclick="accSet('${u.id}','ok')">${ic('check',16)} Aprobar</button></div>`:`<label for="ar_${u.id}">MOTIVO (solo si rechazas)</label><select class="in" id="ar_${u.id}"><option value="">Selecciona un motivo</option>${ACC_WHY.map(w=>`<option>${w}</option>`).join('')}</select><div class="row2" style="margin-top:12px"><button class="btn b4" data-onclick="accRej('${u.id}')">Rechazar</button><button class="btn b3" data-onclick="accSet('${u.id}','ok')">${ic('check',16)} Aprobar</button></div><div class="row2" style="margin-top:8px">${chat}</div>`}</div>`}
function ctaList(){const q=nrm(S.cq),f=u=>u.role!=='admin'&&(!q||nrm([u.name,u.mail,u.uname,u.tel,u.nit,u.contact,u.mun].filter(Boolean).join(' ')).includes(q)),pe=U.filter(u=>u.acs==='pend'&&f(u)).sort((a,b)=>(a.ts||0)-(b.ts||0)),rj=U.filter(u=>u.acs==='rej'&&f(u));
return `<h2 style="margin:18px 0 10px">Por aprobar (${pe.length})</h2>${pe.length?pe.map(ctaRow).join(''):`<div class="box" style="text-align:center;color:var(--mut)">${q?'Ninguna cuenta coincide con la búsqueda.':'No hay cuentas pendientes.'}</div>`}${rj.length?`<h2 style="margin:18px 0 10px">Rechazadas (${rj.length})</h2>${rj.map(ctaRow).join('')}`:''}`}
function ctaSearch(v){S.cq=v;const e=$('#ctl');if(e)e.innerHTML=ctaList()}
function ctaV(){const us=U.filter(u=>u.role!=='admin'),n=s=>us.filter(u=>u.acs===s).length;
return `<div class="pad"><h1>Cuentas por aprobar</h1><p>Toda cuenta nueva queda pendiente, igual que los anuncios. Revisa sus datos y apruébala para que pueda publicar y conversar.</p>
<div class="stats"><div class="stat"><b>${n('pend')}</b><small>Pendientes</small></div><div class="stat"><b>${n('ok')}</b><small>Aprobadas</small></div><div class="stat"><b>${n('rej')}</b><small>Rechazadas</small></div></div>
<label class="sq">${ic('search',18)}<input readonly data-onfocus="this.removeAttribute('readonly')" id="ct_q" type="search" placeholder="Buscar por nombre, correo, NIT o municipio" value="${esc(S.cq||'')}" data-oninput="ctaSearch(this.value)" autocomplete="off"></label><div id="ctl">${ctaList()}</div></div>`}
function accSet(id,v,why){const u=U.find(x=>x.id===id);if(!u)return;return busy(async()=>{await DB.accounts.decide(id,v==='ok',why||'');u.acs=v;u.acsWhy=v==='rej'?(why||''):'';if(v==='ok'&&u.tp==='empresa'){u.vf='ok';delete u.vfDoc;delete u.vfSelfie;delete u.vfReq}logAct(v==='ok'?'aok':'arej',(v==='ok'?'Aprobó la cuenta de ':'Rechazó la cuenta de ')+u.name);toast(v==='ok'?'Cuenta aprobada':'Cuenta rechazada');render()})}
function accRej(id){const m=$('#ar_'+id).value;if(!m)return toast('Elige un motivo');accSet(id,'rej',m)}
function authView(){const r=S.auth==='reg',rt=ACT[S.rt]?S.rt:'persona',em=rt==='empresa';
return `<div class="au"><section class="al"><div class="slides">${SL.map((s,k)=>`<div class="sl ${k===S.sl?'on':''}" ${FOTOS[k]?`style="background:url(${FOTOS[k]}) center/cover"`:''}>${FOTOS[k]?'':scene(k)}</div>`).join('')}</div><div class="shade"></div>
<div class="alc"><div class="badge">${LOGO}<span>Easify <b>Go</b></span></div>
<div class="mid"><small>HECHO EN EL CHOCÓ</small><h1>Compra, vende y conecta con los <em>emprendedores de toda Colombia</em></h1><p>Publica gratis, encuentra arriendos, solares, vehículos y mucho más, con anuncios revisados por nuestro equipo.</p>
<ul><li><i>${ic('plus',20)}</i><div><b>Publica gratis</b><span>Sube tu anuncio en un minuto.</span></div></li><li><i>${ic('shield',20)}</i><div><b>Anuncios verificados</b><span>Un administrador confirma que sea real.</span></div></li><li><i>${ic('pin',20)}</i><div><b>Comercio local</b><span>Todo el departamento en un solo lugar.</span></div></li></ul></div>
<div class="cap"><div><b id="cn">${SL[S.sl][0]}</b><span id="cs">${SL[S.sl][1]}</span></div><div class="dots">${SL.map((s,k)=>`<u class="${k===S.sl?'on':''}" data-onclick="show(${k})"></u>`).join('')}</div></div></div></section>
<section class="ar"><div class="fm">${S.auth==='forgot'?fgView():S.auth==='tf'?tfView():r&&!S.geo?geoStep():`<h2>${r?'Crea tu cuenta':'Bienvenido de nuevo'}</h2><p>${r?'Elige tu tipo de cuenta y completa tus datos.':'Inicia sesión para continuar.'}</p>${r?`<div class="geo-ok">${ic('pin',15)}<span>${esc(munTxt(S.geo.mun,S.geo.mc))}${S.geo.auto?' (detectado)':''}</span><button class="lnk" data-onclick="S.geo=null;render()">Cambiar</button></div>`:''}
${r?'<h3 class="fgt">Tipo de cuenta</h3>'+actPick('a',rt)+'<h3 class="fgt">Tus datos</h3><label id="a_nl" for="a_n" data-p="Nombre" data-e="Nombre de la empresa">'+(em?'Nombre de la empresa':'Nombre')+'</label><input class="in" id="a_n" maxlength="40" data-p="Tu nombre" data-e="Nombre comercial de tu negocio" placeholder="'+(em?'Nombre comercial de tu negocio':'Tu nombre')+'">'+actEmp('a',{},0,rt)+'<label for="a_u">Nombre de usuario</label><input class="in" id="a_u" maxlength="20" autocapitalize="none" placeholder="ej. maria_gomez" data-oninput="unLive(this,\'a_uh\')"><small class="fnote" id="a_uh"></small><label for="a_t">Celular / WhatsApp (opcional)</label><input class="in" id="a_t" type="tel" placeholder="300 000 0000"><small class="fnote">Es privado por defecto. Si quieres, luego puedes mostrarlo en tu perfil para recibir mensajes por WhatsApp.</small><h3 class="fgt">Datos de acceso</h3>':''}
<label for="a_m">${r?'Correo':'Correo, usuario o NIT'}</label><input class="in" id="a_m" type="${r?'email':'text'}" inputmode="email" autocapitalize="none" spellcheck="false" autocomplete="${r?'email':'username'}" placeholder="${r?'tucorreo@mail.com':'tucorreo@mail.com, tu usuario o NIT'}">
<label for="a_p">Contraseña</label><div class="pw"><input class="in" id="a_p" type="password" autocomplete="${r?'new-password':'current-password'}" placeholder="${r?'Mínimo 8 caracteres':'Tu contraseña'}" data-onkeydown="if(event.key==='Enter')${r?'reg()':'login()'}"><button type="button" data-onclick="const p=$('#a_p');p.type=p.type==='password'?'text':'password'">${ic('eye',18)}</button></div>
${r?'':'<div class="fgl"><button type="button" class="lnk" data-onclick="fgOpen()">¿Olvidaste tu contraseña?</button></div>'}${r?`<label class="chk" style="margin-top:14px"><input type="checkbox" id="a_ok"> <span>Acepto los <button type="button" class="lnk" data-onclick="event.preventDefault();legalOpen('terms')">Términos</button> y la <button type="button" class="lnk" data-onclick="event.preventDefault();legalOpen('privacy')">Política de privacidad</button></span></label>`:''}${r?'<small class="fnote accn">Un administrador verifica cada cuenta nueva antes de que pueda publicar o escribir a otros usuarios.</small>':''}<button class="btn b3" style="margin-top:${r?14:22}px" data-onclick="${r?'reg()':'login()'}">${r?'Crear mi cuenta':'Ingresar a la plataforma'}</button>${Store.google?`<div class="or">o</div><a class="btn b4" href="${APP_BASE}google.php" rel="nofollow">${GL} ${r?'Registrarme con Google':'Continuar con Google'}</a>`:''}
<div class="alt"><span>${r?'¿Ya tienes una cuenta?':'¿Aún no tienes una cuenta?'}</span><button class="btn b4" data-onclick="S.auth='${r?'in':'reg'}';render()">${r?'Ingresar':'Crear una cuenta'}</button><button class="lnk" data-onclick="S.guest=true;S.tab='home';render()">Seguir explorando sin cuenta</button></div>
<div class="lgf">${r?lgLinks()+'<br>© '+new Date().getFullYear()+' Easify Go':`Al ingresar aceptas los <button type="button" class="lnk" data-onclick="legalOpen('terms')">Términos</button> y la <button type="button" class="lnk" data-onclick="legalOpen('privacy')">Política de privacidad</button>.<br>© ${new Date().getFullYear()} Easify Go · <button type="button" class="lnk" data-onclick="legalOpen('copy')">Derechos de autor</button>`}</div>`}</div></section></div>`}
function show(i){S.sl=i;document.querySelectorAll('.sl').forEach((e,j)=>e.classList.toggle('on',j===i));document.querySelectorAll('.dots u').forEach((e,j)=>e.classList.toggle('on',j===i));const a=$('#cn'),b=$('#cs');if(a){a.textContent=SL[i][0];b.textContent=SL[i][1]}}
setInterval(()=>{if(!S.me)show((S.sl+1)%SL.length)},5500);
/* ===== Sesión (servidor): la contraseña nunca llega al navegador; la sesión es una cookie HttpOnly ===== */
let GL_LOAD=null;
/** Ejecuta una acción que espera al servidor: bloquea dobles clics, muestra "cargando" y avisa el error. */
async function busy(f){if(S.busy)return;S.busy=1;document.body.classList.add('wait');document.querySelectorAll('.toast.err').forEach(x=>x.remove());/* un intento nuevo borra el error del anterior */try{return await f()}catch(e){toast((e&&e.message)||'No se pudo completar. Inténtalo de nuevo.','err')}finally{S.busy=0;document.body.classList.remove('wait')}}
/** Vuelve a leer del Store los arreglos globales (después de entrar, salir o recargar datos del servidor). */
function sync(){U=ST.get('cm_users',[]);L=ST.get('cm_listings',[]);C=ST.get('cm_chats',[]);R=ST.get('cm_rates',[]);RP=ST.get('cm_reports',[]);AV=ST.get('cm_avisos',[]);ADS=ST.get('cm_ads',[]);RC=ST.get('cm_rvc',[]);RQ=ST.get('cm_rq',[]).filter(q=>!q.nm);AL=ST.get('cm_actlog',[]);CUST=ST.get('cm_cats',[]);rebuildCats();S.fav=new Set(ST.get('cm_favs',[]))}
/** Tras crear algo en el panel (aviso, publicidad, reseña) o al abrir una pestaña: vuelve a leer todo del servidor y conserva la sesión del administrador. */
async function admSync(){await Store.boot();sync();const m=U.find(x=>x.id===Store.meId());if(m)S.me=m;if(S.role==='admin'){try{S.sugs=await DB.catalog.suggestions()}catch(e){}}}
function admRef(){if(S.admRef)return;S.admRef=1;admSync().then(()=>{if(S.me&&S.role==='admin')render()}).catch(()=>{}).finally(()=>{S.admRef=0})}
/** Tras entrar o registrarse: trae TODO lo de esa persona y abre la app. */
async function enter(){await Store.boot();sync();const u=U.find(x=>x.id===Store.meId());if(!u)throw new Error('No se pudo iniciar la sesión. Inténtalo de nuevo.');start(u)}
/** Deja la app como visitante y recarga los datos públicos. */
async function out(msg){chatStop();if(typeof chResetCtx==='function')chResetCtx();clearTimeout(S._drT);S.psec=null;S.emPend=null;S.sess=null;S.sessAt=0;S.edit=null;S.form={sec:'prod',c:'arr',ph:false};rqClose();fgReset0();$('#ob')&&$('#ob').remove();S.me=null;S.nfS=null;S.guest=true;S.auth='in';S.tab='home';S.role='user';ov();try{await Store.boot();sync()}catch(e){location.reload();return}render();if(msg)toast(msg)}
/** Actualiza S.me con lo que guardó el servidor (mismo objeto que está en U). */
async function refreshMe(p){p=p||await DB.profiles.me();if(!p)return;const n=Store.user(p),b=S.me.blk;Object.keys(S.me).forEach(k=>delete S.me[k]);Object.assign(S.me,n);if(b)S.me.blk=b}
/** Disponibilidad del nombre de usuario mientras se escribe (espera 350 ms al dejar de teclear). */
function unLive(i,h){clearTimeout(S.unT);const e=$('#'+h);if(!e)return;const v=i.value.trim();if(!v){e.textContent='';e.className='fnote';return}
if(!unOk(v)){e.textContent='3 a 20 letras, números, punto o _';e.className='fnote bad';return}
if(S.me&&S.me.uname&&S.me.uname.toLowerCase()===v.toLowerCase()){e.textContent='Disponible';e.className='fnote ok';return}
e.textContent='Revisando…';e.className='fnote';
S.unT=setTimeout(async()=>{try{const ok=await DB.profiles.usernameAvailable(v);if(i.value.trim()!==v)return;e.textContent=ok?'Disponible':'Ya está en uso';e.className='fnote '+(ok?'ok':'bad')}catch(x){e.textContent='';e.className='fnote'}},350)}
function start(u){S.me=u;S.guest=false;chatStart();S.role=u.role;S.tab=u.role==='admin'?'admin':(S.pendTab||'home');S.pendTab=null;render();rqWatch();toast('Hola, '+u.name.split(' ')[0]);nfFlush();var pc=S.pendChat;S.pendChat=null;if(pc)openChat(pc)}
function login(){const m=$('#a_m').value.trim().toLowerCase().replace(/^@/,''),p=$('#a_p').value;if(!m||!p)return toast('Escribe tu correo, usuario o NIT y tu contraseña');return busy(async()=>{const r=await DB.auth.signIn(m,p);if(r&&r.twofa)return tfAsk();await enter()})}
/* Segundo paso del ingreso (solo cuentas que activaron la verificación en dos pasos): código de la app de autenticación o uno de respaldo */
function tfAsk(){S.guest=false;S.auth='tf';render();setTimeout(()=>{const i=$('#t_c');if(i)i.focus()},80)}
function tfView(){return `<h2>Verificación en dos pasos</h2><p>Abre tu app de autenticación y escribe el código de 6 dígitos de Easify Go.</p><label for="t_c">Código</label><input class="in" id="t_c" inputmode="text" autocomplete="one-time-code" autocapitalize="characters" maxlength="12" placeholder="000000" style="letter-spacing:5px;text-align:center;font-size:20px" data-onkeydown="if(event.key==='Enter')tfGo()"><small class="fnote">¿No tienes tu teléfono? Escribe uno de tus códigos de respaldo (los que guardaste al activar la verificación).</small><button class="lnk" data-onclick="tfMail()">No tengo teléfono ni códigos: enviar código a mi correo</button><button class="btn b3" style="margin-top:22px" data-onclick="tfGo()">Verificar e ingresar</button><button class="lnk" data-onclick="S.auth='in';render()">Volver a ingresar</button>`}
function tfMail(){return busy(async()=>{await DB.call('auth.twofaEmail');toast('Te enviamos un código a tu correo. Escríbelo aquí.')})}
function tfGo(){const c=($('#t_c').value||'').trim();if(c.replace(/[^a-z0-9]/gi,'').length<6)return toast('Escribe el código de 6 dígitos');return busy(async()=>{try{await DB.auth.twofaVerify(c);await enter()}catch(e){if(e.status===401){S.auth='in';render()}else{const i=$('#t_c');if(i){i.value='';i.focus()}}throw e}})}
function reg(){if(!$('#a_ok').checked)return toast('Acepta los términos y la política de privacidad');const n=$('#a_n').value.trim(),un=$('#a_u').value.trim(),tel=$('#a_t').value.trim(),m=$('#a_m').value.trim().toLowerCase(),p=$('#a_p').value;if(!n)return toast(S.rt==='empresa'?'Escribe el nombre de la empresa':'Escribe tu nombre');if(!unOk(un))return toast('Usuario: 3 a 20 letras, números, punto o _');if(tel&&tel.replace(/\D/g,'').length<7)return toast('Revisa tu celular');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m))return toast('Revisa tu correo');if(p.length<8)return toast('La contraseña debe tener mínimo 8 caracteres');const mun=S.geo?(S.geo.mc||S.geo.mun):'27001',acc=actVal('a');if(!acc)return;
return busy(async()=>{await DB.auth.signUp(Object.assign({email:m,password:p,name:n,uname:un,tel,mun,terms:true},acc));S.geo=null;S.rt=null;DB.track('r');await enter();accWelcome()})}

/* ===== Visitante sin cuenta, métricas y compartir ===== */
function track(k){DB.track(k)}
function metReset(){return busy(async()=>{await DB.admin.resetMetrics();Store.data.cm_stats={};logAct('met','Reinició los contadores de métricas');render()})}
function needAcc(t,lid){S.pendTab=(t&&t!=='acc')?t:null;S.pendChat=lid||null;S.guest=false;S.auth='in';ov();render()}
function guestRender(){var m=$('#m');m.style.padding='';m.style.overflow='';m.classList.remove('fill');S.role='user';if(S.tab!=='home'&&S.tab!=='favs')S.tab='home';save();
var y=m.scrollTop;m.innerHTML='<div class="wrap'+(S.tab==='favs'?'':' wh')+'">'+(S.tab==='favs'?favs():home())+'</div>';
var tabs=[['home','home','Inicio'],['pub','plus','Publicar'],['chat','chat','Mensajes'],['favs','heart','Favoritos'],['acc','user','Ingresar']];
$('#nav').innerHTML=navHTML(tabs,1);
m.scrollTop=y;fitAv();adFit()}
function seoSlug(s){return nz(s||'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70)}
function rootUrl(){return location.origin+(APP_BASE||'/')}
function listingPath(x,id){const sl=x?seoSlug(x.t):'';return (APP_BASE||'/')+'anuncio/'+id+(sl?'-'+sl:'')}
function shareUrl(id){const x=L.find(a=>a.id===id);return location.origin+listingPath(x,id)}

function metV(){var m=ST.get('cm_stats',{}),g=function(k){return +m[k]||0},pc=function(a,b){return b?Math.round(a*100/b)+'%':'-'};
var box=function(n,l){return '<div class="stat"><b>'+n+'</b><small>'+l+'</small></div>'};
return '<div class="pad"><h1>Métricas</h1><p>Cuántas personas entran y qué hacen. Se cuenta entre todos los usuarios de la app.</p><div class="stats">'+box(g('v'),'Visitas')+box(g('g'),'Entraron sin cuenta')+box(g('a'),'Anuncios abiertos')+box(g('c'),'Chats iniciados')+box(g('f'),'Favoritos')+box(g('w'),'Compartidos')+box(g('p'),'Publicaciones')+box(g('r'),'Cuentas creadas')+box(pc(g('ao'),g('v')),'Visitas que abren un anuncio')+'</div><h2 style="margin:18px 0 10px">Cómo leerlo</h2><div class="box" style="font-size:13px;line-height:1.55">De cada 100 visitas, '+(g('v')?Math.round(g('ao')*100/g('v')):0)+' abren un anuncio y '+(g('v')?Math.round(g('co')*100/g('v')):0)+' inician un chat. Si muchas visitas no abren anuncios, mejora lo que se ve en el inicio; si abren anuncios pero no chatean, mejora la confianza (fotos, calificaciones, descripción).</div><button class="btn b4" style="margin-top:14px" data-onclick="metReset()">Reiniciar contadores</button></div>'}
/* ===== Usuario, Google y recuperación de contraseña ===== */
const GL='<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.7 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.4 0 20.1 0 24s1 7.6 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.3 0 11.7-2.1 15.6-5.7l-7.5-5.8c-2.1 1.4-4.8 2.3-8.1 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
const unOk=v=>/^[a-zA-Z0-9_.]{3,20}$/.test(v);
const unTaken=(v,me)=>U.some(x=>x.uname&&x.uname.toLowerCase()===v.toLowerCase()&&x.id!==me);
const digs=t=>String(t||'').replace(/\D/g,'');
const maskMail=m=>{const [a,b]=m.split('@');return a[0]+'•••'+(a.length>2?a.slice(-1):'')+'@'+b};
const maskTel=t=>{const d=digs(t);return '••• ••• '+d.slice(-2).padStart(2,'•')};
/* --- Google: botón oficial de Google Identity Services. Solo aparece si config.php tiene GOOGLE_CLIENT_ID --- */
function gInit(){const el=$('#gbtn');if(!el||!Store.google)return;
(GL_LOAD||(GL_LOAD=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=ok;s.onerror=()=>{GL_LOAD=null;no()};document.head.appendChild(s)}))).then(()=>{const e=$('#gbtn');if(!e||!window.google)return;google.accounts.id.initialize({client_id:Store.google,callback:googleCb});google.accounts.id.renderButton(e,{type:'standard',theme:S.dark?'filled_black':'outline',size:'large',shape:'pill',text:e.dataset.r==='1'?'signup_with':'continue_with',width:Math.max(200,Math.min(e.clientWidth||360,400)),locale:'es'})}).catch(()=>{const e=$('#gbtn');if(e)e.innerHTML='<small class="fnote">No se pudo cargar Google. Revisa tu conexión.</small>'})}
function googleCb(r){return busy(async()=>{const u=await DB.auth.signInWithGoogle(r.credential);if(u&&u.twofa)return tfAsk();await enter()})}
/* --- Perfil tras Google: usuario + foto --- */
function obSuggest(m){let b=m.split('@')[0].toLowerCase().replace(/[^a-z0-9_.]/g,'').slice(0,16);if(b.length<3)b='usuario';let n=b,i=1;while(unTaken(n))n=b+(++i);return n}
function obAvHTML(){const n=(S.me.name||'?')[0].toUpperCase();return S.obAv?`<img src="${S.obAv}" width="96" height="96" style="border-radius:50%;object-fit:cover" alt="">`:`<div class="av" style="width:96px;height:96px;font-size:38px">${n}</div>`}
function obCheck(f){if(!f||!S.me||!S.me.ob||$('#ob'))return;S.obAv=S.me.av||null;const o=document.createElement('div');o.id='ob';o.className='md ob';
o.innerHTML=`<div class="mdc"><div class="chips0"><span class="chip">${GL} Cuenta creada con Google</span></div><h3 style="margin-top:8px">Termina tu perfil</h3><p>Elige tu nombre de usuario y la foto que quieres usar.</p><div class="obav" id="obav">${obAvHTML()}</div><div class="two" style="margin:10px 0"><button class="btn b4" data-onclick="$('#ob_f').click()">${ic('camera',16)} Subir foto</button><button class="btn b4" data-onclick="$('#ob_c').click()">${ic('user',16)} Tomar foto</button></div><input type="file" id="ob_f" accept="image/*" hidden data-onchange="obPhoto(this)"><input type="file" id="ob_c" accept="image/*" capture="user" hidden data-onchange="obPhoto(this)"><label>NOMBRE DE USUARIO</label><input autocomplete="off" class="in" id="ob_u" maxlength="20" autocapitalize="none" value="${esc(S.me.uname||obSuggest(S.me.mail))}" data-oninput="unLive(this,'ob_uh')"><small class="fnote" id="ob_uh"></small>${accOk()?'':`<label>TIPO DE CUENTA</label>${actPick('ob',S.me.tp)}`}<label id="ob_nl" for="ob_n" data-p="NOMBRE" data-e="NOMBRE DE LA EMPRESA">${!accOk()&&S.me.tp==='empresa'?'NOMBRE DE LA EMPRESA':'NOMBRE'}</label><input autocomplete="off" class="in" id="ob_n" maxlength="40" value="${esc(S.me.name)}">${accOk()?'':actEmp('ob',S.me,1)}<button class="btn b3" style="margin-top:16px" data-onclick="obSave()">Guardar y entrar</button><button class="lnk" style="display:block;margin:12px auto 0" data-onclick="S.obAv=null;$('#obav').innerHTML=obAvHTML()">Usar la inicial de mi nombre</button></div>`;
document.body.appendChild(o)}
function obPhoto(i){const f=i.files[0];i.value='';if(!f)return;avCrop(f,d=>{S.obAv=d;$('#obav').innerHTML=obAvHTML()})}
function obSave(){const un=$('#ob_u').value.trim(),n=$('#ob_n').value.trim();if(!n)return toast('Escribe tu nombre');if(!unOk(un))return toast('Usuario: 3 a 20 letras, números, punto o _');
const acc=accOk()?{}:actVal('ob');if(!acc)return;
return busy(async()=>{const me=S.me,av=S.obAv&&S.obAv.startsWith('data:')?S.obAv:null;await DB.profiles.completeOnboarding(Object.assign({name:n,uname:un,avatar:av},acc));if(!av&&!S.obAv&&me.av)await DB.profiles.removeAvatar();await refreshMe();L.forEach(x=>{if(x.uid===me.id)x.o=me.name});$('#ob').remove();render();toast('Bienvenido, '+n.split(' ')[0]);rqWatch();accWelcome()})}
/* --- Recuperar contraseña --- */
function fgReset0(){S.fg=null;const m=$('#simmsg');if(m)m.remove()}
function fgOpen(){S.fg={step:1};S.auth='forgot';render()}
function fgClose(){fgReset0();S.auth='in';render()}
function fgView(){const f=S.fg||(S.fg={step:1});
if(f.step===1)return `<h2>Recupera tu cuenta</h2><p>Escribe tu correo, nombre de usuario o NIT de empresa y te enviaremos un código al correo de la cuenta.</p><label>Correo, usuario o NIT</label><input autocomplete="off" class="in" id="f_q" autocapitalize="none" placeholder="tucorreo@mail.com, @usuario o NIT" value="${esc(f.q||'')}" data-onkeydown="if(event.key==='Enter')fgFind()"><button class="btn b3" style="margin-top:22px" data-onclick="fgFind()">Enviar código</button><button class="lnk" data-onclick="fgClose()">Volver a ingresar</button>`;
return `<h2>Ingresa el código</h2><p>Si existe una cuenta con <b>${esc(f.q)}</b>, le enviamos un código de 6 dígitos a su correo. Vence en 15 minutos.</p><label>Código de 6 dígitos</label><input autocomplete="off" class="in" id="f_c" inputmode="numeric" maxlength="6" placeholder="••••••" style="letter-spacing:6px;text-align:center;font-size:20px"><label>Nueva contraseña</label><input autocomplete="new-password" class="in" id="f_p" type="password" placeholder="Mínimo 8 caracteres"><label>Repite la contraseña</label><input autocomplete="new-password" class="in" id="f_p2" type="password" data-onkeydown="if(event.key==='Enter')fgDone()"><button class="btn b3" style="margin-top:22px" data-onclick="fgDone()">Cambiar contraseña</button><div class="acts"><button class="lnk" data-onclick="fgSend()">Reenviar código</button><button class="lnk" data-onclick="fgClose()">Cancelar</button></div>`}
function fgReq(q,again){return busy(async()=>{const r=await DB.auth.sendRecoveryCode(q);S.fg={step:2,q};render();if(r&&r.code)fgShowCode(r.code);toast(again?'Te enviamos un código nuevo':'Revisa tu correo')})}
function fgFind(){const q=($('#f_q').value||'').trim().replace(/^@/,'');if(!q)return toast('Escribe tu correo o nombre de usuario');return fgReq(q,false)}
function fgSend(){return fgReq(S.fg.q,true)}
/* Solo con DEBUG_RETURN_CODE=true en config.php (pruebas locales): el servidor devuelve el código en lugar de depender del correo */
function fgShowCode(c){const old=$('#simmsg');if(old)old.remove();const d=document.createElement('div');d.id='simmsg';d.className='simmsg';d.innerHTML=`<b>${ic('chat',15)} Modo de pruebas</b><p>Tu código de Easify Go es <strong>${esc(c)}</strong>.</p><small>Solo aparece con DEBUG_RETURN_CODE activo en config.php.</small><button data-onclick="this.parentNode.remove()" aria-label="Cerrar">${ic('x',14)}</button>`;document.body.appendChild(d);setTimeout(()=>d.remove(),30000)}
function fgDone(){const f=S.fg,c=($('#f_c').value||'').trim(),p=$('#f_p').value,p2=$('#f_p2').value;
if(!/^\d{6}$/.test(c))return toast('Escribe el código de 6 dígitos');if(p.length<8)return toast('La contraseña debe tener mínimo 8 caracteres');if(p!==p2)return toast('Las contraseñas no coinciden');
return busy(async()=>{await DB.auth.resetPasswordWithCode(f.q,c,p);const m=f.q.includes('@')?f.q.toLowerCase():'';fgReset0();S.auth='in';render();const i=$('#a_m');if(i&&m)i.value=m;toast('Contraseña actualizada. Ya puedes ingresar')})}
function logout(){return busy(async()=>{await nfUnsub();await DB.auth.signOut();await out()})}
/* Cabecera (PC): logo, secciones y acciones. En celular y tablet solo se ve la barra inferior (.nbtm). */
function navHTML(tabs,guest){const ad=!guest&&S.role==='admin',cnt=t=>guest?0:t==='admin'?pend()+openRep()+vfPend()+accPend():t==='chat'?unr():0,dot=t=>{const n=cnt(t);return n?`<i class="dot">${n}</i>`:''},ib=(t,i,l)=>`<button class="nib ${S.tab===t?'on':''}" data-onclick="go('${t}')" aria-label="${l}" title="${l}">${ic(i,22)}${dot(t)}</button>`;
return `<div class="nin"><button class="nlogo" data-onclick="setSec('all')" aria-label="Easify Go, ir al inicio">${LOGO}<span>Easify <b>Go</b></span></button><div class="ntabs" role="navigation" aria-label="Secciones">${secTabs()}</div><div class="nbtm" role="navigation" aria-label="Menú principal">${tabs.map(t=>`<button class="nb ${S.tab===t[0]?'on':''}" data-onclick="go('${t[0]}')">${ic(t[1],22)}<span>${t[2]}</span>${dot(t[0])}</button>`).join('')}</div><div class="nuser">${ad?`<button class="nlk ${S.tab==='admin'?'on':''}" data-onclick="go('admin')">Panel${dot('admin')}</button>`:''}${ib('chat','chat','Mensajes')}${ad?'':ib('favs','heart','Favoritos')}<button class="nib" data-onclick="theme()" aria-label="Cambiar entre tema claro y oscuro" title="Tema claro u oscuro">${ic(S.dark?'sun':'moon',20)}</button>${guest?'<button class="nlk" data-onclick="needAcc()">Ingresar</button>':`<button class="nav-av ${S.tab==='profile'?'on':''}" data-onclick="go('profile')" aria-label="Mi perfil" title="Mi perfil">${avh(S.me,36)}</button>`}${ad||(!guest&&S.me&&S.me.tp==='limitado')?'':`<button class="npub" data-onclick="go('pub')">${ic('plus',18)} Publicar</button>`}</div></div>`}
function render(){
chMenuClose();
document.body.classList.toggle('auth',!S.me&&!S.guest);
if(!S.me&&S.guest){guestRender();return}
if(!S.me){$('#nav').innerHTML='';$('#m').innerHTML=authView();gInit();$('#m').style.padding=0;$('#m').style.overflow='hidden';return}
if(S.me.blocked){S.me=null;S.auth='in';render();toast('Tu cuenta fue bloqueada por un administrador');return}$('#m').style.padding='';$('#m').style.overflow='';C=C.filter(t=>t.m.length||(S.tab==='chat'&&t.id===S.th));
save();
const ad=S.role==='admin';
const tabs=ad?[['home','home','Inicio'],['admin','shield','Panel'],['chat','chat','Mensajes'],['profile','user','Perfil']]:[['home','home','Inicio'],['pub','plus','Publicar'],['chat','chat','Mensajes'],['favs','heart','Favoritos'],['profile','user','Perfil']];
if(!ad&&S.me.tp==='limitado')tabs.splice(1,1);   // el usuario limitado no publica
if(!tabs.some(t=>t[0]===S.tab)||(S.tab==='pub'&&!canPub()))S.tab='home';
const y=$('#m').scrollTop,sgx=[...document.querySelectorAll('#m .seg')].map(e=>e.scrollLeft);
$('#m').classList.toggle('fill',S.tab==='chat');$('#m').innerHTML=accBar()+'<div class="wrap'+(S.tab==='home'?' wh':'')+'">'+{home,pub,favs,profile:prof,admin:admV,users:usersV,chat:chatV}[S.tab]()+'</div>';const ms=$('#msgs');if(ms)ms.scrollTop=ms.scrollHeight;
$('#nav').innerHTML=navHTML(tabs);
$('#m').scrollTop=y;segKeep(sgx);fitAv();adFit();chatSync()}
/* Las pestañas deslizables (Panel, etc.) se vuelven a dibujar en cada render: se restaura donde estaban y se asegura que la activa quede visible */
function segKeep(a){document.querySelectorAll('#m .seg').forEach((e,i)=>{e.style.scrollBehavior='auto';e.scrollLeft=a[i]||0;const b=e.querySelector('button.on');if(b){const er=e.getBoundingClientRect(),br=b.getBoundingClientRect(),l=br.left-er.left+e.scrollLeft,r=l+br.width,v=e.clientWidth;if(l<e.scrollLeft+8)e.scrollLeft=Math.max(0,l-16);else if(r>e.scrollLeft+v-8)e.scrollLeft=r-v+16}})}
function rqApply(r){if(!r||!S.me)return;const add=(id,t,sec,dts)=>{id=String(id);if(!RC.some(c=>c.id===id))RC.push({id,t,sec,dts,on:true})};add(r.id,r.t,r.sec,Date.now());(r.others||[]).forEach(i=>add(i,'',5,0));rqPush()}
function rqSync(){rqPush()}
track('v');if(!S.me)track('g');render();rqWatch();if(S.me)chatStart();(function(){var h=(location.hash||'').match(/^#a(\d+)$/),rid=(window.__SEO_ROUTE&&+window.__SEO_ROUTE.lid)||0,id=rid||(h?+h[1]:0);if(!id)return;var x=L.find(function(a){return a.id===id&&live(a)});if(x)return open_(x.id);if(L.some(function(a){return a.id===id}))return;DB.listings.get(id).then(function(r){if(!r)return;var l=Store.listing(r);if(!live(l))return;if(r.seller&&!U.some(function(u){return u.id===l.uid}))U.push(Store.user(r.seller));if(!L.some(function(a){return a.id===l.id}))L.push(l);if(!S.ovId&&!S.th)open_(l.id)}).catch(function(){})})();

/* ===== PWA instalable + notificaciones ===== */
const pushKey=()=>(typeof Store!=='undefined'&&Store.vapid)||'';/* llave pública VAPID: la entrega el servidor en el arranque ('' = push apagado) */
IC.bell='<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>';
IC.dl='<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>';
const nfOK=()=>'Notification' in window;
const isSA=()=>(window.matchMedia&&(matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches))||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let _ip=null,pwaFb=false;
if('serviceWorker' in navigator&&(window.isSecureContext||location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
/* app.js se carga después del arranque (store.js), casi siempre con la página ya cargada: en ese caso el evento load ya pasó y hay que registrar de una vez */
const swReg=()=>navigator.serviceWorker.register(APP_BASE+'sw.js?v='+encodeURIComponent(window.APP_VER||''),{scope:APP_BASE||'./'}).catch(()=>{});if(document.readyState==='complete')swReg();else addEventListener('load',swReg);
navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='nf-push')nfPush(e.data.n);if(e.data&&e.data.type==='nf-click')nfRoute(e.data.data)})}
function nfReg(){if(!('serviceWorker' in navigator))return Promise.resolve(null);return Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),2000))]).catch(()=>null)}
/* --- crear avisos --- */
/* Las notificaciones las crea el servidor al ocurrir cada evento (mensaje, anuncio aprobado, reporte, verificación, aviso, reseña). Aquí solo se leen. */


function nfMap(n){const d=Object.assign({},n.data,{to:String(n.to)});if(d.th!=null)d.th=String(d.th);return{id:'n'+n.id,sid:n.id,t:n.t,m:n.m,ts:n.ts,data:d}}
/* Antes de mostrar los avisos, deja al día lo que cambió (anuncio aprobado, verificación, avisos nuevos, solicitudes para el administrador). No repinta: no interrumpe lo que la persona esté escribiendo. */
async function nfData(A){const tabs=new Set(A.map(n=>n.data&&n.data.tab));if(S.role==='admin'){if(tabs.has('admin'))await admSync();return}if(tabs.has('profile')){const ms=await DB.listings.mine();ms.forEach(r=>{const l=Store.listing(r),i=L.findIndex(x=>x.id===l.id);if(i>=0)L[i]=l;else L.push(l)});const _a=S.me.acs,_t=S.me.tp;await refreshMe();if((S.me.acs!==_a||S.me.tp!==_t)&&!$('#md')&&S.tab!=='pub')render()}if(tabs.has('home')){AV=(await DB.content.announcements()).map(a=>({id:String(a.id),t:a.t,m:a.m,ts:a.ts,exp:a.exp||0}))}}
/* --- Latido único (R4): reúne notificaciones, reseñas, pedidos y versión en 1 petición (app.pulse) en vez de 4 sondeos separados --- */
async function nfApply(rawList,me){const A=(rawList||[]).map(nfMap);if(A.length&&S.me&&S.me.id===me){await nfData(A).catch(()=>{});if(A.length>3)nfShow({id:'sum'+Date.now(),t:'Easify Go',m:'Tienes '+A.length+' notificaciones nuevas',data:{to:me}});else A.forEach(nfShow)}nfBadge()}
function verApply(j){if(!window.APP_VER||!j||!/^[\w.-]{3,40}$/.test(j.v||'')||j.v===window.APP_VER){verHide();return}
try{const g=navigator.serviceWorker&&navigator.serviceWorker.getRegistration();if(g)g.then(x=>{if(x)x.update().catch(()=>{})}).catch(()=>{})}catch(e){}
const no=ST.get('cm_ver_no',null);if(no&&no.v===j.v&&no.t>Date.now())return;verShow(j)}
async function egPulse(force){
  if(!S.me&&!window.APP_VER){nfBadge();return}
  if(S.me&&S.nfWho!==S.me.id){S.nfWho=S.me.id;S.nfAt=0}
  const iv=!S.me?60000:(document.hidden?30000:10000);
  if(S.nfBusy||(!force&&(document.hidden||Date.now()-(S.nfAt||0)<iv))){nfBadge();return}
  S.nfBusy=1;S.nfAt=Date.now();const me=S.me?S.me.id:null;
  try{
    const wantReview=!!(S.me&&S.role!=='admin'&&!S.me.blocked&&!S.me.ob&&Date.now()-(S.rqF||0)>=6e4);
    if(wantReview)S.rqF=Date.now();
    const dlMode=(S.me&&typeof window.__egDlMode==='function')?window.__egDlMode():'';
    const r=await DB.pulse({ack:true,wantReview,dlMode});
    if(r&&r.ver)verApply(r.ver);
    if(me&&S.me&&S.me.id===me){
      await nfApply(r&&r.notifications,me);
      if(r&&r.review)rqApply(r.review);else rqPush();
      if(typeof window.__egDlApply==='function')await window.__egDlApply(r);
    }
  }catch(e){/* sin conexión: se reintenta en el próximo latido */}finally{S.nfBusy=0}
  nfBadge();
}
function nfFlush(force){return egPulse(!!force)}



function nfShow(n){const d=n.data||{};if(!document.hidden&&document.hasFocus()){if(S.tab==='chat'&&d.th&&S.th===d.th)return;nfBanner(n);return}nfSys(n)}
function nfSys(n){if(!nfOK()||Notification.permission!=='granted')return;const d=n.data||{},o={body:n.m,icon:APP_BASE+'icon-192.png',badge:APP_BASE+'badge-96.png',tag:d.th?'chat-'+d.th:n.id,renotify:true,data:d,vibrate:[120,60,120]};
nfReg().then(r=>{if(r&&r.showNotification)r.showNotification(n.t,o);else{try{const x=new Notification(n.t,o);x.onclick=()=>{window.focus();nfRoute(d);x.close()}}catch(e){}}})}
function nfBanner(n){const old=$('#nfb');if(old)old.remove();const b=document.createElement('div');b.id='nfb';b.className='nfb';
b.innerHTML=`<span class="nfi">${ic((n.data&&n.data.tab)==='chat'?'chat':'bell',18)}</span><div><b>${esc(n.t)}</b><span>${esc(n.m)}</span></div>`;
b.onclick=()=>{b.remove();nfRoute(n.data)};document.body.appendChild(b);setTimeout(()=>{if(b.parentNode)b.remove()},5500)}
function nfRoute(d){d=d||{};if(!S.me||(d.to&&d.to!==S.me.id)||!d.tab)return;if(d.th!=null&&C.some(t=>t.id===String(d.th)))S.th=String(d.th);S.tab=(d.tab==='admin'&&S.role!=='admin')?'profile':d.tab;ov();render();if(d.pf)pv(String(d.pf));if(d.ad)nfAd(+d.ad)}
async function nfAd(id){try{if(!L.some(a=>a.id===id))L.unshift(Store.listing(await DB.call('listings.get',{id})));open_(id)}catch(e){toast('Ese anuncio ya no está disponible')}}
function nfBadge(){try{if(!navigator.setAppBadge)return;const n=S.me?(S.role==='admin'?pend()+openRep()+vfPend()+unr():unr()):0;if(n!==nfBadge.n){nfBadge.n=n;if(n)navigator.setAppBadge(n);else navigator.clearAppBadge()}}catch(e){}}
/* --- permiso de notificaciones --- */
function nfEnable(){const a=$('#nfask');if(a)a.remove();if(!nfOK())return pwaHelp();
Notification.requestPermission().then(p=>{if(p==='granted'){nfSub();nfReg().then(r=>{if(r&&r.showNotification)r.showNotification('¡Notificaciones activadas!',{body:'Te avisaremos de tus mensajes y del estado de tus anuncios.',icon:APP_BASE+'icon-192.png',badge:APP_BASE+'badge-96.png',tag:'nf-welcome'})});toast('Notificaciones activadas')}
else if(p==='denied')toast('Quedaron bloqueadas. Actívalas en los ajustes del navegador o del teléfono');if(S.tab==='profile')render()})}
function nfLater(){ST.set('cm_nfq',Date.now()+3*864e5);const a=$('#nfask');if(a)a.remove()}
function nfTest(){toast('Minimiza la app: en 5 segundos te llega la prueba');setTimeout(()=>{if(S.me)nfShow({id:'test'+Date.now(),t:'Notificación de prueba',m:'Si ves esto, las notificaciones funcionan en tu dispositivo.',data:{to:S.me.id,tab:'profile'}})},5000)}
function nfBox(){if(!S.me)return '';const ok=nfOK(),p=ok?Notification.permission:'na';let tx,bt='';
if(p==='granted'){tx='Activadas: te avisamos de tus mensajes y del estado de tus anuncios.';bt=`<button class="btn b4" data-onclick="nfTest()">Enviar notificación de prueba</button>`}
else if(p==='denied')tx='Están bloqueadas en este dispositivo. Actívalas desde los ajustes del navegador o de la app instalada.';
else if(p==='default'){tx='Recibe avisos de tus mensajes y del estado de tus anuncios.';bt=`<button class="btn b3" data-onclick="nfEnable()">Activar notificaciones</button>`}
else{tx=isIOS()?'En iPhone las notificaciones funcionan al instalar la app: toca Compartir, elige «Añadir a pantalla de inicio» y ábrela desde el ícono.':'Este navegador no permite notificaciones. Instala la app para recibirlas.';bt=isSA()?'':`<button class="btn b4" data-onclick="pwaInstall()">Cómo instalar la app</button>`}
return `<div class="box nfbox" id="ps_nf"><b>${ic('bell',18)} Notificaciones</b><p>${tx}</p>${bt}</div>`}
function nfAskCheck(){if(!S.me||S.me.ob||S.me.blocked||!nfOK()||Notification.permission!=='default')return;
if(S.nfU!==S.me.id){S.nfU=S.me.id;S.nfT=Date.now();return}if(Date.now()-S.nfT<4000)return;
if(Date.now()<(+ST.get('cm_nfq',0)||0)||$('#nfask')||$('#ob')||$('#md')||$('#rqpush')||S.ovId||$('#ov').innerHTML.trim())return;
const b=document.createElement('div');b.id='nfask';b.className='nfb';
b.innerHTML=`<span class="nfi">${ic('bell',18)}</span><div><b>Activa las notificaciones</b><span>Entérate al instante de tus mensajes y del estado de tus anuncios.</span><div class="nfr"><button class="btn b3" data-onclick="nfEnable()">Activar</button><button class="btn b4" data-onclick="nfLater()">Ahora no</button></div></div>`;document.body.appendChild(b)}
/* --- push con servidor (opcional) --- */
const u8=k=>{const p='='.repeat((4-k.length%4)%4),b=atob((k+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
async function nfSub(){try{const k=pushKey();if(!k||!S.me)return;const r=await nfReg();if(!r||!r.pushManager)return;let s=await r.pushManager.getSubscription();if(s&&s.options&&s.options.applicationServerKey&&Array.from(new Uint8Array(s.options.applicationServerKey)).join()!==Array.from(u8(k)).join()){await s.unsubscribe();s=null}if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(k)});await DB.notifications.savePush(s.toJSON())}catch(e){}}
/* Al cerrar sesión: este dispositivo deja de recibir avisos de esa cuenta (se vuelve a suscribir al entrar otra) */
async function nfUnsub(){try{const r=await nfReg();const s=r&&r.pushManager&&await r.pushManager.getSubscription();if(!s)return;await DB.notifications.removePush(s.endpoint).catch(()=>{});await s.unsubscribe()}catch(e){}}
/* Llegó un push con la app abierta y a la vista: el service worker no muestra nada del sistema, lo entrega aquí para el aviso dentro de la app */
function nfPush(n){if(!n||!S.me||!n.data||String(n.data.to)!==S.me.id)return;if(n.data.dl||n.data.openBizMap)setTimeout(()=>egPulse(true),50);const a=nfMap({id:n.id,to:n.data.to,t:n.t,m:n.m,ts:n.ts,data:n.data});nfData([a]).catch(()=>{}).then(()=>{nfShow(a);nfBadge()})}
/* --- botón flotante de instalar --- */
addEventListener('beforeinstallprompt',e=>{e.preventDefault();_ip=e;pwaBtn();if($('#pwam'))pwaAsk();pwaAskCheck()});
addEventListener('appinstalled',()=>{ST.set('cm_inst',1);_ip=null;pwaFb=false;pwaBtn();const m=$('#pwam');if(m)m.remove();pwaNoteClose(0);toast('App Easify Go instalada')});
setTimeout(()=>{if(!_ip&&!isSA()&&!isIOS()&&/android|mobile/i.test(navigator.userAgent)){pwaFb=true;pwaBtn()}},3000);
function pwaBtn(){let b=$('#pwabtn');if(!b){b=document.createElement('button');b.id='pwabtn';b.type='button';b.setAttribute('aria-label','Instalar la app');b.innerHTML=ic('dl',18)+'<span>Instalar app</span>';b.onclick=pwaInstall;document.body.appendChild(b)}
const can=_ip||((isIOS()||pwaFb)&&!ST.get('cm_inst',0)&&!(isIOS()&&ST.get('cm_inst_no',0)>Date.now())),busy=document.body.classList.contains('auth')||(S.me&&S.tab==='chat')||$('#ov').innerHTML.trim()||$('#md')||$('#pwam')||$('#pwan');
b.classList.toggle('on',!!(!isSA()&&can&&!busy))}
async function pwaInstall(){const m=$('#md');if(m)m.remove();if(_ip){const p=_ip;_ip=null;p.prompt();try{const r=await p.userChoice;if(!r||r.outcome!=='accepted'){pwaFb=true;pwaLater()}}catch(e){pwaFb=true}pwaBtn();return}pwaHelp()}
function pwaHelp(){let o=$('#md');if(o)o.remove();o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o);o.onclick=e=>{if(e.target===o)o.remove()};
const st=isIOS()?['Abre Easify Go en <b>Safari</b>.','Toca el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba).','Elige <b>«Añadir a pantalla de inicio»</b> y confirma.','Abre Easify Go desde el ícono nuevo y activa las notificaciones.']:['Abre el menú del navegador (⋮).','Toca <b>«Instalar aplicación»</b> o <b>«Añadir a pantalla de inicio»</b>.','Abre Easify Go desde el ícono nuevo y activa las notificaciones.'];
o.innerHTML=`<div class="mdc"><h3 style="margin:0 0 6px">Instala Easify Go</h3><p style="color:var(--mut);font-size:13.5px;margin:0 0 10px">Úsala como app, sin ocupar espacio, y recibe avisos de tus mensajes.</p><ol class="pwas">${st.map(s=>`<li>${s}</li>`).join('')}</ol><button class="btn b3" data-onclick="this.closest('.md').remove()">Entendido</button><button class="btn b4" style="margin-top:8px" data-onclick="pwaDone()">Ya la tengo instalada</button></div>`}
/* --- invitación a instalar al entrar (solo celular o tablet) ---
   devKind() decide el dispositivo: primero por lo que declara el navegador y, si no lo dice (tabletas Android que piden «sitio de escritorio»),
   por pantalla táctil sin puntero fino. En PC no se muestra el modal; queda el botón flotante.
   «Ahora no» o cerrar la deja en pausa PWA_PAUSA_DIAS días; instalada o abierta como app, no vuelve a salir. */
const PWA_PAUSA_DIAS=7,_t0=Date.now();let _pa=false;
function devKind(){const ua=navigator.userAgent||'',d=navigator.userAgentData,mm=q=>!!(window.matchMedia&&matchMedia(q).matches);
if(/ipad/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return 'tablet';
if(/iphone|ipod/i.test(ua))return 'phone';
if(/android/i.test(ua))return /mobile/i.test(ua)?'phone':'tablet';
if(/tablet|playbook|silk|kindle/i.test(ua))return 'tablet';
if((d&&d.mobile)||/mobi|windows phone|iemobile|opera mini|blackberry/i.test(ua))return 'phone';
if(navigator.maxTouchPoints>0&&mm('(pointer:coarse)')&&!mm('(any-pointer:fine)'))return Math.min(screen.width,screen.height)<600?'phone':'tablet';
return 'desktop'}
/* Navegadores internos de otras apps (Facebook, Instagram, TikTok...): no pueden instalar, hay que abrir el enlace en el navegador del equipo */
const inApp=()=>/FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|TikTok|musical_ly|Snapchat|; wv\)/i.test(navigator.userAgent||'');
/* «Ya la tengo instalada»: en iPhone Safari no puede saber si la app ya está en la pantalla de inicio (cada una guarda sus datos aparte),
   así que se lo dice la persona y no se vuelve a ofrecer en este navegador. Dentro de la app instalada nunca se ofrece. */
if(isSA())ST.set('cm_inst',1);
function pwaDone(){ST.set('cm_inst',1);_ip=null;pwaFb=false;const a=$('#pwam');if(a)a.remove();const b=$('#md');if(b)b.remove();pwaNoteClose(0);pwaBtn();toast('Listo, no volveremos a ofrecerte instalarla')}
function pwaLater(){ST.set('cm_inst_no',Date.now()+PWA_PAUSA_DIAS*864e5)}
function pwaAskClose(later){const o=$('#pwam');if(o)o.remove();if(later)pwaLater();pwaBtn()}
function pwaAskGo(){const o=$('#pwam');if(o)o.remove();pwaInstall()}
function pwaCopy(){const u=rootUrl();(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('Enlace copiado'),()=>toast(u))}
function pwaAsk(){let o=$('#pwam');if(!o){o=document.createElement('div');o.id='pwam';o.className='md';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','pwamt');document.body.appendChild(o);o.onclick=e=>{if(e.target===o)pwaAskClose(1)};o.onkeydown=e=>{if(e.key==='Escape')pwaAskClose(1)}}
const k=devKind(),ios=isIOS(),eq=k==='tablet'?'esta tablet':'este celular',dn=k==='tablet'?'tu tablet':'tu celular';let body,btn;
if(inApp()){body=`<p>Estás viendo Easify Go dentro de otra aplicación, y desde aquí no se puede instalar. Ábrela en ${ios?'Safari':'Chrome'} y te lo ofrecemos de nuevo.</p>`;btn=`<button class="btn b3" data-onclick="pwaCopy()">Copiar el enlace</button><button class="btn b4" data-onclick="pwaAskClose(1)">Ahora no</button>`}
else if(_ip){body=`<p>Queda en la pantalla de inicio de ${dn}, abre a pantalla completa y te avisa cuando te escriben. No ocupa espacio como una app de tienda.</p>`;btn=`<button class="btn b3" id="pwago" data-onclick="pwaAskGo()">${ic('dl',18)} Instalar</button><button class="btn b4" data-onclick="pwaAskClose(1)">Ahora no</button>`}
else{const st=ios?[`Toca <b>Compartir</b> ${ic('share',16)} en la barra del navegador.`,'Elige <b>«Añadir a pantalla de inicio»</b>.','Toca <b>Añadir</b> y abre Easify Go desde el ícono nuevo.']:['Abre el menú del navegador <b>(⋮)</b>.','Toca <b>«Instalar aplicación»</b> o <b>«Añadir a pantalla de inicio»</b>.','Confirma y abre Easify Go desde el ícono nuevo.'];
body=`<p>Queda en la pantalla de inicio de ${dn} y abre a pantalla completa. En ${eq} se instala en tres pasos:</p><ol class="pwas">${st.map(s=>`<li>${s}</li>`).join('')}</ol>`;btn=`<button class="btn b3" id="pwago" data-onclick="pwaAskClose(1)">Entendido</button><button class="btn b4" data-onclick="pwaDone()">Ya la tengo instalada</button>`}
o.innerHTML=`<div class="mdc pwm"><button class="pwx" type="button" aria-label="Cerrar" data-onclick="pwaAskClose(1)">${ic('x',18)}</button><img class="pwi" src="${APP_BASE}icon-192.png" width="64" height="64" alt=""><h3 id="pwamt">Instala Easify Go en ${dn}</h3>${body}<div class="pwb">${btn}</div></div>`;
const f=o.querySelector('.btn');if(f)try{f.focus({preventScroll:true})}catch(e){}pwaBtn()}
/* Se revisa en cada latido hasta que se muestra una vez por visita. En Android se espera un momento a que el navegador ofrezca la instalación directa. */
/* --- en PC: aviso de instalación en la esquina inferior izquierda ---
   Sale cuando el navegador ofrece instalar (Chrome, Edge) o en Safari de Mac, que instala desde el menú Archivo.
   En navegadores de PC que no instalan apps web (Firefox) no se muestra nada. Comparte la pausa de PWA_PAUSA_DIAS con el modal. */
const macSafari=()=>{const ua=navigator.userAgent||'';return /Macintosh/.test(ua)&&/Safari\//.test(ua)&&!/Chrome|Chromium|Edg\/|OPR\/|Firefox/.test(ua)&&!(navigator.maxTouchPoints>1)};
function pwaNoteClose(later){const o=$('#pwan');if(o)o.remove();if(later)pwaLater();pwaBtn()}
function pwaNoteGo(){const o=$('#pwan');if(o)o.remove();pwaInstall()}
function pwaNote(){let o=$('#pwan');if(!o){o=document.createElement('aside');o.id='pwan';o.setAttribute('role','region');o.setAttribute('aria-label','Instalar Easify Go');document.body.appendChild(o);o.onkeydown=e=>{if(e.key==='Escape')pwaNoteClose(1)}}
const tx=_ip?'Ábrela desde el escritorio en su propia ventana y recibe avisos de tus mensajes.':'En Safari abre el menú <b>Archivo</b> y elige <b>«Añadir al Dock»</b>. Queda en su propia ventana.';
o.innerHTML=`<img class="pwi" src="${APP_BASE}icon-192.png" width="44" height="44" alt=""><div class="pwt"><b id="pwant">Instala Easify Go en tu computador</b><p>${tx}</p><div class="pwb">${_ip?`<button class="btn b3" data-onclick="pwaNoteGo()">${ic('dl',16)} Instalar</button><button class="btn b4" data-onclick="pwaNoteClose(1)">Ahora no</button>`:`<button class="btn b3" data-onclick="pwaNoteClose(1)">Entendido</button>`}</div></div><button class="pwx" type="button" aria-label="Cerrar" data-onclick="pwaNoteClose(1)">${ic('x',16)}</button>`;pwaBtn()}
function pwaAskCheck(){if(_pa)return;const k=devKind();if(isSA()||ST.get('cm_inst',0)||ST.get('cm_inst_no',0)>Date.now()){_pa=true;return}
if(k==='desktop'){if(Date.now()-_t0<1200||!(_ip||macSafari()))return;_pa=true;pwaNote();return}
if(Date.now()-_t0<1200||$('#md')||$('#ob')||$('#ov').innerHTML.trim())return;
if(!_ip&&!isIOS()&&!inApp()&&Date.now()-_t0<4000)return;
_pa=true;pwaAsk()}
/* --- arranque --- */
function nfTick(){pwaBtn();pwaAskCheck();egPulse(false);nfAskCheck();if(S.me&&nfOK()&&Notification.permission==='granted'&&pushKey()&&S.nfS!==S.me.id){S.nfS=S.me.id;nfSub()}}
setInterval(nfTick,2500);
/* --- versión: llega en el mismo latido app.pulse (R4); se ofrece actualizar sin perder la sesión --- */
const VER_PAUSA_H=24;
function verHide(){const o=$('#vern');if(o)o.remove()}
function verLater(v){ST.set('cm_ver_no',{v:String(v),t:Date.now()+VER_PAUSA_H*36e5});verHide()}
async function verNow(){const b=$('#vern .btn');if(b){b.disabled=true;b.textContent='Actualizando…'}
try{if(window.caches){const k=await caches.keys();await Promise.all(k.map(n=>caches.delete(n)))}}catch(e){}
try{const r=await navigator.serviceWorker.getRegistration();if(r)await r.update()}catch(e){}
location.reload()}
function verShow(j){let o=$('#vern');if(o&&o.dataset.v===j.v)return;if(o)o.remove();o=document.createElement('aside');o.id='vern';o.dataset.v=j.v;o.setAttribute('role','region');o.setAttribute('aria-label','Nueva versión de Easify Go');document.body.appendChild(o);o.onkeydown=e=>{if(e.key==='Escape')verLater(j.v)};
o.innerHTML=`<img class="pwi" src="${APP_BASE}icon-192.png" width="44" height="44" alt=""><div class="pwt"><b>Hay una versión nueva de Easify Go</b><p>${j.notas?esc(j.notas):'Actualiza para tener lo último. Tarda un segundo y no pierdes tu sesión.'}</p><div class="pwb"><button class="btn b3" data-onclick="verNow()">Actualizar</button><button class="btn b4" data-onclick="verLater('${esc(j.v)}')">Ahora no</button></div></div><button class="pwx" type="button" aria-label="Cerrar" data-onclick="verLater('${esc(j.v)}')">${ic('x',16)}</button>`}
function verCheck(force){return egPulse(!!force)}
const verWake=()=>{if(!document.hidden){S.nfAt=0;egPulse(true);nfTick()}};
addEventListener('pageshow',verWake);addEventListener('online',()=>egPulse(true));document.addEventListener('resume',verWake);
try{navigator.serviceWorker.getRegistration().then(g=>{if(g)g.addEventListener('updatefound',()=>egPulse(true))}).catch(()=>{})}catch(e){}
document.addEventListener('visibilitychange',verWake);

(function(){try{const sp=new URLSearchParams(location.search),e=sp.get('gerr'),ok=sp.get('gok');if(!e&&!ok)return;history.replaceState(null,'',location.pathname+location.hash);if(ok==='linked'){if(S.me){S.me.gl=true;S.tab='profile';if(S.role!=='admin')S.psec='ps_seg';render()}setTimeout(()=>toast('¡Cuenta de Google conectada!'),350);return}const M={cancel:S.me?'Cancelaste la conexión con Google':'Cancelaste el ingreso con Google',off:'El acceso con Google aún no está activado',blocked:'Tu cuenta está bloqueada. Contacta a un administrador.',state:'La verificación venció. Inténtalo de nuevo',net:'No pudimos conectar con Google. Inténtalo de nuevo',link:'Ese correo ya tiene una cuenta con contraseña. Ingresa con tu contraseña y conéctala con Google en Mi perfil › Seguridad.',taken:'Esa cuenta de Google ya está asociada a otro usuario.',link_exp:'La confirmación venció. Escribe tu contraseña e inténtalo de nuevo.'};if(e==='2fa'){tfAsk();return}if(S.me&&(e==='taken'||e==='link_exp'||e==='cancel')){S.tab='profile';if(S.role!=='admin')S.psec='ps_seg';render()}setTimeout(()=>toast(M[e]||'No se pudo verificar tu cuenta de Google',e==='cancel'?'':'err'),400)}catch(x){}})();
(function(){try{const q=new URLSearchParams(location.search).get('nf');if(q){const d=JSON.parse(q);history.replaceState(null,'',location.pathname+location.hash);setTimeout(()=>nfRoute(d),400)}}catch(e){}})();
nfTick();

/* =====================================================================
   SEGURIDAD Y FLUJO: Google, verificación en dos pasos, sesión vencida, sin conexión, cierre de ventanas
   ===================================================================== */
/* Conectar o desconectar Google desde Mi perfil › Seguridad confirmando la contraseña actual */
function glBox(pw){const u=S.me,on=!!(u.gl||u.g);
return `<div class="box" id="ps_gl"><b class="bt">${GL} Cuenta de Google</b><p class="tfs"><span class="chip ${on?'ok':'pend'}">${on?'Conectada':'No conectada'}</span><span>${on?'Ya puedes ingresar a Easify Go con Google'+(u.g?'.':' o con tu contraseña.'):'Conecta tu cuenta de Google para ingresar con un toque, además de tu contraseña.'}</span></p>${on?(u.g?'<small class="fnote">Si quieres desconectar Google, primero crea una contraseña arriba.</small>':`<label>TU CONTRASEÑA</label>${pw('gl_p','Confirma con tu contraseña')}<button class="btn b4" style="margin-top:14px" data-onclick="glUnlink()">Desconectar cuenta de Google</button>`):(Store.google?`<label>TU CONTRASEÑA</label>${pw('gl_p','Confirma con tu contraseña')}<button class="btn b3" style="margin-top:14px" data-onclick="glLink()">${GL} Conectar mi cuenta de Google</button>`:'<small class="fnote">El acceso con Google no está activado en este servidor.</small>')}</div>`}
function glLink(){const p=($('#gl_p')&&$('#gl_p').value)||'';if(!p)return toast('Escribe tu contraseña para confirmar');return busy(async()=>{const r=await DB.auth.startGoogleLink(p);location.href=(r&&r.url)||(APP_BASE+'google.php?mode=link')})}
function glUnlink(){const p=($('#gl_p')&&$('#gl_p').value)||'';if(!p)return toast('Escribe tu contraseña para confirmar');if(!confirm('¿Desconectar tu cuenta de Google? Seguirás ingresando con tu correo o usuario y tu contraseña.'))return;return busy(async()=>{await DB.auth.unlinkGoogle(p);S.me.gl=false;toast('Cuenta de Google desconectada');render()})}
/* Verificación en dos pasos (2FA): opcional y siempre desactivada al crear la cuenta; se activa, regenera códigos o se quita confirmando la contraseña */
function tfBox(pw){const u=S.me,left=typeof u.tfc==='number'?u.tfc:0;
return `<div class="box" id="ps_tf"><b class="bt">${ic('shield',16)} Verificación en dos pasos</b><p class="tfs"><span class="chip ${u.tf?'ok':'pend'}">${u.tf?'Activa':'Desactivada'}</span><span>${u.tf?'Al ingresar te pedimos un código de tu app de autenticación.':'Suma un código de tu teléfono al ingresar: aunque alguien sepa tu contraseña, no podrá entrar a tu cuenta.'}</span></p>${u.tf?`<div class="tfbk"><span>Códigos de respaldo disponibles</span><b class="${left<=2?'low':''}">${left} de 8</b></div>${left===0?'<small class="fnote bad">No te quedan códigos de respaldo. Genera unos nuevos por si un día no tienes tu teléfono.</small>':''}`:''}${u.g?'<small class="fnote">Primero crea una contraseña (arriba) para poder activarla.</small>':`<label>TU CONTRASEÑA</label>${pw('tf_p','Confirma con tu contraseña')}${u.tf?`<button class="btn b3" style="margin-top:14px" data-onclick="tfRegen()">Generar nuevos códigos de respaldo</button><button class="btn b4" style="margin-top:8px" data-onclick="tfOff()">Desactivar la verificación</button>`:`<button class="btn b3" style="margin-top:14px" data-onclick="tfOn()">Activar verificación en dos pasos</button>`}`}</div>`}
function tfOn(){const p=$('#tf_p').value;if(!p)return toast('Escribe tu contraseña para confirmar');return busy(async()=>{tfSetupMd(await DB.auth.twofaSetup(p))})}
function tfSetupMd(r){const key=r.secret.replace(/(.{4})/g,'$1 ').trim();const o=accMd(`<span class="acic">${ic('shield',26)}</span><h3>Conecta tu app de autenticación</h3><p>Usa Google Authenticator, Microsoft Authenticator, Authy o la que prefieras.</p>${r.qr?`<div class="tfqrw"><img class="tfqr" src="${esc(r.qr)}" width="176" height="176" alt="Código QR para la app de autenticación"><small>Escanea este código QR desde la app</small></div>`:''}<ol class="tfl"><li>${r.qr?'Si no puedes escanear el QR, ingresa esta clave manual (basada en tiempo):':'En la app elige «Añadir cuenta» › «Ingresar clave de configuración»:'}<div class="tfk"><code>${esc(key)}</code><button type="button" class="btn b4" data-onclick="tfCopy('${esc(r.secret)}','Clave copiada')">Copiar</button></div><a class="lnk" href="${esc(r.uri)}">Abrirla directamente en este dispositivo</a></li><li>Escribe aquí el código de 6 dígitos que muestra la app:</li></ol><input class="in" id="tf_c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" style="letter-spacing:6px;text-align:center;font-size:20px" data-onkeydown="if(event.key==='Enter')tfConfirm()"><div class="row2"><button class="btn b4" data-onclick="$('#md').remove()">Cancelar</button><button class="btn b3" data-onclick="tfConfirm()">Activar</button></div>`);o.onclick=null;o.dataset.lock=1}
function tfCopy(s,ok){const no=()=>toast('No se pudo copiar. Anótala a mano.');if(!navigator.clipboard)return no();navigator.clipboard.writeText(s).then(()=>toast(ok||'Copiado'),no)}
function tfConfirm(){const c=($('#tf_c').value||'').replace(/\D/g,'');if(c.length!==6)return toast('Escribe el código de 6 dígitos');return busy(async()=>{const r=await DB.auth.twofaEnable(c);S.me.tf=true;S.me.tfc=(r&&typeof r.left==='number')?r.left:((r&&r.codes&&r.codes.length)||8);render();tfCodesMd(r.codes,0)})}
function tfRegen(){const p=($('#tf_p')&&$('#tf_p').value)||'';if(!p)return toast('Escribe tu contraseña para confirmar');if(!confirm('¿Generar 8 códigos de respaldo nuevos? Los códigos anteriores dejarán de funcionar.'))return;return busy(async()=>{const r=await DB.auth.twofaBackupCodes(p);S.me.tfc=(r&&typeof r.left==='number')?r.left:((r&&r.codes&&r.codes.length)||8);render();tfCodesMd(r.codes,1)})}
function tfCodesMd(codes,regen){const o=accMd(`<span class="acic">${ic('check',26)}</span><h3>${regen?'Tus nuevos códigos de respaldo':'Guarda tus códigos de respaldo'}</h3><p>${regen?'Los códigos anteriores quedaron anulados. ':'La verificación en dos pasos quedó activa. '}Si un día no tienes tu teléfono, cada código te deja ingresar una sola vez. No volveremos a mostrarlos.</p><div class="tfc">${codes.map(c=>`<span>${esc(c)}</span>`).join('')}</div><div class="row2"><button class="btn b4" data-onclick="tfCopy('${codes.map(esc).join(' ')}','Códigos copiados')">Copiar todos</button><button class="btn b3" data-onclick="$('#md').remove()">Ya los guardé</button></div>`);o.onclick=null;o.dataset.lock=1}
function tfOff(){const p=$('#tf_p').value;if(!p)return toast('Escribe tu contraseña para confirmar');if(!confirm('¿Desactivar la verificación en dos pasos? Tu cuenta quedará protegida solo con la contraseña.'))return;return busy(async()=>{await DB.auth.twofaDisable(p);S.me.tf=false;S.me.tfc=0;toast('Verificación en dos pasos desactivada');render()})}

/* Sesiones activas: muestra los dispositivos donde la cuenta está abierta y permite cerrar las demás sesiones */
function sessInner(){const list=S.sess;if(!Array.isArray(list))return '<small class="fnote">Consultando dispositivos conectados…</small>';
if(!list.length)return '<small class="fnote">No encontramos sesiones activas.</small>';
const oth=list.filter(s=>!s.current);
return `<div class="sesl">${list.map(s=>{const mob=/iPhone|Android|iPad/i.test(s.device||'');return `<div class="sesr"><span class="sesi">${ic(mob?'phone':'laptop',18)}</span><div class="sesm"><b>${esc(s.device||'Navegador')}${s.current?' <span class="chip ok">Este dispositivo</span>':''}</b><small>${s.current?'Activo ahora':'Última actividad '+(ageT(s.lastTs)||'reciente')}${s.ip?' · IP '+esc(s.ip):''}</small></div>${s.current?'':`<button type="button" class="btn b4 sesx" data-onclick="sessOne(${s.id})">Cerrar</button>`}</div>`}).join('')}</div>${oth.length?`<button class="btn b4" style="margin-top:12px" data-onclick="sessAll()">${ic('out',16)} Cerrar sesión en otros dispositivos (${oth.length})</button>`:'<small class="fnote" style="margin-top:8px">Solo tienes sesión iniciada en este dispositivo.</small>'}`}
function sessBox(){setTimeout(()=>sessLoad(0),0);return `<div class="box" id="ps_ses"><div class="sesh"><b class="bt" style="margin:0">${ic('laptop',16)} Sesiones activas</b><button type="button" class="lnk" style="margin:0;font-size:12.5px" data-onclick="sessLoad(1)">Actualizar</button></div><p style="font-size:13.5px;color:var(--mut);margin:6px 0 10px;line-height:1.45">Dispositivos donde tu cuenta está abierta actualmente.</p><div id="ps_ses_in">${sessInner()}</div></div>`}
function sessLoad(force){if(!S.me||S.sessBusy||(!force&&S.sessAt&&Date.now()-S.sessAt<15000&&Array.isArray(S.sess)))return;S.sessBusy=1;DB.auth.sessions().then(r=>{S.sess=Array.isArray(r)?r:[];S.sessAt=Date.now();const e=$('#ps_ses_in');if(e)e.innerHTML=sessInner()}).catch(()=>{const e=$('#ps_ses_in');if(e&&!Array.isArray(S.sess))e.innerHTML='<small class="fnote">No pudimos consultar las sesiones. Toca Actualizar.</small>'}).finally(()=>{S.sessBusy=0})}
function sessOne(id){return busy(async()=>{await DB.auth.revokeSession(id);if(Array.isArray(S.sess))S.sess=S.sess.filter(s=>s.id!==id);const e=$('#ps_ses_in');if(e)e.innerHTML=sessInner();toast('Sesión cerrada en ese dispositivo')})}
function sessAll(){const n=Array.isArray(S.sess)?S.sess.filter(s=>!s.current).length:0;if(!confirm('¿Cerrar la sesión en '+(n>1?'los demás '+n+' dispositivos':'el otro dispositivo')+'? Este dispositivo seguirá conectado.'))return;return busy(async()=>{const r=await DB.auth.revokeOtherSessions();if(Array.isArray(S.sess))S.sess=S.sess.filter(s=>s.current);const e=$('#ps_ses_in');if(e)e.innerHTML=sessInner();const c=(r&&r.closed)||n;toast(c?'Se cerró la sesión en '+(c===1?'1 dispositivo':c+' dispositivos'):'No había otros dispositivos conectados')})}

/* La sesión se cerró en el servidor (venció, cambió la contraseña en otro dispositivo o bloquearon la cuenta):
   se vuelve al ingreso con un aviso claro y se recuerda la sección donde estaba la persona. */
let _lost=0;
DB.onAuthLost=function(){if(!S.me||_lost)return;_lost=1;const t=S.tab;(async()=>{try{const m=$('#md');if(m)m.remove();await out()}catch(e){}_lost=0;if(S.me)return;S.pendTab=(t&&t!=='admin'&&t!=='home')?t:null;S.guest=false;S.auth='in';render();toast('Tu sesión se cerró. Ingresa de nuevo para continuar.','err')})()};

/* Sin conexión: franja fija mientras dure, y aviso al volver */
function netBar(){let b=$('#netb');if(navigator.onLine){if(b){b.remove();toast('Conexión recuperada')}return}if(b)return;b=document.createElement('div');b.id='netb';b.setAttribute('role','status');b.innerHTML=ic('ban',15)+'<span>Sin conexión. Los cambios no se guardarán hasta que vuelva internet.</span>';document.body.appendChild(b)}
addEventListener('offline',netBar);addEventListener('online',netBar);if(navigator.onLine===false)netBar();

/* Las ventanas se cierran con Escape o tocando fuera del panel */
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')ov(1)});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||$('#lb')||$('#ob')||$('#pwam'))return;if($('#phe')){$('#phex1').click();return}if($('#avc')){$('#avcx').click();return}if($('#imgq')){imgNo();return}if($('#chmenu')){chMenuClose();return}const md=$('#md');if(md){if(!md.dataset.lock)md.remove();return}if(S.tab==='chat'&&S.chSel){chSelExit();return}if($('#ov').firstChild){ov();return}escBack(e)});
/* Esc en el computador: sale de donde estés, una pantalla a la vez (conversación abierta, sección de Mi perfil, edición de anuncio, pestaña → inicio). */
function escBack(e){if(!S.me&&!S.guest)return;if(S.cvs){cvsClose();return}const a=document.activeElement,tg=a&&a.tagName;
if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg)&&a.id!=='ci'){a.blur();return}   /* en un campo de formulario, el primer Esc solo lo suelta (no pierdes lo escrito) */
if(S.tab==='chat'&&S.th){if(S.chStOnly){S.chStOnly=0;render();return}chResetCtx();S.th=null;render();return}
if(S.tab==='profile'&&S.role!=='admin'&&S.psec){pSec(null);return}
if(S.tab==='pub'&&S.edit){go('profile');return}
const h=(S.me&&S.role==='admin')?'admin':'home';if(S.tab&&S.tab!==h)go(h)}

/* ---- Retroceder deslizando desde el borde izquierdo (gesto nativo tradicional de iPhone / iOS) ----
   Permite arrastrar la vista activa con el dedo desde el margen izquierdo de la pantalla (con sombra, vista de abajo
   y retorno elástico si se suelta antes) en: visor de fotos, detalle de anuncio / perfil de vendedor / publicidad,
   conversación abierta del chat (en celular), subsección o edición en Mi perfil / Publicar, pasos de ingreso / registro
   y para volver al inicio desde otra pestaña. */
(function(){
  const EDGE=28;
  let g=null;

  function resolveBackTarget(){
    if(window.innerWidth>=900)return null;
    if($('#avc')||$('#ob'))return null;
    if($('#chmenu'))return {el:$('#chmn')||$('#chmenu'),back:()=>chMenuClose()};
    if($('#imgq'))return {el:$('#imgq .mdc')||$('#imgq'),back:()=>imgNo()};
    if($('#pwam'))return {el:$('#pwam .mdc')||$('#pwam'),back:()=>pwaAskClose(1)};
    const md=$('#md');
    if(md){
      if(md.dataset.lock)return null;
      return {el:md.querySelector('.mdc')||md,back:()=>md.remove()};
    }
    if($('#lb'))return {el:$('#lb'),back:()=>lbClose()};
    const sh=$('#ov .sheet');
    if(sh)return {el:sh,back:()=>ov()};
    if(!S.me&&!S.guest){
      const ar=$('.au .ar');
      if(S.auth==='forgot')return {el:ar,back:()=>{if(S.fg&&S.fg.step===2){S.fg.step=1;render()}else fgClose()}};
      if(S.auth==='tf')return {el:ar,back:()=>{S.auth='in';render()}};
      if(S.auth==='reg'&&S.geo)return {el:ar,back:()=>{S.geo=null;render()}};
      if(S.auth==='reg')return {el:ar,back:()=>{S.auth='in';render()}};
      return null;
    }
    if(S.tab==='chat'&&S.th&&window.innerWidth<700){
      const cv=$('.chat.open .cv');
      if(cv){
        if(S.chSel)return {el:cv,back:()=>chSelExit()};
        if(S.chStOnly)return {el:cv,back:()=>{S.chStOnly=0;render()}};
        return {el:cv,back:()=>{chResetCtx();S.th=null;render()},under:'.chat.open .cl'};
      }
    }
    if(S.tab==='profile'&&S.role!=='admin'&&S.psec){
      return {el:$('#m .wrap'),back:()=>pSec(null)};
    }
    if(S.tab==='pub'&&S.edit){
      return {el:$('#m .wrap'),back:()=>go('profile')};
    }
    const homeTab=(S.me&&S.role==='admin')?'admin':'home';
    if(S.tab&&S.tab!==homeTab){
      return {el:$('#m .wrap'),back:()=>go(homeTab)};
    }
    return null;
  }

  function ensurePill(){
    let p=$('#iosbk');
    if(!p){
      p=document.createElement('div');
      p.id='iosbk';
      p.setAttribute('aria-hidden','true');
      p.innerHTML=ic('back',20);
      document.body.appendChild(p);
    }
    return p;
  }

  function cleanup(el,underEl,pill){
    if(el){
      el.style.transition='';
      el.style.transform='';
      el.classList.remove('ios-dragging');
    }
    if(underEl){
      underEl.classList.remove('ios-under');
      underEl.style.transition='';
      underEl.style.transform='';
      underEl.style.opacity='';
    }
    if(pill){
      pill.classList.remove('on','ready');
      pill.style.transform='';
      pill.style.opacity='';
    }
  }

  document.addEventListener('touchstart',e=>{
    if(e.touches.length!==1)return;
    const t=e.touches[0];
    if(t.clientX>EDGE)return;
    if(e.target.closest&&e.target.closest('input[type="range"]'))return;
    const tgt=resolveBackTarget();
    if(!tgt||!tgt.el)return;
    const underEl=tgt.under?$(tgt.under):null;
    g={
      el:tgt.el,
      back:tgt.back,
      underEl,
      x0:t.clientX,
      y0:t.clientY,
      lastX:t.clientX,
      lastT:Date.now(),
      vx:0,
      dx:0,
      active:0,
      canceled:0,
      pill:ensurePill()
    };
  },{passive:true});

  document.addEventListener('touchmove',e=>{
    if(!g||g.canceled||e.touches.length!==1)return;
    const t=e.touches[0],dx=t.clientX-g.x0,dy=t.clientY-g.y0;
    if(!g.active){
      if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){g.canceled=1;return}
      if(dx<10)return;
      g.active=1;
      const ae=document.activeElement;
      if(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'))try{ae.blur()}catch(_){}
      g.el.classList.add('ios-dragging');
      g.el.style.transition='none';
      if(g.underEl){
        g.underEl.classList.add('ios-under');
        g.underEl.style.transition='none';
      }
      g.pill.classList.add('on');
    }
    if(e.cancelable)e.preventDefault();
    const now=Date.now(),dt=Math.max(1,now-g.lastT);
    g.vx=(t.clientX-g.lastX)/dt;
    g.lastX=t.clientX;
    g.lastT=now;
    const vw=Math.max(320,window.innerWidth),pull=Math.max(0,Math.min(vw,dx));
    g.dx=pull;
    const prog=Math.min(1,pull/vw);
    g.el.style.transform=`translate3d(${pull}px,0,0)`;
    if(g.underEl){
      const shift=Math.round(-28*(1-prog));
      g.underEl.style.transform=`translate3d(${shift}px,0,0)`;
      g.underEl.style.opacity=String((0.65+0.35*prog).toFixed(3));
    }
    const px=Math.min(64,Math.round(pull*0.42)),ready=pull>vw*0.32||g.vx>0.55;
    g.pill.style.transform=`translate3d(${px}px,-50%,0) scale(${(0.82+Math.min(0.24,pull/360)).toFixed(2)})`;
    g.pill.style.opacity=String(Math.min(1,pull/56).toFixed(2));
    g.pill.classList.toggle('ready',ready);
  },{passive:false});

  function finishSwipe(){
    if(!g)return;
    const cur=g;g=null;
    if(!cur.active){cleanup(null,null,cur.pill);return}
    const vw=Math.max(320,window.innerWidth);
    const commit=cur.dx>Math.min(125,vw*0.32)||(cur.dx>42&&cur.vx>0.48);
    if(commit){
      try{if(navigator.vibrate)navigator.vibrate(8)}catch(_){}
      cur.el.style.transition='transform .2s cubic-bezier(.2,.85,.3,1)';
      cur.el.style.transform=`translate3d(${vw}px,0,0)`;
      if(cur.underEl){
        cur.underEl.style.transition='transform .2s cubic-bezier(.2,.85,.3,1),opacity .2s ease';
        cur.underEl.style.transform='translate3d(0,0,0)';
        cur.underEl.style.opacity='1';
      }
      if(cur.pill){cur.pill.style.opacity='0'}
      setTimeout(()=>{
        cleanup(cur.el,cur.underEl,cur.pill);
        cur.back();
      },190);
    }else{
      cur.el.style.transition='transform .22s cubic-bezier(.2,.85,.3,1)';
      cur.el.style.transform='translate3d(0,0,0)';
      if(cur.underEl){
        cur.underEl.style.transition='transform .22s cubic-bezier(.2,.85,.3,1),opacity .22s ease';
        cur.underEl.style.transform='translate3d(-28px,0,0)';
        cur.underEl.style.opacity='.65';
      }
      if(cur.pill){cur.pill.style.opacity='0'}
      setTimeout(()=>cleanup(cur.el,cur.underEl,cur.pill),225);
    }
  }

  document.addEventListener('touchend',finishSwipe);
  document.addEventListener('touchcancel',()=>{
    if(!g)return;
    const cur=g;g=null;
    cleanup(cur.el,cur.underEl,cur.pill);
  });
})();

/* Teclado en el celular: en iPhone el navegador desplaza o achica la página y el chat "desaparece".
 * Mientras se escribe, la app se ajusta al área realmente visible: arriba el nombre, abajo el campo de mensaje. */
(function(){const vv=window.visualViewport;if(!vv)return;const de=document.documentElement;let H0=Math.max(innerHeight,vv.height),on=0,iv=0,lh=0;
const typing=()=>{const a=document.activeElement;return !!(a&&(a.tagName==='TEXTAREA'||(a.tagName==='INPUT'&&!/^(file|checkbox|radio|range|button|submit)$/.test(a.type))))};
function fit(){
if(!typing()){if(on){on=0;lh=0;clearInterval(iv);de.classList.remove('vvf','kbd','pan');de.style.removeProperty('--vvh');de.style.removeProperty('--vvt');window.scrollTo(0,0)}H0=Math.max(innerHeight,vv.height);return}
if(!on){on=1;H0=Math.max(H0,innerHeight);de.classList.add('vvf');iv=setInterval(fit,200)}
const h=Math.round(vv.height),t=Math.round(vv.offsetTop);
de.style.setProperty('--vvh',h+'px');de.style.setProperty('--vvt',t+'px');
de.classList.toggle('pan',t>1);de.classList.toggle('kbd',h<H0-80);
if(h!==lh){lh=h;const ms=document.getElementById('msgs');if(ms)ms.scrollTop=ms.scrollHeight}}
vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);
addEventListener('focusin',()=>{fit();setTimeout(fit,120);setTimeout(fit,400)});addEventListener('focusout',()=>setTimeout(fit,150))})();

/* Foto de perfil: se puede mover y acercar antes de guardar, y se guarda en alta calidad (hasta 720 px, sin agrandar fotos pequeñas). */
function avCrop(f,done,opt){opt=opt||{};const RT=opt.ratio||1;
if(!f)return;const url=URL.createObjectURL(f);let im=new Image();
im.onerror=()=>{URL.revokeObjectURL(url);toast('No se pudo leer la imagen')};
im.onload=()=>{const old=$('#avc');if(old)old.remove();
const o=document.createElement('div');o.id='avc';
o.innerHTML=`<div class="avcb"><h3>${opt.title||'Ajusta tu foto'}</h3><p>${opt.desc||'Arrastra la foto para moverla y usa el control para acercar.'}</p><div class="avcv${RT!==1?' w':''}" id="avcv"><img id="avci" alt="" draggable="false"><i class="avcm"></i></div><input type="range" id="avcz" min="1" max="4" step="0.01" value="1" aria-label="Acercar"><div class="phet" style="margin-top:12px"><button type="button" class="btn b4" id="avrl">Girar ⟲</button><button type="button" class="btn b4" id="avrr">Girar ⟳</button>${RT!==1?'<button type="button" class="btn b4" id="avrs">Restablecer</button>':''}</div><div class="avcr"><button type="button" class="btn b4" id="avcx">Cancelar</button><button type="button" class="btn b3" id="avcs">${opt.save||'Guardar foto'}</button></div></div>`;
document.body.appendChild(o);
const v=$('#avcv'),g=$('#avci'),z=$('#avcz'),V=v.clientWidth,VH=v.clientHeight||V/RT;let W=im.naturalWidth,H=im.naturalHeight,s0=Math.max(V/W,VH/H);
let zm=1,x=(V-W*s0)/2,y=(VH-H*s0)/2,d0=0,rs0=0;const P=new Map();
g.src=url;g.style.width=W+'px';g.style.height=H+'px';
const draw=()=>{const s=s0*zm;x=Math.min(0,Math.max(V-W*s,x));y=Math.min(0,Math.max(VH-H*s,y));g.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'};
const setZ=(nz,cx,cy)=>{nz=Math.min(4,Math.max(1,nz));const s=s0*zm,n=s0*nz;x=cx-(cx-x)*n/s;y=cy-(cy-y)*n/s;zm=nz;z.value=nz;draw()};
draw();
const rotAv=a=>{const c=document.createElement('canvas');c.width=H;c.height=W;const k=c.getContext('2d');k.translate(c.width/2,c.height/2);k.rotate(a*Math.PI/180);k.drawImage(im,-W/2,-H/2);c.toBlob(b=>{const u2=URL.createObjectURL(b),n=new Image();n.onload=()=>{im=n;W=n.naturalWidth;H=n.naturalHeight;s0=Math.max(V/W,VH/H);zm=1;z.value=1;x=(V-W*s0)/2;y=(VH-H*s0)/2;g.src=u2;g.style.width=W+'px';g.style.height=H+'px';draw()};n.src=u2},'image/png')};
$('#avrl').onclick=()=>rotAv(-90);$('#avrr').onclick=()=>rotAv(90);const rsb=$('#avrs');if(rsb)rsb.onclick=()=>{zm=1;z.value=1;x=(V-W*s0)/2;y=(VH-H*s0)/2;draw()};
z.oninput=()=>setZ(+z.value,V/2,VH/2);
v.onpointerdown=e=>{try{v.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,[e.clientX,e.clientY]);d0=0;rs0=1};
v.onpointermove=e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);
if(P.size===1){const p=P.get(e.pointerId);if(rs0){rs0=0;v._p=p;return}const q=v._p||p;x+=p[0]-q[0];y+=p[1]-q[1];v._p=p;draw()}
else{const a=Array.from(P.values()),d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(d0){const r=v.getBoundingClientRect();setZ(zm*d/d0,(a[0][0]+a[1][0])/2-r.left,(a[0][1]+a[1][1])/2-r.top)}d0=d}};
v.onpointerup=v.onpointercancel=e=>{P.delete(e.pointerId);d0=0;rs0=1};
v.onwheel=e=>{e.preventDefault();const r=v.getBoundingClientRect();setZ(zm*(e.deltaY<0?1.1:1/1.1),e.clientX-r.left,e.clientY-r.top)};
const close=()=>{o.remove();URL.revokeObjectURL(url)};
$('#avcx').onclick=close;
$('#avcs').onclick=()=>{const s=s0*zm,sz=V/s,szh=VH/s,ow=RT===1?Math.max(640,Math.min(1024,Math.round(sz))):Math.max(600,Math.min(opt.max||2000,Math.round(sz))),oh=RT===1?ow:Math.round(ow/RT),c=document.createElement('canvas');c.width=ow;c.height=oh;const k=c.getContext('2d');k.fillStyle='#fff';k.fillRect(0,0,ow,oh);k.imageSmoothingEnabled=true;k.imageSmoothingQuality='high';k.drawImage(im,-x/s,-y/s,sz,szh,0,0,ow,oh);const d=c.toDataURL('image/jpeg',.92);close();done(d)}};
im.src=url}
/* ---------- Seguir vendedores y empresas ---------- */
function fwBox(id){const w=FW[id];if(!w)return '';const n=w.n||0;return `<div class="fwr"><button type="button" class="fwb${w.f?' on':''}" aria-pressed="${w.f?'true':'false'}" data-onclick="fwTog('${id}')">${ic(w.f?'check':'plus',16)} ${w.f?'Siguiendo':'Seguir'}</button>${w.f?`<button type="button" class="fwb bl${w.a==='none'?' mute':''}" title="Elegir qué avisos recibir" aria-label="Elegir qué avisos recibir" data-onclick="fwOpts('${id}')">${ic('bell',16)}</button>`:''}<small>${n.toLocaleString('es-CO')} seguidor${n===1?'':'es'}</small></div>`}
function pfStats(id,r,ls){const w=FW[id],n=w?(w.n||0):0;return `<div class="pfs"><div><b data-fwc="${id}">${n.toLocaleString('es-CO')}</b><span>seguidores</span></div><div><b>${ls.length}</b><span>anuncios</span></div><div><b>${r.n?r.a.toFixed(1).replace('.',',')+' ★':'-'}</b><span>calificación</span></div></div>`}
function pfRow(id){const w=FW[id]||{f:false,a:'all'},f=!!w.f;return `<div class="pfa"><button type="button" class="pfb" aria-pressed="${f}" data-onclick="fwTog('${id}')">${ic(f?'check':'plus',18)}${f?'Siguiendo':'Seguir'}</button>${f?`<button type="button" class="pfi on" title="Elegir qué avisos recibir" aria-label="Elegir qué avisos recibir" data-onclick="fwOpts('${id}')">${ic(w.a==='none'?'bellOff':'bell',22)}</button>`:''}<button type="button" class="pfi" title="Enviar mensaje" aria-label="Enviar mensaje" data-onclick="openChatUser('${id}')">${ic('chat',22)}</button></div>`}
function pvTab(id,t){S.pvt=t;fwRe(id)}
function fwRe(id){fwPaint(id);if(S.pvId!==id||!$('#ov').firstChild)return;const sh=$('#ov .sheet'),y=sh?sh.scrollTop:0;pvR(id);const s2=$('#ov .sheet');if(s2)s2.scrollTop=y}
function fwTog(id){if(!S.me)return needAcc();const w=FW[id]||{f:false};return busy(async()=>{const r=await DB.follows.toggle(id,!w.f);FW[id]=r;FWL=null;const u=U.find(x=>x.id===id);toast(r.f?'Ahora sigues a '+((u&&u.name)||'esta cuenta'):'Dejaste de seguir');fwRe(id);if(r.f&&!('Notification' in window&&Notification.permission==='granted'))setTimeout(()=>toast('Activa las notificaciones en Mi perfil para recibir sus avisos'),1800)})}
function fwOpts(id,from){const w=FW[id]||(FWL||[]).find(x=>x.id===id)&&{a:(FWL.find(x=>x.id===id)||{}).a};const cur=(w&&w.a)||'all';let o=$('#md');if(!o){o=document.createElement('div');o.id='md';o.className='md';document.body.appendChild(o)}
const op=[['all','Todo lo nuevo','Publicaciones nuevas y ofertas'],['offers','Solo ofertas','Cuando pone un descuento'],['none','Silenciar','Sigues a la cuenta, sin avisos']];
o.innerHTML=`<div class="mdc"><h3>Avisos de esta cuenta</h3><div class="rsn fwo">${op.map(x=>`<button type="button" class="${x[0]===cur?'on':''}" data-onclick="fwSet('${id}','${x[0]}')"><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}</div><div class="row2"><button class="btn b4" data-onclick="$('#md').remove()">Cerrar</button><button class="btn b4" data-onclick="$('#md').remove();fwTog('${id}')">Dejar de seguir</button></div></div>`}
function fwSet(id,a){return busy(async()=>{const r=await DB.follows.alerts(id,a);FW[id]=r;if(FWL){const x=FWL.find(y=>y.id===id);if(x)x.a=r.a}const m=$('#md');if(m)m.remove();toast(a==='none'?'Avisos silenciados':a==='offers'?'Solo recibirás ofertas':'Recibirás todo lo nuevo');fwRe(id);if(S.tab==='profile'&&S.psec==='ps_fol')render()})}
function folBox(){if(FWL===null&&!folBox.l){folBox.l=1;DB.follows.mine().then(r=>{FWL=r.map(x=>Object.assign(x,{id:String(x.id)}));folBox.l=0;if(S.tab==='profile'&&S.psec==='ps_fol')render()}).catch(()=>{folBox.l=0;FWL=[];if(S.tab==='profile'&&S.psec==='ps_fol')render()})}
const l=FWL;return `<h2 style="margin:6px 0 4px">Siguiendo${l?' ('+l.length+')':''}</h2><p style="margin:0 0 12px;color:var(--mut);font-size:14px">Recibes un aviso cuando estas cuentas publican algo nuevo o ponen una oferta.</p>${l===null?'<div class="box" style="text-align:center;color:var(--mut)">Cargando…</div>':l.length?l.map(x=>`<div class="fwi"><button type="button" class="fwp" data-onclick="pv('${x.id}')">${avh(x,44)}<span><b>${esc(x.name)}</b><small>${x.tp==='empresa'?'Empresa · ':''}${x.n} anuncio${x.n===1?'':'s'}${x.a==='offers'?' · solo ofertas':x.a==='none'?' · silenciado':''}</small></span></button><button type="button" class="hb" title="Avisos" aria-label="Elegir qué avisos recibir" data-onclick="fwOpts('${x.id}')">${ic('bell',18)}</button></div>`).join(''):'<div class="box" style="text-align:center;color:var(--mut)">Aún no sigues a nadie. Busca una empresa o vendedor y toca «Seguir» en su perfil.</div>'}`}
function pplGo(){const q=(S.q||'').trim(),on=S.tab==='home'&&(S.sec==='all'||S.sec==='emp')&&q.length>=2&&window.DB&&DB.people;if(!on){if(PPL.q||PPL.items.length){PPL={q:'',items:[]};clearTimeout(pplGo.t)}return}
if(q===PPL.q)return;PPL={q,items:[]};clearTimeout(pplGo.t);pplGo.t=setTimeout(()=>{DB.people.search(q).then(r=>{if(PPL.q!==q)return;PPL.items=r.map(x=>Object.assign(x,{id:String(x.id)}));PPL.items.forEach(x=>{if(!FW[x.id])FW[x.id]={f:!!x.f,n:x.fc||0,a:'all'}});PPL.d=1;hl()}).catch(()=>{if(PPL.q===q){PPL.d=1;hl()}})},300)}
function pplOn(){const q=(S.q||'').trim();return S.tab==='home'&&(S.sec==='all'||S.sec==='emp')&&q.length>=2&&!!window.DB&&!!DB.people}
function pplTab(t){PTAB=t;hl()}
function pplTabs(){return `<div class="ptabs" role="tablist" aria-label="Qué buscar"><button type="button" role="tab" aria-selected="${PTAB==='ads'}" class="${PTAB==='ads'?'on':''}" data-onclick="pplTab('ads')">Anuncios</button><button type="button" role="tab" aria-selected="${PTAB==='ppl'}" class="${PTAB==='ppl'?'on':''}" data-onclick="pplTab('ppl')">Vendedores y empresas</button></div>`}
function pplList(){const q=(S.q||'').trim();if(PPL.q!==q||!PPL.d)return '<div class="nofd"><b>Buscando…</b><span>Estamos consultando vendedores y empresas.</span></div>';
if(!PPL.items.length)return `<div class="nofd"><b>No se encontraron vendedores ni empresas</b><span>No hay resultados para «${esc(q)}». Prueba con otro nombre.</span></div>`;
const n=PPL.items.length;
return `<div class="pcnt">${n} resultado${n===1?'':'s'}</div><div class="plist">${PPL.items.map(p=>{const w=FW[p.id],c=w?(w.n||0):(p.fc||0);return `<div class="prow" style="position:relative">${p.tp==='empresa'&&p.mun?`<span class="dltown prow-town" title="Negocio de ${esc(p.mun)}">${ic('pin',12)}<span>${esc(p.mun)}</span></span>`:''}<button type="button" class="pmain" data-onclick="pv('${p.id}')">${avh(p,52)}<span class="pinf"><span class="pnm"><b>${esc(p.name)}</b>${p.vf?`<span class="pvf" role="img" aria-label="Vendedor verificado">${VF_SEAL}</span>`:''}</span><small>${p.tp==='empresa'?'Empresa':'Vendedor'} · ${p.n} anuncio${p.n===1?'':'s'}${p.mun?' · '+esc(p.mun):''}</small><small data-fwn="${p.id}">${c.toLocaleString('es-CO')} seguidor${c===1?'':'es'}</small></span></button>${fwMini(p.id)}</div>`}).join('')}</div>`}
/* Botón Seguir compacto (buscador, anuncio y chat): se repinta solo en todos los sitios donde aparezca */
function fwMini(id){const f=!!(FW[id]&&FW[id].f);return `<button type="button" class="fwm${f?' on':''}" data-fw="${id}" aria-pressed="${f}" data-onclick="event.stopPropagation();fwTog('${id}')">${f?'Siguiendo':'Seguir'}</button>`}
function fwPaint(id){const w=FW[id];if(!w)return;document.querySelectorAll('[data-fw="'+id+'"]').forEach(b=>{b.classList.toggle('on',!!w.f);b.setAttribute('aria-pressed',w.f?'true':'false');b.textContent=w.f?'Siguiendo':'Seguir'});const n=w.n||0;document.querySelectorAll('[data-fwc="'+id+'"]').forEach(e=>{e.textContent=n.toLocaleString('es-CO')});document.querySelectorAll('[data-fwn="'+id+'"]').forEach(e=>{e.textContent=n.toLocaleString('es-CO')+' seguidor'+(n===1?'':'es')})}
function fwLoad(id){if(!window.DB||!DB.follows||FW[id]||FWP[id])return;FWP[id]=1;DB.follows.info(id).then(r=>{FW[id]=r;fwPaint(id)}).catch(()=>{}).then(()=>{delete FWP[id]})}
function fwSellerBtn(sel,mine){if(!sel||!sel.id||mine||sel.role==='admin'||S.role==='admin')return '';if(S.me)fwLoad(sel.id);return fwMini(sel.id)}

/* ---------- Despachador de eventos delegados sin unsafe-inline ni eval (CSP S5) ---------- */
(function(){
  const SCOPE={admDel,open_,fv,setSec,fx,fclear,clearAll,more,adv,tgCat,setF,tgET,setEW,setEG,tgPT,setPD,setPH,catFq,setP,hbGo,hbSw,hbCat,hbBiz,hbAd,theme,setDep,setMun,fopen,openChat,ov,pv,vfInfo,track,rpt,vfAsk,vfPick,vfSend,vfZoom,vfRej,vfSet,vfToggle,vfSearch,pbPick,vdTog,draftHit,itDesc,itBajo,lb,accEdit,delDoc,addDoc,draftClear,pubSecPick,pubBizPreset,pubCq,ptDrop,editPh,covPh,delPh,mvPh,addPh,pubPromoTog,pbSug,pubDep,keep,draftSave,send,go,pubCat,pubOther,pSec,logout,revLbD,revLb,openChatUser,dec,chJump,chPin,imgEdit,imgNo,imgGo,chDelGo,chFwdTog,chFwdGo,chReact,chSetReply,chCopy,chDlImg,chStartEdit,chFwdOpen,chStar,chInfo,chSelStart,chMenuClose,chDelAsk,chSelTog,chMenuOpen,zoomChat,openTh,chRdPaint,chPref,chMarkRd,chDelConv,chCtxClose,cvsType,cvsKey,cvsStep,cvsClose,rate,chCancelCtx,chSelExit,chSelCopy,chResetCtx,cvsOpen,rateOpen,blkU,chatBtn,chKey,sendImg,chatAct,chSearch,rmPhoto,photo,saveProf,pDep,chgPw,lEdit,lPause,lSold,lDel,legalOpen,dlMyData,pTog,pGo,pClose,delAcc,chgMailOk,chgMailCancel,chgMail,rmCover,cover,blk,newAdm,usSearch,geoAsk,gmSug,geoPick,gmPick,geoRetry,cs,cgo,lbClose,lbGo,rv,zoomCov,zoomAv,rvSync,delRate,rvGo,pvTab,rsel,rpClose,rpSend,rmAd,rpDone,avSc,avFull,avStep,avGo,adSc,adEdit,adDel,addAv,renew,delAv,adPh,addAd,togAd,delAd,admRef,rqSend,rqPick,rcAdd,rcTog,rcDel,sugOk,sugNo,kIc,addCat,togCat,delCat,actSet,accSend,accSet,accRej,ctaSearch,show,unLive,reg,login,fgOpen,tfMail,tfGo,metReset,obPhoto,obSave,fgFind,fgClose,fgDone,fgSend,needAcc,nfTest,nfEnable,pwaInstall,nfLater,pwaDone,pwaCopy,pwaAskClose,pwaAskGo,pwaNoteGo,pwaNoteClose,verNow,verLater,glUnlink,glLink,tfRegen,tfOff,tfOn,tfCopy,tfConfirm,sessOne,sessAll,sessLoad,fwTog,fwOpts,fwSet,pplTab,render};
  const fnOf=nm=>{
    if(nm.indexOf('F0.')===0)return window.F0&&typeof window.F0[nm.slice(3)]==='function'?[window.F0,window.F0[nm.slice(3)]]:null;
    // Primero window: fase1.js envuelve setSec y go (así se sale de «Negocios»).
    // Si fase0/fase1 ampliaron una función (window[nm]), el clic debe usar esa versión y no la original guardada en SCOPE.
    const w=window[nm],f=(typeof w==='function'&&!/\{\s*\[native code\]\s*\}$/.test(String(w))?w:SCOPE[nm])||(typeof w==='function'?w:null);
    return f?[window,f]:null;
  };
  function splitStmts(code){
    const out=[];let cur='',q='',d=0;
    for(let i=0;i<code.length;i++){
      const c=code[i];
      if(q){cur+=c;if(c==='\\'&&i+1<code.length){cur+=code[++i];continue}if(c===q)q='';continue}
      if(c==="'"||c==='"'){q=c;cur+=c;continue}
      if(c==='('||c==='['){d++;cur+=c;continue}
      if(c===')'||c===']'){d--;cur+=c;continue}
      if(c===';'&&d===0){if(cur.trim())out.push(cur.trim());cur='';continue}
      cur+=c;
    }
    if(cur.trim())out.push(cur.trim());
    return out;
  }
  function splitArgs(s){
    s=s.trim();if(!s)return[];
    const out=[];let cur='',q='',d=0;
    for(let i=0;i<s.length;i++){
      const c=s[i];
      if(q){cur+=c;if(c==='\\'&&i+1<s.length){cur+=s[++i];continue}if(c===q)q='';continue}
      if(c==="'"||c==='"'){q=c;cur+=c;continue}
      if(c==='('||c==='['){d++;cur+=c;continue}
      if(c===')'||c===']'){d--;cur+=c;continue}
      if(c===','&&d===0){out.push(cur.trim());cur='';continue}
      cur+=c;
    }
    out.push(cur.trim());
    return out;
  }
  function parseArg(a,el,ev){
    if(a==='this')return el;
    if(a==='event')return ev;
    if(a==='this.value')return el.value;
    if(a==='this.checked')return !!el.checked;
    if(a==='true')return true;
    if(a==='false')return false;
    if(a==='null')return null;
    if(a==='S.hs-1')return (S.hs||0)-1;
    if(a==='S.hs+1')return (S.hs||0)+1;
    if((a[0]==="'"&&a[a.length-1]==="'")||(a[0]==='"'&&a[a.length-1]==='"')){
      const inner=a.slice(1,-1);
      return inner.replace(/\\(['"\\])/g,'$1');
    }
    if(a[0]==='['&&a[a.length-1]===']')return splitArgs(a.slice(1,-1)).map(x=>parseArg(x,el,ev));
    if(/^-?\d+(?:\.\d+)?$/.test(a))return Number(a);
    return a;
  }
  const SETTERS={
    cArc:v=>{S.cArc=v},chStOnly:v=>{S.chStOnly=v},ptab:v=>{S.ptab=v},psec:v=>{S.psec=v},
    geo:v=>{S.geo=v},auth:v=>{S.auth=v},guest:v=>{S.guest=v},tab:v=>{S.tab=v},
    obAv:v=>{S.obAv=v},_chFwd:v=>{S._chFwd=v},q:v=>{S.q=v},lim:v=>{S.lim=v}
  };
  function execStmt(st,el,ev){
    let m;
    if(st==='event.stopPropagation()'){ev.stopPropagation();return{cont:1}}
    if(st==='event.preventDefault()'){ev.preventDefault();return{cont:1}}
    if(st==="if(event.pointerType==='mouse')hbP=1"){if(ev.pointerType==='mouse')hbP=1;return{cont:1}}
    if(st==='hbP=0'){hbP=0;return{cont:1}}
    if(st==='hbT0=Date.now()+9000'){hbT0=Date.now()+9000;return{cont:1}}
    if(st==='hbX=event.touches[0].clientX'){if(ev.touches&&ev.touches[0])hbX=ev.touches[0].clientX;return{cont:1}}
    if(st==="this.closest('.md').remove()"){const x=el.closest('.md');if(x)x.remove();return{cont:1}}
    if(st==='this.parentNode.remove()'){if(el.parentNode)el.parentNode.remove();return{cont:1}}
    if(st==="this.removeAttribute('readonly')"){el.removeAttribute('readonly');return{cont:1}}
    if(st==='this.onerror=null'){return{cont:1}}
    if((m=/^this\.src='([^']*)'$/.exec(st))){if(el.dataset.errDone!=='1'){el.dataset.errDone='1';el.src=m[1]}return{cont:1}}
    if(st==="$('#md').remove()"){const x=$('#md');if(x)x.remove();return{cont:1}}
    if((m=/^\$\('#([A-Za-z0-9_-]+)'\)\.click\(\)$/.exec(st))){const x=document.getElementById(m[1]);if(x)x.click();return{cont:1}}
    if(st==="document.getElementById('q').blur()"){const x=document.getElementById('q');if(x)x.blur();return{cont:1}}
    if(st==='clearTimeout(window._rqT)'){clearTimeout(window._rqT);return{cont:1}}
    if((m=/^_pd=(-?\d+)$/.exec(st))){_pd=+m[1];return{cont:1}}
    if((m=/^(rvPause|avPause|adPause)=Date\.now\(\)\+(\d+)$/.exec(st))){
      const t=Date.now()+Number(m[2]);
      if(m[1]==='rvPause')rvPause=t;else if(m[1]==='avPause')avPause=t;else adPause=t;
      return{cont:1};
    }
    if((m=/^const p=\$\('#([A-Za-z0-9_-]+)'\)$/.exec(st))){el._pwTarget=document.getElementById(m[1]);return{cont:1}}
    if(st==="p.type=p.type==='password'?'text':'password'"){const p=el._pwTarget||(el.parentNode&&el.parentNode.querySelector('input'));if(p)p.type=p.type==='password'?'text':'password';return{cont:1}}
    if(st==='S._chFwd.q=this.value'){if(S._chFwd)S._chFwd.q=el.value;return{cont:1}}
    if(st==="$('#chfwl').innerHTML=chFwdListHTML()"){const x=$('#chfwl');if(x)x.innerHTML=chFwdListHTML();return{cont:1}}
    if(st==="$('#obav').innerHTML=obAvHTML()"){const x=$('#obav');if(x)x.innerHTML=obAvHTML();return{cont:1}}
    if(st==='S.chStOnly=S.chStOnly?0:1'){S.chStOnly=S.chStOnly?0:1;return{cont:1}}
    if((m=/^S\.form\.et='([^']*)'$/.exec(st))){S.form.et=m[1];return{cont:1}}
    if((m=/^F0\.evtPay\[(\d+)\]=this\.checked$/.exec(st))){if(window.F0)window.F0.evtPay[+m[1]]=!!el.checked;return{cont:1}}
    if((m=/^S\.([A-Za-z0-9_]+)=(.+)$/.exec(st))&&SETTERS[m[1]]){SETTERS[m[1]](parseArg(m[2].trim(),el,ev));return{cont:1}}
    if(st==='if(!S.me)return needAcc()'){if(!S.me){needAcc();return{cont:0}}return{cont:1}}
    if((m=/^if\(event\.key==='Enter'&&event\.target===this\)(.+)$/.exec(st))){if(ev.key==='Enter'&&ev.target===el)return execStmt(m[1].trim(),el,ev);return{cont:0}}
    if((m=/^if\(event\.key==='Enter'\)(.+)$/.exec(st))){if(ev.key==='Enter')return execStmt(m[1].trim(),el,ev);return{cont:0}}
    if((m=/^([A-Za-z0-9_.]+)\(([\s\S]*)\)$/.exec(st))){
      const pair=fnOf(m[1]);
      if(pair){const args=splitArgs(m[2]).map(a=>parseArg(a,el,ev));pair[1].apply(pair[0],args)}
      return{cont:1};
    }
    return{cont:1};
  }
  function runCode(code,el,ev){
    const stmts=splitStmts(code);
    for(let i=0;i<stmts.length;i++){
      const r=execStmt(stmts[i],el,ev);
      if(r&&!r.cont)break;
    }
  }
  function bind(evName,capture,selfOnly){
    const attr='data-on'+evName;
    document.addEventListener(evName,ev=>{
      let t=ev.target;
      if(!t||t.nodeType!==1)t=t&&t.parentElement;
      if(!t)return;
      if(selfOnly){
        if(t.hasAttribute&&t.hasAttribute(attr))runCode(t.getAttribute(attr),t,ev);
        return;
      }
      let cur=t.closest('['+attr+']');
      while(cur){
        let stop=false;
        const origStop=ev.stopPropagation;
        ev.stopPropagation=function(){stop=true;origStop.call(ev)};
        try{runCode(cur.getAttribute(attr),cur,ev)}finally{ev.stopPropagation=origStop}
        if(stop||!cur.parentElement)break;
        cur=cur.parentElement.closest('['+attr+']');
      }
    },capture);
  }
  ['click','keydown','change','input','submit','focusin','touchstart','touchend','dragstart','dragover','drop','pointerdown'].forEach(k=>bind(k,false,false));
  ['focus','scroll','error'].forEach(k=>bind(k,true,true));
  ['pointerenter','pointerleave','mouseenter'].forEach(k=>{
    const attr='data-on'+k;
    document.addEventListener(k==='mouseenter'?'mouseover':k==='pointerenter'?'pointerover':'pointerout',ev=>{
      const t=ev.target&&ev.target.closest&&ev.target.closest('['+attr+']');
      if(!t)return;
      const rel=ev.relatedTarget;
      if(rel&&t.contains(rel))return;
      runCode(t.getAttribute(attr),t,ev);
    });
  });
})();