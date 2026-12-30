# ReMATEando

- `index.html` y `tienda.js`: la tienda que ven los clientes.
- `panel.html` y `panel.js`: el panel del vendedor, con mail y contraseña.
- `comun.js`: lo que usan las dos. `config.js`: datos públicos de Firebase.
- `firestore.rules`: quién puede leer y escribir. Se pega en Firebase, en Firestore > Reglas, con el UID del vendedor. Si cambia en el repo, hay que volver a publicarla ahí antes de mergear.
- `nube.js`: conexión del panel con Firebase, ya empaquetada. El código está en `fuente/nube.js`.

## Pasarle la tienda a otra cuenta
1. En Firebase > Authentication, crear el usuario nuevo y copiar su UID.
2. En Firestore > Reglas, cambiar el UID y publicar.
3. En Configuración > Usuarios y permisos, agregarlo como propietario.

## Si se toca el código
- Al cambiar un `.js` o el `.css`, subir el número de `?v=` en los dos HTML.
- Para rehacer `nube.js`: `npm i firebase@13.5.1 esbuild` y `npx esbuild fuente/nube.js --bundle --minify --format=iife --global-name=Nube --outfile=nube.js`.
- Pruebas de las reglas: `pruebas/reglas.mjs`, con el emulador de Firebase.

## Publicación
La tienda se publica con Cloudflare Pages en https://remateandomates.pages.dev, conectada a este repositorio: cada cambio que entra a `main` se publica solo.

- Comando de build: `mkdir sitio && cp -r *.html *.js *.css *.webmanifest _headers img sitio`
- Carpeta de salida: `sitio`

`_headers` tiene las cabeceras de seguridad. Mientras siga activo el proyecto anterior de Workers, `wrangler.jsonc` y `.assetsignore` son de ese.

Al cambiar la dirección, actualizar las tres menciones en `index.html` (canonical, og:url y og:image).

## Importar productos
El botón Importar del panel recibe un `.json` así. Sin precio, el producto queda oculto. Los que ya existen con el mismo nombre no se repiten. Con `"reemplaza": ["Mate rojo", "Mate negro"]` un producto ocupa el lugar de esos sueltos, solo si siguen ocultos, sin stock y sin precio (o con el mismo precio). En un color, `foto` es la posición de su foto en la lista, desde 0.

```
{"formato": "productos-1", "productos": [{"nombre": "Mate", "cat": "Mates", "tipo": "Madera", "precio": 30000, "stock": 2,
  "desc": "", "visible": true, "fotos": ["data:image/jpeg;base64,..."], "variantes": [{"nombre": "Azul", "stock": 1, "foto": 0}]}]}
```
