import { requestJson } from './http';
import type { PublicChannelConfig } from '../types/channel.types';

/** El mismo patrón que valida el backend (`getPublicChannelConfig`). */
export const SLUG_PATTERN = /^[a-z0-9-]+$/;

/** `unavailable` es todo lo que no sea «no existe»: red caída, tope de tiempo o un 5xx. */
export type PublicConfigLookup =
  | { kind: 'found'; data: PublicChannelConfig }
  | { kind: 'not_found' }
  | { kind: 'unavailable' };

export const channelApi = {
  /** Configuración pública del canal. Cancelada con `signal`, devuelve `unavailable` y el que llama la ignora. */
  getPublicConfig: async (slug: string, signal?: AbortSignal): Promise<PublicConfigLookup> => {
    // Un slug que el backend rechazaría no sale del navegador: así nada raro
    // (`..%2F`) acaba formando otra ruta de la API.
    if (!SLUG_PATTERN.test(slug)) return { kind: 'not_found' };
    try {
      // Sin `Content-Type`: en un GET obligaría a una petición CORS previa, un
      // viaje más a un servidor que en frío tarda.
      const res = await requestJson<PublicChannelConfig>(`/channel/config/${encodeURIComponent(slug)}`, { signal });
      if ([400, 403, 404].includes(res.status)) return { kind: 'not_found' };
      const data = res.ok && res.body?.success ? res.body.data : undefined;
      return data ? { kind: 'found', data } : { kind: 'unavailable' };
    } catch {
      return { kind: 'unavailable' };
    }
  },
};
