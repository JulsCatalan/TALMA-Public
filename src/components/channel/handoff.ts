// src/components/channel/handoff.ts
// ═══════════════════════════════════════════════════════════════════════════
// EL CÓDIGO DE SEGUIMIENTO, DE LA CONFIRMACIÓN A LA CONSULTA · 24-nov-2026
//
// Pasa EN MEMORIA, no en el estado del router. El estado del router se guarda
// en `history.state`, y el navegador conserva eso en el historial de la sesión
// (Chrome y Firefox incluso en disco, para restaurar pestañas). Se borraba al
// llegar a la consulta, pero solo si el canal cargaba: si fallaba, el código se
// quedaba en esa entrada. En una computadora compartida, el siguiente que
// pulsara «Atrás» o restaurara la pestaña veía el caso.
//
// En memoria no sobrevive a una recarga, y está bien: tampoco debe.
// ═══════════════════════════════════════════════════════════════════════════

let pending: string | null = null;

/** La confirmación deja el código justo antes de ir a la consulta. */
export function handOffCode(code: string) {
  pending = code;
}

/**
 * La consulta lo lee al montarse. Leer no lo borra: en desarrollo React monta
 * dos veces (StrictMode) y la segunda lectura daría vacío.
 */
export function peekCode(): string | null {
  return pending;
}

/** …y lo borra en cuanto lo tiene en su estado. */
export function clearCode() {
  pending = null;
}
