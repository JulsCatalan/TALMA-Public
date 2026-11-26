// src/components/landing/blocks.tsx
// ═══════════════════════════════════════════════════════════════════════════
// LAS PIEZAS DE LAS PÁGINAS NUEVAS (Producto, Precios, Escuelas, Empresas, Nosotros)
//
// Juls rechazó la primera ronda de estas páginas porque «no se parecía en
// nada» a la landing aprobada (21-nov-2026). Para que no vuelva a pasar, aquí
// NO hay un estilo nuevo: son los mismos títulos, tarjetas, márgenes y
// fondos de las secciones de la landing, sacados a componentes para no
// copiar las clases en cada página.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, type ReactNode } from 'react';
import type { Org } from './Audience';
import { Link } from 'react-router-dom';
import type { Tone } from '../../theme/semantics';
import Footer from '../shared/Footer';
import Navbar from '../shared/Navbar';
import Contact from './Contact';
import { openDemo } from './motion';
import RevealText from './RevealText';
import { Icon3D, Tag, Wrap } from './ui';
import { hasFreePlan, useCatalog } from './useCatalog';
import './landing.css';

/** El mismo trazo que los títulos de sección de la landing. */
export const H2 = 'font-display text-[clamp(34px,5vw,68px)] leading-[1.02] font-semibold tracking-[-.05em] text-neutral-950';

/**
 * El marco de cada página: navbar, el contenido y, al final, el mismo cierre
 * con formulario de contacto que la landing. Así «Agendar una demo» funciona
 * igual en todas: baja hasta el formulario de esta misma página.
 */
export function PageShell({ title, children }: { title: string; children: ReactNode }) {
  const { catalog } = useCatalog();

  // El título de la pestaña; al salir vuelve al de la landing (index.html).
  useEffect(() => {
    const before = document.title;
    document.title = `${title} | TALMA TECH`;
    return () => { document.title = before; };
  }, [title]);

  return (
    <>
      <Navbar />
      {/* `contenido`: destino del «Saltar al contenido» y del foco al cambiar de página (App.tsx). */}
      <main id="contenido" tabIndex={-1} className="overflow-x-clip outline-none">
        {children}
        <Contact hasFree={hasFreePlan(catalog)} plansHref="/precios" />
      </main>
      <Footer />
    </>
  );
}

/** Una sección: blanca, o neutral-50 (`alt`) para alternar, como en la landing. */
export function Section({ alt = false, id, className = '', children }: { alt?: boolean; id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`py-20 sm:py-[120px] ${alt ? 'bg-neutral-50' : ''} ${className}`}>
      <Wrap>{children}</Wrap>
    </section>
  );
}

export function SectionHead({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <div className="mb-10 grid max-w-[820px] gap-[18px] sm:mb-14">
      {children}
      <RevealText className={H2}>{title}</RevealText>
      {lead && <p className="max-w-[62ch] text-[17px] leading-relaxed text-neutral-700 sm:text-lg">{lead}</p>}
    </div>
  );
}

export const HERO_H1 = 'font-display text-[clamp(40px,5vw,72px)] leading-[.98] font-semibold tracking-[-.055em] text-balance text-neutral-950';
const HERO_LEAD = 'mt-6 text-[clamp(17px,1.5vw,19px)] leading-relaxed text-neutral-700';

function HeroActions({ className = '' }: { className?: string }) {
  return (
    <div className={`mt-8 flex flex-wrap gap-3 ${className}`}>
      <button type="button" onClick={openDemo}
        className="inline-flex h-12 cursor-pointer items-center rounded-md bg-brand-blue px-[22px] text-base font-medium text-white transition-colors hover:bg-brand-blue/90">
        Agendar una demo
      </button>
      <Link to="/precios"
        className="inline-flex h-12 items-center rounded-md border border-neutral-300 bg-white px-[22px] text-base font-medium text-neutral-900 transition-colors hover:border-brand-blue hover:text-brand-blue">
        Ver precios
      </Link>
    </div>
  );
}

/**
 * El arranque de una página. Es el hero de la landing sin su alto de pantalla
 * completa: ese lo tiene solo el inicio.
 *
 * Dos formas (Juls, 22-nov-2026: las páginas se veían todas iguales):
 * · `split`: texto a la izquierda y maqueta a la derecha, como la landing.
 * · `stacked`: texto centrado y la maqueta debajo, a lo ancho. Sirve cuando la
 *   maqueta es una lista ancha, que en media columna se ve chica.
 */
export function PageHero({ title, lead, visual, layout = 'split' }: { title: string; lead: string; visual: ReactNode; layout?: 'split' | 'stacked' }) {
  const caption = <p className="mt-2.5 text-right text-xs text-neutral-600">Datos de ejemplo</p>; // 600: sobre el degradado, el 500 se quedaba en 4.3:1
  return (
    <section className="bg-linear-to-b from-brand-blue/4 to-white to-70% pt-16">
      <Wrap className="py-14 sm:py-20">
        {layout === 'stacked' ? (
          <>
            {/* Centrado desde tableta; en el celular a la izquierda, porque cinco
                líneas centradas de párrafo se leen mal. */}
            <div className="mx-auto grid max-w-[880px] sm:justify-items-center sm:text-center">
              <RevealText as="h1" onLoad className={HERO_H1}>{title}</RevealText>
              <p className={`${HERO_LEAD} max-w-[54ch]`}>{lead}</p>
              <HeroActions className="sm:justify-center" />
            </div>
            <div className="mx-auto mt-12 max-w-[960px] min-w-0 sm:mt-16">{visual}{caption}</div>
          </>
        ) : (
          <div className="grid items-center gap-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
            <div>
              <RevealText as="h1" onLoad className={HERO_H1}>{title}</RevealText>
              <p className={`${HERO_LEAD} max-w-[40ch]`}>{lead}</p>
              <HeroActions />
            </div>
            <div className="min-w-0">{visual}{caption}</div>
          </div>
        )}
      </Wrap>
    </section>
  );
}

