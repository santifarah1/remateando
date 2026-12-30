let cat='',tipo='',carro={}
try{const c=JSON.parse(localStorage.getItem(CLAVE+'-carro'));if(c&&typeof c==='object')carro=c}catch{}

/* Clave del carrito: "producto" o "producto|variante". */
function linea(k){const[id,v]=k.split('|'),p=prod(id);if(!p||!p.visible)return null
 if(p.variantes.length){const x=p.variantes.find(x=>x.id===v);return x?{k,p,max:x.stock,nombre:`${p.nombre} (${x.nombre})`}:null}
 return v?null:{k,p,max:p.stock,nombre:p.nombre}}
function limpiarCarro(){for(const k in carro){const l=linea(k),n=l?Math.min(carro[k],l.max):0;if(n>0)carro[k]=n;else delete carro[k]}try{localStorage.setItem(CLAVE+'-carro',JSON.stringify(carro))}catch{}}
function pintar(){limpiarCarro();tienda();carrito()}

function tienda(){if(!E)return
 const vis=E.productos.filter(p=>p.visible),cs=E.ajustes.cats.filter(c=>vis.some(p=>p.cat===c));if(cat&&!cs.includes(cat))cat=tipo=''
 $('cats').innerHTML=['',...cs].map(c=>`<button data-cat="${esc(c)}" aria-pressed="${c===cat}"><i>${!c?'Todo':Object.hasOwn(ARTE,c)?`<img src="img/${ARTE[c]}.jpg" alt="">`:esc(c.slice(0,6))}</i>${esc(c||'Todo')}</button>`).join('')
 const ts=cat?(E.ajustes.tipos[cat]||[]).filter(t=>vis.some(p=>p.cat===cat&&p.tipo===t)):[];if(tipo&&!ts.includes(tipo))tipo=''
 $('tipos').hidden=ts.length<2;$('tipos').innerHTML=['',...ts].map(t=>`<button data-tipo="${esc(t)}" aria-pressed="${t===tipo}">${esc(t||'Todos')}</button>`).join('')
 const q=norm($('buscar').value.trim()),o=$('orden').value
 const l=vis.filter(p=>(!cat||p.cat===cat)&&(!tipo||p.tipo===tipo)&&norm([p.nombre,p.cat,p.tipo,p.desc,...p.variantes.map(v=>v.nombre)].join(' ')).includes(q))
 l.sort((a,b)=>o==='menor'?a.precio-b.precio:o==='mayor'?b.precio-a.precio:(stock(b)>0)-(stock(a)>0)||b.dest-a.dest)
 $('grid').innerHTML=l.map(p=>{const s=stock(p),v=p.variantes.length;return`<article class="p"><button data-ver="${esc(p.id)}"><span class="foto">${img(p)}${!s?'<b>Sin stock</b>':s===1?'<b>Queda uno</b>':''}</span><h3>${esc(p.nombre)}</h3></button><div class="pie"><span class="precio">${$$(p.precio)}</span><button ${v?'data-ver':'data-sumar'}="${esc(p.id)}" class="b2" ${s?'':'disabled'}>${!s?'Sin stock':v?'Elegir':'Agregar'}</button></div></article>`}).join('')||'<p>No encontramos nada con esa búsqueda.</p>'
 $('txtEnvio').textContent=E.ajustes.envio;$('muestra').hidden=!E.ajustes.muestra}

/* En el celular avisa la barra de abajo; en pantallas anchas, un cartelito. */
const ancha=matchMedia('(min-width:760px)')
function sumar(k){const l=linea(k);if(!l)return;const t=(carro[k]||0)+1
 if(t>l.max)return aviso(l.max===1?'Hay uno solo y ya está en tu carrito.':`Hay ${l.max} y ya están en tu carrito.`)
 carro[k]=t;limpiarCarro();carrito();if($('dCar').open)return
 $('voz').textContent=`Agregado: ${l.nombre}. ${$('cant').textContent} en el pedido.`
 if(ancha.matches)return aviso('Agregado al carrito')
 $('barraCar').classList.remove('suma');void $('barraCar').offsetWidth;$('barraCar').classList.add('suma')}

function detalle(id){const p=prod(id);if(!p)return;const s=stock(p),prim=p.variantes.find(v=>v.stock)
 $('det').innerHTML=`<div class="cab"><h2>${esc(p.nombre)}</h2><button class="b2" data-cerrar>Cerrar</button></div><div class="tira" tabindex="0">${(p.fotos.length?p.fotos:[undefined]).map(f=>`<div class="foto">${img(p,f,'g')}</div>`).join('')}</div>${p.fotos.length>1?`<p class="nota">Deslizá para ver las ${p.fotos.length} fotos.</p>`:''}<span class="precio">${$$(p.precio)}</span>${p.variantes.length?`<fieldset class="vars"><legend>Elegí uno</legend><div>${p.variantes.map(v=>`<label><input type="radio" name="var" value="${esc(v.id)}" ${v.stock?'':'disabled'} ${v===prim?'checked':''}><span>${esc(v.nombre)}</span></label>`).join('')}</div></fieldset>`:''}<p style="white-space:pre-line">${esc(p.desc)}</p><button data-det="${esc(p.id)}" ${s?'':'disabled'}>${s?'Agregar al carrito':'Sin stock'}</button>`
 $('dDet').showModal()}

