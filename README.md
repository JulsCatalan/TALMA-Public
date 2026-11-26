# TALMA TECH — Público

Marketing y **formulario público de denuncias**. Es el único de los tres
repos que ven personas ajenas a las empresas clientes: aquí entra la gente
que quiere reportar algo.

**Solo frontend.** No tiene backend propio: consume la API de
`TALMA-Cliente`.

---

## Arrancar

```bash
npm install
npm run dev     # :5175
```

El backend de Cliente tiene que estar corriendo en `:3000`.

> **El puerto está fijado con `strictPort` a propósito.** Vite, si encuentra
> el puerto ocupado, se mueve solo al siguiente libre — y entonces el origen
> deja de coincidir con `allowedOrigins` de
> `TALMA-Cliente/src/app.js`, que es una lista fija.
>
> Eso ya pasó: la landing pedía los precios, CORS los rechazaba, y **la
> sección de precios salía vacía**. Un hueco en blanco no se parece en nada a
> un problema de puertos, así que costó encontrarlo. Con `strictPort` el
> arranque **falla en voz alta** en vez de moverse en silencio.
>
> Si de verdad hace falta un puerto nuevo, hay que añadirlo a
> `allowedOrigins`.

---

## Qué hay

| Ruta | Qué es |
|---|---|
| `/` | Landing: producto, precios, contacto |
| `/nosotros` · `/terminos` · `/privacidad` · `/cookies` | Páginas legales |
| `/canal/:slug` | **El formulario público de denuncias** de una empresa |

### El formulario público

Es la pieza seria del repo. Lo abre gente que normalmente no quiere ser
identificada, así que hay dos cosas que no son cosméticas:

- **Al marcar «enviar de forma anónima», los campos de nombre y correo
  SALEN DEL DOM.** No se ocultan con CSS: un campo oculto sigue existiendo y
  sigue enviándose. Quien promete anonimato no puede tener el nombre
  guardado en el formulario.
- **La promesa del código de seguimiento se hace ANTES de enviar.** Quien
  duda está calculando si va a perder el hilo de su caso; decírselo en la
  pantalla de confirmación es decírselo cuando ya no sirve para decidir.

El canal, sus textos, sus categorías y su color salen de la configuración
que cada empresa guarda en su panel.

> **El color del canal NO sigue al tema del panel.** Lo elige la empresa y
> lo ven los denunciantes; que cambiara porque un administrador puso su
> panel en oscuro sería incoherente. Por eso `AppearanceSettings` usa hex
> literales a propósito.

---

## Los precios salen del backend, no del código

`src/api/packages.api.ts` pide `GET /subscription/packages`, que **ya era
público**.

Antes estaban escritos a mano en `HomePage.tsx`, y para cuando se conectó
**la landing ya mentía**: anunciaba «Avanzado · 8 usuarios» cuando el plan
real daba 10, y seguía ofreciendo un «Pro» que se había retirado. No fue
descuido de nadie — es lo que pasa siempre que el mismo precio vive en dos
sitios y solo uno es el que cobra.

**Si la API no contesta, la sección NO se queda muda:** ofrece el correo de
contacto. Lo que **no** hace es inventar una cifra. Un precio equivocado en
la portada es peor que ninguno, porque lo que se cobra después no coincide
con lo prometido.

`tier_name` se traduce en el cliente (`nombrePlan`), igual que en el panel:
los valores siguen en inglés en la base, de la que tiran los otros dos
repos.

---

## Variables de entorno

```env
VITE_API_URL=http://localhost:3000/api
```

**En producción se deja sin definir.** Cae a `/api` relativo, que es lo
correcto cuando el mismo origen sirve las dos cosas.

> **⚠️ Vite sustituye las `VITE_*` al COMPILAR, no al arrancar.** Una
> variable que no esté presente *durante el build* desaparece para siempre, y
> el fallo es **silencioso**: no hay error, la cosa simplemente no funciona.
> Por eso aquí no hay ninguna configuración que de verdad importe metida en
> una `VITE_`.

---

## Los otros repos

No es un monorepo: son tres repos de git independientes en
`~/Documents/TALMA/`.

| Repo | Qué es |
|---|---|
| `TALMA-Cliente` | Backend principal + panel del cliente. **El schema vive ahí** (`db.txt` y `migrations/`) |
| `TALMA-Admin` | Backend y panel interno de TALMA |
| `TALMA-Public` | Este |

Las reglas comunes —el azul de marca, el idioma, los puertos— están en
`~/Documents/TALMA/CLAUDE.md`.
