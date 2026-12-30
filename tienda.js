/* Vista previa del vendedor: muestra también lo oculto. No se puede comprar. */
const PREVIA=new URLSearchParams(location.search).has('previa'),seVe=p=>PREVIA||p.visible
if(PREVIA){document.body.classList.add('previa');document.querySelector('main').insertAdjacentHTML('beforebegin','<div class="previo" role="status"><span id="prevT">Vista previa</span><a href="panel.html">Volver al panel</a></div>')}
let cat='',tipo='',carro={}
try{const c=JSON.parse(localStorage.getItem(CLAVE+'-carro'));if(c&&typeof c==='object')carro=c}catch{}

/* Clave del carrito: "producto" o "producto|variante". */
function linea(k){const[id,v]=k.split('|'),p=prod(id);if(!p||!seVe(p))return null
 if(p.variantes.length){const x=p.variantes.find(x=>x.id===v);return x?{k,p,f:fotoDe(p,x)||p.fotos[0],max:x.stock,nombre:`${p.nombre} (${x.nombre})`}:null}
 return v?null:{k,p,f:p.fotos[0],max:p.stock,nombre:p.nombre}}
function limpiarCarro(){for(const k in carro){const l=linea(k),n=l?Math.min(carro[k],l.max):0;if(n>0)carro[k]=n;else delete carro[k]}try{localStorage.setItem(CLAVE+'-carro',JSON.stringify(carro))}catch{}}
function pintar(){limpiarCarro();tienda();carrito()}

/* Colores: cada nombre conocido se muestra con su círculo. Si alguno no se conoce (o son tamaños), van todos como texto. */
const TONOS={negro:'#1d1d1f',blanco:'#fff',gris:'#8b939b',plateado:'#c3c8cc',dorado:'#c9a24a',celeste:'#a5d8ee',azul:'#2a6fc9',rosa:'#f0a6c0',fucsia:'#d42a7d',rojo:'#c8202f',bordo:'#6b1525',marron:'#8a4a1f',chocolate:'#4b2a18',suela:'#c9803f',naranja:'#e8792b',amarillo:'#f2c12e',verde:'#2f7d4a',violeta:'#7446a6',lila:'#b79ad6',beige:'#dcc6a0',crudo:'#eee3cb',natural:'#d9b27c','madera clara':'#d3a968','madera oscura':'#8d6238'}
/* "Negro y dorado" es un círculo mitad y mitad. "Azul oscuro" es el azul, más oscuro. */
const unTono=n=>{if(Object.hasOwn(TONOS,n))return TONOS[n];const m=/^(.+) (oscur[oa]|clar[oa])$/.exec(n);return m&&Object.hasOwn(TONOS,m[1])?`color-mix(in srgb,${TONOS[m[1]]} 68%,${m[2][0]==='o'?'#000':'#fff'})`:null}
const tono=v=>{const l=norm(v.nombre.trim()).split(/\s*(?:\/|,|\+|-|\sy\s|\se\s|\scon\s)\s*/).map(unTono);return l.length>3||!l.every(Boolean)?null:l.length===1?l[0]:`linear-gradient(90deg,${l.map((c,i)=>`${c} ${i*100/l.length}% ${(i+1)*100/l.length}%`).join(',')})`}
/* El color elegido vale tanto en la lista como adentro del producto. */
const elegido={}
const colorDe=(p,q='')=>p.variantes.find(v=>v.id===elegido[p.id])||q&&p.variantes.find(v=>norm(v.nombre).includes(q))||p.variantes.find(v=>v.stock)||p.variantes[0]
const sinSt=v=>v.stock?'':', sin stock'
function opciones(p,v){if(!v)return'';const c=p.variantes.every(tono)
 /* Con una sola opción no hay nada que elegir: va escrita. */
 if(p.variantes.length===1)return`<span class="nom uno">${c?`<i style="background:${tono(v)}"></i>`:''}${esc(v.nombre)}</span>`
 return`<div class="cols${c?'':' txts'}" role="group" aria-label="Color o tamaño de ${esc(p.nombre)}">${p.variantes.map(x=>`<button data-col="${esc(p.id)}" data-v="${esc(x.id)}" aria-pressed="${x===v}" class="${x.stock?'':'no'}" ${c?`aria-label="${esc(x.nombre+sinSt(x))}" title="${esc(x.nombre)}"`:''}>${c?`<i style="background:${tono(x)}"></i>`:esc(x.nombre)}</button>`).join('')}</div>${c?`<span class="nom">${esc(v.nombre+sinSt(v))}</span>`:''}`}
