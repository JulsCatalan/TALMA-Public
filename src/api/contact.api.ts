import { requestJson } from './http';

export type ContactIntent = 'demo' | 'question';

/** Los del servidor (`POST /contact-requests` en TALMA-Cliente). Si cambian allí, cambian aquí. */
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
    let res;
    try {
      res = await requestJson('/contact-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // Sin red o sin respuesta a tiempo: status 0 para distinguirlo de un rechazo.
      throw new ContactError(0, '');
    }
    if (res.ok) return;
    throw new ContactError(res.status, typeof res.body?.message === 'string' ? res.body.message : '');
  },
};
