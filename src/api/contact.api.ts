// src/api/contact.api.ts
// SOLICITUDES DE DEMO Y PREGUNTAS DESDE LA LANDING El endpoint vive en la API
// de TALMA-Cliente (`f1b6992`, 25-nov-2026):
const API_URL = import.meta.env.VITE_API_URL || '/api';

export type ContactIntent = 'demo' | 'question';

/** Los del servidor. Si cambian allí, cambian aquí. */
export const CONTACT_LIMITS = { name: 120, organization: 160, email: 160, phone: 40, message: 4000 } as const;

/** Las claves van en inglés: son lo que se escribe en la base. */
export interface ContactRequest {
  intent: ContactIntent;
  name: string;
  organization: string;
  email: string;
  phone?: string;
  /** Solo en demo */
  organization_type?: string;
  /** Solo en demo: cuántas personas podrían reportar, como rango */
  reporters?: string;
  message?: string;
  /** Señuelo: una persona nunca lo ve, así que solo llega lleno si lo llenó un bot. */
  website?: string;
}

export class ContactError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const contactApi = {
  send: async (payload: ContactRequest): Promise<void> => {
    let res: Response;
    try {
      res = await fetch(`${API_URL}/contact-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // Sin red, o el servidor no contestó: status 0 para distinguirlo de un rechazo.
      throw new ContactError(0, '');
    }
    if (res.ok) return;
    let message = '';
    try {
      const body = await res.json();
      message = typeof body?.message === 'string' ? body.message : '';
    } catch {
      /* respuesta sin JSON: nos quedamos con el status */
    }
    throw new ContactError(res.status, message);
  },
};