const precio=p=>p.precio?$$(p.precio):'Falta el precio'
const cartel=s=>!s?'<b>Sin stock</b>':s===1?'<b>Queda uno</b>':''
const comprar=(p,v)=>{const s=v?v.stock:p.stock;return`<button data-sumar="${esc(p.id+(v?'|'+v.id:''))}" class="b2" ${s?'':'disabled'} aria-label="${s?'Agregar':'Sin stock'}: ${esc(p.nombre+(v?' '+v.nombre:''))}">${s?'Agregar':'Sin stock'}</button>`}
/* Cambia solo esa tarjeta. La foto anterior queda hasta que baja la nueva. */
async function elegir(id,vid){const p=prod(id),v=p?.variantes.find(v=>v.id===vid);if(!v)return;elegido[id]=vid
 const a=[...document.querySelectorAll('.p')].find(a=>a.dataset.p===id);if(!a)return
 a.querySelector('.ops').innerHTML=opciones(p,v);a.querySelector('.compra').innerHTML=comprar(p,v)
 const fo=a.querySelector('.foto');fo.querySelector('b')?.remove();fo.insertAdjacentHTML('beforeend',cartel(v.stock))
 const f=fotoDe(p,v)||p.fotos[0],k=IDF.exec(f)?.[1],i=fo.querySelector('img');if(!f||!i)return
 let src=f;if(k)try{src=await bajarFoto(k+'m')}catch{src=null}
 if(src&&elegido[id]===vid){ojo.unobserve(i);delete i.dataset.foto;i.src=src}}

function tienda(){if(!E)return
 const vis=E.productos.filter(seVe),cs=E.ajustes.cats.filter(c=>vis.some(p=>p.cat===c));if(cat&&!cs.includes(cat))cat=tipo=''
 $('cats').innerHTML=['',...cs].map(c=>`<button data-cat="${esc(c)}" aria-pressed="${c===cat}">${esc(c||'Todo')}</button>`).join('')
 const ts=cat?(E.ajustes.tipos[cat]||[]).filter(t=>vis.some(p=>p.cat===cat&&p.tipo===t)):[];if(tipo&&!ts.includes(tipo))tipo=''
 $('tipos').hidden=ts.length<2;$('tipos').innerHTML=['',...ts].map(t=>`<button data-tipo="${esc(t)}" aria-pressed="${t===tipo}">${esc(t||'Todos')}</button>`).join('')
 const q=norm($('buscar').value.trim()),o=$('orden').value
 const l=vis.filter(p=>(!cat||p.cat===cat)&&(!tipo||p.tipo===tipo)&&norm([p.nombre,p.cat,p.tipo,p.desc,...p.variantes.map(v=>v.nombre)].join(' ')).includes(q))
 l.sort((a,b)=>o==='menor'?a.precio-b.precio:o==='mayor'?b.precio-a.precio:(stock(b)>0)-(stock(a)>0)||b.dest-a.dest)
 $('grid').innerHTML=l.map(p=>{const v=colorDe(p,q);return`<article class="p" data-p="${esc(p.id)}"><button data-ver="${esc(p.id)}"><span class="foto">${img(p,fotoDe(p,v)||p.fotos[0])}${cartel(v?v.stock:p.stock)}</span><h3>${esc(p.nombre)}</h3></button><div class="ops">${opciones(p,v)}</div><div class="pie"><span class="precio">${precio(p)}</span><div class="compra">${comprar(p,v)}</div></div></article>`}).join('')||(vis.length?'<p>No encontramos nada con esa búsqueda.</p>':'<p>Estamos preparando los productos. Volvé en un rato.</p>')
 if(PREVIA){const n=E.productos.filter(p=>p.visible).length;$('prevT').textContent=`Vista previa. Hoy se ven ${n} de ${vis.length}.`}
 $('txtEnvio').textContent=E.ajustes.envio;$('arrep').hidden=!E.ajustes.wa
 $('arrep').href=`https://wa.me/${E.ajustes.wa}?text=${encodeURIComponent('Hola ReMATEando. Quiero arrepentirme de mi compra (botón de arrepentimiento).\n\nCódigo del pedido: \nNombre: ')}`
 $('muestra').hidden=!E.ajustes.muestra}

