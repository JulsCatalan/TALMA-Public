// La API vive en otro dominio (la de TALMA-Cliente): sin `VITE_API_URL` las
// peticiones van a `/api` del propio sitio, donde no hay nada.
export const API_URL: string = import.meta.env.VITE_API_URL || '/api';

/** Lo que contesta la API. `error_code` lo traen los errores del canal público. */
export interface ApiResponse<T = unknown> {
  success?: boolean;
  message?: string;
  data?: T;
  error_code?: string;
  error?: string;
}

export interface JsonResult<T> {
  ok: boolean;
  status: number;
  /** `null` si el cuerpo no era JSON. */
  body: ApiResponse<T> | null;
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

/**
 * `fetch` con tope de tiempo, que cubre también la lectura del cuerpo: un
 * servidor en frío puede aceptar la conexión y no contestar nunca. Lanza si no
 * hubo respuesta (sin red, se agotó el tope o el que llama canceló).
 */
export async function requestJson<T>(
  path: string,
  { timeoutMs = 30_000, signal, ...init }: RequestOptions = {},
): Promise<JsonResult<T>> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, timeoutMs);
  if (signal?.aborted) abort();
  signal?.addEventListener('abort', abort);
  try {
    const res = await fetch(`${API_URL}${path}`, { credentials: 'omit', ...init, signal: controller.signal });
    let body: ApiResponse<T> | null = null;
    try {
      body = (await res.json()) as ApiResponse<T>;
    } catch (err) {
      if (controller.signal.aborted) throw err;
    }
    return { ok: res.ok, status: res.status, body };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}
