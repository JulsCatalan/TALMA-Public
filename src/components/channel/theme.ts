// src/components/channel/theme.ts
// LOS COLORES DE LA EMPRESA, HECHOS LEGIBLES · 24-nov-2026 El formulario
// público y la consulta llevan los dos colores que elige cada empresa en su
// panel:
import type { CSSProperties } from 'react';

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Un hex de 6 cifras con `#`, o el respaldo si lo que llega no lo es. */
export function safeHex(value: string | null | undefined, fallback: string): string {
  const m = value?.trim().match(HEX);
  if (!m) return fallback;
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  return `#${h.toUpperCase()}`;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: number[]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()}`;

function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** `amount` de `b` sobre `a` (0 = a, 1 = b). */
function mix(a: string, b: string, amount: number) {
  const [x, y] = [rgb(a), rgb(b)];
  return toHex(x.map((v, i) => v + (y[i] - v) * amount));
}

const WHITE = '#FFFFFF';
const INK = '#0A0A0A'; // neutral-950
const BLACK = '#000000';

/** El color, oscurecido lo justo para llegar a `min` contra blanco. */
function readableOnWhite(hex: string, min: number) {
  for (let k = 0; k <= 1; k += 0.05) {
    const c = mix(hex, INK, k);
    if (contrast(c, WHITE) >= min) return c;
  }
  return INK;
}

/** Las variables CSS del canal, para el `style` de la página. */
export function channelVars(primary: string): CSSProperties {
  const p = safeHex(primary, '#002D56');
  return {
    '--p': p,
    // Negro puro y no INK: con un color de marca de luminancia media (#777),
    // ni el blanco ni el casi negro llegaban a 4.5:1; el negro, sí (4.58).
    '--on-p': contrast(p, WHITE) >= contrast(p, BLACK) ? WHITE : BLACK,
    '--p-ui': readableOnWhite(p, 3),
    '--p-tint': mix(p, WHITE, 0.94),
    '--p-tint2': mix(p, WHITE, 0.88),
  } as CSSProperties;
}

/**
 * El anillo de foco del canal. Con `ring-offset` blanco entre el control y el
 * anillo, se ve sobre cualquier fondo de empresa, claro u oscuro.
 */
export const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--p-ui) focus-visible:ring-offset-2';

/** El mismo anillo, para una etiqueta que envuelve un control escondido. */
export const FOCUS_WITHIN_RING =
  'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--p-ui) has-[:focus-visible]:ring-offset-2';
