/* Acceso del panel a Firebase. Se empaqueta en ../nube.js (ver README). La tienda no lo usa. */
import{initializeApp}from'firebase/app'
import{initializeAuth,browserLocalPersistence,connectAuthEmulator,onAuthStateChanged,signInWithEmailAndPassword,signOut,sendPasswordResetEmail}from'firebase/auth'
import{collection,query,where,orderBy,limit,getDocs,getFirestore,connectFirestoreEmulator,doc,getDoc,setDoc,deleteDoc,runTransaction,serverTimestamp}from'firebase/firestore/lite'
/* Si dos celulares guardan a la vez, las reglas rechazan al segundo por versión vieja. Se vuelve a leer y se prueba otra vez. */
async function insistir(f){for(let i=0;;i++)try{return await f()}catch(e){if(i>=5||!['permission-denied','aborted','failed-precondition'].includes(e.code))throw e;await new Promise(r=>setTimeout(r,80*2**i*(.5+Math.random())))}}
export function abrir(FB){
 const app=initializeApp(FB),auth=initializeAuth(app,{persistence:browserLocalPersistence}),db=getFirestore(app)
 if(FB.emulador){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8080)}
 auth.languageCode='es'
 const cat=doc(db,'tienda','catalogo'),fila=(d,rev)=>({json:JSON.stringify(d),rev,fecha:serverTimestamp()})
 const peds=collection(db,'pedidos'),lista=s=>s.docs.map(x=>({id:x.id,d:x.data()})),hora=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v==='@ahora'?serverTimestamp():v]))
 return{
  sesion:f=>onAuthStateChanged(auth,f),
  entrar:(m,c)=>signInWithEmailAndPassword(auth,m,c),
  salir:()=>signOut(auth),
  olvide:m=>sendPasswordResetEmail(auth,m),
  permiso:async()=>{try{await getDoc(doc(db,'tienda','privado'));return true}catch(e){if(e.code==='permission-denied')return false;throw e}},
  crear:d=>runTransaction(db,async t=>{if((await t.get(cat)).exists())throw Error('ya-existe');t.set(cat,fila(d,1));return{datos:d,rev:1}}),
  /* Siempre parte de lo último que hay en la base, así dos celulares no se pisan. */
  /* ped: {id, escribir(actual)} guarda el pedido junto con el stock: o se hacen las dos cosas o ninguna. */
  cambiar:(f,ped)=>insistir(()=>runTransaction(db,async t=>{const s=await t.get(cat);if(!s.exists())throw Error('sin-catalogo')
   let r,q=null;if(ped){r=doc(db,'pedidos',ped.id);const x=await t.get(r);q=x.exists()?x.data():null}
   const{json,rev}=s.data(),n=f(JSON.parse(json),rev,q);t.set(cat,fila(n,rev+1))
   if(ped){const w=ped.escribir(q);w?t.set(r,hora(w)):t.delete(r)}
   return{datos:n,rev:rev+1}})),
  pedidos:async()=>lista(await getDocs(query(peds,orderBy('nuevo','desc'),limit(100)))),
  ventas:async(a,b)=>lista(await getDocs(query(peds,where('vendido','>=',a),where('vendido','<',b),orderBy('vendido','desc'),limit(1000)))),
  /* Ventas con datos de envío ya viejos, para borrarlos. */
  viejas:async f=>lista(await getDocs(query(peds,where('datos','<',f),orderBy('datos'),limit(100)))),
  /* Datos del remitente: van en pedidos porque ahí solo lee el vendedor. El catálogo es público. */
  remitente:async()=>{const s=await getDoc(doc(db,'pedidos','remitente'));return s.exists()?s.data():{}},
  tirar:id=>deleteDoc(doc(db,'pedidos',id)),
  reponer:(id,d)=>setDoc(doc(db,'pedidos',id),d),
  subir:(id,d)=>setDoc(doc(db,'fotos',id),{d}),
  borrar:id=>deleteDoc(doc(db,'fotos',id))}}