/**
 * Una tarjeta de texto. Sobre fondo blanco va en neutral-50; sobre una
 * sección `alt` (neutral-50), en blanco con borde, igual que en la landing.
 */
export function Cell({ onAlt = false, icon, tag, title, children }: {
  onAlt?: boolean;
  icon?: string;
  /** Una pastilla de tipo sobre el título (los casos de Escuelas y Empresas). */
  tag?: Tone;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 rounded-2xl p-6 sm:p-[30px] ${onAlt ? 'border border-neutral-200 bg-white' : 'bg-neutral-50'}`}>
      {icon && <Icon3D name={icon} className="-mt-1.5 -ml-1.5 mb-4 h-[76px] w-[76px]" />}
      {tag && <div className="mb-4"><Tag tone={tag} /></div>}
      <h3 className="mb-2 font-display text-[19px] leading-snug font-semibold tracking-[-.02em] text-neutral-950">{title}</h3>
      <div className="text-[15.5px] text-neutral-700">{children}</div>
    </div>
  );
}

/** Rejilla de tarjetas: 1 columna en el celular, 2 en tableta, `cols` en escritorio. */
export function Cells({ cols = 3, children }: { cols?: 2 | 3 | 4; children: ReactNode }) {
  const lg = cols === 4 ? 'lg:grid-cols-4' : cols === 2 ? '' : 'lg:grid-cols-3';
  return <div className={`grid gap-4 sm:grid-cols-2 ${lg}`}>{children}</div>;
}

/* ── Composiciones para variar el ritmo (22-nov-2026) ─────────────────────
   Juls: las páginas se veían todas iguales («variedad en 2, debería ser 4»).
   Casi todas las secciones eran un título grande y una rejilla de tarjetas
   del mismo tamaño. Estas tres piezas cambian la COMPOSICIÓN y dejan igual
   todo lo demás: tipos de letra, colores, márgenes e iconos. */

export type CaseItem = { tag: Tone; title: string; text: string };

/**
 * Los casos como filas con una línea entre ellas, no como tarjetas: un caso es
 * una historia, y en fila se lee como tal. En una sección navy va `dark`.
 */
export function CaseList({ cases, dark = false }: { cases: CaseItem[]; dark?: boolean }) {
  return (
    <ul className={`border-b ${dark ? 'border-white/20' : 'border-neutral-200'}`}>
      {cases.map((c) => (
        <li key={c.title} className={`grid gap-3 border-t py-7 sm:py-9 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 ${dark ? 'border-white/20' : 'border-neutral-200'}`}>
          <div className="grid content-start justify-items-start gap-3">
            <Tag tone={c.tag} />
            <h3 className={`font-display text-[clamp(22px,2.4vw,30px)] leading-tight font-semibold tracking-[-.035em] ${dark ? 'text-white' : 'text-neutral-950'}`}>{c.title}</h3>
          </div>
          {/* El párrafo arranca a la altura del título, no de la pastilla (24 px de pastilla + 12 de hueco). */}
          <p className={`max-w-[60ch] text-[17px] leading-relaxed md:pt-9 ${dark ? 'text-white/80' : 'text-neutral-700'}`}>{c.text}</p>
        </li>
      ))}
    </ul>
  );
}

/**
 * El título se queda fijo a la izquierda mientras a la derecha baja el
 * contenido largo (una tabla). En el celular, uno sobre otro.
 */
export function StickySplit({ title, lead, note, children }: { title: string; lead?: string; note?: string; children: ReactNode }) {
  return (
    // Lado a lado desde xl, no lg: a 1024 la columna de la tabla medía ~600 px y
    // la tabla de leyes pide 640, así que se desplazaba de lado dentro de sí.
    <div className="grid gap-8 xl:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] xl:gap-14">
      <div className="grid content-start gap-[18px] xl:sticky xl:top-28 xl:self-start">
        {/* Más chico que H2: en un tercio del ancho, a 68 px se partía en cinco líneas. */}
        <RevealText className="font-display text-[clamp(32px,3.4vw,48px)] leading-[1.04] font-semibold tracking-[-.045em] text-neutral-950">{title}</RevealText>
        {lead && <p className="max-w-[46ch] text-[17px] leading-relaxed text-neutral-700">{lead}</p>}
        {note && <p className="text-[13px] text-neutral-500">{note}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/**
 * Quién reporta, en fila y sin tarjetas: icono, nombre y lo que suele contar,
 * separados por una línea arriba. Es la alternativa ligera a `WhoGrid`.
 */
export function PeopleRow({ people }: { people: Org[] }) {
  return (
    <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
      {people.map((p) => (
        // En el celular el icono va al lado, como en `WhoGrid`: arriba de cada
        // texto, las cuatro personas ocupaban casi dos pantallas.
        <div key={p.title} className="grid grid-cols-[52px_minmax(0,1fr)] content-start gap-x-4 border-t border-neutral-200 py-5 sm:block sm:py-6 sm:pt-7">
          <Icon3D name={p.icon} className="row-span-2 h-[52px] w-[52px] sm:-ml-1 sm:mb-4 sm:h-[72px] sm:w-[72px]" />
          <h3 className="mb-1 font-display text-[19px] leading-snug font-semibold tracking-[-.02em] text-neutral-950 sm:mb-1.5">{p.title}</h3>
          <p className="text-[15.5px] text-neutral-700">{p.text}</p>
        </div>
      ))}
    </div>
  );
}
