/* Lo que comparten la tienda y el panel: datos, guardado y formato. */
const $=i=>document.getElementById(i),CLAVE='remateando',VERSION=2
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const $$=n=>'$ '+Math.round(n).toLocaleString('es-AR')
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const ARTE={Mates:'mates',Termos:'termos',Bombillones:'bombillones',Materas:'materas'}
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

/* Única capa que toca el guardado: al pasar a Firebase se cambia solo esto. */
const base={
 leer(){let c;try{c=localStorage.getItem(CLAVE)}catch{return inicial()}
  if(!c)return inicial()
  try{const d=JSON.parse(c);if(Array.isArray(d.productos)&&d.version<=VERSION){if(d.version<VERSION){try{localStorage.setItem(CLAVE+'-copia-v'+d.version,c)}catch{}}return migrar(d)}}catch{}
  try{localStorage.setItem(CLAVE+'-copia-'+Date.now(),c)}catch{}
  return inicial()},
 guardar(d){try{localStorage.setItem(CLAVE,JSON.stringify(d));return true}catch{return false}}}
let E=base.leer()

const prod=id=>E.productos.find(p=>p.id===id)
const stock=p=>p.variantes.length?p.variantes.reduce((s,v)=>s+v.stock,0):p.stock
const fotoOk=f=>/^(img\/[\w-]+\.jpg|data:image\/jpeg;base64,[A-Za-z0-9+/=]+)$/.test(f)
const YERBA='<svg viewBox="0 0 100 130" aria-hidden="true"><path d="M14 16h72l6 108H8Z" fill="#2f6b45"/><path d="M14 4h72v14H14Z" fill="#f4b731"/><path d="M22 48h56v44H22Z" fill="#fff"/><path d="M50 86C30 74 38 58 62 54c4 18-2 28-12 32Zm0 0 8-22" fill="#5f8f6b" stroke="#12405a" stroke-width="2"/></svg>'
const img=(p,f=p.fotos[0])=>f&&fotoOk(f)?`<img src="${f}" alt="${esc(p.nombre)}">`:Object.hasOwn(ARTE,p.cat)?`<img class="arte" src="img/${ARTE[p.cat]}.jpg" alt="">`:p.cat==='Yerba'?YERBA:'<img class="arte" src="img/logo.jpg" alt="">'

document.body.insertAdjacentHTML('beforeend','<div id="toast" popover="manual" role="status"><span id="tTxt"></span><button class="sol" id="tDes">Deshacer</button></div>')
let tt
function aviso(t,des){const o=$('toast');$('tTxt').textContent=t;$('tDes').hidden=!des;$('tDes').onclick=()=>{o.hidePopover();des()};try{o.hidePopover();o.showPopover()}catch{}clearTimeout(tt);tt=setTimeout(()=>o.hidePopover(),des?7000:4000)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cerrar]');if(b)b.closest('dialog').close()})
/* Si se cambia algo en otra pestaña, esta se pone al día. */
const alDia=()=>{if(!document.querySelector('dialog[open]')){E=base.leer();pintar()}}
addEventListener('storage',e=>{if(e.key===CLAVE)alDia()})
addEventListener('pageshow',e=>{if(e.persisted)alDia()})
