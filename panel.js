let ed=null
const guardar=()=>{const ok=base.guardar(E);if(!ok)aviso('No se pudo guardar: este celular no tiene más espacio. Probá con menos fotos.');return ok}
/* Aplica un cambio y ofrece volver atrás. Si no entra en el guardado, no queda a medias. */
function cambiar(fn,txt){const antes=JSON.stringify(E);fn();if(!guardar()){E=JSON.parse(antes);pintar();return false}pintar();if(txt)aviso(txt,()=>{E=JSON.parse(antes);guardar();pintar()});return true}

function pintar(){const q=norm($('buscarP').value.trim())
 $('lista').innerHTML=E.productos.filter(p=>norm([p.nombre,p.cat,p.tipo].join(' ')).includes(q)).map(p=>{const s=stock(p),i=esc(p.id);return`<div class="fila ${p.visible?'':'off'}"><div class="foto">${img(p)}</div><b>${esc(p.nombre)}</b><span>${$$(p.precio)}, ${s?`stock ${s}`:'<b class="mal">sin stock</b>'}${p.visible?'':', oculto'}${p.variantes.length?`<br><span class="nota">${p.variantes.map(v=>`${esc(v.nombre)} ${v.stock}`).join(', ')}</span>`:''}</span><div class="ac"><button data-ed="${i}">Editar</button><button class="b2" data-vendi="${i}" ${s?'':'disabled'}>Vendí uno</button><button class="b2" data-ocul="${i}">${p.visible?'Ocultar':'Mostrar'}</button><button class="b2 mal" data-bor="${i}">Borrar</button></div></div>`}).join('')||'<p style="padding-block:24px">No hay productos para mostrar.</p>'}
function ajustes(){const a=E.ajustes;$('aWa').value=a.wa.replace(/^549/,'');$('aEnvio').value=a.envio;$('aCats').value=a.cats.map(c=>c+(a.tipos[c]?.length?': '+a.tipos[c].join(', '):'')).join('\n');$('aMuestra').checked=a.muestra;$('eA').textContent=''}

/* 25.000 / 25000 / 25.000,50 / 25000.50 */
function numero(t){t=t.replace(/[$\s]/g,'');if(/^\d+\.\d{1,2}$/.test(t))return+t;if(!/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(t))return NaN;return+t.replace(/\./g,'').replace(',','.')}
function telefono(t){let d=t.replace(/\D/g,'').replace(/^0+/,'');if(d.length>10)d=d.replace(/^549?/,'').replace(/^0/,'');return d.length===10?'549'+d:null}
const nid=x=>x+Date.now().toString(36)+Math.random().toString(36).slice(2,6)
const stOk=t=>/^\d{1,5}$/.test(t)
/* Quita repetidos sin mirar mayúsculas ni acentos. */
const unicos=l=>[...new Map(l.map(c=>c.trim().slice(0,30)).filter(Boolean).reverse().map(c=>[norm(c),c])).values()].reverse()

const minis=()=>$('minis').innerHTML=ed.fotos.map((f,i)=>`<div><div class="foto">${fotoOk(f)?`<img src="${f}" alt="Foto ${i+1}">`:''}</div>${i?`<button type="button" class="txt" data-port="${i}">Portada</button>`:''}<button type="button" class="txt mal" data-qf="${i}">Quitar</button></div>`).join('')
const verP=()=>{const n=numero($('eP').value);$('verP').textContent=$('eP').value?(n>0?'Se va a ver así: '+$$(n):'Escribilo así: 25.000'):''}
const tipos=()=>{const l=[...new Set([...(E.ajustes.tipos[$('eC2').value]||[]),...(ed.cat===$('eC2').value&&ed.tipo?[ed.tipo]:[])])];$('eT').innerHTML='<option value="">Sin tipo</option>'+l.map(t=>`<option>${esc(t)}</option>`).join('');$('eT').value=l.includes(ed.tipo)?ed.tipo:''}
const variantes=()=>{$('vars').innerHTML=ed.variantes.map((v,i)=>`<div class="vf"><input data-vn="${i}" value="${esc(v.nombre)}" maxlength="30" placeholder="Negro" aria-label="Color o tamaño ${i+1}"><input data-vs="${i}" value="${esc(v.stock)}" inputmode="numeric" placeholder="Stock" aria-label="Stock de ${i+1}"><button type="button" class="b2 mal" data-qv="${i}" aria-label="Quitar ${i+1}">✕</button></div>`).join('');$('lS').hidden=!!ed.variantes.length}
const leerVars=()=>{document.querySelectorAll('[data-vn]').forEach(i=>ed.variantes[i.dataset.vn].nombre=i.value.trim());document.querySelectorAll('[data-vs]').forEach(i=>ed.variantes[i.dataset.vs].stock=i.value.trim())}

