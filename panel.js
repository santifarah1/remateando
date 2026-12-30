let ed=null
const N=Nube.abrir(FB)
const motivo=e=>e.aviso||({'permission-denied':'Firebase no dio permiso para guardar. Revisá que estén publicadas las últimas reglas.','resource-exhausted':'Se llegó al límite gratis de hoy. Probá mañana.'})[e.code]||'No se pudo guardar. Fijate si tenés internet y probá de nuevo.'
const cortar=t=>{throw Object.assign(Error(t),{aviso:t})}
const refs=d=>new Set(d.productos.flatMap(p=>p.fotos).map(f=>IDF.exec(f)?.[1]).filter(Boolean))
/* Los cambios van de a uno. fn recibe lo último de la base y lo modifica. Devuelve true si se guardó. */
let cola=Promise.resolve(),pend=0
const ocupado=n=>{pend+=n;$('estado').textContent=pend?'Guardando…':''}
/* o.ped: guarda también un pedido. o.deshacer: cómo volver atrás. o.falla: qué hacer si no se pudo. */
function cambiar(fn,txt,o={}){ocupado(1);const t=cola.then(async()=>{
 if(!navigator.onLine)cortar('No hay internet. No se guardó el cambio.')
 let antes;const r=await N.cambiar((d,rev,q)=>{antes=sanear(structuredClone(d));const n=sanear(d);fn(n,rev,q);const hay=refs(n);for(const f of refs(antes))if(!hay.has(f))n.basura[f]=Date.now();for(const f in n.basura)if(hay.has(f))delete n.basura[f]
  if(new Blob([JSON.stringify(n)]).size>880000)cortar('El catálogo está lleno. Borrá productos viejos.');return n},o.ped)
 E=r.datos;leido=Date.now();pintar()
 if(txt)aviso(txt,o.deshacer||(()=>cambiar((d,rev)=>{if(rev!==r.rev)cortar('Hubo otros cambios después, así que no se puede deshacer.');Object.assign(d,structuredClone(antes))})))
 return true}).catch(e=>{if(e.falta&&o.falla)o.falla(e.falta);else aviso(motivo(e));return false}).finally(()=>ocupado(-1));cola=t;return t}
const el=(d,id)=>d.productos.find(p=>p.id===id)||cortar('Ese producto ya no está.')

function pintar(){if(!E)return;const q=norm($('buscarP').value.trim()),nt=E.productos.length,nv=E.productos.filter(p=>p.visible).length
 $('cuenta').textContent=`${nt===1?'Hay 1 producto':`Hay ${nt} productos`}: ${nv} en la tienda y ${nt-nv} ocultos.`;$('mTodos').disabled=nv===nt;$('oTodos').disabled=!nv;$('bTodos').disabled=!nt
 $('lista').innerHTML=E.productos.filter(p=>norm([p.nombre,p.cat,p.tipo].join(' ')).includes(q)).map(p=>{const s=stock(p),i=esc(p.id);return`<div class="fila ${p.visible?'':'off'}"><div class="foto">${img(p)}</div><b>${esc(p.nombre)}</b><span>${p.precio?$$(p.precio):'<b class="mal">falta el precio</b>'}, ${s?`stock ${s}`:'<b class="mal">sin stock</b>'}${p.visible?'':', oculto'}${p.variantes.length?`<br><span class="nota">${p.variantes.map(v=>`${esc(v.nombre)} ${v.stock}`).join(', ')}</span>`:''}</span><div class="ac"><button data-ed="${i}">Editar</button><button class="b2" data-vendi="${i}" ${s?'':'disabled'}>Vendí uno</button><button class="b2" data-ocul="${i}">${p.visible?'Ocultar':'Mostrar'}</button>${p.visible?`<button class="b2" data-link="${i}">Copiar link</button>`:''}<button class="b2 mal" data-bor="${i}">Borrar</button></div></div>`}).join('')||'<p style="padding-block:24px">No hay productos para mostrar.</p>'}
function ajustes(){const a=E.ajustes;$('aWa').value=a.wa.replace(/^549/,'');$('aEnvio').value=a.envio;$('aCats').value=a.cats.map(c=>c+(a.tipos[c]?.length?': '+a.tipos[c].join(', '):'')).join('\n');$('aMuestra').checked=a.muestra;$('eA').textContent=''}

/* 25.000 / 25000 / 25.000,50 / 25000.50 */
function numero(t){t=t.replace(/[$\s]/g,'');if(/^\d+\.\d{1,2}$/.test(t))return+t;if(!/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(t))return NaN;return+t.replace(/\./g,'').replace(',','.')}
function telefono(t){let d=t.replace(/\D/g,'').replace(/^0+/,'');if(d.length>10)d=d.replace(/^549?/,'').replace(/^0/,'');return d.length===10?'549'+d:null}
const nid=x=>x+Date.now().toString(36)+Math.random().toString(36).slice(2,6)
const stOk=t=>/^\d{1,5}$/.test(t)
/* Quita repetidos sin mirar mayúsculas ni acentos. */
const unicos=l=>[...new Map(l.map(c=>c.trim().slice(0,30)).filter(Boolean).reverse().map(c=>[norm(c),c])).values()].reverse()

