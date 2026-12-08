import { API_URL, requestJson } from "./http";
import type { ApiResponse } from "./http";
import { withCanonicalType } from "./files";
import type {
  PublicTracking,
  PublicTrackingLookup,
  SubmitPublicComplaintData,
  SubmitComplaintResponse,
} from "../types/complaint.types";

const STATUSES = ["received", "in_review", "closed"];
const RECORD_TYPES = ["complaint", "grievance", "suggestion"];

/** Sin avance de la subida durante este tiempo, se corta. No hay tope total: un video por una red lenta tarda lo que tarde. */
const UPLOAD_IDLE_MS = 90_000;
/** Ya subido todo, lo que puede tardar el servidor en guardar y contestar. */
const RESPONSE_MS = 5 * 60_000;

/** El nombre con el que sale un adjunto en modo anónimo. */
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
 * `rejected`: el servidor dijo que no. `offline` y `stalled`: no terminó de subir, no se guardó.
 * `maybe_received`: subió entero y no llegó una respuesta clara, puede estar guardado. `cancelled`: lo canceló quien envía.
 */
export type SubmitFailureKind = "rejected" | "offline" | "stalled" | "maybe_received" | "cancelled";

export class SubmitError extends Error {
  kind: SubmitFailureKind;
  status: number;
  code: string;
  constructor(kind: SubmitFailureKind, status = 0, code = "", message = "") {
    super(message);
    this.name = "SubmitError";
    this.kind = kind;
    this.status = status;
    this.code = code;
  }
}

interface SubmitOptions {
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

export const complaintApi = {
  /** Por XHR y no por `fetch`: `fetch` no informa del avance de la subida. */
  submitPublic: (
    slug: string,
    data: SubmitPublicComplaintData,
    files: File[] = [],
    { onProgress, signal }: SubmitOptions = {},
  ): Promise<SubmitComplaintResponse> =>
    new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(new SubmitError("cancelled"));

      const formData = new FormData();
      for (const [key, value] of Object.entries(data)) {
        if (value === undefined || value === null) continue;
        formData.append(key, key === "custom_fields" ? JSON.stringify(value) : String(value));
      }
      files.forEach((file, i) =>
        formData.append("files", withCanonicalType(file), data.is_anonymous ? anonymousName(file, i) : file.name),
      );

      const xhr = new XMLHttpRequest();
      let uploaded = false;
      let timedOut = false;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const arm = (ms: number) => {
        clearTimeout(timer);
        timer = setTimeout(() => { timedOut = true; xhr.abort(); }, ms);
      };
      const cancel = () => xhr.abort();
      const settle = () => {
        clearTimeout(timer);
        signal?.removeEventListener("abort", cancel);
      };

      xhr.upload.addEventListener("progress", (e) => {
        if (uploaded) return;
        arm(UPLOAD_IDLE_MS);
        // El 100 lo pone `load`: hasta entonces aún faltan bytes por salir.
        if (e.lengthComputable && e.total > 0) onProgress?.(Math.min(99, Math.round((e.loaded / e.total) * 100)));
      });
      xhr.upload.addEventListener("load", () => {
        uploaded = true;
        onProgress?.(100);
        arm(RESPONSE_MS);
      });

      xhr.addEventListener("load", () => {
        settle();
        let body: ApiResponse<SubmitComplaintResponse> | null = null;
        try { body = JSON.parse(xhr.responseText); } catch { /* sin JSON: lo decide el status */ }
        const ok = xhr.status >= 200 && xhr.status < 300;
        if (ok && body?.data?.folio) return resolve(body.data);
        // Un 2xx sin folio, o una pasarela que se cansó de esperar (502/504 sin
        // el JSON de la API): el reporte pudo guardarse igual.
        if (ok || ((xhr.status === 502 || xhr.status === 504) && !body?.error_code)) {
          return reject(new SubmitError("maybe_received", xhr.status));
        }
        reject(new SubmitError("rejected", xhr.status, body?.error_code ?? "", body?.message ?? ""));
      });
      xhr.addEventListener("error", () => {
        settle();
        reject(new SubmitError(uploaded ? "maybe_received" : "offline"));
      });
      xhr.addEventListener("abort", () => {
        settle();
        reject(new SubmitError(!timedOut ? "cancelled" : uploaded ? "maybe_received" : "stalled"));
      });

      xhr.open("POST", `${API_URL}/complaints/public/${encodeURIComponent(slug)}/submit`);
      // Sin cookies, dicho explícitamente: el CORS del backend acepta
      // credenciales, y un envío anónimo no debe llevar nada que lo ate a nadie.
      xhr.withCredentials = false;
      signal?.addEventListener("abort", cancel);
      arm(UPLOAD_IDLE_MS);
      xhr.send(formData);
    }),

  /** Consulta por código de seguimiento. Cancelada con `signal`, devuelve `unavailable`. */
  trackPublic: async (slug: string, trackingCode: string, signal?: AbortSignal): Promise<PublicTrackingLookup> => {
    try {
      const res = await requestJson<unknown>(`/complaints/public/${encodeURIComponent(slug)}/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tracking_code: trackingCode }),
        cache: "no-store",
        signal,
      });
      if (res.status === 429) return { kind: "rate_limited" };
      const body = res.body;
      if (res.ok && isTracking(body?.data)) return { kind: "found", data: body.data };
      if (res.status === 404 && body?.error === "tracking_not_found") return { kind: "not_found" };
    } catch {
      /* red caída, tope de tiempo o cancelada */
    }
    return { kind: "unavailable" };
  },
};
