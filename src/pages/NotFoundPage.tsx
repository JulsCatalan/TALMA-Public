// src/pages/NotFoundPage.tsx
// ═══════════════════════════════════════════════════════════════════════════
// LA 404 · rehecha el 24-nov-2026
//
// Tenía el diseño de antes del rediseño: su propio navbar y su propio pie, la
// familia gray en vez de neutral, y tuteaba («la página que buscas»). Ahora
// lleva el navbar, el pie y la tipografía del sitio, y habla de usted.
//
// No termina en el formulario de contacto, como las demás (PageShell): quien
// llega aquí buscaba otra cosa, no una demo. En su lugar, a dónde podía ir.
// Y una línea para quien buscaba el buzón de su organización: puede ser alguien
// que quiere denunciar con un enlace mal copiado, y ese enlace no lo tenemos
// nosotros, se lo da su organización.
//
// `noindex` mientras se ve: el servidor contesta 200 a cualquier ruta (es una
// SPA), y sin esto un buscador podría guardar la 404 como una página más.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HERO_H1 } from '../components/landing/blocks';
import { Wrap } from '../components/landing/ui';
import Footer from '../components/shared/Footer';
import Navbar from '../components/shared/Navbar';
import { SOLUTIONS } from '../components/shared/solutions';

const PAGES = [
  { to: '/producto', label: 'Producto', text: 'Cómo se reporta, cómo se atiende cada caso y qué ve la dirección.' },
  ...SOLUTIONS,
  { to: '/precios', label: 'Precios', text: 'Los planes y lo que incluye cada uno.' },
];

export default function NotFoundPage() {
  const navigate = useNavigate();
  // «default» es la primera entrada: no hay página anterior DENTRO del sitio,
  // y «volver» sacaría a la persona a donde venía (un buscador, otra web).
  const canGoBack = useLocation().key !== 'default';

  useEffect(() => {
    const before = document.title;
    document.title = 'Página no encontrada | TALMA TECH';
    const robots = document.querySelector('meta[name="robots"]');
    const indexed = robots?.getAttribute('content');
    robots?.setAttribute('content', 'noindex');
    return () => {
      document.title = before;
      if (robots && indexed) robots.setAttribute('content', indexed);
    };
  }, []);

  return (
    <>
      <Navbar />
      {/* `contenido`: destino del «Saltar al contenido» y del foco al cambiar de página (App.tsx). */}
      <main id="contenido" tabIndex={-1} className="overflow-x-clip outline-none">
        <section className="bg-linear-to-b from-brand-blue/4 to-white to-70% pt-16">
          <Wrap className="grid gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div>
              <h1 className={HERO_H1}>Esta página no existe.</h1>
              <p className="mt-6 max-w-[40ch] text-[clamp(17px,1.5vw,19px)] leading-relaxed text-neutral-700">
                Puede que el enlace esté mal escrito o que la página haya cambiado de dirección.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/"
                  className="inline-flex h-12 items-center rounded-md bg-brand-blue px-[22px] text-base font-medium text-white transition-colors hover:bg-brand-blue/90">
                  Ir al inicio
                </Link>
                {canGoBack && (
                  <button type="button" onClick={() => navigate(-1)}
                    className="inline-flex h-12 cursor-pointer items-center rounded-md border border-neutral-300 bg-white px-[22px] text-base font-medium text-neutral-900 transition-colors hover:border-brand-blue hover:text-brand-blue">
                    Volver a la página anterior
                  </button>
                )}
              </div>
              <p className="mt-10 max-w-[44ch] border-t border-neutral-200 pt-6 text-[15.5px] leading-relaxed text-neutral-600">
                ¿Busca el buzón de su organización para hacer un reporte? Ese enlace, o su código QR, se lo da su propia organización.
              </p>
            </div>

            <nav aria-label="Páginas del sitio">
              <p className="mb-2 text-[13px] font-medium text-neutral-600">Quizá buscaba</p>
              <ul>
                {PAGES.map((p) => (
                  <li key={p.to}>
                    <Link to={p.to}
                      className="group grid gap-1 border-t border-neutral-200 py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-baseline sm:gap-6">
                      <span className="font-display text-xl font-semibold tracking-[-.03em] text-neutral-950 transition-colors group-hover:text-brand-blue">{p.label}</span>
                      <span className="text-[15.5px] leading-relaxed text-neutral-600">{p.text}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Wrap>
        </section>
      </main>
      <Footer />
    </>
  );
}