/* Una foto recién elegida es {g,m}; una ya guardada es "f:ID". */
const minis=()=>{leerVars();$('minis').innerHTML=ed.fotos.map((f,i)=>`<div><div class="foto">${foto(f.m||f,'Foto '+(i+1))}</div>${i?`<button type="button" class="txt" data-port="${i}">Portada</button>`:''}<button type="button" class="txt mal" data-qf="${i}">Quitar</button></div>`).join('');variantes()}
const verP=()=>{const n=numero($('eP').value);$('verP').textContent=$('eP').value?(n>0?'Se va a ver así: '+$$(n):'Escribilo así: 25.000'):''}
const tipos=()=>{const l=[...new Set([...(E.ajustes.tipos[$('eC2').value]||[]),...(ed.cat===$('eC2').value&&ed.tipo?[ed.tipo]:[])])];$('eT').innerHTML='<option value="">Sin tipo</option>'+l.map(t=>`<option>${esc(t)}</option>`).join('');$('eT').value=l.includes(ed.tipo)?ed.tipo:''}
const variantes=()=>{$('vars').innerHTML=ed.variantes.map((v,i)=>`<div class="vf"><input data-vn="${i}" value="${esc(v.nombre)}" maxlength="30" placeholder="Negro" aria-label="Color o tamaño ${i+1}"><input data-vs="${i}" value="${esc(v.stock)}" inputmode="numeric" placeholder="Stock" aria-label="Stock de ${i+1}"><button type="button" class="b2 mal" data-qv="${i}" aria-label="Quitar ${i+1}">✕</button>${ed.fotos.length>1?`<div class="vfo" role="group" aria-label="Foto de ${esc(v.nombre||'este color')}"><span class="nota">Su foto</span>${ed.fotos.map((f,j)=>`<button type="button" data-vfo="${i}" data-j="${j}" aria-pressed="${v.foto===f}" aria-label="Foto ${j+1}">${foto(f.m||f,'')}</button>`).join('')}</div>`:''}</div>`).join('');$('lS').hidden=!!ed.variantes.length}
const leerVars=()=>{document.querySelectorAll('[data-vn]').forEach(i=>{const v=ed.variantes[i.dataset.vn];if(v)v.nombre=i.value.trim()});document.querySelectorAll('[data-vs]').forEach(i=>{const v=ed.variantes[i.dataset.vs];if(v)v.stock=i.value.trim()})}

function editar(p){const nuevo=!p;ed=p?structuredClone(p):{id:nid('p'),nombre:'',cat:E.ajustes.cats[0],tipo:'',precio:'',stock:1,desc:'',fotos:[],dest:false,visible:true,variantes:[]}
 $('vars').innerHTML=''
 $('edT').textContent=nuevo?'Agregar producto':'Editar producto';$('eC2').innerHTML=[...new Set([...E.ajustes.cats,ed.cat])].map(c=>`<option>${esc(c)}</option>`).join('')
 $('eN').value=ed.nombre;$('eP').value=nuevo||!ed.precio?'':ed.precio.toLocaleString('es-AR');$('eS').value=ed.stock;$('eC2').value=ed.cat;$('eD').value=ed.desc;$('eV').checked=ed.visible;$('eX').checked=ed.dest;$('eE').textContent='';minis();verP();tipos();variantes();$('dEd').showModal();$('dEd').scrollTop=0}

/* Se vuelve a dibujar cada foto: queda liviana y sin los datos de ubicación del celular. */
function dibujar(b,max,q){const k=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,b.width*k);c.height=Math.max(1,b.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}
function achicar(b){let g,q=.76;do{g=dibujar(b,1000,q);q-=.12}while(g.length>600000&&q>.2);return{g,m:dibujar(b,420,.72)}}
async function subirFotos(p){const id=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('')
 for(let i=0;i<p.fotos.length;i++){const f=p.fotos[i];if(!f.g)continue;const k=id();await Promise.all([N.subir(k+'g',f.g),N.subir(k+'m',f.m)]);MEM.set(k+'g',f.g);MEM.set(k+'m',f.m);p.fotos[i]='f:'+k}}
$('eF').onchange=async e=>{const fs=[...e.target.files],de=ed;e.target.value='';$('eE').textContent='';for(const f of fs){if(de.fotos.length>=4){$('eE').textContent='Entran hasta 4 fotos.';break}try{de.fotos.push(achicar(await createImageBitmap(f)))}catch{$('eE').textContent='Una foto no se pudo abrir. Probá con otra.'}}if(ed===de)minis()}

$('fE').onsubmit=async e=>{e.preventDefault();leerVars();const pr=numero($('eP').value),vs=ed.variantes,st=$('eS').value.trim(),nombre=$('eN').value.trim()
 const er=!nombre?['Poné el nombre.','eN']:!(pr>0)?['Revisá el precio. Por ejemplo: 25.000','eP']
 :vs.some(v=>!v.nombre||!stOk(String(v.stock)))?['Completá el nombre y el stock de cada color o tamaño.']
 :new Set(vs.map(v=>norm(v.nombre))).size<vs.length?['Hay dos colores o tamaños con el mismo nombre.']
 :!vs.length&&!stOk(st)?['El stock tiene que ser un número, desde 0.','eS']:null
 if(er){$('eE').textContent=er[0];if(er[1])$(er[1]).focus();return}
 const f={...ed,fotos:[...ed.fotos],nombre,precio:pr,stock:vs.length?0:+st,variantes:vs.map(v=>({...v,stock:+v.stock})),cat:$('eC2').value,tipo:$('eT').value,desc:$('eD').value.trim(),visible:$('eV').checked,dest:$('eX').checked}
 const cual=vs.map(v=>ed.fotos.indexOf(v.foto)),nuevo=!prod(f.id);$('eE').textContent='';$('gE').disabled=true
 try{await subirFotos(f);ed.fotos=[...f.fotos];f.variantes.forEach((v,i)=>vs[i].foto=v.foto=f.fotos[cual[i]]||'')}catch(x){$('eE').textContent='No se pudieron subir las fotos. '+motivo(x);$('gE').disabled=false;return}
 if(await cambiar(d=>{const i=d.productos.findIndex(p=>p.id===f.id);if(i<0)d.productos.unshift(f);else d.productos[i]=f})){$('dEd').close();aviso(nuevo?'Producto agregado':'Cambios guardados')}else $('eE').textContent='No se guardó. Fijate si tenés internet y probá de nuevo.'
 $('gE').disabled=false}