function editar(p){const nuevo=!p;ed=p?structuredClone(p):{id:nid('p'),nombre:'',cat:E.ajustes.cats[0],tipo:'',precio:'',stock:1,desc:'',fotos:[],dest:false,visible:true,variantes:[]}
 $('edT').textContent=nuevo?'Agregar producto':'Editar producto';$('eC2').innerHTML=[...new Set([...E.ajustes.cats,ed.cat])].map(c=>`<option>${esc(c)}</option>`).join('')
 $('eN').value=ed.nombre;$('eP').value=nuevo?'':ed.precio.toLocaleString('es-AR');$('eS').value=ed.stock;$('eC2').value=ed.cat;$('eD').value=ed.desc;$('eV').checked=ed.visible;$('eX').checked=ed.dest;$('eE').textContent='';minis();verP();tipos();variantes();$('dEd').showModal();$('dEd').scrollTop=0}

/* Se vuelve a dibujar cada foto: queda liviana y sin los datos de ubicación del celular. */
async function achicar(a){const b=await createImageBitmap(a),k=Math.min(1,900/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,b.width*k);c.height=Math.max(1,b.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.74)}
$('eF').onchange=async e=>{const fs=[...e.target.files],de=ed;e.target.value='';$('eE').textContent='';for(const f of fs){if(de.fotos.length>=4){$('eE').textContent='Entran hasta 4 fotos.';break}try{de.fotos.push(await achicar(f))}catch{$('eE').textContent='Una foto no se pudo abrir. Probá con otra.'}}if(ed===de)minis()}

$('fE').onsubmit=e=>{e.preventDefault();leerVars();const pr=numero($('eP').value),vs=ed.variantes,st=$('eS').value.trim(),nombre=$('eN').value.trim()
 const er=!nombre?['Poné el nombre.','eN']:!(pr>0)?['Revisá el precio. Por ejemplo: 25.000','eP']
 :vs.some(v=>!v.nombre||!stOk(String(v.stock)))?['Completá el nombre y el stock de cada color o tamaño.']
 :new Set(vs.map(v=>norm(v.nombre))).size<vs.length?['Hay dos colores o tamaños con el mismo nombre.']
 :!vs.length&&!stOk(st)?['El stock tiene que ser un número, desde 0.','eS']:null
 if(er){$('eE').textContent=er[0];if(er[1])$(er[1]).focus();return}
 const f={...ed,nombre,precio:pr,stock:vs.length?0:+st,variantes:vs.map(v=>({...v,stock:+v.stock})),cat:$('eC2').value,tipo:$('eT').value,desc:$('eD').value.trim(),visible:$('eV').checked,dest:$('eX').checked}
 const nuevo=!prod(f.id)
 if(cambiar(()=>{const i=E.productos.findIndex(p=>p.id===f.id);if(i<0)E.productos.unshift(f);else E.productos[i]=f})){$('dEd').close();aviso(nuevo?'Producto agregado':'Cambios guardados')}else $('eE').textContent='No entró en este celular. Sacá alguna foto y probá de nuevo.'}