/* En el celular avisa la barra de abajo; en pantallas anchas, un cartelito. */
const ancha=matchMedia('(min-width:760px)')
function sumar(k){if(PREVIA)return aviso('Es una vista previa. Acá no se puede comprar.');const l=linea(k);if(!l)return;const t=(carro[k]||0)+1
 if(t>l.max)return aviso(l.max===1?'Hay uno solo y ya está en tu carrito.':`Hay ${l.max} y ya están en tu carrito.`)
 carro[k]=t;limpiarCarro();carrito();if($('dCar').open)return
 $('voz').textContent=`Agregado: ${l.nombre}. ${$('cant').textContent} en el pedido.`
 if(ancha.matches)return aviso('Agregado al carrito')
 $('barraCar').classList.remove('suma');void $('barraCar').offsetWidth;$('barraCar').classList.add('suma')}

function detalle(id){const p=prod(id);if(!p)return;const v=colorDe(p,norm($('buscar').value.trim())),s=v?v.stock:p.stock;if(v&&!elegido[id])elegir(id,v.id)
 $('det').innerHTML=`<div class="cab"><h2>${esc(p.nombre)}</h2><button class="b2" data-cerrar>Cerrar</button></div><div class="gal"><div class="tira" tabindex="0" aria-label="Fotos">${(p.fotos.length?p.fotos:[undefined]).map(f=>`<div class="foto">${img(p,f,'g')}</div>`).join('')}</div>${p.fotos.length>1?`<button class="fl" data-fl="-1" aria-label="Foto anterior">‹</button><button class="fl der" data-fl="1" aria-label="Foto siguiente">›</button><div class="ptos" role="img">${p.fotos.map(()=>'<i></i>').join('')}</div>`:''}</div><div class="inf"><span class="precio">${precio(p)}</span>${p.variantes.length?`<fieldset class="vars${p.variantes.length===1?' uno':''}"><legend>${p.variantes.length===1?'Viene en':'Elegí uno'}</legend><div>${p.variantes.map(x=>`<label><input type="radio" name="var" value="${esc(x.id)}" ${x===v?'checked':''}><span class="${x.stock?'':'no'}">${tono(x)?`<i style="background:${tono(x)}"></i>`:''}${esc(x.nombre)}</span></label>`).join('')}</div></fieldset>`:''}<p style="white-space:pre-line">${esc(p.desc)}</p><button data-det="${esc(p.id)}" ${s?'':'disabled'}>${txtDet(v,s)}</button></div>`
 $('dDet').showModal();irA(p,v,'instant');puntos()
 /* Al deslizar hasta la foto de un color, ese color queda elegido. */
 let t;const ti=$('det').querySelector('.tira');ti.onscroll=()=>{puntos();if(!v)return;clearTimeout(t);t=setTimeout(()=>{const f=p.fotos[nFoto(ti)],x=p.variantes.find(x=>x.foto===f),r=$('det').querySelector('[name=var]:checked');if(!x||p.variantes.find(y=>y.id===r?.value)?.foto===f)return;marcar(p,x)},140)}}
const txtDet=(v,s)=>!s?(v?`${esc(v.nombre)}: sin stock`:'Sin stock'):v?`Agregar ${esc(v.nombre)}`:'Agregar al carrito'
const nFoto=ti=>Math.round(ti.scrollLeft/(ti.clientWidth+8)),SUAVE=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'
function puntos(){const ti=$('det').querySelector('.tira'),n=nFoto(ti),l=$('det').querySelectorAll('.ptos i');if(!l.length)return;l.forEach((x,i)=>x.className=i===n?'si':'');$('det').querySelector('.ptos').ariaLabel=`Foto ${n+1} de ${l.length}`;const[a,b]=$('det').querySelectorAll('.fl');a.disabled=!n;b.disabled=n===l.length-1}
const irA=(p,v,behavior)=>{const i=p.fotos.indexOf(fotoDe(p,v)),ti=$('det').querySelector('.tira');if(i>=0)ti.scrollTo({left:i*(ti.clientWidth+8),behavior})}
function marcar(p,v){const r=[...$('det').querySelectorAll('[name=var]')].find(r=>r.value===v.id),b=$('det').querySelector('[data-det]');if(r)r.checked=true;b.disabled=!v.stock;b.innerHTML=txtDet(v,v.stock);elegir(p.id,v.id)}
$('det').onchange=e=>{if(e.target.name!=='var')return;const p=prod($('det').querySelector('[data-det]').dataset.det),v=p?.variantes.find(v=>v.id===e.target.value);if(!v)return;marcar(p,v);irA(p,v,SUAVE())}

