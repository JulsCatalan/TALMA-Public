import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * El sitio y el formulario de denuncias van en archivos de JS distintos (ver
 * App.tsx), para que quien abre /canal/:slug no descargue la landing ni GSAP.
 *
 * El precio sería que el sitio llega en una SEGUNDA petición, que solo empieza
 * cuando el primer archivo ya corrió: la landing tardaría un viaje de red más
 * que antes. Esto lo evita. Al compilar, mete en index.html un script en línea
 * que pide el JS y el CSS del sitio en paralelo con el principal, SALVO en
 * /canal/, donde no hacen falta.
 *
 * `crossOrigin = ''` en el JS Y en el CSS, igual que hace Vite al cargarlos
 * (comprobado en su código compilado): si no coincide, el navegador no
 * reutiliza lo precargado y lo baja dos veces. Así pasó con el CSS la primera vez.
 */
function preloadSite(): Plugin {
  return {
    name: 'talma-preload-site',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) return html
        const site = Object.values(bundle).find((c) => c.type === 'chunk' && c.facadeModuleId?.endsWith('/src/SiteRoutes.tsx'))
        if (!site || site.type !== 'chunk') throw new Error('talma-preload-site: no encuentro el archivo de SiteRoutes.tsx')

        const js = new Set<string>()
        const css = new Set<string>()
        const walk = (file: string) => {
          const c = bundle[file]
          if (!c || c.type !== 'chunk' || c.isEntry || js.has(file)) return
          js.add(file)
          c.viteMetadata?.importedCss.forEach((f) => css.add(f))
          c.imports.forEach(walk)
        }
        walk(site.fileName)

        const links = [
          ...[...js].map((f) => `a('modulepreload','/${f}')`),
          ...[...css].map((f) => `a('preload','/${f}','style')`),
        ].join(';')
        const script = `<script>(function(){if(location.pathname.startsWith('/canal/'))return;function a(r,h,s){var l=document.createElement('link');l.rel=r;l.href=h;l.crossOrigin='';if(s)l.as=s;document.head.appendChild(l)}${links}})()</script>`
        return html.replace('</head>', `    ${script}\n  </head>`)
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // Puerto FIJO, no el que vaya tocando.
  //
  // Vite busca el primero libre: con el backend y el panel del cliente ya
  // levantados, a la landing le caía 5175 un día y 5176 al siguiente. Como
  // la lista de orígenes de CORS del backend se escribe a mano, un puerto
  // que cambia solo hace que la petición de planes falle de forma
  // intermitente — y el síntoma es una sección de precios vacía, que no
  // se parece en nada a un problema de puertos.
  //
  // `strictPort` hace que falle al arrancar en vez de moverse en silencio.
  server: { port: 5175, strictPort: true },

  plugins: [react(), tailwindcss(), preloadSite()],
})