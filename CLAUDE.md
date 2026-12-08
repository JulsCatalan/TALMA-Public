# CLAUDE.md — TALMA-Public

Dos cosas muy distintas en un solo repo, y conviene no confundirlas:

1. **La landing** (`/`) — donde se vende. Quien la lee está decidiendo si
   contrata.
2. **El formulario público** (`/canal/:slug` o similar) — donde se denuncia.
   Quien lo abre puede estar asustado y jugándose el empleo.

**Solo frontend.** No tiene backend propio: consume la API de
`TALMA-Cliente`. **Leer primero `../CLAUDE.md`** (la raíz) para las reglas
comunes.

```
React + Vite + Tailwind v4 + GSAP · src/
  SiteRoutes.tsx  todas las páginas del sitio, en un solo archivo de JS (App.tsx carga aparte el formulario)
  pages/       HomePage (solo compone) · PublicComplaintForm · PublicTrackingPage · About · Privacy · Terms · Cookies · NotFound · las del navbar
  components/  shared/ (Navbar, Footer, ErrorBoundary, pageMeta…) · landing/ (una sección por fichero) · channel/ (el marco del formulario y la consulta, sus textos y sus errores)
  api/         http.ts · channel.api.ts · complaint.api.ts · packages.api.ts · contact.api.ts · files.ts (reglas de adjuntos)
  theme/       semantics.ts (espejo del de Cliente: estado, prioridad, tipo)
```

**Arranca en el 5175, con `strictPort`.** Eso es deliberado: Vite se mueve
solo al siguiente puerto libre, y cuando lo hizo el backend dejó de aceptar
sus peticiones por CORS. El síntoma era **una sección de precios vacía**, que
no se parece en nada a un problema de puertos y costó encontrar. Si hace
falta otro puerto, hay que añadirlo también a `allowedOrigins` en
`../TALMA-Cliente/src/app.js`.

> **Desplegado en producción el 26-nov-2026** (`64141b5`, `main` = `develop`).
> Render despliega solo desde `main` y tardó menos de un minuto. Se esperó a
> que Cliente tuviera `POST /api/contact-requests` respondiendo 201 en
> producción, para que «Agendar una demo» no saliera fallando.
>
> **No hacer `stash drop`:** el `stash@{0}` es el respaldo de antes del rediseño.
> Antes de tocar nada, mira `git status` y `git diff`.

> **6-dic-2026:** la auditoría de las tres plataformas está **sin commitear**
> en `develop` (61 ficheros cambiados, 3 de ellos borrados, y 8 nuevos).
> `main` sigue en `6c4970c` (29-nov): nada de esto está desplegado. Ver
> §«6-dic-2026 · Auditoría de las tres plataformas».

## ⚠️ Antes de `npm run dev`: el `.env` apunta a la API de PRODUCCIÓN

Medido el 6-dic-2026. `VITE_API_URL` del `.env` local es la API desplegada de
Cliente, no la del 3000. **No se tocó el `.env`.**

- **Hoy falla en vez de escribir**: el CORS de producción rechaza
  `localhost:5175` (500; desde `talmatech.com`, 200). Por eso en local no salen
  precios y el canal dice «No pudimos cargar el canal». **Esa es la única barrera**: si
  producción llegara a admitir ese origen, cada envío desde local crearía un
  registro en la base que sirve producción y mandaría correos reales a la empresa.
- **Para trabajar en local**: un `.env.development` (git lo ignora) con
  `VITE_API_URL=http://localhost:3000/api` y Cliente levantado en el 3000.
  Vite lo lee solo con `npm run dev`, no al compilar. **`.env.local` no**: Vite
  también lo lee en `npm run build`. Cambiar el propio `.env` es la otra
  opción, y la decide Juls.
- **Ni así se está aislado**: el `.env` de Cliente apunta a la base de testing
  (…qlltoz), que según el 26-nov es también la que sirve producción, y Cliente
  manda correos de verdad por SES también en local. Un envío de prueba
  necesita base y correo falsos, como el sandbox de la auditoría, que no está
  en el repo.

---

## El formulario público · lo que no se toca sin pensarlo

**El color lo elige el cliente y NO sigue al tema del panel.** El panel del
administrador tiene modo oscuro; esto no, porque lo ve el denunciante y lleva
la identidad de SU empresa, no la nuestra. Un barrido automático lo convirtió
una vez a las variables del tema y hubo que revertirlo. Desde el 24-nov los
colores van en variables CSS (`--p`, `--on-p`, `--p-ui`…), pero son las del
CANAL, calculadas en `components/channel/theme.ts` a partir de
`primary_color`; no tienen nada que ver con el tema del sitio.

**Al marcar «enviar de forma anónima», los campos de nombre y correo salen
del DOM.** No se ocultan con CSS. Si solo se ocultaran, los valores seguirían
ahí y se enviarían — en un canal de denuncias eso no es un detalle técnico,
es exponer a quien confió en el anonimato.

> **Y no bastaba con sacarlos del DOM (arreglado el 24-nov-2026).** Lo que se
> escribía ANTES de marcar «anónimo» seguía en el estado de React, y el envío
> lo incluía: nombre y correo viajaban al servidor. El servidor los ponía a
> `null` al guardar, así que no quedaban en la base, pero ya habían viajado.
> Se vio interceptando el envío; ahora `handleSubmit` no los manda si la casilla
> está marcada. **La prueba que vale es esa**: escribir nombre y correo, marcar
> anónimo DESPUÉS y mirar el cuerpo del POST. Enviada de verdad contra la base
> de testing: folio **EMP-2026-0030**, anónimo, nombre y correo en `null`.

**Los textos hablan de usted y no prometen de más (24-nov-2026).**
- **El código de seguimiento sirve para CONSULTAR el caso** desde que existe
  `/canal/:slug/seguimiento` (ver abajo). Durante unas horas del 24-nov fue
  solo «la referencia de su caso», porque la consulta no existía: no se promete
  lo que no hay. **Esa promesa depende del endpoint de Cliente**, y por eso
  Public no se despliega antes que él.
- **El mensaje de éxito por defecto** (sale si la empresa no escribió el suyo)
  ya no promete un «equipo legal» que «se pondrá en contacto»: el canal es de la
  empresa, no nuestro, y a quien envía en anónimo no se le puede contactar.
- **La casilla de anónimo dice lo que hace**: «No se envían su nombre, su correo
  ni su teléfono», en vez de «Tu identidad será completamente confidencial».
- **Las maquetas de la landing copian estos textos** (`mock.tsx`,
  `HowItWorks.tsx`). Si cambia uno aquí, cambia allá.

