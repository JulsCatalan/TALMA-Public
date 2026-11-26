// src/components/channel/ChannelChrome.tsx
// ═══════════════════════════════════════════════════════════════════════════
// EL MARCO DEL CANAL PÚBLICO · rediseño aprobado por Juls el 24-nov-2026
//
// Las piezas del panel de Cliente (`Pane`: caja blanca con encabezado, esquina
// recta, la familia neutral) con los colores de CADA EMPRESA, no los nuestros.
// Lo usan el formulario de denuncias y la consulta por código, para que las
// dos pantallas sean la misma cosa.
//
// Regla del panel que aquí importa más: NADA SUELTO SOBRE EL FONDO. El fondo
// lo elige la empresa y puede ser oscuro; todo el texto va dentro de cajas
// blancas. Lo único suelto es el selector de idioma, y lleva su propio blanco.
//
// Este marco NO sigue el modo oscuro: lo ve quien denuncia y lleva la
// identidad de su empresa (ver «El formulario público» en CLAUDE.md).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, type ReactNode } from 'react';
import { Loader2, Lock, Megaphone, RotateCw } from 'lucide-react';
import { takeContentFocus } from '../shared/pendingFocus';
import { CHROME, type Lang } from './strings';
import { channelVars, FOCUS_RING, safeHex } from './theme';

/**
 * La página: el fondo de la empresa, sus variables de color, el título de la
 * pestaña y el idioma del documento (para que un lector de pantalla pronuncie
 * en inglés cuando se elige inglés).
 */
export function ChannelPage({ primary, secondary, lang, title, width = 'max-w-2xl', children }: {
  primary: string; secondary: string; lang: Lang; title: string; width?: string; children: ReactNode;
}) {
  useEffect(() => {
    const before = document.title;
    document.title = title;
    return () => { document.title = before; };
  }, [title]);

  useEffect(() => {
    const root = document.documentElement;
    const before = root.lang;
    root.lang = lang;
    return () => { root.lang = before; };
  }, [lang]);

  // Fuera de los buscadores. Un canal se comparte con un QR o un enlace, no se
  // busca; indexado, Google enseñaría la lista de empresas cliente y el canal
  // de cada una. index.html dice «index, follow» para todo el sitio.
  useEffect(() => {
    const robots = document.querySelector('meta[name="robots"]');
    const before = robots?.getAttribute('content');
    robots?.setAttribute('content', 'noindex, nofollow');
    return () => { if (before) robots?.setAttribute('content', before); };
  }, []);

  // Si se llegó desde otra página mientras esta cargaba, el foco que App.tsx no
  // pudo poner se pone ahora (ver shared/pendingFocus.ts).
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    if (takeContentFocus()) main.current?.focus({ preventScroll: true });
  }, []);

  // «Atrás» desde otro sitio puede devolver esta página tal como se dejó (la
  // caché de ida y vuelta del navegador): con la confirmación y su código, o
  // el estado de un caso, a la vista del siguiente que use esa computadora. Se
  // recarga y sale vacía. Quien envió ya tuvo su código delante, con el aviso
  // de guardarlo.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) window.location.reload(); };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  return (
    <div className="min-h-screen px-4 py-6 sm:py-10" style={{ backgroundColor: safeHex(secondary, '#F5F5F5'), ...channelVars(primary) }}>
      {/* `contenido`: App.tsx lleva aquí el foco al cambiar de página. */}
      <main ref={main} id="contenido" tabIndex={-1} className={`mx-auto grid gap-3 outline-none ${width}`}>
        {children}
      </main>
    </div>
  );
}

/**
 * ES | EN. Va en el flujo, alineado con las cajas, no en una esquina de la
 * ventana (ahí flotaba sobre el vacío). Con fondo blanco propio, porque es lo
 * único que va sobre el color de la empresa.
 */
