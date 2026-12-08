// Tras un despliegue, el JS de la versión anterior ya no existe en el servidor y
// la página que lo pide falla: se recarga sola, pero una sola vez por sesión.
const RELOADED = 'talma:reloaded';

/** Lo que dicen Chrome, Firefox y Safari cuando falta un archivo de JS o CSS de otra versión. */
const STALE_FILE = /dynamically imported module|importing a module script failed|unable to preload css/i;

/** Sin almacenamiento no recarga: no habría forma de saber que ya lo hizo y podría no acabar nunca. */
export function shouldReload(error: unknown): boolean {
  if (!STALE_FILE.test(String((error as Error | null)?.message))) return false;
  try {
    return !sessionStorage.getItem(RELOADED);
  } catch {
    return false;
  }
}

export function reloadOnce() {
  try { sessionStorage.setItem(RELOADED, '1'); } catch { /* ya comprobado en shouldReload */ }
  window.location.reload();
}

/** Una página llegó a montarse: el próximo despliegue podrá recargar otra vez. */
export function markPageLoaded() {
  try { sessionStorage.removeItem(RELOADED); } catch { /* sin almacenamiento */ }
}