**La promesa del código de seguimiento va ANTES de enviar.** Ya existía, pero
solo aparecía en la pantalla de confirmación: se descubría cuando ya no
servía para decidir. Quien duda está calculando si va a perder el hilo del
caso, y la respuesta estaba una pantalla más allá.

**El selector ES|EN va en el flujo, alineado con la tarjeta.** Estaba
`fixed top-5 left-5`, anclado a la esquina de la VENTANA: en pantalla ancha
flotaba sobre el vacío y tapaba la esquina al hacer scroll. Ahora es una sola
pieza (`LangToggle` en `components/channel/ChannelChrome.tsx`) que usan todos
los estados: formulario, confirmación, canal no encontrado y consulta.

**Los dos idiomas van a la par.** Cualquier texto nuevo necesita su pareja;
el fichero ya lleva las dos versiones juntas.

**Lo que el canal acepta lo decide el backend.** Desde el 8-nov-2026 solo
imagen, video y audio, validando MIME, extensión y los bytes reales. No
anunciar aquí tipos que el servidor va a rechazar: la lista real vive en
`../TALMA-Cliente/src/utils/fileTypes.js` (antes `tiposDeArchivo.js`).

**Hay límite de envíos por canal y por remitente.** Si se toca esta pantalla,
contemplar la respuesta 429. Desde el 24-nov-2026 **el texto es nuestro, no el
del servidor**: «Recibimos demasiados envíos desde su conexión. Espere un
momento y vuelva a intentarlo», con su pareja en inglés. El del servidor tutea,
porque lo comparte con el panel, y llega en un solo idioma. Juls: «debiese ser
como "espere un momento"». Lo mismo con la red caída: texto propio, y dice que
lo escrito sigue ahí. Los demás errores se traducen por su `error_code`
(`components/channel/errors.ts`, ES y EN); un código que no se conoce enseña el
`message` del servidor tal cual. **Desde el 25-nov los errores del envío salen junto al
botón**, no en un aviso arriba a la derecha (en el celular quedaba fuera de la
vista), y el formulario ya no usa `react-hot-toast`: se quitó del proyecto.

### El rediseño, aprobado e implementado (24-nov-2026)

Juls: «me gustó el rediseño». Maqueta en
https://claude.ai/artifact/KKxVyELvh7N8mX4pqMax6j. Son las piezas del panel
de Cliente (`Pane`: caja blanca con encabezado, esquina recta, familia
`neutral`) con los colores de cada empresa. El marco vive en
`components/channel/` y lo comparten el formulario y la consulta:

| Fichero | Qué tiene |
|---|---|
| `theme.ts` | `channelVars()`: de `primary_color` saca el relleno, el texto encima (blanco o casi negro, el que más contraste dé), una versión para líneas que llega a 3:1 sobre blanco y dos tintes. `FOCUS_RING`. |
| `ChannelChrome.tsx` | `ChannelPage` (fondo, título de la pestaña, `lang` del documento), `LangToggle`, `ChannelHeader`, `Pane`, `ChannelFooter`, `ChannelLoading`, `ChannelNotFound` |
| `strings.ts` | los textos del marco, ES y EN |

**Por qué el color se calcula y no se usa tal cual.** Antes el botón llevaba
siempre texto blanco: con una empresa de color amarillo era ilegible. Probado
con cuatro combinaciones —vino sobre beige, amarillo, celeste sobre fondo casi
negro y navy—, todas pasan axe.

**Nada suelto sobre el fondo de la empresa**, que puede ser oscuro: todo va en
cajas blancas. Lo único suelto es `LangToggle`, y lleva su propio blanco.

**Lo que cambió además de la apariencia**, comprobado con teclado y axe:
- el tipo de registro es un grupo de radios de verdad (flechas para cambiar);
  antes eran botones sin estado,
- «anónimo» es un interruptor (`role="switch"`), y sigue siendo el checkbox
  `#is_anonymous`: los campos de identidad siguen saliendo del DOM,
- cada campo tiene su etiqueta asociada (`htmlFor`/`id`), antes no,
- el selector de archivos se alcanza con el teclado (`sr-only`, no `hidden`),
- campos a 16 px: a 14, Safari en iPhone acerca la pantalla al tocarlos,
- los legales del pie abren en otra pestaña: en la misma se perdía lo escrito,
- al enviar, la página sube y el foco va al título de la confirmación,
- la confirmación tiene «Copiar» para el código y «Consultar su caso».

**Las maquetas de la landing también se rehicieron** (Juls: «actualízalas»):
el teléfono de «Cómo funciona», Producto y Hoteles (`ReportFormBody`), y la
confirmación (`ConfirmationBody`). Usan `channelVars()`, **la misma función
que el formulario real**, así que el color sale igual en los dos sitios. Los
códigos de ejemplo de todas las páginas pasaron al formato nuevo
(`H7QK-2M9X-TR4C-8WZB`); el del caso que se sigue en «Cómo funciona» es
`SAMPLE_CODE`, en `mock.tsx`.

### La consulta por código · `/canal/:slug/seguimiento` (24-nov-2026)

`PublicTrackingPage.tsx`. Juls la pidió para los TRES tipos de registro. Va en
el archivo de JS del formulario, no en el del sitio.

- **El código nunca va en una URL.** La petición es
  `POST /api/complaints/public/:slug/track` con `{ tracking_code }`
  (`complaintApi.trackPublic`). Desde la confirmación, el código pasa **en
  memoria** (`components/channel/handoff.ts`), no en el estado del router: ese
  estado vive en `history.state`, y si el canal no cargaba el código se quedaba
  en el historial (25-nov-2026). Al recargar, el campo sale vacío.
- **Solo se dice «no existe» cuando el servidor lo dice con el contrato**: 404
  con `error: 'tracking_not_found'`. Un 500 (`internal_error`), una red caída o
  un backend sin la ruta dan «No pudimos consultar en este momento». A quien
  tiene un código válido no se le puede decir que su caso no existe.
- **El 429 lleva texto propio, de usted**: el del servidor tutea, porque lo
  comparten los limitadores del panel.
- **No se valida el formato en el cliente.** Hay dos: los nuevos
  (`B6GZ-14VW-KKVM-3230`, base32 de Crockford) y los viejos `TRACK-…`. Aquí
  solo se quitan espacios y se pasa a mayúsculas; el resto lo hace el servidor.
- **Se enseña lo mínimo**: tipo, folio, fecha y tres pasos (Recibido · En
  revisión · Cerrado). «Esperando respuesta legal» llega como `in_review`, y
  `closed_at` solo viene si está cerrado. Nunca el contenido.

**Probado contra la API real** (Cliente local, base de testing): un envío
anónimo de verdad, **EMP-2026-0032**, con nombre, correo y teléfono escritos
antes de marcar anónimo. No viajaron en el POST, y en la base están en `null`.
Su código nuevo abre la consulta. Los códigos viejos de 0030 y 0031,
tecleados en minúsculas y con espacios, también la abren. Uno inventado da el
404 del contrato.