const items=()=>Object.entries(carro).map(([k,n])=>({...linea(k),n}))
const total=()=>items().reduce((s,{p,n})=>s+p.precio*n,0)
/* Código corto para que el vendedor una el WhatsApp con el pedido del panel. */
let ped;try{ped=JSON.parse(localStorage.getItem(CLAVE+'-pedido'))}catch{}
const nuevoCod=()=>({cod:[...crypto.getRandomValues(new Uint8Array(4))].map(x=>'ACDEFGHJKMNPQRTUVWXY34679'[x%25]).join(''),enviado:''})
if(!/^[A-Z0-9]{4}$/.test(ped?.cod))ped=nuevoCod()
const val=i=>$(i).value.trim(),direc=()=>[val('cDir'),val('cPiso')].filter(Boolean).join(', '),conEnvio=()=>$('cEnt').selectedIndex===1
const datosPedido=()=>JSON.stringify({nom:val('cNom'),ent:$('cEnt').value,...(conEnvio()?{dir:direc(),loc:val('cLoc'),prov:val('cProv'),cp:val('cCp').toUpperCase(),dni:val('cDni').replace(/\D/g,''),tel:val('cTel')}:{}),pago:$('cPago').value,l:items().map(({k,p,n,nombre})=>({k,n,p:p.precio,nom:nombre.slice(0,110)}))})
/* Para reconocer si el pedido cambió, sin dejar los datos guardados en el celular del cliente. */
const firma=t=>{let a=5381,b=52711;for(let i=0;i<t.length;i++){a=a*33^t.charCodeAt(i);b=b*31^t.charCodeAt(i)}return(a>>>0)+'-'+(b>>>0)}
/* Lo anota en el panel. Si falla no pasa nada: el WhatsApp sale igual. */
async function anotar(){const d=datosPedido();if(ped.enviado===firma(d))return
 ped.enviado=firma(d);try{localStorage.setItem(CLAVE+'-pedido',JSON.stringify(ped))}catch{}
 const json=JSON.stringify({cod:ped.cod,...JSON.parse(d)}),min=Math.floor(Date.now()/60000),base=RAIZ.slice(RAIZ.indexOf('projects/'),-1),c0=Math.floor(Math.random()*4)
 for(let i=0;i<4;i++)try{const r=await fetch(`${RAIZ.slice(0,-1)}:commit?key=${FB.apiKey}`,{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({writes:[{update:{name:`${base}/pedidos/${min}-${(c0+i)%4}`,fields:{json:{stringValue:json}}},updateTransforms:[{fieldPath:'nuevo',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]})});if(r.ok||r.status>=500||r.status===429)return}catch{return}}

/* Tiene que haber un número después del nombre: "25 de Mayo" solo no alcanza. */
const conNumero=t=>/\p{L}{2}.*\d/u.test(t)||/\p{L}{2}.*\bs\s*[/.]?\s*n\b/iu.test(t)
function mensaje(){const envio=$('cEnt').selectedIndex===1;return['¡Hola ReMATEando! Quiero hacer este pedido:',`Pedido ${ped.cod}`,'',...items().map(({p,n,nombre})=>`• ${n} x ${nombre}: ${$$(p.precio*n)}`),'',`Total: ${$$(total())}${envio?' + envío':''}`,'',`Nombre: ${$('cNom').value.trim()}`,`Entrega: ${$('cEnt').value}${envio?' en '+[direc(),val('cLoc'),val('cProv'),val('cCp').toUpperCase()].filter(Boolean).join(', '):''}`,`Pago: ${$('cPago').value}`].join('\n')}
function carrito(){const l=items();const c=l.reduce((s,i)=>s+i.n,0);$('cant').textContent=c
 $('barraCar').hidden=!c;document.body.classList.toggle('conbarra',!!c);$('bCant').textContent=c===1?'1 producto':c+' productos';$('bTot').textContent=$$(total())
 $('carItems').innerHTML=l.map(({k,p,f,n,nombre})=>`<div class="car"><div class="foto">${img(p,f)}</div><b>${esc(nombre)}</b><span>${$$(p.precio*n)}</span><div class="mm"><button class="b2" data-menos="${esc(k)}" aria-label="Quitar uno">−</button><b>${n}</b><button class="b2" data-sumar="${esc(k)}" aria-label="Sumar uno">+</button></div></div>`).join('')||'<p>Todavía no agregaste nada.</p>'
 $('carForm').style.display=l.length?'grid':'none';$('tot').textContent=$$(total());msj()}
function msj(){if(ped.enviado&&ped.enviado!==firma(datosPedido()))ped=nuevoCod();const w=E.ajustes.wa;$('lLoc').hidden=$('masEnvio').hidden=$('cEnt').selectedIndex!==1;$('sinWa').hidden=!!w;$('previo').textContent=mensaje();$('enviar').hidden=!w;$('enviar').href=w?`https://wa.me/${w}?text=${encodeURIComponent(mensaje())}`:'#'}

/* Al abrir el carrito vuelve a mirar precios y stock, por si cambiaron mientras elegía. */
$('barraCar').onclick=$('verCarrito').onclick=async()=>{if(!E)return;carrito();$('dCar').showModal();if(Date.now()-leido<30000)return
 try{const d=await leerCatalogo();if(!d)return;const a=[total(),$('cant').textContent].join();E=d;pintar();if(a!==[total(),$('cant').textContent].join())aviso('Cambió el precio o el stock. Revisá tu pedido.')}catch{}}
$('vaciar').onclick=()=>{const a={...carro};carro={};pintar();$('dCar').close();aviso('Carrito vacío',()=>{carro=a;pintar()})}
$('enviar').onclick=e=>{const f=!val('cNom')?['Poné tu nombre y apellido.','cNom']:!conEnvio()?null:!conNumero(val('cDir'))?['Poné la calle y el número. Si no tiene número, agregá S/N.','cDir']:!val('cLoc')?['Poné la localidad.','cLoc']:!val('cProv')?['Elegí la provincia.','cProv']:!/^([a-z]\d{4}[a-z]{3}|\d{4})$/i.test(val('cCp'))?['El código postal tiene 4 números. Por ejemplo: 8500','cCp']:!/^\d{7,8}$/.test(val('cDni').replace(/[.\s]/g,''))?['Revisá el DNI: son 7 u 8 números.','cDni']:!/^\d{8,15}$/.test(val('cTel').replace(/\D/g,''))?['Poné el teléfono con código de área.','cTel']:null;$('eC').textContent=f?f[0]:'';if(f){e.preventDefault();$(f[1]).focus()}else anotar()}
for(const i of['cNom','cEnt','cDir','cPiso','cLoc','cProv','cCp','cDni','cTel','cPago'])$(i).oninput=()=>{$('eC').textContent='';msj()}
$('buscar').oninput=$('orden').onchange=tienda
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target.matches('dialog'))e.target.close();return}const d=b.dataset
 if('cat'in d){cat=d.cat;tipo='';tienda()}if('tipo'in d){tipo=d.tipo;tienda()}
 if(d.col){elegir(d.col,d.v);[...document.querySelectorAll('[data-col]')].find(x=>x.dataset.col===d.col&&x.dataset.v===d.v)?.focus()}
 if(d.fl){const ti=$('det').querySelector('.tira');ti.scrollTo({left:(nFoto(ti)+ +d.fl)*(ti.clientWidth+8),behavior:SUAVE()})}
 if(d.ver)detalle(d.ver);if(d.sumar)sumar(d.sumar)
 if(d.det){const v=document.querySelector('[name=var]:checked');$('dDet').close();sumar(d.det+(v?'|'+v.value:''))}
 if(d.menos){carro[d.menos]--;limpiarCarro();carrito()}})
/* Mientras no exista el catálogo en la base se ven los productos de muestra. */
/* Link directo: ?p=ID abre ese producto. Se saca de la dirección para que no se vuelva a abrir al recargar. */
function abrirLink(){const u=new URL(location.href),id=u.searchParams.get('p');if(!id)return;u.searchParams.delete('p');history.replaceState(null,'',u);const p=prod(id);if(p&&seVe(p))detalle(id);else aviso('Ese producto ya no está a la venta. Mirá los demás.')}
async function cargar(){$('grid').innerHTML='<p>Cargando productos…</p>'
 try{E=await leerCatalogo()||inicial();pintar();abrirLink()}catch{$('grid').innerHTML='<div><p style="margin-bottom:12px">No pudimos cargar los productos. Fijate si tenés internet.</p><button id="otra">Probar de nuevo</button></div>';$('otra').onclick=cargar}}
cargar()
