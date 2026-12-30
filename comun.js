/* Lo que comparten la tienda y el panel: datos, guardado y formato. */
const $=i=>document.getElementById(i),CLAVE='remateando',VERSION=2
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const $$=n=>'$ '+Math.round(n).toLocaleString('es-AR')
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const TIPOS={Mates:['Imperial','Camionero','Torpedo','Madera','Calabaza','Acero'],Termos:['1 litro','Medio litro'],Bombillones:['Pico de loro','Chato','Con anillo'],Materas:['Cuero','Canasta','Bolso'],Yerba:[]}

const m=(id,nombre,cat,tipo,precio,stock,desc,fotos=[],dest=false,variantes=[])=>({id,nombre,cat,tipo,precio,stock,desc,fotos,dest,visible:true,variantes})
const inicial=()=>({version:VERSION,ajustes:{wa:'',envio:'Retirás en Viedma o Carmen de Patagones, o te lo mandamos a cualquier punto del país.',cats:Object.keys(TIPOS),tipos:structuredClone(TIPOS),muestra:true},productos:[
m('m1','Mate de madera con guarda cincelada','Mates','Madera',48000,2,'Mate de madera lustrada, con virola y patas de metal trabajado.',['img/mate.jpg'],true),
m('m2','Termo con manija','Termos','1 litro',62000,0,'Termo de acero inoxidable, boca ancha y manija lateral.',['img/termo.jpg'],true,[{id:'v1',nombre:'Negro',stock:3},{id:'v2',nombre:'Verde',stock:2},{id:'v3',nombre:'Blanco',stock:0}]),
m('m3','Matera de cuero labrado','Materas','Cuero',85000,1,'Lugar para termo, mate, yerbera y bombilla.',[],true),
m('m4','Bombillón con anillo de bronce','Bombillones','Con anillo',18000,6,'Caño ancho y filtro desmontable para lavarlo fácil.'),
m('m5','Mate imperial de calabaza','Mates','Imperial',39000,3,'Calabaza forrada en cuero, con virola cincelada.'),
m('m6','Termo de medio litro','Termos','Medio litro',54000,4,'Pico cebador y tapa que sirve de vaso.'),
m('m7','Bombillón pico de loro','Bombillones','Pico de loro',15000,8,'Boquilla plana y cómoda, de acero inoxidable.'),
m('m8','Yerba con palo, 1 kg','Yerba','',6500,20,'Molienda tradicional, para todos los días.'),
m('m9','Canasta matera rígida','Materas','Canasta',43000,0,'Base firme, para que el termo no se vuelque.')]})

/* Versión 1: sin tipos ni variantes. No se pierde nada de lo cargado. */
function migrar(d){
 if(d.version<2){d.ajustes.tipos=Object.fromEntries(d.ajustes.cats.map(c=>[c,[...(TIPOS[c]||[])]]));d.productos.forEach(p=>{p.tipo??='';p.variantes??=[]});d.version=2}
 return d}

/* Deja los datos con la forma esperada, aunque falte algo. */
function sanear(d){
 if(!d||!Array.isArray(d.productos)||!(d.version<=VERSION))throw Error('datos')
 migrar(d);const a=d.ajustes||{},t=x=>typeof x==='string'?x:'',n=x=>Math.max(0,Number(x)||0),l=x=>Array.isArray(x)?x:[]
 const cats=l(a.cats).map(t).filter(Boolean)
 return{version:VERSION,basura:d.basura&&typeof d.basura==='object'?d.basura:{},
 ajustes:{wa:/^549\d{10}$/.test(a.wa)?a.wa:'',envio:t(a.envio),cats,tipos:Object.fromEntries(cats.map(c=>[c,l(a.tipos?.[c]).map(t).filter(Boolean)])),muestra:!!a.muestra},
 productos:d.productos.filter(p=>p&&t(p.id)).map(p=>({id:p.id,nombre:t(p.nombre),cat:t(p.cat),tipo:t(p.tipo),precio:n(p.precio),stock:Math.floor(n(p.stock)),desc:t(p.desc),fotos:l(p.fotos).filter(f=>typeof f==='string'),dest:!!p.dest,visible:!!p.visible,variantes:l(p.variantes).filter(v=>v&&t(v.id)).map(v=>({id:v.id,nombre:t(v.nombre),stock:Math.floor(n(v.stock)),foto:t(v.foto)}))}))}}