$('fA').onsubmit=async e=>{e.preventDefault();const t=$('aWa').value.trim(),w=t?telefono(t):'',mapa={}
 const filas=$('aCats').value.split('\n').map(r=>{const i=r.indexOf(':');return i<0?[r,'']:[r.slice(0,i),r.slice(i+1)]}),cs=unicos(filas.map(f=>f[0]))
 for(const c of cs)mapa[c]=unicos(filas.filter(f=>norm(f[0].trim().slice(0,30))===norm(c)).flatMap(f=>f[1].split(',')))
 const falta=E.productos.map(p=>!cs.includes(p.cat)?p.cat:p.tipo&&!mapa[p.cat].includes(p.tipo)?`${p.cat}: ${p.tipo}`:'').find(Boolean)
 $('eA').textContent=w===null?'El WhatsApp tiene que tener 10 números, con el código de área y sin 0 ni 15.':!cs.length?'Poné al menos una categoría.':falta?`Todavía hay productos en “${falta}”. Cambialos antes de sacarlo.`:''
 if($('eA').textContent)return
 if(await cambiar(d=>Object.assign(d.ajustes,{wa:w,envio:$('aEnvio').value.trim(),cats:cs,tipos:mapa,muestra:$('aMuestra').checked}))){ajustes();aviso('Ajustes guardados')}}

const pct=()=>{const t=$('mP').value.trim().replace('%','').replace(',','.');return/^[+-]?\d+(\.\d+)?$/.test(t)?+t:NaN}
const delMas=(d=E,c=$('mC').value)=>d.productos.filter(p=>p.precio>0&&(!c||p.cat===c)),nuevoP=(p,n=pct())=>Math.max(100,Math.round(p.precio*(1+n/100)/100)*100)
$('fM').oninput=()=>{const p=delMas()[0],n=pct();$('mV').textContent=p&&n?`${delMas().length} productos. Ejemplo: ${p.nombre} pasa de ${$$(p.precio)} a ${$$(nuevoP(p))}.`:'Se redondea a la centena.'}
$('fM').onsubmit=e=>{e.preventDefault();const n=pct();if(!n||n<=-90||n>500)return $('eM').textContent='Poné un porcentaje, por ejemplo 10 o -10.';const l=delMas();if(!l.length)return $('eM').textContent='No hay productos en esa categoría.';$('dMas').close();const c=$('mC').value;cambiar(d=>delMas(d,c).forEach(p=>p.precio=nuevoP(p,n)),`Precios cambiados: ${l.length}`)}
$('masivo').onclick=()=>{$('mC').innerHTML='<option value="">Todas</option>'+E.ajustes.cats.map(c=>`<option>${esc(c)}</option>`).join('');$('mP').value='';$('eM').textContent='';$('fM').oninput();$('dMas').showModal()}

/* Para todos a la vez. Sin precio no se puede vender, así que esos siguen ocultos. */
$('mTodos').onclick=()=>{const l=E.productos.filter(p=>!p.visible),s=l.filter(p=>p.precio>0).length,f=l.length-s,falta=f===1?'A 1 le falta el precio y sigue oculto.':`A ${f} les falta el precio y siguen ocultos.`
 if(!s)return aviso(falta);cambiar(d=>d.productos.forEach(p=>{if(p.precio>0)p.visible=true}),`Mostrados: ${s}.${f?' '+falta:''}`)}
$('oTodos').onclick=()=>cambiar(d=>d.productos.forEach(p=>p.visible=false),'Todos ocultos. La tienda quedó vacía.')
$('bTodos').onclick=()=>{const n=E.productos.length;$('borT').textContent=`Se ${n===1?'borra 1 producto':`borran ${n} productos`}, con sus fotos, precios y stock. Los pedidos y las ventas quedan.`;$('gBor').textContent=n===1?'Borrar 1 producto':`Borrar ${n} productos`;$('borI').value='';$('gBor').disabled=true;$('dBor').showModal();$('borI').focus()}
$('borI').oninput=()=>$('gBor').disabled=norm($('borI').value.trim())!=='borrar'
$('fBor').onsubmit=async e=>{e.preventDefault();if($('gBor').disabled)return;const n=E.productos.length;$('gBor').disabled=true;if(await cambiar(d=>{d.productos=[]},`Borrados: ${n}`))$('dBor').close();else $('gBor').disabled=false}

