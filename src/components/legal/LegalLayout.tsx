// src/components/legal/LegalLayout.tsx
// El marco de las tres páginas legales (privacidad, términos y cookies), con
// el mismo sistema visual que la landing.
//
// ⚠️ AQUÍ SOLO VIVE EL FORMATO. El texto legal lo redactó un abogado y está en
// cada página, palabra por palabra: estas piezas lo envuelven sin tocarlo. Si
// una pieza nueva necesitara reescribir una frase para encajar, la pieza está
// mal, no la frase. Comprobado al rehacerlas (19-nov-2026) comparando el texto
// de las tres páginas antes y después: idéntico.
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Footer from '../shared/Footer';
import Navbar from '../shared/Navbar';
import RevealText from '../landing/RevealText';
import { Wrap } from '../landing/ui';

export type LegalSection = { id: string; label: string };

const DOCS = [
  { to: '/privacidad', label: 'Aviso de privacidad' },
  { to: '/terminos', label: 'Términos y condiciones' },
  { to: '/cookies', label: 'Política de cookies' },
];

/**
 * Qué sección se está leyendo, para marcarla en el índice. Cuenta como
 * «actual» la última cuyo título ya pasó el tercio superior de la pantalla:
 * así una sección corta al final también llega a marcarse.
 */
function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight / 3;
      let current = els[0].id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      // Al tocar fondo, la última sección es la actual aunque su título no llegue a la línea.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = els[els.length - 1].id;
      setActive(current);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ids]);
  return active;
}

