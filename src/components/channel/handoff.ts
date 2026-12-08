// El código de seguimiento pasa de la confirmación a la consulta en memoria: en
// el estado del router quedaría guardado en `history.state`.

let pending: string | null = null;

/** La confirmación deja el código justo antes de ir a la consulta. */
export function handOffCode(code: string) {
  pending = code;
}

/** La consulta lo lee al montarse. Leer no lo borra: en desarrollo React monta dos veces y la segunda lo perdería. */
export function peekCode(): string | null {
  return pending;
}

/** …y lo borra en cuanto lo tiene en su estado. */
export function clearCode() {
  pending = null;
}
