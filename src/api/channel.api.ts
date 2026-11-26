// src/api/channel.api.ts
import { API_URL } from "./http";
import type { PublicChannelConfig } from "../types/channel.types";

/** El mismo patrón que valida el backend (`getPublicChannelConfig`). */
export const SLUG_PATTERN = /^[a-z0-9-]+$/;

/**
 * Lo que puede pasar al cargar un canal. `unavailable` es TODO lo que no sea
 * «no existe»: sin red, un 5xx, el limitador. Antes cualquier fallo decía «el
 * canal que busca no existe o ha sido eliminado», y quien dudaba si denunciar
 * se iba creyendo que el enlace estaba mal.
 */
export type PublicConfigLookup =
  | { kind: "found"; data: PublicChannelConfig }
  | { kind: "not_found" }
  | { kind: "unavailable" };

export const channelApi = {
  /**
   * Configuración pública del canal (sin sesión).
   * GET /api/channel/config/:slug
   * 400 (slug inválido), 403 (empresa inactiva) y 404 son «no existe».
   */
  getPublicConfig: async (slug: string): Promise<PublicConfigLookup> => {
    // Un slug que el backend rechazaría no sale del navegador. Además así nada
    // raro (`..%2F`) acaba formando otra ruta de la API.
    if (!SLUG_PATTERN.test(slug)) return { kind: "not_found" };
    let res: Response;
    try {
      // Sin `Content-Type`: un GET no lleva cuerpo, y esa cabecera obligaba al
      // navegador a hacer antes una petición de permiso (CORS), un viaje más a
      // un servidor que en frío tarda.
      res = await fetch(`${API_URL}/channel/config/${encodeURIComponent(slug)}`, {
        credentials: "omit",
      });
    } catch {
      return { kind: "unavailable" };
    }
    if ([400, 403, 404].includes(res.status)) return { kind: "not_found" };
    if (!res.ok) return { kind: "unavailable" };
    try {
      const json = (await res.json()) as { success?: boolean; data?: PublicChannelConfig };
      return json.success && json.data ? { kind: "found", data: json.data } : { kind: "unavailable" };
    } catch {
      return { kind: "unavailable" };
    }
  },
};