export function LangToggle({ lang, onChange, disabled = false }: { lang: Lang; onChange: (l: Lang) => void; disabled?: boolean }) {
  const s = CHROME[lang];
  return (
    <div className="flex justify-end">
      <div role="group" aria-label={s.language} className="inline-flex border border-neutral-300 bg-white text-sm font-semibold">
        {(['es', 'en'] as const).map((l, i) => (
          <button key={l} type="button" lang={l} aria-label={s.langName[l]} aria-pressed={lang === l} disabled={disabled}
            onClick={() => onChange(l)}
            className={`h-11 min-w-12 px-3.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${i ? 'border-l border-neutral-300' : ''} ${
              lang === l ? 'bg-neutral-100 text-neutral-900 shadow-[inset_0_-2px_0_var(--p-ui)]' : 'cursor-pointer text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
            } ${FOCUS_RING}`}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * La empresa: logo (o un megáfono en su color), título y nombre. La línea de
 * arriba en su color es el `inset` que el panel usa para marcar lo activo.
 * `children` va debajo, separado por una línea (el acceso a la consulta).
 */
export function ChannelHeader({ title, company, logoUrl, welcome, children }: {
  title: string; company: string; logoUrl: string | null; welcome?: string | null; children?: ReactNode;
}) {
  return (
    <section className="border border-neutral-200 bg-white shadow-[inset_0_3px_0_var(--p)]">
      <div className="px-5 pt-6 pb-5 sm:px-6">
        <div className="flex items-center gap-3.5">
          {logoUrl ? (
            // `no-referrer`: el almacén de los logos no tiene por qué saber desde
            // qué canal se pidió la imagen.
            <img src={logoUrl} alt={company} referrerPolicy="no-referrer" className="h-14 w-auto max-w-[180px] shrink-0 object-contain" />
          ) : (
            <span aria-hidden="true" className="inline-flex h-12 w-12 shrink-0 items-center justify-center bg-(--p) text-(--on-p)">
              <Megaphone className="h-[22px] w-[22px]" />
            </span>
          )}
          <div className="min-w-0">
            <h1 className="text-lg leading-snug font-semibold text-neutral-900 sm:text-xl">{title}</h1>
            <p className="text-sm text-neutral-500">{company}</p>
          </div>
        </div>
        {welcome && (
          <p className="mt-4 border-t border-neutral-100 pt-4 text-[15px] leading-relaxed whitespace-pre-line text-neutral-700">{welcome}</p>
        )}
      </div>
      {children}
    </section>
  );
}

/**
 * La caja del panel (`Pane` en Cliente). Con `step`, lleva el número del paso
 * en el color de la empresa: el formulario SÍ es una secuencia.
 */
export function Pane({ step, title, titleId, children, className = '' }: {
  step?: number; title: ReactNode; titleId?: string; children: ReactNode; className?: string;
}) {
  return (
    <section aria-labelledby={titleId} className={`border border-neutral-200 bg-white ${className}`}>
      <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-3.5 sm:px-6">
        {step !== undefined && (
          <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-(--p) text-[13px] font-semibold text-(--on-p) tabular-nums">
            {step}
          </span>
        )}
        <h2 id={titleId} className="text-base font-semibold text-neutral-900">{title}</h2>
      </div>
      <div className="px-5 py-5 sm:px-6">{children}</div>
    </section>
  );
}

/**
 * El pie. Los legales abren en otra pestaña: en la misma, quien los consultaba
 * a mitad de una denuncia perdía todo lo que llevaba escrito.
 */
export function ChannelFooter({ company, lang }: { company: string; lang: Lang }) {
  const s = CHROME[lang];
  // 24 px de alto como mínimo (WCAG 2.5.8): en el celular quedaban en 20.
  const link = `inline-flex min-h-6 items-center underline underline-offset-2 hover:text-neutral-900 ${FOCUS_RING}`;
  return (
    <footer className="grid gap-2 border border-neutral-200 bg-white px-5 py-4 text-sm text-neutral-600 sm:px-6">
      <p className="flex items-center gap-2 font-medium text-neutral-800">
        <Lock aria-hidden="true" className="h-4 w-4 shrink-0 text-neutral-500" />
        {s.confidentialOf(company)}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <a href="/privacidad" target="_blank" rel="noopener" className={link}>{s.privacy}<span className="sr-only"> {s.newTab}</span></a>
        <a href="/terminos" target="_blank" rel="noopener" className={link}>{s.terms}<span className="sr-only"> {s.newTab}</span></a>
        <span className="sm:ml-auto">
          {s.poweredBy}{' '}
          <a href="https://talmatech.com" target="_blank" rel="noopener noreferrer" className={`font-medium text-neutral-800 ${link}`}>
            TALMA TECH<span className="sr-only"> {s.newTab}</span>
          </a>
        </span>
      </div>
    </footer>
  );
}

/** Mientras llega la configuración del canal: todavía no hay colores de empresa. */
export function ChannelLoading({ lang = 'es' }: { lang?: Lang }) {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center bg-neutral-100">
      <Loader2 aria-hidden="true" className="h-7 w-7 animate-spin text-neutral-400 motion-reduce:animate-none" />
      <span className="sr-only">{CHROME[lang].loading}</span>
    </div>
  );
}

/**
 * El enlace no lleva a ningún canal. Sin empresa, va con nuestros colores.
 * Sin icono encima del título: era el molde de tarjeta genérico que marca
 * Impeccable, y no decía nada que el título no dijera.
 */
export function ChannelNotFound({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
  const s = CHROME[lang];
  return (
    <ChannelPage primary="#002D56" secondary="#F5F5F5" lang={lang} title={`${s.notFound} | TALMA TECH`} width="max-w-md">
      <LangToggle lang={lang} onChange={onLang} />
      <section className="border border-neutral-200 bg-white px-6 py-8 shadow-[inset_0_3px_0_var(--p)]">
        <h1 className="text-xl font-semibold text-neutral-900">{s.notFound}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-pretty text-neutral-600">{s.notFoundDesc}</p>
      </section>
      {/* 600 y no 500: va sobre el fondo gris, donde el 500 daba 4.3:1. */}
      <p className="text-center text-sm text-neutral-600">
        {s.channelBy} <span className="font-semibold text-neutral-700">TALMA TECH</span>
      </p>
    </ChannelPage>
  );
}

/**
 * El canal no se pudo cargar (sin red, un fallo del servidor): NO es que no
 * exista. Se ofrece reintentar, que es lo único útil que se puede hacer.
 */
export function ChannelUnavailable({ lang, onLang, onRetry }: { lang: Lang; onLang: (l: Lang) => void; onRetry: () => void }) {
  const s = CHROME[lang];
  return (
    <ChannelPage primary="#002D56" secondary="#F5F5F5" lang={lang} title={`${s.unavailable} | TALMA TECH`} width="max-w-md">
      <LangToggle lang={lang} onChange={onLang} />
      <section role="alert" className="border border-neutral-200 bg-white px-6 py-8 shadow-[inset_0_3px_0_var(--p)]">
        <h1 className="text-xl font-semibold text-neutral-900">{s.unavailable}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-pretty text-neutral-600">{s.unavailableDesc}</p>
        <button type="button" onClick={onRetry}
          className={`mt-5 inline-flex min-h-12 cursor-pointer items-center gap-2 bg-(--p) px-6 text-base font-semibold text-(--on-p) hover:opacity-90 ${FOCUS_RING}`}>
          <RotateCw aria-hidden="true" className="h-4 w-4" />{s.retry}
        </button>
      </section>
    </ChannelPage>
  );
}
