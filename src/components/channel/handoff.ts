// src/components/channel/handoff.ts
// EL CÓDIGO DE SEGUIMIENTO, DE LA CONFIRMACIÓN A LA CONSULTA · 24-nov-2026
// Pasa EN MEMORIA, no en el estado del router.

let pending: string | null = null;

/** La confirmación deja el código justo antes de ir a la consulta. */
export function handOffCode(code: string) {
  pending = code;
}

/** La consulta lo lee al montarse. Leer no lo borra: */
export function peekCode(): string | null {
  return pending;
}

/** …y lo borra en cuanto lo tiene en su estado. */
export function clearCode() {
  pending = null;
}
