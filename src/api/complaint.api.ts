import { API_URL, getHeaders } from "./http";
import type { ApiResponse } from "./http";
import type {
  PublicTracking,
  PublicTrackingLookup,
  SubmitPublicComplaintData,
  SubmitComplaintResponse,
} from "../types/complaint.types";

const STATUSES = ["received", "in_review", "closed"];
const RECORD_TYPES = ["complaint", "grievance", "suggestion"];

/**
 * El nombre con el que sale un adjunto en modo anónimo. El nombre original
 * puede delatar a quien envía («Grabación Juan Pérez.m4a», «IMG_jperez.jpg»)
 * y la empresa lo ve al descargarlo. Se conserva la extensión porque el
 * servidor la valida junto con el tipo y los bytes.
 *
 * OJO: esto no quita los METADATOS de dentro del archivo (el GPS y la hora de
 * una foto, el modelo del teléfono). Eso solo se puede hacer bien en el
 * servidor; se le pasó a Cliente el 24-nov-2026.
 */
function anonymousName(file: File, index: number) {
  const ext = file.name.match(/\.[a-z0-9]{1,5}$/i)?.[0].toLowerCase() ?? "";
  return `adjunto-${index + 1}${ext}`;
}

/** ¿Es la respuesta del contrato? Si no, no se enseña nada de ella. */
function isTracking(v: unknown): v is PublicTracking {
  const d = v as Partial<PublicTracking> | null;
  return !!d && typeof d.folio === "string" && STATUSES.includes(d.status as string)
    && RECORD_TYPES.includes(d.record_type as string) && typeof d.submitted_at === "string";
}

/**
 * El fallo de un envío, con lo que la pantalla necesita para explicarlo en el
 * idioma elegido. `status` 0 = sin respuesta (red caída, envío cancelado).
 * `message` es el del servidor, si mandó uno.
 */
export class SubmitError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "SubmitError";
    this.status = status;
  }
}

export const complaintApi = {
  /**
   * Submit public complaint / grievance / suggestion
   * POST /api/complaints/public/:slug/submit
   *
   * onProgress: callback con porcentaje 0-100 durante la subida
   */
  submitPublic: (
    slug: string,
    data: SubmitPublicComplaintData,
    files: File[] = [],
    onProgress?: (percent: number) => void
  ): Promise<ApiResponse<SubmitComplaintResponse>> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();

      Object.entries(data).forEach(([key, value]) => {
        if (value === undefined || value === null) return;
        if (key === "custom_fields") {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      });

      files.forEach((file, i) =>
        formData.append("files", file, data.is_anonymous ? anonymousName(file, i) : file.name),
      );

      const xhr = new XMLHttpRequest();

      if (onProgress) {
        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable) {
            onProgress(Math.round((e.loaded / e.total) * 100));
          }
        });
      }

      xhr.addEventListener("load", async () => {
        let json: ApiResponse<SubmitComplaintResponse> | null = null;
        try { json = JSON.parse(xhr.responseText); } catch { /* sin JSON: el mensaje queda vacío */ }
        if (xhr.status >= 200 && xhr.status < 300 && json) resolve(json);
        else reject(new SubmitError(xhr.status, (json as { message?: string } | null)?.message ?? ""));
      });

      xhr.addEventListener("error", () => reject(new SubmitError(0, "")));
      xhr.addEventListener("abort", () => reject(new SubmitError(0, "")));

      xhr.open("POST", `${API_URL}/complaints/public/${encodeURIComponent(slug)}/submit`);
      // Sin cookies, dicho explícitamente: el CORS del backend acepta
      // credenciales, y un envío anónimo no debe llevar nada que lo ate a nadie.
      xhr.withCredentials = false;
      xhr.send(formData);
    });
  },

  /**
   * Consultar un registro por su código de seguimiento.
   * POST /api/complaints/public/:slug/track · { tracking_code }
   *
   * POST y no GET: el código no puede ir en la URL, porque quedaría en los
   * logs del servidor y en el historial del navegador. En una computadora
   * compartida, eso basta para que otro vea el caso.
   *
   * «No existe» SOLO cuando el servidor lo dice con el contrato (404 con
   * `error: 'tracking_not_found'`). Cualquier otra cosa —sin red, un error, o
   * un backend que todavía no tiene esta ruta— es `unavailable`: a quien tiene
   * un código válido no se le puede decir que su caso no existe.
   */
  trackPublic: async (slug: string, trackingCode: string): Promise<PublicTrackingLookup> => {
    let res: Response;
    try {
      res = await fetch(`${API_URL}/complaints/public/${encodeURIComponent(slug)}/track`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ tracking_code: trackingCode }),
        cache: "no-store",
        credentials: "omit",
      });
    } catch {
      return { kind: "unavailable" };
    }
    if (res.status === 429) return { kind: "rate_limited" };
    let json: { data?: unknown; error?: unknown } | null = null;
    try { json = await res.json(); } catch { /* sin cuerpo JSON: cae en unavailable */ }
    if (res.ok && isTracking(json?.data)) return { kind: "found", data: json.data };
    if (res.status === 404 && json?.error === "tracking_not_found") return { kind: "not_found" };
    return { kind: "unavailable" };
  },
};