---

## La landing · lo que ya mordió una vez

**Los precios salen del backend, no del código.** `GET /subscription/packages`
es público. Antes estaban escritos a mano en `HomePage.tsx`, y para cuando se
conectaron **la landing ya mentía**: anunciaba «Avanzado · 8 usuarios» cuando
el plan real daba 10, y seguía ofreciendo un «Pro» que se había retirado.

No fue descuido de nadie: es lo que pasa siempre que el mismo precio vive en
dos sitios y solo uno es el que cobra. **No volver a escribir un precio
aquí.**

**Si la API no contesta, la sección NO se queda muda.** Ofrece el correo de
contacto. Lo que **no** hace es inventar una cifra: un precio equivocado en
la portada es peor que ninguno, porque lo que se cobra después no coincide
con lo prometido.

**`tier_name` se traduce en el cliente** (`planName`), igual que en el
panel. Los valores siguen en inglés en la base, de la que tiran los otros dos
repos.

**El catálogo son dos familias cruzadas**, con y sin asesoría legal, tres
planes cada una: Starter 3 · Avanzado 10 · Premium 15 usuarios. Si se
muestran las seis juntas, «Starter» aparece dos veces a precios que se
diferencian en más de mil pesos y parece un error. En el panel eso se
resolvió con un interruptor de asesoría.

**⚠️ Mientras exista un plan de prueba, sale aquí.** `stripe:test-plan` en
Cliente inserta un plan con `active: true`, así que «[TEST] Plan $20 MXN»
aparece en la página de precios **pública**. Antes no pasaba, porque los
precios estaban a mano. Limpiarlo con `stripe:test-plan:clean` en cuanto
termine la prueba.

---

## Los adjuntos · el default se cierra, nunca se abre (9-nov-2026)

El formulario ya no adivina qué archivos acepta el servidor: **se lo pregunta**.
`GET` de configuración del canal devuelve dos cosas nuevas —y las dos son
campos añadidos, así que un backend anterior sigue funcionando—:

| Campo | Para qué |
|---|---|
| `allowed_file_types` | ahora es la lista **EFECTIVA**, nunca la columna en crudo |
| `file_size_limits_mb` | los topes por familia: imagen 25 · video 500 · audio 100 |

**Por qué importa la primera.** En el backend, `null` o `[]` significan «los
del sistema», no «todos». Pero esa lista va al `accept` del selector de
archivos, y **ahí vacío significa aceptar cualquier cosa**. El denunciante
elegía un PDF, esperaba a que subiera entero, y el servidor se lo rechazaba al
final. Es el peor momento posible para decir que no, y a la persona que menos
margen tiene para insistir.

Por eso, si la lista llegara vacía, se cae a **la lista del sistema** y no a
«todo». Vive en `src/api/files.ts`, espejo de `src/utils/fileTypes.js` del
backend con sus alias (`audio/x-m4a`, `.opus`, `.heif`, sin tipo…). **No autoriza
nada** —el servidor sigue validando MIME, extensión y los primeros bytes— pero
evita ofrecer lo que va a ser rechazado.

**Y el tamaño es el MENOR de dos**, no uno: el que puso el cliente para su
canal y el de la familia del archivo. Comprobando solo el del canal, un video
legítimo se rechazaba aquí sin motivo, o una imagen enorme pasaba y moría tras
subirse. Si el backend no manda `file_size_limits_mb`, se usa solo el del
canal, que es el comportamiento anterior.

## Seguridad · `react-router-dom` subido (10-nov-2026)

De 7.13.0 a **7.18.5**, dentro del mismo mayor, por una vulnerabilidad alta.
Lo que queda en `npm audit` —12 altas— es **toda la cadena de compilación**
(vite, rollup, postcss, nanoid, picomatch…), nada que llegue al navegador de
un visitante. Se comprobó una por una contra `dependencies` y
`devDependencies`.

> Este repo **no tiene backend ni cookies propias**, así que el CSRF y el
> JWT que se arreglaron en Cliente y Admin el 10-nov no le aplican. Lo que sí
> comparte es la API de Cliente, y de ahí viene el punto de abajo sobre los
> adjuntos.

---

## Auditoría completa (25-nov-2026)

Juls: «audit completo de lo de public, vulnerabilidad, errores, bugs, mejorar,
todo». Tres revisiones en paralelo (seguridad, formulario y consulta, sitio),
cada hallazgo comprobado en el código antes de tocarlo. Lo que es del backend se
le pasó a la sesión de Cliente, que lo verificó y arregló lo suyo.

**Seguridad y privacidad del canal**
- **Adjuntos en anónimo con nombre neutro** (`adjunto-1.jpg`): el nombre
  original («Grabación Juan Pérez.m4a») llegaba a la empresa. Cliente hace lo
  mismo en el servidor y además **quita los metadatos** (GPS, hora, teléfono)
  de JPEG, PNG y WebP. **HEIC, video y audio NO se limpian**: hace falta ffmpeg
  en Render, y eso lo decide Juls.
- `noindex` en `/canal/*` (`ChannelPage`): un canal se comparte, no se busca.
- `autoComplete="off"` en el formulario: Chrome sugería el título de una
  denuncia en otros formularios de esa computadora.
- **Atrás desde otro sitio recarga** las páginas del canal (`pageshow` con
  `persisted`): la caché del navegador devolvía la confirmación con su código.
- El slug se valida igual que en el backend (`SLUG_PATTERN`) y se codifica en
  todas las URL; las peticiones van con `credentials: 'omit'`; el logo con
  `referrerPolicy="no-referrer"`.

**Fallos del formulario que perdían trabajo o engañaban**
- **«No pudimos cargar el canal», con reintentar** (`ChannelUnavailable`): antes
  CUALQUIER fallo de red o del servidor decía que el canal no existía.
- **Enter en un campo de una línea ya no envía** (`blockEnterSubmit`): el «Ir»
  del celular mandaba el reporte a medias.
- **Soltar un archivo** en la zona lo adjunta; fuera de ella, ya no lo abre el
  navegador (se perdía lo escrito).
- **Los archivos se validan antes de subir**: tipo Y extensión (`api/files.ts`,
  espejo de `fileTypes.js`), tamaño por familia, duplicados, y tope de **10**
  (lo que acepta multer, aunque el canal diga hasta 20). Los rechazos salen
  junto a la zona y ya no tiran toda la selección. `max_file_size_mb` en null
  rechazaba todo (`Math.min(null, 25)` = 0).
- **Los topes de texto del servidor** como `maxLength` (descripción 20 000…):
  antes el rechazo llegaba DESPUÉS de subir todos los archivos. Pegar de más se
  recorta en vez de no hacer nada.
