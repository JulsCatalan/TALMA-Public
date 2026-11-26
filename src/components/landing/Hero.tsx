// src/components/landing/Hero.tsx
import { useSyncExternalStore } from 'react';
import DashboardDemo from './DashboardDemo';
import RevealText from './RevealText';
import { openDemo } from './motion';
import { CheckIcon, Wrap } from './ui';
import { SIGNUP_URL } from '../shared/links';


/** Giros que se pasean bajo el hero. Solo texto: los iconos 3D aquí eran demasiado. */
const INDUSTRIES = [
  'Escuelas', 'Universidades', 'Preparatorias', 'Guarderías', 'Clínicas', 'Hospitales', 'Laboratorios',
  'Empresas con sucursales', 'Tiendas', 'Hoteles', 'Restaurantes', 'Manufactura', 'Logística',
  'Constructoras', 'Condominios', 'Despachos', 'Gimnasios', 'Agencias',
];

/**
 * Por debajo de sm la franja de giros se desliza de lado, y entonces tiene que
 * poder moverse también con teclado (axe: scrollable-region-focusable). En
 * pantalla ancha no se desliza, y ahí un tabulador de más solo estorbaría.
 */
const NARROW = '(max-width: 639.98px)';
function useNarrow() {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(NARROW); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); },
    () => matchMedia(NARROW).matches,
    () => false,
  );
}

export default function Hero() {
  const narrow = useNarrow();
  return (
    // Ocupa al menos toda la pantalla: al abrir la página no debe asomarse la
    // sección siguiente. El contenido se centra en el alto que sobra y la
    // franja de giros queda abajo. En pantallas bajas crece, no se recorta.
    <section className="flex min-h-svh flex-col bg-linear-to-b from-brand-blue/4 to-white to-70% pt-16">
      <Wrap className="flex flex-1 flex-col">
        <div className="flex flex-1 items-center py-10 sm:py-14">
          <div className="grid w-full items-center gap-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
            <div>
              <RevealText as="h1" onLoad className="font-display text-[clamp(40px,5vw,72px)] leading-[.98] font-semibold tracking-[-.055em] text-balance text-neutral-950">
                Quejas, sugerencias y denuncias, en un solo lugar.
              </RevealText>
              <p className="mt-6 max-w-[34ch] text-[clamp(17px,1.5vw,19px)] leading-relaxed text-neutral-700">
                La NOM-035 le exige un canal confidencial de denuncia. Con TALMA lo tiene hoy, y puede empezar gratis.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={openDemo}
                  className="inline-flex h-12 cursor-pointer items-center rounded-md bg-brand-blue px-[22px] text-base font-medium text-white transition-colors hover:bg-brand-blue/90">
                  Agendar una demo
                </button>
                <a href={SIGNUP_URL}
                  className="inline-flex h-12 items-center rounded-md border border-neutral-300 bg-white px-[22px] text-base font-medium text-neutral-900 transition-colors hover:border-brand-blue hover:text-brand-blue">
                  Empezar gratis
                </a>
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-neutral-700">
                {['Plan gratis', 'Reportes anónimos', 'Activo el mismo día'].map((f) => (
                  <li key={f} className="flex items-center gap-1.5"><CheckIcon className="h-4 w-4 text-brand-blue" />{f}</li>
                ))}
              </ul>
            </div>
            <DashboardDemo />
          </div>
        </div>

        {/* Los giros, quietos y una sola vez. Era una franja que se desplazaba
            sola: Impeccable la marca porque pide atención sin que nada cambie y
            en cada momento esconde la mitad de la lista. Con teclado tampoco
            había forma de pararla (WCAG 2.2.2), y con «reducir movimiento» salía
            la lista dos veces con las orillas comidas por el degradado.
            En el celular es una línea que se desliza con el dedo (en varias
            líneas ocupaba siete renglones); desde sm, dos líneas a la izquierda.
            El punto va DELANTE de cada giro y el `-ml-6` lo saca de la caja en el
            primero de cada línea, así ninguna línea empieza ni acaba en punto. */}
        <div className="mb-8 overflow-hidden max-sm:-mx-4 max-sm:[mask-image:linear-gradient(90deg,#000_82%,transparent)]">
          <ul aria-label="Giros para los que sirve TALMA" tabIndex={narrow ? 0 : undefined}
            className="flex gap-x-5 focus-visible:outline-offset-[-2px] gap-y-2.5 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1 max-sm:[scrollbar-width:none] sm:-ml-6 sm:flex-wrap">
            {INDUSTRIES.map((g) => (
              <li key={g}
                className="flex shrink-0 items-center gap-5 text-sm font-medium whitespace-nowrap text-neutral-500 before:h-1 before:w-1 before:bg-brand-blue/30 max-sm:first:before:hidden max-sm:last:pr-10">
                {g}
              </li>
            ))}
          </ul>
        </div>
      </Wrap>
    </section>
  );
}