/* Importar: archivo preparado con varios productos y sus fotos (formato en README). Se revisa entero antes de guardar nada. */
let imp=null
const deMuestra=()=>{const m=new Map(inicial().productos.map(p=>[p.id,p.nombre]));return E.productos.filter(p=>m.get(p.id)===p.nombre)}
/* Un producto del archivo puede traer "reemplaza": nombres de los que vienen a juntarse en él. Solo se sacan los que nadie completó: sin stock, ocultos y sin precio (o con el mismo que trae el archivo). */
const aSacar=(d,l)=>{return d.productos.filter(p=>!stock(p)&&!p.visible&&l.some(x=>x.saca.includes(norm(p.nombre))&&(!p.precio||p.precio===x.precio)))}
function leerImp(x){if(x?.formato!=='productos-1'||!Array.isArray(x.productos)||!x.productos.length||x.productos.length>300)cortar('Ese archivo no es de productos.')
 const t=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'',ent=v=>Number.isInteger(v)&&v>=0&&v<1e5?v:0,rep=[],saca=p=>(Array.isArray(p?.reemplaza)?p.reemplaza:[]).slice(0,30).map(n=>norm(t(n,80))).filter(Boolean),van=new Set(aSacar(E,x.productos.map(p=>({saca:saca(p),precio:p?.precio})))),ya=new Set(E.productos.filter(p=>!van.has(p)).map(p=>norm(p.nombre)))
 const l=x.productos.map((p,i)=>{const nombre=t(p?.nombre,80),cat=t(p?.cat,30);if(!nombre||!cat)cortar(`Al producto ${i+1} le falta el nombre o la categoría.`)
  const fotos=(Array.isArray(p.fotos)?p.fotos:[]).slice(0,4);if(fotos.some(f=>typeof f!=='string'||f.length>4e6||!JPG.test(f)))cortar(`Hay una foto que no sirve en “${nombre}”.`)
  const precio=typeof p.precio==='number'&&p.precio>0&&p.precio<1e9?p.precio:0
  return{saca:saca(p),id:nid('p'),nombre,cat,tipo:t(p.tipo,30),precio,stock:ent(p.stock),desc:t(p.desc,800),fotos,dest:p.dest===true,visible:p.visible!==false&&precio>0,variantes:(Array.isArray(p.variantes)?p.variantes:[]).slice(0,30).map(v=>({id:nid('v'),nombre:t(v?.nombre,30),stock:ent(v?.stock),foto:Number.isInteger(v?.foto)?v.foto:-1})).filter(v=>v.nombre)}})
  .filter(p=>{const k=norm(p.nombre);if(ya.has(k)){rep.push(p.nombre);return false}ya.add(k);return true})
 return{l,rep}}
$('importar').onclick=()=>$('iF').click()
$('iF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return
 try{if(f.size>4e7)cortar('El archivo es demasiado grande.');let x;try{x=JSON.parse(await f.text())}catch{cortar('Ese archivo no se puede leer.')}
  imp=leerImp(x);const oc=imp.l.filter(p=>!p.visible).length,m=deMuestra(),sa=aSacar(E,imp.l).length
  $('impR').textContent=imp.l.length?`Se van a agregar ${imp.l.length} productos.${oc?` ${oc} quedan ocultos hasta que los completes y los muestres.`:''}${imp.rep.length?` ${imp.rep.length} ya estaban y no se repiten.`:''}${sa?` Reemplazan a ${sa} que estaban sueltos y sin completar.`:''}`:'Todos esos productos ya están cargados.'
  $('impL').innerHTML=imp.l.map(p=>`<li>${esc(p.nombre)}${p.variantes.length?` (${esc(p.variantes.map(v=>v.nombre).join(', '))})`:''}${p.precio?`, ${$$(p.precio)}`:', sin precio'}</li>`).join('');$('impM').hidden=!m.length;$('impB').checked=false;$('impM').lastElementChild.textContent=`Borrar los ${m.length} productos de muestra`;$('gImp').disabled=!imp.l.length;$('eImp').textContent='';$('dImp').showModal()
 }catch(x){aviso(x.aviso||'No se pudo leer el archivo.')}}
$('fImp').onsubmit=async e=>{e.preventDefault();const l=imp.l,b=$('impB').checked?new Set(deMuestra().map(p=>p.id)):new Set;$('gImp').disabled=true
 try{for(let i=0;i<l.length;i++){$('eImp').textContent=`Subiendo fotos: ${i+1} de ${l.length}. No cierres esta página.`;l[i].fotos=await Promise.all(l[i].fotos.map(async f=>JPG.test(f)?achicar(await abrirImg(f)):f));await subirFotos(l[i])}
 }catch(x){$('eImp').textContent='No se pudieron subir las fotos. '+motivo(x);$('gImp').disabled=false;return}
 const ok=await cambiar(d=>{const s=new Set(aSacar(d,l));d.productos=[...l.map(({saca,...p})=>({...p,variantes:p.variantes.map(v=>({...v,foto:p.fotos[v.foto]||''}))})),...d.productos.filter(p=>!b.has(p.id)&&!s.has(p))];for(const p of l){if(!d.ajustes.cats.includes(p.cat))d.ajustes.cats.push(p.cat);const t=d.ajustes.tipos[p.cat]??=[];if(p.tipo&&!t.includes(p.tipo))t.push(p.tipo)}},`Importados: ${l.length}`)
 if(ok){$('dImp').close();imp=null;ajustes()}else{$('eImp').textContent='No se guardó. Probá de nuevo.';$('gImp').disabled=false}}

$('nuevo').onclick=()=>editar();$('eP').oninput=verP;$('eC2').onchange=tipos;$('buscarP').oninput=pintar
$('masVar').onclick=()=>{leerVars();ed.variantes.push({id:nid('v'),nombre:'',foto:'',stock:ed.variantes.length?'':$('eS').value.trim()});variantes();document.querySelector(`[data-vn="${ed.variantes.length-1}"]`).focus()}
const TABS={tP:'sP',tO:'sO',tV:'sV',tA:'sA'}
const tab=t=>{for(const k in TABS){$(TABS[k]).hidden=k!==t;$(k).ariaSelected=k===t}if(t==='tA')ajustes();if(t==='tO')traerPedidos();if(t==='tV')traerVentas()}
for(const k in TABS)$(k).onclick=()=>tab(k)