- **Archivos que el servidor no pudo guardar** (`files_failed_names`): la
  confirmación decía «recibida» sin más. Ahora lo avisa con los nombres que la
  persona eligió.
- «¿Ya envió un reporte?» abre la consulta **en otra pestaña** (con `?lang=en`
  si toca): en la misma se perdía lo escrito, y durante el envío el reporte se
  creaba sin que se viera el código.
- Cambiar de tipo ya no borra los campos de denuncia; la fecha no admite el
  futuro; el canal desactivado lleva texto propio, de usted (el del servidor
  tuteaba); el texto sobre el color de la empresa es negro puro (con un gris
  medio de marca, ni blanco ni casi negro llegaban a 4.5:1).
- El formulario y la consulta van en **un solo archivo de JS**
  (`pages/channelPages.ts`): separados, un despliegue entre la confirmación y
  «Consultar su caso» dejaba la pantalla en blanco.
- El foco ya no cae en `<body>` al quitar un archivo, al fallar un envío ni al
  llegar de otra página mientras el canal carga (`shared/pendingFocus.ts`).

**El sitio**
- «Agendar una demo» no hacía nada en Privacidad (tiene una sección
  `#contacto`); el formulario se marca con `data-contact-form`.
- El menú del celular tiene su propio scroll: con el teléfono de lado no se
  llegaba a «Crear cuenta» ni a la demo.
- El salto a `/#seccion` vive en `ScrollAndFocus` (App.tsx), no en el navbar:
  desde allí pisaba la posición restaurada al volver con «Atrás».
- El título de precios se vuelve a montar cuando llega el catálogo (`key`):
  SplitText guardaba el texto viejo y lo devolvía al girar el teléfono.
- El catálogo: un catálogo vacío cuenta como fallo (ofrece el correo), la
  petición tiene tope de 10 s, y una carrera dejaba una página en esqueletos.
- «Desde el plan Estándar» de la landing sale del catálogo (`since()`, ahora en
  `landing/format.ts`). Canonical por página; enlaces a `/crear-cuenta`
  (`shared/links.ts`); el contacto manda valores en inglés (`school`,
  `lt_200`…), que es lo que se guardará.
- `npm audit`: **0 vulnerabilidades** (`audit fix` sin `--force`). Lint limpio.

**Probado:** build y lint en verde; los cambios uno por uno en el navegador a
500 px; axe sin fallos en las pantallas nuevas; recorrido del sitio sin errores
ni enlaces rotos. **Envío anónimo de verdad**, folio **EMP-2026-0033**, con
nombre, correo y teléfono escritos antes de marcar anónimo y una foto: no
viajaron, en la base están en `null` y el adjunto quedó como `adjunto-1.jpg`
con los metadatos quitados por el servidor.

## Pendientes

- **Commitear la auditoría del 6-dic-2026** (§«6-dic-2026 · Auditoría…», abajo),
  cuando Juls la revise. Está en `develop`, sin commitear.
- **Para desplegar las páginas del navbar** (ver su sección, abajo): el texto
  de Nosotros, la revisión del abogado de `laws.ts` y el catálogo nuevo en
  producción.
- **Ojo al probar hoy: la base de testing se recreó desde `db.txt` el
  10-nov** y está limpia — 0 empresas, así que **no existe ningún canal
  público**. La sección de precios SÍ funciona (los 6 planes están
  sembrados), pero para abrir `/canal/:slug` hay que sembrar primero:
  `cd ../TALMA-Cliente && npm run seed`. *(Desactualizado: el 26-nov
  `empresa-demo` ya existía en esa base; ver el punto siguiente.)*
- ✅ **Desplegado el 26-nov-2026**, después de Cliente (`5e7ea18`: consulta por
  código y catálogo nuevo; `bdbe600`: el contacto). **Comprobado en
  `talmatech.com` ya publicado**, con la API real: las 11 páginas sin errores ni
  scroll lateral a 500 px, los 4 planes en Precios, `/nosotros` da la 404, el
  canal de `empresa-demo` y su consulta (un código inventado da «no
  encontramos»), y el contacto contesta 201 con el señuelo lleno, que no guarda
  nada. `robots.txt`, `sitemap.xml`, `og-image.png` y el icono responden.
  Antes del merge, el 25-nov y solo lectura: el catálogo nuevo,
  la configuración del canal (ahora con HEIC, MOV y M4A), el 404
  `tracking_not_found` de la consulta y el CORS desde `talmatech.com` (`www`
  redirige al dominio sin `www`). **Producción apunta a la base de TESTING**, a
  propósito (Juls quiere probar el cobro sin clientes reales): `empresa-demo`
  existe allí.
- **Decidido por Juls al desplegar (25-nov-2026):**
  - **Nosotros, oculta** hasta que tenga su texto (`SHOW_ABOUT` en
    `shared/links.ts`): sin enlace en navbar ni pie, fuera del sitemap, y
    `/nosotros` da la 404. En desarrollo se sigue viendo para poder llenarla.
    Producción tenía un texto de verdad (Origen, Misión, Visión, Valores) que
    tuteaba; está en el commit anterior al rediseño.
  - **La tabla de normas y los textos de Clínicas y Hoteles salen tal cual**;
    el abogado los revisa después.
  - **«Enviará este registro de forma completamente anónima» se queda.** Cliente
    quita la ubicación y los datos del dispositivo de JPEG, PNG, WebP, MP4, MOV
    y M4A, pero **no de HEIC** (la caja `meta` lleva el índice de los píxeles y
    se rompía el archivo), y en MP4/MOV puede quedar una copia dentro de
    `mdat`. WebM, AVI, WAV, MP3 y OGG tampoco se limpian.
- **Decisiones que dejó la auditoría del 25-nov** (todas de Juls):
  1. ~~**Las respuestas a las preguntas propias de la empresa no se guardan.**~~
     El servidor nuevo de Cliente las guarda, con la pregunta tal como estaba ese
     día. En anónimo el formulario las borra al marcar la casilla (podían delatar)
     y lo avisa.
  2. **Cabeceras de seguridad** (CSP, `frame-ancestors`, HSTS…): van en el
     hosting, no en el código.
  3. **Las fuentes de Google en `/canal`** le dan la IP de quien denuncia a
     Google. Servirlas desde aquí.
  4. **Los «14 días gratis»** están escritos a mano en Precios; en Cliente salen
     de `STRIPE_TRIAL_DAYS`, que el catálogo público no manda.
  5. **Con el canal apagado la consulta dice «no encontramos su código»**: si la
     consulta sigue viva con el canal apagado es decisión de producto.
  6. El formulario de contacto no lleva enlace a la política de privacidad.
