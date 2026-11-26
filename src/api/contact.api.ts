// src/api/contact.api.ts
// ═══════════════════════════════════════════════════════════════════════════
// SOLICITUDES DE DEMO Y PREGUNTAS DESDE LA LANDING
//
// ⚠️ EL ENDPOINT TODAVÍA NO EXISTE. Juls lo va a implementar en la API de
// TALMA-Cliente: recibe esto y manda un correo al equipo de TALMA avisando
// de un cliente prospecto. Mientras no exista, el backend responde 404 y el
// formulario lo trata como cualquier fallo: dice que no se envió y ofrece el
// correo de contacto. Nunca finge que se envió.
//
// Lo que el endpoint debería devolver (y lo que este cliente ya contempla):
//   · 201 / 200  → enviado
//   · 400        → `message` con lo que falta, para enseñarlo tal cual
//   · 429        → demasiados envíos seguidos desde el mismo origen
//   · otro       → fallo genérico
// ═══════════════════════════════════════════════════════════════════════════
const API_URL = import.meta.env.VITE_API_URL || '/api';

export type ContactIntent = 'demo' | 'question';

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