/* Pedidos y ventas. Lo que manda un cliente es texto ajeno: se revisa y se muestra siempre escapado. */
let peds=[],vtas=[],mes=0
function leerPed({id,d}){let x;try{x=JSON.parse(d.json)}catch{}const t=(v,n=110)=>typeof v==='string'?v.slice(0,n):''
 const l=(Array.isArray(x?.l)?x.l:[]).slice(0,100).filter(i=>typeof i?.k==='string'&&Number.isInteger(i.n)&&i.n>0&&i.n<1000&&i.p>=0&&i.p<1e9&&typeof i.p==='number').map(i=>({k:i.k.slice(0,80),n:i.n,p:i.p,nom:t(i.nom)}))
 return{id,crudo:d,cod:t(x?.cod,4),nom:t(x?.nom,60),ent:t(x?.ent,40),loc:t(x?.loc,80),dir:t(x?.dir,100),prov:t(x?.prov,30),cp:t(x?.cp,8),dni:t(x?.dni,12),tel:t(x?.tel,20),pago:t(x?.pago,30),l,man:x?.man===true,desc:x?.desc===true,cuando:(d.vendido||d.nuevo)?.toDate?.()}}
/* Envío o retiro, bien a la vista. Las ventas anotadas a mano no traen el dato. */
const esEnvio=p=>/^env/i.test(p.ent),esRetiro=p=>/^ret/i.test(p.ent)
const marca=p=>esEnvio(p)?`<span class="marca env">Envío${p.loc?` a ${esc(p.loc)}`:''}</span>`:esRetiro(p)?'<span class="marca">Retiro</span>':''
const suma=l=>l.reduce((s,i)=>s+i.p*i.n,0)
/* Encuentra el lugar del stock de una línea "producto|variante" en el catálogo d. */
function lugar(d,k){const[id,v]=k.split('|'),p=d.productos.find(p=>p.id===id);return!p?null:p.variantes.length?p.variantes.find(x=>x.id===v)||null:v?null:p}
const hora=f=>f?f.toLocaleString('es-AR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''
const lineas=(p,avisar)=>`<ul>${p.l.map(i=>{const g=avisar&&lugar(E,i.k),c=avisar&&prod(i.k.split('|')[0]),n=!avisar?'':!g?'ya no está en la tienda':g.stock<i.n?`quedan ${g.stock}`:c.precio!==i.p?`hoy vale ${$$(c.precio)}`:'';return`<li>${i.n} x ${esc(i.nom||'Producto')}: ${$$(i.p*i.n)}${n?` <b class="mal">(${n})</b>`:''}</li>`}).join('')||'<li>No se puede leer este pedido.</li>'}</ul>`
function verPedidos(){$('nPed').hidden=!peds.length;$('nPed').textContent=peds.length>=100?'100+':peds.length;$('tirarTodos').hidden=peds.length<5
 $('pedidos').innerHTML=peds.map(p=>`<div class="ped"><div class="cab"><b>${esc(p.cod||'Sin código')}${p.nom?', '+esc(p.nom):''}</b><span class="nota">${hora(p.cuando)}</span></div>${marca(p)}${lineas(p,true)}<span>${esc([marca(p)?[p.dir,p.loc,p.prov,p.cp].filter(Boolean).join(', '):destino(p),p.pago].filter(Boolean).join('. '))}${p.dni||p.tel?`<br>${esc([p.dni&&'DNI '+p.dni,p.tel&&'Tel. '+p.tel].filter(Boolean).join(', '))}`:''}</span><span class="precio">${$$(suma(p.l))}</span><div class="ac"><button data-conf="${esc(p.id)}" ${p.l.length?'':'disabled'}>Confirmar venta</button><button class="b2 mal" data-desc="${esc(p.id)}">Descartar</button></div></div>`).join('')||'<p style="padding-block:24px">No hay pedidos nuevos.</p>'}
async function traerPedidos(){try{peds=(await N.pedidos()).map(leerPed);verPedidos()}catch(e){$('pedidos').innerHTML=`<p class="mal">${e.code==='permission-denied'?'Falta publicar las reglas nuevas en Firebase.':'No se pudieron traer los pedidos. Fijate si tenés internet.'}</p>`}}
$('actPed').onclick=traerPedidos
setInterval(()=>{if(E&&!document.hidden&&!$('vPanel').hidden)traerPedidos()},120000)

const venta=(p,x)=>JSON.stringify({cod:p.cod,nom:p.nom,ent:p.ent,loc:p.loc,prov:p.prov,...(p.dir||p.dni||p.tel?{dir:p.dir,cp:p.cp,dni:p.dni,tel:p.tel}:{}),pago:p.pago,l:p.l,...x})
const destino=p=>[p.ent,p.dir,p.loc,p.prov,p.cp].filter(Boolean).join(', ')
const refrescar=()=>{traerPedidos();if(!$('sV').hidden)traerVentas()}
/* Descuenta el stock y pasa el pedido a ventas, todo junto. */
async function confirmar(p,desc=true){let q0
 const ok=await cambiar((d,rev,q)=>{if(!q?.nuevo)cortar('Ese pedido ya se confirmó o se descartó.');q0=q;if(!desc)return
  const pide={};p.l.forEach(i=>pide[i.k]=(pide[i.k]||0)+i.n);const falta=Object.keys(pide).filter(k=>!(lugar(d,k)?.stock>=pide[k]))
  if(falta.length)throw Object.assign(Error('falta'),{falta:falta.map(k=>`${p.l.find(i=>i.k===k).nom||'Producto'}: pide ${pide[k]}, ${lugar(d,k)?`quedan ${lugar(d,k).stock}`:'ya no está'}`)})
  for(const k in pide)lugar(d,k).stock-=pide[k]},'Venta confirmada',{ped:{id:p.id,escribir:q=>({json:venta(p,{desc}),pidio:q.nuevo,vendido:'@ahora',...(p.dir||p.dni||p.tel?{datos:'@ahora'}:{})})},deshacer:()=>anular(p.id),
  falla:f=>{$('venT').textContent='No alcanza el stock';$('venP').hidden=false;$('venP').textContent=f.join('. ')+'. Si ya lo habías descontado con “Vendí uno”, confirmala sin descontar de nuevo.';$('ven').innerHTML=`<button data-igual="${esc(p.id)}">Confirmar sin descontar</button>`;$('dVen').showModal()}})
 if(ok){peds=peds.filter(x=>x.id!==p.id);verPedidos()}}
/* Devuelve el stock. Si venía de un pedido, vuelve a la lista de pedidos. */
async function anular(id){const ok=await cambiar((d,rev,q)=>{if(!q?.vendido)cortar('Esa venta ya no está.');const p=leerPed({id,d:q});if(p.desc)p.l.forEach(i=>{const g=lugar(d,i.k);if(g)g.stock+=i.n})},'',{ped:{id,escribir:q=>q.pidio?{json:venta(leerPed({id,d:q})),nuevo:q.pidio}:null}});if(ok){aviso('Venta anulada, el stock volvió');refrescar()}}
function vendi(id,v){const p=prod(id),x=v&&p.variantes.find(x=>x.id===v),k=v?id+'|'+v:id,nv=nid('v');cambiar(d=>{const g=lugar(d,k);g?.stock>0?g.stock--:cortar('Ya no queda stock.')},'Venta anotada',{ped:{id:nv,escribir:()=>({json:JSON.stringify({man:true,desc:true,l:[{k,n:1,p:p.precio,nom:p.nombre+(x?` (${x.nombre})`:'')}]}),vendido:'@ahora'})},deshacer:()=>anular(nv)})}
async function descartar(ps){try{for(const p of ps)await N.tirar(p.id);peds=peds.filter(p=>!ps.includes(p));verPedidos();aviso(ps.length>1?'Pedidos descartados':'Pedido descartado',async()=>{try{for(const p of ps)await N.reponer(p.id,p.crudo)}catch(e){aviso(motivo(e))}traerPedidos()})}catch(e){aviso(motivo(e));traerPedidos()}}
$('tirarTodos').onclick=()=>descartar([...peds])

/* Papel para el paquete. Al imprimir se ve solo #recibo (ver @media print). */
async function imprimir(p){const w=E.ajustes.wa.replace(/^549(\d{4})(\d{6})$/,'$1 $2'),dato=(t,v)=>v?`<p><b>${t}:</b> ${esc(v)}</p>`:''
 $('recibo').innerHTML=`<header><img src="img/logo.jpg?v=10" alt=""><div><h1>Comprobante de compra</h1><p>${p.cuando?p.cuando.toLocaleDateString('es-AR',{day:'numeric',month:'long',year:'numeric'}):''}${p.cod?`<br>Pedido ${esc(p.cod)}`:''}</p></div></header>
 ${dato('Cliente',p.nom)}${dato('Entrega',destino(p))}${dato('Pago',p.pago)}
 <table><thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th></tr></thead><tbody>${p.l.map(i=>`<tr><td>${esc(i.nom||'Producto')}</td><td>${i.n}</td><td>${$$(i.p)}</td><td>${$$(i.p*i.n)}</td></tr>`).join('')}</tbody></table>
 <p class="tot">Total: ${$$(suma(p.l))}</p>${p.ent.startsWith('Env')?'<p>El envío no está incluido en el total.</p>':''}
 <footer><p><b>¡Gracias por tu compra!</b></p><p>${w?`WhatsApp ${esc(w)}, `:''}Instagram remateando__</p><p>Documento no válido como factura</p></footer>`
 papel()}
async function papel(){try{await $('recibo').querySelector('img').decode()}catch{}
 window.print()}

/* Rótulo: se pueden corregir los datos antes de imprimir. No lleva los productos, para que no se sepa qué hay adentro. */
let remi={},rot=null
const RC={rNom:'nom',rDir:'dir',rLoc:'loc',rProv:'prov',rCp:'cp',rDni:'dni',rTel:'tel'},QC={qNom:'nom',qDir:'dir',qLoc:'loc',qTel:'tel'}
async function traerRemi(){try{const r=await N.remitente();for(const i in QC){remi[QC[i]]=typeof r[QC[i]]==='string'?r[QC[i]]:'';$(i).value=remi[QC[i]]}}catch{}}
$('fRe').onsubmit=async e=>{e.preventDefault();const d={};for(const i in QC)d[QC[i]]=$(i).value.trim();if(!d.nom||!d.dir||!d.loc)return $('eQ').textContent='Completá nombre, dirección y localidad.';$('eQ').textContent='';try{await N.reponer('remitente',d);remi=d;aviso('Remitente guardado')}catch(x){$('eQ').textContent=motivo(x)}}
function rotulo(p){rot=p;for(const i in RC)$(i).value=p[RC[i]];$('eR').textContent='';$('rFalta').textContent=remi.nom?'':'Te falta cargar el remitente en Ajustes. Si imprimís ahora, sale sin tus datos.';$('dRot').showModal();$('dRot').scrollTop=0}
$('fR').onsubmit=e=>{e.preventDefault();const d={};for(const i in RC)d[RC[i]]=$(i).value.trim();if(!d.nom||!d.dir||!d.loc||!d.prov||!d.cp)return $('eR').textContent='Completá nombre, dirección, localidad, provincia y código postal.'
 $('recibo').innerHTML=`<div class="rot"><header><img src="img/logo.jpg?v=10" alt=""><div>${remi.nom?`<b>Remitente</b><br>${esc(remi.nom)}<br>${esc(remi.dir)}<br>${esc(remi.loc)}${remi.tel?`<br>Tel. ${esc(remi.tel)}`:''}`:'<b>ReMATEando</b>'}</div></header>
 <div class="des"><p>Destinatario</p><h1>${esc(d.nom)}</h1><p class="gr">${esc(d.dir)}</p><p class="gr">${esc(d.loc)}, ${esc(d.prov)}</p><p class="cp">CP ${esc(d.cp.toUpperCase())}</p><p>${[d.dni&&`DNI ${esc(d.dni.replace(/\D/g,'').replace(/\B(?=(\d{3})+$)/g,'.'))}`,d.tel&&`Tel. ${esc(d.tel)}`].filter(Boolean).join('<br>')}</p></div>
 ${rot.cod?`<footer>Pedido ${esc(rot.cod)}</footer>`:''}</div>`;$('dRot').close();papel()}
/* A los 60 días de la venta borra dirección, DNI y teléfono. */
async function olvidar(){try{for(const v of await N.viejas(new Date(Date.now()-60*864e5))){const x=JSON.parse(v.d.json);for(const k of['dir','cp','dni','tel'])delete x[k];const{datos,...d}=v.d;await N.reponer(v.id,{...d,json:JSON.stringify(x)})}}catch{}}

async function traerVentas(){const h=new Date(),a=new Date(h.getFullYear(),h.getMonth()+mes,1),b=new Date(h.getFullYear(),h.getMonth()+mes+1,1),m0=mes
 $('mesT').textContent=a.toLocaleDateString('es-AR',{month:'long',year:'numeric'});$('mesS').disabled=mes>=0;$('mesR').textContent='Cargando…';$('ventas').innerHTML=''
 try{const l=(await N.ventas(a,b)).map(leerPed);if(m0!==mes)return;vtas=l;const t=l.reduce((s,p)=>s+suma(p.l),0)
  $('mesR').textContent=`${$$(t)} en ${l.length} ${l.length===1?'venta':'ventas'}`
  $('ventas').innerHTML=l.map(p=>`<div class="ped"><div class="cab"><b>${esc(p.nom||(p.man?'Venta directa':'Venta'))}</b><span class="nota">${hora(p.cuando)}</span></div>${marca(p)}${lineas(p)}${p.cod||p.pago?`<span class="nota">${esc([p.cod&&'Pedido '+p.cod,p.pago].filter(Boolean).join('. '))}</span>`:''}<b>${$$(suma(p.l))}</b><div class="ac">${esRetiro(p)?'':`<button data-rot="${esc(p.id)}" ${esEnvio(p)?'':'class="b2"'}>Rótulo</button>`}<button class="b2" data-imp="${esc(p.id)}">Comprobante</button><button class="b2 mal" data-anu="${esc(p.id)}">Anular</button></div></div>`).join('')||'<p style="padding-block:24px">No hay ventas en este mes.</p>'
 }catch(e){if(m0===mes)$('mesR').textContent=e.code==='permission-denied'?'Falta publicar las reglas nuevas en Firebase.':'No se pudieron traer las ventas.'}}
$('mesA').onclick=()=>{mes--;traerVentas()};$('mesS').onclick=()=>{mes++;traerVentas()}

/* Link directo a un producto, para mandar por Instagram o WhatsApp. */
async function copiar(t){try{await navigator.clipboard.writeText(t);return true}catch{}
 const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.append(x);x.select();let ok=false;try{ok=document.execCommand('copy')}catch{}x.remove();return ok}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset
 if(d.link){const u=new URL('./?p='+encodeURIComponent(d.link),location.href).href;copiar(u).then(ok=>aviso(ok?`Link copiado: ${prod(d.link)?.nombre}`:`No se pudo copiar. El link es ${u}`))}
 if(d.ed)editar(prod(d.ed))
 if(d.vendi){const p=prod(d.vendi);if(p.variantes.length){$('venT').textContent='¿Cuál vendiste?';$('venP').hidden=true;$('ven').innerHTML=p.variantes.map(v=>`<button class="b2" data-vp="${esc(p.id)}" data-vv="${esc(v.id)}" ${v.stock?'':'disabled'}>${esc(v.nombre)}, quedan ${v.stock}</button>`).join('');$('dVen').showModal()}else vendi(d.vendi)}
 if(d.vp){$('dVen').close();vendi(d.vp,d.vv)}
 if(d.conf){const p=peds.find(p=>p.id===d.conf);if(p){b.disabled=true;confirmar(p).finally(()=>b.disabled=false)}}
 if(d.igual){$('dVen').close();const p=peds.find(p=>p.id===d.igual);if(p)confirmar(p,false)}
 if(d.desc){const p=peds.find(p=>p.id===d.desc);if(p)descartar([p])}
 if(d.rot){const p=vtas.find(p=>p.id===d.rot);if(p)rotulo(p)}
 if(d.imp){const p=vtas.find(p=>p.id===d.imp);if(p)imprimir(p)}
 if(d.anu){b.disabled=true;anular(d.anu).finally(()=>b.disabled=false)}
 if(d.ocul){const v=!prod(d.ocul).visible;if(v&&!prod(d.ocul).precio){editar(prod(d.ocul));$('eE').textContent='Poné el precio y marcá “Mostrar en la tienda”.';return}cambiar(x=>el(x,d.ocul).visible=v,v?'Ya se ve en la tienda':'Oculto en la tienda')}
 if(d.bor){const n=prod(d.bor).nombre;cambiar(x=>x.productos=x.productos.filter(p=>p.id!==d.bor),`Borrado: ${n}`)}
 if(d.qf){ed.fotos.splice(+d.qf,1);minis()}if(d.port){ed.fotos.unshift(ed.fotos.splice(+d.port,1)[0]);minis()}
 if(d.vfo){leerVars();const v=ed.variantes[d.vfo],f=ed.fotos[d.j];v.foto=v.foto===f?'':f;variantes();document.querySelector(`[data-vfo="${d.vfo}"][data-j="${d.j}"]`)?.focus()}
 if(d.qv){leerVars();ed.variantes.splice(+d.qv,1);variantes()}})