- **Registros de prueba en la base de testing** (que es también la de
  producción): **EMP-2026-0028** (anónimo con foto) y **EMP-2026-0029** (la
  sugerencia del limitador), del 25-nov, después de que la base se reiniciara.
  Juls: no importa, la base se va a resetear.
- **C1 — sin decidir.** El «Powered by TALMATECH» del formulario público ya
  enlaza a la web. La idea era apuntarlo a una página de captación, ya que lo
  ven todos los empleados de cada empresa cliente. Juls no lo entendió del
  todo y quedó pendiente de explicar mejor, no de programar.

---

## 6-dic-2026 · Auditoría de las tres plataformas (formulario y sitio)

Lo de Public del Informe 4; lo del backend lo llevó la sesión de Cliente.
**Sin commitear** en `develop`. Lo que es decisión de Juls va al final y no se tocó.

### El formulario y la consulta

- **El formulario habla con el servidor nuevo**: traduce por `error_code` y cae
  al `message` si no conoce el código. Validación propia (`noValidate`), con el
  error debajo de cada campo y el foco en el primero.
- **Adjuntos** (`api/files.ts`): tope por familia y por canal, alias de MIME y
  tipo por extensión; al enviar, cada archivo va con su tipo canónico.
- **Envío** (`complaint.api.ts`): se corta si la subida deja de avanzar 90 s (no
  hay tope total), se puede cancelar mientras sube, y si se cortó después de
  subir dice que **puede que ya se haya recibido**. «No cierre…» y el aviso del
  navegador al cerrar duran todo el envío.
- **Anónimo**: al marcarlo se borran las respuestas a las preguntas de la empresa.
- **Confirmación**: «Terminar» limpia la pantalla y el código; el título de la
  pestaña es el mismo en formulario, confirmación y consulta («Canal de X»).
- `ErrorBoundary` (recarga sola una vez si falta JS de otra versión), `<noscript>`,
  `noindex` del canal desde index.html, descripción por página (`shared/pageMeta.ts`).
- **Menos callejones**: el slug se pasa a minúsculas (en mayúsculas daba «no
  encontrado»); si la empresa apagó todas sus categorías o tipos, el campo no
  sale y el registro va como «otro» (`other_crime`, `other`), en vez de un
  `select` obligatorio vacío; la consulta cancela la petición vieja si se
  cambió el código.
- Lo que escribe la empresa (título, bienvenida, sus preguntas) va con
  `lang="es"` aunque la página esté en inglés, para que el lector de pantalla
  lo pronuncie bien. La barra de subida es un `progressbar` con valores.
- La posición de scroll de una página de canal ya no se guarda en
  `sessionStorage`: la clave llevaba la URL, y la URL dice de qué empresa es.
- Las peticiones de `api/http.ts` tienen tope de tiempo: 30 s, y el catálogo
  10 s. La subida del envío va aparte (punto «Envío», arriba).
- **Un solo patrón de correo** (`shared/email.ts`), el que valida el servidor;
  el del contacto era el laxo.

### El sitio

- **Menú «Soluciones»**: se abre por estado (con `group-hover`, el ratón lo
  enseñaba mientras `aria-expanded` decía que estaba cerrado) y Escape lo
  cierra esté donde esté el foco.
- Las tablas de normas y de permisos llevan `scope` y encabezado de fila
  (la de Precios ya lo tenía y ganó uno de columna).
- Mientras llega el JS de una página sale un indicador, con retraso para que
  no parpadee.
- Fuera lo muerto: `App.css`, `assets/react.svg` y `public/brand/logo-icon.svg`.
- `theme/semantics.ts`: estado, prioridad y tipo con las mismas etiquetas, hex
  y clases que Cliente. Es un subconjunto: no trae `archived` ni `plural`.

### Verificado

- `npm run build` y `npm run lint` en verde (vueltos a correr el 6-dic). Public
  no tiene pruebas.
- En el sandbox de la auditoría, a ~500 px: un **envío anónimo real** (201,
  folio EMP-2026-0053) quedó guardado **sin nombre, correo, teléfono, IP ni
  user agent**; los dos avisos se quedaron en el correo falso, y la consulta
  con su código funciona.
- **11 páginas del sitio: 0 errores de consola y ningún desborde horizontal.**
- El `.env` local apunta a producción: ver ⚠️ arriba.

### Decisiones de Juls (sin tocar)

Lo que el sitio promete y el producto no hace. Son textos, no código:

1. **PDF por caso**: «el expediente sale en PDF» (`HowItWorks`, `Features`,
   `ProductPage`), y no existe.
2. **FAQ**: «Solo los usuarios que usted invite» ven los reportes; el equipo de
   TALMA los ve todos desde Admin.
3. **Usuario estándar**: «Ver y atender registros» (`Features`), pero comentar
   o cambiar el estado o la prioridad le da 403.
4. **«Responsable» o asignado** en maquetas y textos (Cómo funciona, Producto,
   los giros, Asesoría): el panel de Cliente no asigna.
5. **«Varias familias piden…»** (Asesoría y giros): las gráficas no enseñan la
   sugerencia más repetida.
6. **Seguridad**: «sin datos de quien lo envió» no es cierto en un reporte
   identificado.
7. **«Cuatro estados»** (Producto y la maqueta del panel): son cinco.
8. **Solo el abogado**: Términos y Privacidad (Privacidad nombra a Hostinger).
9. **Nota de voz de WhatsApp** (`.opus`, `audio/ogg`): el formulario la
   reconoce, pero no está en la lista de fábrica del canal (`db.txt` de
   Cliente); la de iPhone (`.m4a`) sí. Añadirla es migración + `db.txt`.

Siguen abiertas las del 25-nov (ver «Pendientes»): cabeceras en el hosting,
Google Fonts en `/canal`, los «14 días gratis» a mano, la consulta con el canal
apagado, la privacidad en el contacto y C1.

## Antes de dar algo por terminado

`npm run build` verde y **comprobado en el navegador**, incluido a 500 px.
Aquí no hay tests.

Y para el formulario, una comprobación que no se salta: **enviar uno de
verdad en anónimo** y confirmar que no viaja ni el nombre ni el correo.

> **6-dic-2026:** también `npm run lint`. Y ese envío, contra una API con base
> y correo de prueba, **nunca contra producción**: ver ⚠️ arriba, sobre el `.env`.

## El código en inglés, el contenido en español (9-nov-2026)

`sinAsesoria`/`conAsesoria` → `withoutLegalAdvisory`/`withLegalAdvisory`,
`cargandoPlanes` → `loadingPlans`, `topeDe` → `limitFor`,
`TIPOS_DE_RESPALDO` → `FALLBACK_FILE_TYPES`, y las claves de
`file_size_limits_mb` pasaron a `image|video|audio` para cuadrar con lo que
manda el canal de Cliente. *(6-dic-2026: `limitFor` y `FALLBACK_FILE_TYPES` ya
no existen; las reglas de adjuntos viven en `api/files.ts`.)*