function Toc({ sections, active, onPick }: { sections: LegalSection[]; active: string | null; onPick?: () => void }) {
  return (
    <ol className="grid gap-0.5">
      {sections.map((s) => {
        const on = s.id === active;
        return (
          <li key={s.id}>
            <a href={`#${s.id}`} onClick={onPick} aria-current={on ? 'location' : undefined}
              className={`block border-l-2 py-1.5 pl-3.5 text-sm leading-snug transition-colors ${on ? 'border-brand-blue font-medium text-neutral-950' : 'border-neutral-200 text-neutral-500 hover:border-neutral-400 hover:text-neutral-900'}`}>
              {s.label}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export default function LegalLayout({ title, meta, sections, children }: {
  title: ReactNode;
  /** Línea bajo el título: la fecha de actualización o la frase del aviso. Es texto legal: va tal cual. */
  meta?: ReactNode;
  sections: LegalSection[];
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  const [ids] = useState(() => sections.map((s) => s.id));
  const active = useActiveSection(ids);
  const [open, setOpen] = useState(false);
  const tocId = useId();

  // El título de la pestaña del navegador sale del documento abierto, como en
  // las demás páginas (PageShell). Antes las tres decían el de la landing.
  // El scroll al cambiar de documento ya lo hace App.tsx; tenerlo aquí también
  // mandaba arriba a quien volvía con «atrás».
  useEffect(() => {
    const doc = DOCS.find((d) => d.to === pathname);
    if (!doc) return;
    const before = document.title;
    document.title = `${doc.label} | TALMA TECH`;
    return () => { document.title = before; };
  }, [pathname]);

  return (
    <>
      <Navbar />
      {/* `contenido`: destino del «Saltar al contenido» y del foco al cambiar de página (App.tsx). */}
      <main id="contenido" tabIndex={-1} className="overflow-x-clip outline-none">
        <header className="bg-linear-to-b from-brand-blue/4 to-white pt-16">
          <Wrap className="pt-12 pb-10 sm:pt-20 sm:pb-14">
            {/* Pestañas entre los tres documentos: quien busca uno suele necesitar otro. */}
            <nav aria-label="Documentos legales" className="mb-9 flex flex-wrap gap-1.5 sm:mb-12">
              {DOCS.map((d) => {
                const on = d.to === pathname;
                return (
                  <Link key={d.to} to={d.to} aria-current={on ? 'page' : undefined}
                    className={`inline-flex h-8 items-center rounded-full px-3.5 text-[13.5px] transition-colors ${on ? 'bg-brand-blue text-white' : 'bg-white text-neutral-600 ring-1 ring-neutral-200 hover:text-brand-blue hover:ring-brand-blue/40'}`}>
                    {d.label}
                  </Link>
                );
              })}
            </nav>
            <RevealText as="h1" onLoad className="max-w-[22ch] font-display text-[clamp(34px,5.2vw,64px)] leading-[1.04] font-semibold tracking-[-.045em] text-neutral-950">
              {title}
            </RevealText>
            {meta && <div className="mt-5 text-[15px] text-neutral-500 sm:text-base">{meta}</div>}
          </Wrap>
        </header>

        <Wrap className="pb-24 sm:pb-32">
          <div className="grid gap-8 border-t border-neutral-200 pt-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-14 lg:pt-14">
            <aside className="min-w-0">
              {/* En el celular el índice se pliega: abierto, empujaría el texto una pantalla entera. */}
              <div className="rounded-2xl bg-neutral-50 lg:hidden">
                <button type="button" aria-expanded={open} aria-controls={tocId} onClick={() => setOpen((o) => !o)}
                  className="relative flex h-12 w-full cursor-pointer items-center px-4 pr-11 text-left text-[15px] font-medium text-neutral-950">
                  Contenido
                  <span aria-hidden="true" className={`absolute top-1/2 right-4 -mt-1.5 h-3 w-3 transition-transform duration-[350ms] ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none ${open ? 'rotate-45' : ''}`}>
                    <i className="absolute top-1/2 left-0 h-[1.5px] w-full -translate-y-1/2 bg-brand-blue" />
                    <i className="absolute top-0 left-1/2 h-full w-[1.5px] -translate-x-1/2 bg-brand-blue" />
                  </span>
                </button>
                <div id={tocId} inert={!open}
                  className={`grid transition-[grid-template-rows,opacity] duration-[380ms] ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="min-h-0 overflow-hidden">
                    <nav aria-label="Contenido" className="px-4 pb-4"><Toc sections={sections} active={active} onPick={() => setOpen(false)} /></nav>
                  </div>
                </div>
              </div>
              <nav aria-label="Contenido" className="sticky top-24 hidden lg:block">
                <p className="mb-3 text-[13px] font-medium text-neutral-500">Contenido</p>
                <Toc sections={sections} active={active} />
              </nav>
            </aside>

            {/* Cada sección es un <div id> hijo directo: el separador se dibuja aquí para no tocar las páginas.
                55ch: con el texto a 15.5 px, 74ch daban renglones de 92 a 96 caracteres
                y 62ch todavía llegaban a 90 (medido el 25-nov-2026). Por encima de
                ~80 el ojo pierde el inicio del siguiente; con 55ch el más largo es de 78. */}
            <div className="min-w-0 max-w-[55ch] [&>div]:scroll-mt-8 [&>div+div]:mt-12 [&>div+div]:border-t [&>div+div]:border-neutral-200 [&>div+div]:pt-12">
              {children}
            </div>
          </div>
        </Wrap>
      </main>
      <Footer />
    </>
  );
}

// ─── Piezas del cuerpo ─────────────────────────────────────────────────────
// Mismos nombres y props que tenían en cada página, para que el cuerpo legal
// no tuviera que cambiar al pasar al diseño nuevo.

export function SectionHeading({ number, title }: { number?: string; title: string }) {
  return (
    <h2 className="mb-5 font-display text-[23px] leading-tight font-semibold tracking-[-.025em] text-neutral-950 sm:text-[26px]">
      {number && <span className="mr-2.5 text-neutral-500 tabular-nums">{number}.</span>}
      {title}
    </h2>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="mt-8 mb-2 font-display text-[17px] font-semibold tracking-[-.01em] text-neutral-950 first:mt-0">{children}</h3>;
}

export function Para({ children, small }: { children: ReactNode; small?: boolean }) {
  return (
    <p className={`mb-4 last:mb-0 ${small ? 'text-[15px] leading-relaxed text-neutral-500' : 'text-[16.5px] leading-[1.75] text-neutral-700'}`}>
      {children}
    </p>
  );
}

/** Recuadro gris para listas y datos de contacto. */
export function InfoBox({ children }: { children: ReactNode }) {
  return <div className="my-5 space-y-3 rounded-2xl bg-neutral-50 p-5 text-[16px] leading-relaxed sm:p-6">{children}</div>;
}

/** Una advertencia dentro del texto. Navy suave: el ámbar se reserva para estados del producto. */
export function NoteBox({ children }: { children: ReactNode }) {
  return (
    <div className="my-5 rounded-2xl border border-brand-blue/15 bg-brand-blue/4 p-5 sm:p-6">
      <p className="text-[15.5px] leading-relaxed text-neutral-800">{children}</p>
    </div>
  );
}

const DOT = { red: 'bg-brand-blue', gray: 'bg-neutral-400', black: 'bg-neutral-900' } as const;

export function BulletItem({ children, variant = 'red' }: { children: ReactNode; variant?: keyof typeof DOT }) {
  return (
    <li className="grid grid-cols-[14px_minmax(0,1fr)] gap-2.5">
      <span aria-hidden="true" className={`mt-[9px] h-1.5 w-1.5 rounded-full ${DOT[variant]}`} />
      <span className="text-neutral-700">{children}</span>
    </li>
  );
}

export function SubBulletItem({ children }: { children: ReactNode }) {
  return <BulletItem variant="black">{children}</BulletItem>;
}

/** Inciso a), b), c)… La letra se queda en el texto, con su espacio, tal y como estaba. */
export function AlphaItem({ letter, children }: { letter: string; children: ReactNode }) {
  return (
    <p className="text-[16.5px] leading-[1.75] text-neutral-700">
      <span className="font-medium text-neutral-950">{letter})</span>{' '}{children}
    </p>
  );
}

/** Lista de incisos: sangría corta y una línea a la izquierda que los agrupa. */
export function AlphaList({ children }: { children: ReactNode }) {
  return <div className="my-4 space-y-2.5 border-l-2 border-neutral-200 pl-4">{children}</div>;
}