/* Entrada */
const ver=v=>{for(const i of['vEspera','vEntrar','vEmpezar','vPanel'])$(i).hidden=i!==v;$('salir').hidden=v==='vEspera'||v==='vEntrar'}
const MAL='El mail o la contraseña no coinciden.',FALLA={'auth/wrong-password':MAL,'auth/user-not-found':MAL,'auth/invalid-credential':MAL,'auth/invalid-email':'Revisá el mail.','auth/too-many-requests':'Demasiados intentos. Esperá unos minutos.','auth/user-disabled':'Esa cuenta está deshabilitada.'}
const falla=e=>FALLA[e.code]||'No se pudo entrar. Fijate si tenés internet y probá de nuevo.'
$('fI').onsubmit=async e=>{e.preventDefault();$('eI').textContent='';if(!$('iM').value.trim()||!$('iC').value)return $('eI').textContent='Completá el mail y la contraseña.';$('bI').disabled=true;try{await N.entrar($('iM').value.trim(),$('iC').value);$('iC').value=''}catch(x){$('eI').textContent=falla(x)}$('bI').disabled=false}
$('olvide').onclick=async()=>{const m=$('iM').value.trim();if(!m)return $('eI').textContent='Escribí tu mail arriba y volvé a tocar.';try{await N.olvide(m)}catch(x){if(x.code!=='auth/user-not-found')return $('eI').textContent=falla(x)}$('eI').textContent='Si ese mail tiene cuenta, le llega un mensaje para cambiar la contraseña.'}
$('salir').onclick=()=>N.salir()
function local(){try{const d=sanear(JSON.parse(localStorage.getItem(CLAVE)));return d.productos.length?d:null}catch{return null}}
async function entrar(){try{E=await leerCatalogo()}catch{$('tEsp').textContent='No pudimos conectar. Fijate si tenés internet.';$('otraVez').hidden=false;return ver('vEspera')}
 if(!E){$('eLocal').hidden=!local();return ver('vEmpezar')}
 pintar();ajustes();ver('vPanel');limpiar();traerPedidos();traerRemi();olvidar()}