**Las anclas NO cambiaron** (`id="precios"`, `href="#precios"`): son URL que
se comparten y que el visitante ve.

> **Una trampa que aquí dolió:** un renombrado masivo que protege comentarios
> y cadenas **no protege el texto JSX**, que va entre etiquetas y sin comillas.
> Dejó «ejecución de payments por parte de Stripe LLC» en el **texto legal de
> `TermsPage.tsx`** y «Estructura de prices». Diez apariciones, todas
> revertidas. Detalle en el §P0.27 de `../TALMA-Cliente/CLAUDE.md`.


---

## El rediseño de la landing (18-nov-2026)

Aprobado por Juls en la ronda 7 de un artefacto comparativo; commiteado y
desplegado el 26-nov. Antes de tocar nada se respaldó:

- `stash@{0}` «respaldo antes del rediseño de la landing, 18-nov-2026»: los
  10 ficheros versionados que ya estaban modificados. **No hacer `stash drop`.**
- `.git/respaldo-18nov/`: los no versionados de entonces y el `HomePage.tsx`
  anterior.

**Cómo está hecho.** `HomePage.tsx` pide el catálogo una vez y lo reparte.
Cada sección vive en `components/landing/`. GSAP (`motion.ts` lo registra;
importar SIEMPRE desde ahí) mueve dos cosas: `RevealText`, que sube los
títulos línea a línea con SplitText, y `HowItWorks`, cuyo avance lo decide
el scroll a través de ScrollTrigger. El resto son transiciones de Tailwind.
Todo respeta «reducir movimiento».

**Lo que NO está listo para desplegar:**

1. **El catálogo nuevo no está en la base.** Gratis/Estándar/Profesional/
   Enterprise + asesoría como complemento. `normalize()` en
   `packages.api.ts` aguanta los dos catálogos, pero el hero dice «puede
   empezar gratis» y «Plan gratis» **en texto fijo**: con el catálogo viejo
   eso no es cierto. Desplegar después de la migración, no antes.
   **Contrato final (19-nov-2026):** `data` lleva solo planes y los
   complementos van aparte, en `addons`, que es un ARRAY y se queda así.
   El objeto `{ legal_advisory, extra_user }` es de otro endpoint,
   `GET /subscription/addons`, que va autenticado y solo lo usa el panel.
   `normalize()` acepta las dos formas, por si acaso. La asesoría se elige por
   `slug === 'legal-advisory'`, porque hay un segundo complemento, «Usuario
   extra». Migración, backend y Public se despliegan juntos.
2. **La cifra de la multa** (`ComplianceCost.tsx`, «6.5 años de plan
   Estándar») sale solo en desarrollo, con su aviso. En producción no sale
   hasta que `FINE.sourceUrl` tenga el enlace al art. 994 de la LFT.
3. **La tabla de normas** (`Compliance.tsx`) necesita la revisión del abogado.
4. **`POST /contact-requests`** está en Cliente desde `f1b6992` (25-nov-2026)
   y en producción contesta 201 (comprobado el 26-nov). Si falla, el formulario lo dice y ofrece
   `contacto@`. Lo que manda está tipado en `contact.api.ts`; como pregunta NO
   manda los campos de demo. Los `maxLength` son los topes del servidor
   (`CONTACT_LIMITS`), y `website` es un señuelo para bots: fuera de pantalla,
   del tabulador y de los lectores de pantalla; lleno, el servidor contesta 201
   y no guarda nada. **El servidor no le manda correo a quien escribe**, así
   que la pantalla de «enviado» es su único acuse.

**Iconos 3D:** Fluent Emoji (MIT) en `public/landing/icons/*.webp`; el
crédito está en el pie.

## Las páginas legales, al diseño nuevo (19-nov-2026)

Privacidad, Términos y Cookies usan `components/legal/LegalLayout.tsx`, que
lleva la cabecera, las pestañas entre los tres documentos y el índice. El
índice marca la sección que se está leyendo y en el celular se pliega. Las
piezas del cuerpo (`Para`, `SectionHeading`, `InfoBox`…) conservan el nombre
y las props que tenían en cada página, así que **el texto legal no se tocó**.

**El texto lo redactó un abogado: no se cambia ni una palabra.** Se comprobó
comparando el texto que muestran las tres páginas antes y después del cambio.
Coinciden carácter por carácter, enlaces incluidos. Lo único que se quitó es
la etiqueta «Legal» sobre el título, que era decoración.

**Texto legal estropeado y RESTAURADO el 21-nov-2026.** El renombrado masivo
del 9-nov había dejado «los **data** personales», «Este **notification** de
privacidad» y «permanecerán **current**» en Privacidad y Términos. Juls aprobó
regresarlo a la versión del abogado, que es la del último commit. Comprobado
levantando ese commit en otro puerto y comparando el texto de las tres páginas:
idéntico. Lo único distinto es «modalida» → «modalidad» en Términos, una errata
corregida que se deja así.

> **Para comparar contra un commit sin tocar el árbol:** `git archive HEAD`
> a una carpeta aparte con `node_modules` enlazado y otro puerto. **Hay que
> darle su propio `cacheDir` a Vite.** Si no, los dos servidores comparten
> `node_modules/.vite`, uno invalida al otro y la página sale en blanco con un
> 504 «Outdated Optimize Dep».

## Las páginas del navbar (22-nov-2026)

