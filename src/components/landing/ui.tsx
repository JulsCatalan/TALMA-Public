// src/components/landing/ui.tsx
// Piezas pequeñas que se repiten en varias secciones de la landing.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Tone } from '../../theme/semantics';

/** Contenedor de ancho de toda la landing: 16 px de margen en el celular. */
export function Wrap({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

/**
 * Pastilla de tipo, estado o prioridad. El color SIEMPRE viene de
 * `theme/semantics.ts`; aquí solo se decide el tamaño.
 */
export function Tag({ tone, size = 'md', square = false }: { tone: Tone; size?: 'xs' | 'sm' | 'md'; square?: boolean }) {
  const s = size === 'xs' ? 'h-4 px-1.5 text-[9px]' : size === 'sm' ? 'h-5 px-2 text-[11px]' : 'h-6 px-2.5 text-xs';
  return (
    <span className={`inline-flex items-center font-semibold whitespace-nowrap ${s} ${square ? '' : 'rounded'} ${tone.tag}`}>
      {tone.short}
    </span>
  );
}

export function CheckIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  );
}

/** Icono 3D de Fluent Emoji. Decorativo: el texto de al lado ya dice lo mismo. */
export function Icon3D({ name, className = 'h-16 w-16' }: { name: string; className?: string }) {
  return <img src={`/landing/icons/${name}.webp`} alt="" width={256} height={256} loading="lazy" decoding="async" className={`select-none ${className}`} />;
}

type SegOption<T extends string> = { value: T; label: ReactNode };

/**
 * Interruptor de dos o más opciones con una píldora que se desliza hasta la
 * elegida. La píldora se mide del botón real, así que sigue funcionando
 * aunque cambie el texto o el ancho de la pantalla.
 */
export function Segmented<T extends string>({
  options, value, onChange, label, dark = false, full = false,
}: {
  options: SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  /** Sobre fondo navy: la píldora es blanca y el texto elegido, navy. */
  dark?: boolean;
  /** Ocupa todo el ancho y reparte las opciones. */
  full?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const b = el.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
      if (b) setPill({ x: b.offsetLeft, w: b.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [value]);

  return (
    <div ref={wrap} role="group" aria-label={label}
      className={`relative max-w-full rounded-[9px] border p-[3px] ${full ? 'flex w-full' : 'inline-flex'} ${dark ? 'border-white/15 bg-white/8' : 'border-neutral-200 bg-white'}`}>
      {pill && (
        <span aria-hidden="true"
          className={`pointer-events-none absolute top-[3px] bottom-[3px] left-0 rounded-md transition-[transform,width] duration-[380ms] ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none ${dark ? 'bg-white' : 'bg-brand-blue'}`}
          style={{ width: pill.w, transform: `translateX(${pill.x}px)` }} />
      )}
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button key={o.value} type="button" aria-pressed={on} onClick={() => onChange(o.value)}
            className={`relative z-10 cursor-pointer rounded-md px-4 py-2 text-sm whitespace-nowrap transition-colors duration-200 before:absolute before:inset-x-0 before:-inset-y-1 ${full ? 'flex-1 px-2' : ''} ${
              on ? (dark ? 'text-brand-blue' : 'text-white') : dark ? 'text-white/75 hover:text-white' : 'text-neutral-600 hover:text-neutral-900'
            }`}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
