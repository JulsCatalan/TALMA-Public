import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * El sitio y el formulario van en archivos de JS distintos (App.tsx). Esto mete
 * en index.html un script que pide el del sitio en paralelo con el principal,
 * salvo en /canal/; con `crossOrigin = ''` como Vite, o el navegador lo baja dos veces.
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
        if (!site || site.type !== 'chunk') throw new Error('talma-preload-site: SiteRoutes.tsx chunk not found')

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

export default defineConfig({
  // Puerto fijo: el CORS del backend lista los orígenes a mano, y en otro puerto
  // la sección de precios sale vacía sin que nada apunte al puerto.
  server: { port: 5175, strictPort: true },

  plugins: [react(), tailwindcss(), preloadSite()],
})