Ronda 3 de la maqueta (https://claude.ai/artifact/C8HK9LZvWJ27Btq4VrhYJ1),
aprobada por Juls. `/producto`, `/precios`, `/escuelas`, `/empresas` y
`/nosotros`, cada una con su ruta en `App.tsx`. El navbar lleva
`Producto · Soluciones ▾ (Escuelas, Empresas) · Precios · Nosotros`.

**No tienen diseño propio, y eso es lo que importa.** Juls rechazó la ronda 1
porque «no se parece en nada» a la landing. Por eso las páginas se arman con
las piezas de la landing, no copiando sus clases:

| Fichero | Qué tiene |
|---|---|
| `landing/blocks.tsx` | `PageShell` (navbar, cierre con formulario, pie, título de la pestaña), `Section`, `SectionHead`, `PageHero`, `Cell`, `Cells`, `H2` |
| `landing/mock.tsx` | las maquetas del panel y del formulario que antes vivían en `HowItWorks`: `Fit`, `Phone`, `RecordsCard`, `DetailShell`, `CaseThread`… |
| `landing/useCatalog.ts` | el catálogo, **una sola petición por visita** aunque se cambie de página; si falla, la siguiente página vuelve a intentar |
| `landing/format.ts` | `mxn`, `num`, `retentionText`, `saveLabelFor` |
| `landing/laws.ts` | la tabla de normas, **la misma para la landing, Escuelas y Empresas** |

Las piezas de sección (`TypeList`, `RolesTable`, `FaqList`, `LawTable`,
`Nom035Tiers`, `WhoGrid`, `LegalAddonCard`…) se exportan desde el fichero de
su sección. Las funciones y constantes van en ficheros `.ts` aparte porque un
fichero de componentes que exporta otra cosa rompe la recarga en caliente de
Vite (lo dice el lint).

**Lo que depende del plan se lee del catálogo.** «Desde el plan Estándar»
sale de buscar el primer plan que tiene el campo (`since()` en
`ProductPage.tsx`), y la comparación de `/precios` oculta las filas cuyo
campo no manda el backend. Igual que los precios: **no escribir aquí a qué
plan pertenece una función.**

**Lo que NO está listo para desplegar:**

1. **Nosotros va en lorem ipsum**, a propósito: Juls la va a escribir. En
   desarrollo sale un aviso ámbar. **En producción está oculta** desde el
   25-nov (`SHOW_ABOUT`, ver «Pendientes»).
2. **`laws.ts` sigue pendiente de revisión del abogado**, y ahora sale en
   tres páginas.
3. Lo mismo que la landing: el catálogo nuevo tiene que estar en la base de
   producción antes de que salga esto.

**Probarlo en local.** `VITE_API_URL` en el `.env` apunta a la API
desplegada, cuyo CORS no admite `localhost:5175`: el catálogo falla y la
sección de precios enseña su respaldo (el correo de contacto). Para ver
precios hay que apuntarlo a la API local de Cliente (puerto 3000), por
ejemplo en un `.env.local`.

> **6-dic-2026:** mejor `.env.development`, que Vite no lee al compilar;
> `.env.local` sí. Y antes de enviar nada desde local, ver ⚠️ arriba.

**Textos que cambiaron respecto a la maqueta**: la prueba de Profesional se
convierte sola en cobro el día 15 (la maqueta decía que seguía en Gratis);
no se menciona el CFDI; y no se dice qué pasa al subir de plan, porque los
Términos y Stripe (`always_invoice`) no dicen lo mismo.

## Auditoría de accesibilidad (22-nov-2026)

Con Impeccable (copiada de Cliente a `.claude/skills/impeccable/` **sin sus
hooks**; `.claude` está en `.gitignore`), la skill de guías de interfaz web y
axe-core.

**El anillo de foco era invisible en los botones navy.** El anillo del
navegador toma el color del texto, y en un botón navy el texto es blanco:
quedaba blanco sobre la página blanca. Ahora `index.css` pone un anillo navy
de 2 px, y uno blanco dentro de cualquier `.bg-brand-blue`. Lo limita
`[data-site]`, que pone el navbar: **el formulario público no lo lleva**,
porque ahí manda el color de la empresa cliente. Va en `@layer base` con
`:where()`, así que un campo con su propio foco lo conserva.

> **Trampa al medirlo:** `transition-colors` de Tailwind también anima
> `outline-color`. Leído justo al enfocar, el anillo sale blanco; navy a los
> 200 ms. No es un fallo del CSS.

**`scroll-padding-top: 4rem` en `html`**, por el navbar fijo: lo que el
navegador trae a la vista (un ancla, o el foco al volver con Shift+Tab) quedaba
debajo del navbar. Por eso `#contacto` ya no lleva `scroll-mt-16` y las
secciones legales bajaron de `scroll-mt-24` a `scroll-mt-8`. Medido, quedan
donde estaban: el formulario a 64 px, y la sección legal a 96.

También: el nombre de cada plan es `h2` en `/precios` (allí el título es
`h1`; antes saltaba a `h3`), Escape cierra el menú del celular, el botón del
menú tiene 44 px de área táctil con el mismo dibujo, y la comparación va en
un `<tbody>` por grupo.

**Avisos de axe que NO son fallos:** el contraste del texto dentro de las
maquetas (8–9 px, gris). Están marcadas `aria-hidden` y son texto dentro de
una imagen, que WCAG 1.4.3 exime.

**Lo que se decidió después de la auditoría (Juls, 22-nov-2026: «dale» a los
cuatro, y «los cambios que te diga Impeccable, hazlos»):** las funciones no
incluidas van en `neutral-500`, «MXN al mes» de la columna resaltada en `600`,
y «Datos de ejemplo» en `600` (sobre el degradado daba 4.3:1). La fila nueva de
las maquetas va en `bg-brand-blue/5`, no en `blue-50`. «Prueba gratis» va
junto al precio. Los párrafos llevan `text-wrap: pretty` y los títulos
`balance`. Las fuentes cargan con `<link>` en `index.html`, no con `@import`.

**Lo que el detector sigue marcando y NO se cambia:** «ai-color-palette» en las
pastillas violeta y cian sobre navy (Clínicas). Son Denuncia y Queja, salen de
`semantics.ts` y el multicolor se queda. «overused-font» es Inter, que eligió
Juls.

## Soluciones con cuatro giros, y más variedad (22-nov-2026)

**El menú de Soluciones es solo texto**: Juls no quiso los iconos 3D ahí. Lleva
cuatro giros, cada uno con su página: Escuelas, Empresas,
`/clinicas-y-hospitales` (`ClinicsPage`) y `/hoteles-y-restaurantes`
(`HospitalityPage`). El pie tiene una columna «Soluciones» con los cuatro, y el
formulario de contacto la opción «Hotel o restaurante».

**Variedad.** Juls lo puso en números: la variedad estaba en 2 de 10 y la quiere
en 4; la estandarización, de 10 a 8–9. Casi todas las secciones eran un título
grande más una rejilla de tarjetas iguales. En `blocks.tsx` hay ahora formas
distintas de armar una sección, con los mismos tokens:

| Pieza | Qué es | Dónde |
|---|---|---|
| `PageHero layout="stacked"` | texto centrado y la maqueta debajo, a lo ancho (en el celular, a la izquierda) | Clínicas |
| `CaseList` | los casos como filas con línea, no tarjetas; `dark` sobre navy | Escuelas, Hoteles, Clínicas (navy) |
| `StickySplit` | el título fijo a la izquierda y una tabla a la derecha | leyes de Escuelas y Clínicas |
| `PeopleRow` | quién reporta en fila y sin tarjetas | Clínicas |

**Regla para la próxima página:** que no repita la combinación de otra. Hero,
quién reporta, casos y leyes tienen al menos dos formas cada uno; se mezclan.

**El teléfono de la maqueta acepta contenido** (`FormSample` en `mock.tsx`): el
de Hoteles enseña la queja de un huésped. Sin `sample` sale el del colegio, que
es el de la landing y Producto.

**Textos de Clínicas y Hoteles: los escribió Claude y Juls no los ha revisado.**
Sobre todo los titulares («Que cada queja de un paciente tenga respuesta.»,
«Que el huésped se queje con usted, no en una reseña.»). Lo legal es solo lo de
`laws.ts` para todo centro de trabajo: no se cita ninguna norma de salud ni de
turismo, porque ninguna está verificada.

## Segunda auditoría: Impeccable + UI/UX (24-nov-2026)

Las 12 páginas a 390, 768, 1024 y 1440, con el detector de Impeccable, axe y
la skill ui-ux-pro-max. Lo que cambió, y por qué:

**La franja de giros de la landing ya no se desplaza sola.** Impeccable la marca
(«marquee»): pide atención sin que nada cambie y esconde media lista a la vez.
Con teclado no había forma de pararla (WCAG 2.2.2), y con «reducir movimiento»
salía la lista DOS veces con las orillas comidas por el degradado. Ahora: en el
celular, una línea que se desliza con el dedo (y con teclado, por eso lleva
`tabIndex` solo ahí); desde sm, dos líneas a la izquierda. El punto va delante
de cada giro y el `-ml-6` lo saca de la caja en el primero de cada línea: así
ninguna línea empieza ni acaba en punto.

**El menú del celular ya no usa framer-motion.** Era lo único que lo usaba y
pesaba más que todo lo demás: el JS bajó de 229 a 189 KB comprimido. Abre con
filas de 0fr a 1fr, como el índice de las legales. **`framer-motion` sigue en
`package.json` sin usarse**; quitarlo toca el lock, y eso lo decide Juls.

**Scroll y foco al cambiar de página** (`ScrollAndFocus` en `App.tsx`). Tres
fallos que no se veían:
1. «Atrás» mandaba arriba: quien volvía de Precios perdía su sitio en una
   landing de 16 000 px. Ahora se guarda la posición por entrada del historial.
2. El navbar se monta de nuevo con cada página, así que el enlace pulsado
   desaparecía y el foco caía en `<body>`. Ahora va al `<main id="contenido">`.
3. `scroll-behavior: smooth` (index.css) animaba también el salto al cambiar
   de página: la página nueva se veía subir desde donde se dejó la anterior.
   Los `scrollTo` de la navegación van con `behavior: 'instant'`.

> **Dos trampas al hacerlo.** En desarrollo React corre cada efecto dos veces
> (StrictMode) y la segunda creía que había cambiado de página: se llevaba el
> foco al cargar. Y la primera carga no trae clave de historial —el router le
> pone `default` a todas—, así que una página recién abierta heredaba la
> posición de otra. Las dos están resueltas y comentadas en el código.

**«Saltar al contenido»**, lo primero que alcanza el tabulador (WCAG 2.4.1).

**Legales:** los números de sección en `neutral-500` (el 400 daba 2.6:1), la
columna a `62ch` (74 daban renglones de 92–96 caracteres) y **título propio en
la pestaña** (las tres decían el de la landing). El texto no se tocó.

**Tablas que se desplazaban de lado sin necesidad:** la de leyes dentro de
`StickySplit` entre 1024 y ~1090 px (ahora el lado a lado empieza en xl), y la
comparación de Precios entre 768 y ~830 (el mínimo de 780 px va desde lg).

**Área de toque:** los botones de pasos de «Cómo funciona» (19 px de alto) y
«Ver planes» en Producto, agrandados con `before:` sin cambiar el dibujo.

**Lo que se marca y NO se cambia:**
- «ai-color-palette» en Clínicas y «overused-font»: ya explicado arriba.
- Los hex de `mock.tsx`: el verde es el color del colegio de ejemplo. (Los
  `gray-*` que había aquí se fueron con el rediseño del formulario, que ahora
  usa `neutral`, y la maqueta lo copia.)
- «text-occlusion» en la landing, a veces: es el aviso de `DashboardDemo`
  pillado a media animación. Falso positivo.
- Etiquetas de 11–11.5 px (tipos de reporte, roles): son etiquetas, no texto
  corrido.

**Lo que se propuso después y Juls aprobó (24-nov-2026, «corrige», «quítalo»):**

- **El `<title>` habla de usted** («para su Organización»). Las demás metas ya
  lo hacían.
- **`framer-motion` fuera** de `package.json` y del lock.
- **La 404 rehecha** con el navbar, el pie y la tipografía del sitio. No
  termina en el formulario de contacto: ofrece las páginas principales y una
  línea para quien buscaba el buzón de su organización. `noindex` mientras se
  ve, porque el servidor contesta 200 a cualquier ruta. La lista de giros vive
  ahora en `components/shared/solutions.ts`, que leen el navbar, el pie y la 404.
- **El JS va en dos archivos que no se cruzan**: el sitio (`SiteRoutes.tsx`,
  todas las páginas juntas) y el formulario de denuncias. Quien abre
  `/canal/:slug` baja **~90 KB** comprimidos en vez de 190: ni la landing ni
  GSAP. El sitio sigue pesando lo mismo, y no llega más tarde: el plugin
  `preloadSite` de `vite.config.ts` mete en `index.html` un script que lo pide
  en paralelo, salvo en `/canal/`. Medido en el build: ningún archivo se baja
  dos veces y pasar de una página a otra no pide JS.

  > **Trampa:** el script tiene que poner `crossOrigin = ''` también al CSS,
  > porque así lo pide Vite. La primera versión no lo hacía y el CSS del sitio
  > se descargaba dos veces.

**Lo que se encontró después, y Juls mandó corregir (24-nov-2026, «corrígelo» a los tres):**

- **`sitemap.xml` rehecho**: las 11 páginas públicas, con `/terminos` (antes
  apuntaba a `/terminos-y-condiciones`, que daba la 404). Sin las URL de
  `cliente.talmatech.com`: un sitemap solo puede listar las de su dominio. La
  fecha de las legales es la del último cambio de su texto en git, no la del
  diseño. **Una página nueva en `SiteRoutes.tsx` se agrega también ahí.**
  `robots.txt` es nuevo y anuncia el sitemap.
- **`og-image.png` y `apple-touch-icon.png` ya existen.** El icono es el logo a
  180 px. La imagen para compartir (1200×630) es el titular del hero con el logo
  y los tres tipos de reporte; su origen es `scripts/og-image.html`, que explica
  cómo regenerarla. **No dice «gratis»** a propósito: las redes la guardan en
  caché meses. `index.html` lleva ahora su ancho, alto y texto alternativo.
- **El formulario habla de usted**, y dejó de prometer lo que no hace. Ver
  «Los textos» en la sección del formulario, arriba.
