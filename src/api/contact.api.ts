// src/api/contact.api.ts
// ═══════════════════════════════════════════════════════════════════════════
// SOLICITUDES DE DEMO Y PREGUNTAS DESDE LA LANDING
//
// El endpoint vive en la API de TALMA-Cliente (`f1b6992`, 25-nov-2026): guarda
// la solicitud y le manda un correo al equipo de TALMA. A quien rellena el
// formulario NO le manda nada, a propósito: su dirección no está verificada, y
// escribirle convertiría el endpoint en una forma de usar nuestro dominio para
// mandar correo a terceros. El acuse de recibo es la pantalla de «enviado».
// Ante cualquier fallo el formulario dice que no se envió y ofrece el correo
// de contacto; nunca finge que se envió.
//
// Lo que devuelve (y lo que este cliente contempla):
//   · 201 / 200  → enviado
//   · 400        → `message` en español y de usted, para enseñarlo tal cual
//   · 429        → 30 por hora por IP, 200 por hora entre todos (cada envío
//                  es un correo, y la reputación de SES es una sola)
//   · otro       → fallo genérico
//
// Los topes de longitud son los del servidor (`CONTACT_LIMITS`), y el campo
// `website` es un señuelo para bots: lleno, el servidor contesta 201 igual que
// un éxito y no guarda nada, para no enseñarle al bot que lo detectó.
// ═══════════════════════════════════════════════════════════════════════════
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