/* Lectura pública, sin librerías: la tienda carga rápido y gasta una sola consulta por visita. */
const RAIZ=(FB.emulador?'http://127.0.0.1:8080':'https://firestore.googleapis.com')+`/v1/projects/${FB.projectId}/databases/(default)/documents/`
async function pedir(ruta){const r=await fetch(`${RAIZ}${ruta}?key=${FB.apiKey}`,{cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw Error('red '+r.status);return(await r.json()).fields}
let E=null,leido=0
async function leerCatalogo(){const f=await pedir('tienda/catalogo');leido=Date.now();return f?sanear(JSON.parse(f.json.stringValue)):null}

/* Fotos: en el catálogo va "f:ID". Cada una se guarda chica (IDm) y grande (IDg), y se baja recién cuando está por verse. */
const MEM=new Map(),JPG=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/,IDF=/^f:([a-z0-9]{8,40})$/
async function bajarFoto(k){if(MEM.has(k))return MEM.get(k)
 let c,r;const u='https://fotos.remateando/'+k
 try{c=await caches.open('remateando-fotos');r=await(await c.match(u))?.text()}catch{}
 if(!r){r=(await pedir('fotos/'+k))?.d?.stringValue;if(!r||!JPG.test(r))return null;try{await c?.put(u,new Response(r))}catch{}}
 if(!JPG.test(r))return null;MEM.set(k,r);return r}
const ojo=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;const i=e.target;ojo.unobserve(i);const k=i.dataset.foto;try{const d=await bajarFoto(k);if(d&&i.dataset.foto===k)i.src=d}catch{}}),{rootMargin:'300px'})
new MutationObserver(()=>document.querySelectorAll('img[data-foto]:not([data-v])').forEach(i=>{i.dataset.v=1;ojo.observe(i)})).observe(document.body,{childList:true,subtree:true})
const VACIA='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

const prod=id=>E.productos.find(p=>p.id===id)
/* La foto de un color, si tiene una asignada y sigue estando. */
const fotoDe=(p,v)=>v?.foto&&p.fotos.includes(v.foto)?v.foto:null
const stock=p=>p.variantes.length?p.variantes.reduce((s,v)=>s+v.stock,0):p.stock
/* tam: "m" chica, "g" grande. */
function foto(f,alt,tam='m'){const k=IDF.exec(f)?.[1];if(k)return`<img ${MEM.has(k+tam)?'':`data-foto="${k+tam}"`} src="${MEM.get(k+tam)||MEM.get(k+'m')||VACIA}" alt="${esc(alt)}">`;return/^img\/[\w-]+\.jpg$/.test(f)||JPG.test(f)?`<img src="${f}" alt="${esc(alt)}">`:''}
const YERBA='<svg viewBox="0 0 100 130" aria-hidden="true"><path d="M14 16h72l6 108H8Z" fill="#2f6b45"/><path d="M14 4h72v14H14Z" fill="#f4b731"/><path d="M22 48h56v44H22Z" fill="#fff"/><path d="M50 86C30 74 38 58 62 54c4 18-2 28-12 32Zm0 0 8-22" fill="#5f8f6b" stroke="#12405a" stroke-width="2"/></svg>'
const img=(p,f=p.fotos[0],tam)=>f&&foto(f,p.nombre,tam)||(p.cat==='Yerba'?YERBA:'<img class="arte" src="img/icono.svg" alt="">')

document.body.insertAdjacentHTML('beforeend','<div id="toast" popover="manual" role="status"><span id="tTxt"></span><button class="sol" id="tDes">Deshacer</button></div>')
let tt
function aviso(t,des){const o=$('toast');$('tTxt').textContent=t;$('tDes').hidden=!des;$('tDes').onclick=()=>{o.hidePopover();des()};try{o.hidePopover();o.showPopover()}catch{}clearTimeout(tt);tt=setTimeout(()=>o.hidePopover(),des?7000:4000)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cerrar]');if(b)b.closest('dialog').close()})
/* Al volver a la página después de un rato, trae lo último. */
const alDia=async()=>{if(!E||document.hidden||document.querySelector('dialog[open]')||Date.now()-leido<60000)return;try{const d=await leerCatalogo();if(d&&!document.querySelector('dialog[open]')){E=d;pintar()}}catch{}}
document.addEventListener('visibilitychange',alDia);addEventListener('pageshow',e=>e.persisted&&alDia())