$('fA').onsubmit=e=>{e.preventDefault();const t=$('aWa').value.trim(),w=t?telefono(t):'',mapa={}
 const filas=$('aCats').value.split('\n').map(r=>{const i=r.indexOf(':');return i<0?[r,'']:[r.slice(0,i),r.slice(i+1)]}),cs=unicos(filas.map(f=>f[0]))
 for(const c of cs)mapa[c]=unicos(filas.filter(f=>norm(f[0].trim().slice(0,30))===norm(c)).flatMap(f=>f[1].split(',')))
 const falta=E.productos.map(p=>!cs.includes(p.cat)?p.cat:p.tipo&&!mapa[p.cat].includes(p.tipo)?`${p.cat}: ${p.tipo}`:'').find(Boolean)
 $('eA').textContent=w===null?'El WhatsApp tiene que tener 10 números, con el código de área y sin 0 ni 15.':!cs.length?'Poné al menos una categoría.':falta?`Todavía hay productos en “${falta}”. Cambialos antes de sacarlo.`:''
 if($('eA').textContent)return
 if(cambiar(()=>Object.assign(E.ajustes,{wa:w,envio:$('aEnvio').value.trim(),cats:cs,tipos:mapa,muestra:$('aMuestra').checked}))){ajustes();aviso('Ajustes guardados')}}

const pct=()=>{const t=$('mP').value.trim().replace('%','').replace(',','.');return/^[+-]?\d+(\.\d+)?$/.test(t)?+t:NaN}
const delMas=()=>E.productos.filter(p=>!$('mC').value||p.cat===$('mC').value),nuevoP=p=>Math.max(100,Math.round(p.precio*(1+pct()/100)/100)*100)
$('fM').oninput=()=>{const p=delMas()[0],n=pct();$('mV').textContent=p&&n?`${delMas().length} productos. Ejemplo: ${p.nombre} pasa de ${$$(p.precio)} a ${$$(nuevoP(p))}.`:'Se redondea a la centena.'}
$('fM').onsubmit=e=>{e.preventDefault();const n=pct();if(!n||n<=-90||n>500)return $('eM').textContent='Poné un porcentaje, por ejemplo 10 o -10.';const l=delMas();if(!l.length)return $('eM').textContent='No hay productos en esa categoría.';$('dMas').close();cambiar(()=>l.forEach(p=>p.precio=nuevoP(p)),`Precios cambiados: ${l.length}`)}
$('masivo').onclick=()=>{$('mC').innerHTML='<option value="">Todas</option>'+E.ajustes.cats.map(c=>`<option>${esc(c)}</option>`).join('');$('mP').value='';$('eM').textContent='';$('fM').oninput();$('dMas').showModal()}

$('nuevo').onclick=()=>editar();$('eP').oninput=verP;$('eC2').onchange=tipos;$('buscarP').oninput=pintar
$('masVar').onclick=()=>{leerVars();ed.variantes.push({id:nid('v'),nombre:'',stock:ed.variantes.length?'':$('eS').value.trim()});variantes();document.querySelector(`[data-vn="${ed.variantes.length-1}"]`).focus()}
const tab=a=>{$('sA').hidden=!a;$('sP').hidden=a;$('tA').ariaSelected=a;$('tP').ariaSelected=!a;if(a)ajustes()}
$('tA').onclick=()=>tab(true);$('tP').onclick=()=>tab(false)
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset
 if(d.ed)editar(prod(d.ed))
 if(d.vendi){const p=prod(d.vendi);if(p.variantes.length){$('ven').innerHTML=p.variantes.map(v=>`<button class="b2" data-vp="${esc(p.id)}" data-vv="${esc(v.id)}" ${v.stock?'':'disabled'}>${esc(v.nombre)}, quedan ${v.stock}</button>`).join('');$('dVen').showModal()}else cambiar(()=>prod(d.vendi).stock--,'Descontado del stock')}
 if(d.vp){$('dVen').close();cambiar(()=>prod(d.vp).variantes.find(v=>v.id===d.vv).stock--,'Descontado del stock')}
 if(d.ocul)cambiar(()=>{const p=prod(d.ocul);p.visible=!p.visible},'Listo')
 if(d.bor){const n=prod(d.bor).nombre;cambiar(()=>E.productos=E.productos.filter(p=>p.id!==d.bor),`Borrado: ${n}`)}
 if(d.qf){ed.fotos.splice(+d.qf,1);minis()}if(d.port){ed.fotos.unshift(ed.fotos.splice(+d.port,1)[0]);minis()}
 if(d.qv){leerVars();ed.variantes.splice(+d.qv,1);variantes()}})
pintar();ajustes()
