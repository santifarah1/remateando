/* Con el emulador de Firestore y Auth andando, y las reglas con el UID "duenio":  node pruebas/reglas.mjs */
import{readFileSync}from'node:fs'
import{initializeTestEnvironment as env,assertFails as no,assertSucceeds as si}from'@firebase/rules-unit-testing'
import{doc,getDoc,getDocs,collection,setDoc,deleteDoc,serverTimestamp as ya}from'firebase/firestore'
const rules=readFileSync(process.env.REGLAS||new URL('../firestore.rules',import.meta.url),'utf8').replace('PEGAR_UID_ACA','duenio')
const e=await env({projectId:'demo-reglas',firestore:{rules,host:'127.0.0.1',port:8080}});await e.clearFirestore()
const D=e.authenticatedContext('duenio').firestore(),O=e.authenticatedContext('otro').firestore(),N=e.unauthenticatedContext().firestore()
const c=d=>doc(d,'tienda/catalogo'),f=(d,i='abc')=>doc(d,'fotos/'+i),J={d:'data:image/jpeg;base64,AAAA'},v=(rev,x={})=>({json:'{}',rev,fecha:ya(),...x})
let n=0;const t=async(q,p)=>{await p;n++;console.log('ok',q)}
await t('sin sesión no crea el catálogo',no(setDoc(c(N),v(1))))
await t('otra cuenta no crea el catálogo',no(setDoc(c(O),v(1))))
await t('el vendedor crea',si(setDoc(c(D),v(1))))
await t('cualquiera lee el catálogo',si(getDoc(c(N))))
await t('otra cuenta no cambia',no(setDoc(c(O),v(2))))
await t('el vendedor cambia',si(setDoc(c(D),v(2))))
await t('no se pisa una versión vieja',no(setDoc(c(D),v(2))))
await t('no entran campos de más',no(setDoc(c(D),v(3,{rol:'admin'}))))
await t('no entra otro tipo de dato',no(setDoc(c(D),v(3,{json:{}}))))
await t('no entra un catálogo gigante',no(setDoc(c(D),v(3,{json:'x'.repeat(900001)}))))
await t('no se borra el catálogo',no(deleteDoc(c(D))))
await t('lo privado es solo del vendedor',Promise.all([si(getDoc(doc(D,'tienda/privado'))),no(getDoc(doc(O,'tienda/privado'))),no(getDoc(doc(N,'tienda/privado')))]))
await t('solo el vendedor sube fotos',Promise.all([si(setDoc(f(D),J)),no(setDoc(f(O,'x'),J)),no(setDoc(f(N,'y'),J))]))
await t('una foto no se reemplaza',no(setDoc(f(D),J)))
await t('no entra algo que no es JPG',no(setDoc(f(D,'z'),{d:'data:text/html;base64,AAAA'})))
await t('no entra una foto gigante',no(setDoc(f(D,'z'),{d:J.d+'A'.repeat(700000)})))
await t('una foto suelta se ve, la lista completa no',Promise.all([si(getDoc(f(N))),no(getDocs(collection(N,'fotos')))]))
await t('solo el vendedor borra fotos',Promise.all([no(deleteDoc(f(O))),no(deleteDoc(f(N)))]).then(()=>si(deleteDoc(f(D)))))
await t('no se toca ninguna otra cosa',Promise.all([no(setDoc(doc(D,'otra/x'),{a:1})),no(getDoc(doc(N,'otra/x')))]))
console.log(n,'pruebas bien');await e.cleanup();process.exit()