$('otraVez').onclick=()=>location.reload()
/* Borra las fotos que se sacaron hace más de un día. */
async function limpiar(){const v=Object.keys(E.basura).filter(k=>Date.now()-E.basura[k]>864e5&&!refs(E).has(k)).slice(0,50);if(!v.length)return;try{for(const k of v)if(/^[a-z0-9]+$/.test(k))await Promise.all([N.borrar(k+'g'),N.borrar(k+'m')]);await cambiar(d=>v.forEach(k=>delete d.basura[k]))}catch{}}
const abrirImg=u=>new Promise((s,n)=>{const i=new Image;i.onload=()=>s(i);i.onerror=n;i.src=u})
async function empezar(d){const bs=document.querySelectorAll('#vEmpezar button');bs.forEach(b=>b.disabled=true);$('eZ').textContent='Guardando…'
 try{for(const p of d.productos){p.fotos=await Promise.all(p.fotos.map(async f=>JPG.test(f)?achicar(await abrirImg(f)):f));await subirFotos(p)}await N.crear(sanear(d));$('eZ').textContent='';await entrar()}catch(x){if(x.message==='ya-existe')await entrar();else $('eZ').textContent=motivo(x)}bs.forEach(b=>b.disabled=false)}
$('eLocal').onclick=()=>empezar(local());$('eMuestra').onclick=()=>empezar(inicial());$('eVacia').onclick=()=>{const d=inicial();d.productos=[];d.ajustes.muestra=false;empezar(d)}
N.sesion(async u=>{E=null;remi={};$('recibo').innerHTML='';$('fRe').reset();$('fR').reset();peds=vtas=[];$('pedidos').innerHTML=$('ventas').innerHTML='';tab('tP');document.querySelectorAll('dialog[open]').forEach(d=>d.close());$('lista').innerHTML='';if(!u)return ver('vEntrar')
 $('tEsp').textContent='Entrando…';$('otraVez').hidden=true;ver('vEspera')
 try{if(!await N.permiso()){await N.salir();$('eI').textContent=`Esa cuenta no tiene permiso para este panel. Su UID es ${u.uid}`;return}}catch{$('tEsp').textContent='No pudimos conectar. Fijate si tenés internet.';$('otraVez').hidden=false;return}
 entrar()})