const items=()=>Object.entries(carro).map(([k,n])=>({...linea(k),n}))
const total=()=>items().reduce((s,{p,n})=>s+p.precio*n,0)
/* Código corto para que el vendedor una el WhatsApp con el pedido del panel. */
let ped;try{ped=JSON.parse(localStorage.getItem(CLAVE+'-pedido'))}catch{}
const nuevoCod=()=>({cod:[...crypto.getRandomValues(new Uint8Array(4))].map(x=>'ACDEFGHJKMNPQRTUVWXY34679'[x%25]).join(''),enviado:''})
if(!/^[A-Z0-9]{4}$/.test(ped?.cod))ped=nuevoCod()
const datosPedido=()=>JSON.stringify({nom:$('cNom').value.trim(),ent:$('cEnt').value,loc:$('cEnt').selectedIndex===1?$('cLoc').value.trim():'',pago:$('cPago').value,l:items().map(({k,p,n,nombre})=>({k,n,p:p.precio,nom:nombre.slice(0,110)}))})
/* Lo anota en el panel. Si falla no pasa nada: el WhatsApp sale igual. */
async function anotar(){const d=datosPedido();if(ped.enviado===d)return
 ped.enviado=d;try{localStorage.setItem(CLAVE+'-pedido',JSON.stringify(ped))}catch{}
 const json=JSON.stringify({cod:ped.cod,...JSON.parse(d)}),min=Math.floor(Date.now()/60000),base=RAIZ.slice(RAIZ.indexOf('projects/'),-1),c0=Math.floor(Math.random()*4)
 for(let i=0;i<4;i++)try{const r=await fetch(`${RAIZ.slice(0,-1)}:commit?key=${FB.apiKey}`,{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({writes:[{update:{name:`${base}/pedidos/${min}-${(c0+i)%4}`,fields:{json:{stringValue:json}}},updateTransforms:[{fieldPath:'nuevo',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]})});if(r.ok||r.status>=500||r.status===429)return}catch{return}}

function mensaje(){const envio=$('cEnt').selectedIndex===1;return['¡Hola ReMATEando! Quiero hacer este pedido:',`Pedido ${ped.cod}`,'',...items().map(({p,n,nombre})=>`• ${n} x ${nombre}: ${$$(p.precio*n)}`),'',`Total: ${$$(total())}${envio?' + envío':''}`,'',`Nombre: ${$('cNom').value.trim()}`,`Entrega: ${$('cEnt').value}${envio?' en '+$('cLoc').value.trim():''}`,`Pago: ${$('cPago').value}`].join('\n')}
function carrito(){const l=items();const c=l.reduce((s,i)=>s+i.n,0);$('cant').textContent=c
 $('barraCar').hidden=!c;document.body.classList.toggle('conbarra',!!c);$('bCant').textContent=c===1?'1 producto':c+' productos';$('bTot').textContent=$$(total())
 $('carItems').innerHTML=l.map(({k,p,n,nombre})=>`<div class="car"><div class="foto">${img(p)}</div><b>${esc(nombre)}</b><span>${$$(p.precio*n)}</span><div class="mm"><button class="b2" data-menos="${esc(k)}" aria-label="Quitar uno">−</button><b>${n}</b><button class="b2" data-sumar="${esc(k)}" aria-label="Sumar uno">+</button></div></div>`).join('')||'<p>Todavía no agregaste nada.</p>'
 $('carForm').style.display=l.length?'grid':'none';$('tot').textContent=$$(total());msj()}
function msj(){if(ped.enviado&&ped.enviado!==datosPedido())ped=nuevoCod();const w=E.ajustes.wa;$('lLoc').hidden=$('masEnvio').hidden=$('cEnt').selectedIndex!==1;$('sinWa').hidden=!!w;$('previo').textContent=mensaje();$('enviar').hidden=!w;$('enviar').href=w?`https://wa.me/${w}?text=${encodeURIComponent(mensaje())}`:'#'}

/* Al abrir el carrito vuelve a mirar precios y stock, por si cambiaron mientras elegía. */
$('barraCar').onclick=$('verCarrito').onclick=async()=>{if(!E)return;carrito();$('dCar').showModal();if(Date.now()-leido<30000)return
 try{const d=await leerCatalogo();if(!d)return;const a=[total(),$('cant').textContent].join();E=d;pintar();if(a!==[total(),$('cant').textContent].join())aviso('Cambió el precio o el stock. Revisá tu pedido.')}catch{}}
$('vaciar').onclick=()=>{const a={...carro};carro={};pintar();$('dCar').close();aviso('Carrito vacío',()=>{carro=a;pintar()})}
$('enviar').onclick=e=>{const f=!$('cNom').value.trim()?['Poné tu nombre.','cNom']:$('cEnt').selectedIndex===1&&!$('cLoc').value.trim()?['Poné a dónde va el envío.','cLoc']:null;$('eC').textContent=f?f[0]:'';if(f){e.preventDefault();$(f[1]).focus()}else anotar()}
for(const i of['cNom','cEnt','cLoc','cPago'])$(i).oninput=()=>{$('eC').textContent='';msj()}
$('buscar').oninput=$('orden').onchange=tienda
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target.matches('dialog'))e.target.close();return}const d=b.dataset
 if('cat'in d){cat=d.cat;tipo='';tienda()}if('tipo'in d){tipo=d.tipo;tienda()}
 if(d.ver)detalle(d.ver);if(d.sumar)sumar(d.sumar)
 if(d.det){const v=document.querySelector('[name=var]:checked');$('dDet').close();sumar(d.det+(v?'|'+v.value:''))}
 if(d.menos){carro[d.menos]--;limpiarCarro();carrito()}})
/* Mientras no exista el catálogo en la base se ven los productos de muestra. */
async function cargar(){$('grid').innerHTML='<p>Cargando productos…</p>'
 try{E=await leerCatalogo()||inicial();pintar()}catch{$('grid').innerHTML='<div><p style="margin-bottom:12px">No pudimos cargar los productos. Fijate si tenés internet.</p><button id="otra">Probar de nuevo</button></div>';$('otra').onclick=cargar}}
cargar()
