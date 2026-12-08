import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import ErrorBoundary from "./components/shared/ErrorBoundary";
import { isChannelPath } from "./components/shared/links";
import { deferContentFocus } from "./components/shared/pendingFocus";
import { markPageLoaded } from "./components/shared/staleReload";

// Dos archivos de JS que no se cruzan: el sitio entero (SiteRoutes.tsx) y el
// formulario de denuncias.
const SiteRoutes = lazy(() => import("./SiteRoutes"));
// La consulta por código va con el formulario, no con el sitio, y en el MISMO
// archivo (ver pages/channelPages.ts).
const channelPages = () => import("./pages/channelPages");
const PublicComplaintForm = lazy(() => channelPages().then((m) => ({ default: m.PublicComplaintForm })));
const PublicTrackingPage = lazy(() => channelPages().then((m) => ({ default: m.PublicTrackingPage })));

// El scroll y el foco al cambiar de página: el router no hace ninguno de los dos.
const SCROLL_STORE = 'talma:scroll';
const positions = new Map<string, number>(readStoredPositions());

function readStoredPositions(): [string, number][] {
  try { return Object.entries(JSON.parse(sessionStorage.getItem(SCROLL_STORE) || '{}')); }
  catch { return []; } // sin almacenamiento (modo privado): solo se pierde la recarga
}

/** La clave de una entrada del historial. La primera carga no trae clave propia (el router le pone `default` a todas): se le suma la ruta. */
const entryKey = (key: string, pathname: string) => (key === 'default' ? `default:${pathname}` : key);

/** Esas claves llevan la URL, y la de un canal dice de qué empresa es: no se guardan. */
const persistable = (key: string) => !(key.startsWith('default:') && isChannelPath(key.slice(8)));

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
      const kept = [...positions].filter(([key]) => persistable(key));
      try { sessionStorage.setItem(SCROLL_STORE, JSON.stringify(Object.fromEntries(kept))); } catch { /* ver arriba */ }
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
      // Dos fotogramas: que la página monte y que ScrollTrigger reserve el
      // alto de sus secciones fijas.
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

/** La URL canónica de cada página: index.html trae la de la portada, y en una SPA esa etiqueta no cambia sola. */
const SITE = 'https://talmatech.com';

function CanonicalUrl() {
  const { pathname } = useLocation();
  useEffect(() => {
    const url = SITE + (pathname === '/' ? '/' : pathname.replace(/\/+$/, ''));
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
    document.querySelector('meta[name="twitter:url"]')?.setAttribute('content', url);
  }, [pathname]);
  return null;
}

/**
 * Mientras llega el JS de la página. Aparece con retraso: si la página llega en
 * menos de medio segundo, un indicador que se ve una décima es un parpadeo.
 */
function PageLoading() {
  const channel = isChannelPath(useLocation().pathname);
  return (
    <div role="status" className="flex min-h-screen items-center justify-center">
      <span aria-hidden="true" className="animate-appear-late">
        <span className="block h-7 w-7 animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-500 motion-reduce:animate-none" />
      </span>
      <span className="sr-only">Cargando…{channel && <span lang="en"> Loading…</span>}</span>
    </div>
  );
}

/** Dentro del mismo `Suspense` que las rutas: solo se monta cuando la página cargó de verdad. */
function PageLoaded() {
  useEffect(markPageLoaded, []);
  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollAndFocus />
        <CanonicalUrl />
        <Suspense fallback={<PageLoading />}>
          <PageLoaded />
          <Routes>
            <Route path="/canal/:slug" element={<PublicComplaintForm />} />
            <Route path="/canal/:slug/seguimiento" element={<PublicTrackingPage />} />
            <Route path="*" element={<SiteRoutes />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
