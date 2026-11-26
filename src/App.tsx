// src/App.tsx
import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import { deferContentFocus } from "./components/shared/pendingFocus";

// Dos archivos de JS que no se cruzan: el sitio entero (SiteRoutes.tsx) y el
// formulario de denuncias. Quien denuncia no descarga la landing ni GSAP; quien
// visita el sitio no descarga el formulario. vite.config.ts adelanta la descarga
// del sitio para que la landing no tarde más que antes.
const SiteRoutes = lazy(() => import("./SiteRoutes"));
// La consulta por código va con el formulario, no con el sitio, y en el MISMO
// archivo (ver pages/channelPages.ts).
const channelPages = () => import("./pages/channelPages");
const PublicComplaintForm = lazy(() => channelPages().then((m) => ({ default: m.PublicComplaintForm })));
const PublicTrackingPage = lazy(() => channelPages().then((m) => ({ default: m.PublicTrackingPage })));

/**
 * El scroll y el foco al cambiar de página. El router no hace ninguno de los dos.
 *
 * · Página nueva: arriba del todo. Sin esto, quien baja hasta el pie de la
 *   landing y entra a «Precios» aparece en el pie de Precios. Con /#seccion no
 *   se toca: el navbar baja hasta esa sección.
 * · «Atrás» y «adelante»: donde estaba. Antes también subía arriba, y quien
 *   volvía de Precios a la landing perdía el sitio en una página de 16 000 px.
 *   La posición se guarda por entrada del historial (`location.key`) y pasa a
 *   sessionStorage al salir, para que una recarga también vuelva a su sitio.
 * · El foco pasa al <main>. El navbar se vuelve a montar con cada página, así
 *   que el enlace pulsado desaparecía y el foco caía en <body>: con teclado se
 *   volvía a empezar por el logo, y un lector de pantalla no se enteraba de que
 *   la página había cambiado.
 *
 * `scrollRestoration = 'manual'` porque, si no, el navegador restaura él solo
 * al pulsar «atrás», ANTES de que React cambie la página: movía la página que
 * se iba y esa posición se guardaba en la entrada equivocada.
 */
const SCROLL_STORE = 'talma:scroll';
const positions = new Map<string, number>(readStoredPositions());

function readStoredPositions(): [string, number][] {
  try { return Object.entries(JSON.parse(sessionStorage.getItem(SCROLL_STORE) || '{}')); }
  catch { return []; } // sin almacenamiento (modo privado): solo se pierde la recarga
}

/**
 * La clave de una entrada del historial. La primera carga no trae clave propia:
 * el router le pone «default» a TODAS, así que sin la ruta una página recién
 * abierta heredaba la posición de otra.
 */
const entryKey = (key: string, pathname: string) => (key === 'default' ? `default:${pathname}` : key);

/** La primera carga solo vuelve a su sitio si es una recarga o un «atrás» desde otra web. */
const firstLoadRestores = () => {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  return nav?.type === 'reload' || nav?.type === 'back_forward';
};

function ScrollAndFocus() {
  const location = useLocation();
  const navType = useNavigationType();
  const key = entryKey(location.key, location.pathname);
  const current = useRef(key);
  // La entrada ya atendida. En desarrollo React ejecuta cada efecto dos veces
  // (StrictMode): sin esto, la segunda vez creía que había cambiado de página y
  // se llevaba el foco al cargar.
  const handled = useRef<string | null>(null);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    // Un solo oyente; la entrada a la que se apunta la cambia el efecto de abajo.
    const onScroll = () => positions.set(current.current, window.scrollY);
    const onHide = () => {
      try { sessionStorage.setItem(SCROLL_STORE, JSON.stringify(Object.fromEntries(positions))); } catch { /* ver arriba */ }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', onHide);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('pagehide', onHide); };
  }, []);

  useLayoutEffect(() => {
    if (handled.current === key) return;
    const isFirst = handled.current === null;
    handled.current = key;
    current.current = key;

    const restore = navType === 'POP' && (!isFirst || firstLoadRestores());
    const saved = restore ? positions.get(key) : undefined;
    if (saved != null) {
      // Dos fotogramas: que la página monte y que ScrollTrigger reserve el alto
      // de sus secciones fijas. Antes de eso la landing es más corta y el
      // navegador recortaría la posición. Si ya se fue a otra página, nada.
      // En una recarga el JS de la página llega después, así que se espera a
      // que la página tenga alto para esa posición (hasta ~1.5 s).
      let tries = 0;
      const step = () => {
        if (current.current !== key) return;
        const room = document.documentElement.scrollHeight - window.innerHeight;
        if (room >= saved || ++tries > 90) window.scrollTo({ top: saved, behavior: 'instant' });
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(() => requestAnimationFrame(step));
    } else if (!location.hash) {
      // 'instant' porque index.css pone `scroll-behavior: smooth` (para las
      // anclas): sin esto la página nueva se veía subir desde donde se dejó la
      // anterior, y la posición que se leía a medio camino no era la buena.
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      // Al llegar a /#seccion sin posición guardada, bajar hasta ella. Vivía en
      // el navbar, que no sabía si había una posición restaurada: al volver con
      // «Atrás» a una URL con ancla, saltaba al ancla y pisaba la posición.
      const id = location.hash.slice(1);
      setTimeout(() => {
        if (current.current === key) document.getElementById(id)?.scrollIntoView({ block: 'start' });
      }, 120);
    }
    deferContentFocus(false);
    if (!isFirst && !location.hash) {
      const main = document.getElementById('contenido');
      if (main) main.focus({ preventScroll: true });
      else deferContentFocus(true); // la página todavía está cargando: ver pendingFocus.ts
    }
    // Solo al cambiar de entrada del historial.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return null;
}

/**
 * La URL canónica de cada página. index.html trae `https://talmatech.com/` fijo
 * para todas, y en una SPA esa etiqueta es la misma en cada ruta: Google leía
 * que Producto, Precios, Escuelas… eran copias de la portada, y lo normal es
 * que no las indexe aunque estén en el sitemap. `og:url` igual, para que un
 * enlace compartido apunte a la página y no a la portada.
 */
const SITE = 'https://talmatech.com';

function CanonicalUrl() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE + path);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', SITE + path);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollAndFocus />
      <CanonicalUrl />
      {/* Mientras llega el JS de la página no se pinta nada: es lo mismo que
          pasaba antes mientras llegaba el JS entero, y un indicador de carga
          que aparece una décima de segundo se ve como un parpadeo. */}
      <Suspense fallback={null}>
        <Routes>
          <Route path="/canal/:slug" element={<PublicComplaintForm />} />
          <Route path="/canal/:slug/seguimiento" element={<PublicTrackingPage />} />
          <Route path="*" element={<SiteRoutes />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
