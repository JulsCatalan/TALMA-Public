// src/theme/semantics.ts
// ═══════════════════════════════════════════════════════════════════════════
// COLOR SEMÁNTICO DE LA LANDING — ESPEJO DEL PANEL
//
// La landing enseña el panel (la maqueta del hero, el «cómo funciona», las
// pastillas de funciones), así que tiene que pintar los tipos, estados y
// prioridades EXACTAMENTE como el panel. La fuente es
// `TALMA-Cliente/client/src/theme/semantics.ts`; esto es una copia recortada
// de los tres conceptos que se usan aquí.
//
// Son dos repos sin paquete compartido, así que la copia es inevitable. Para
// que no diverja: si cambias un color allá, cámbialo aquí en el mismo día.
// Los valores de allá están validados con `scripts/validate_palette.js`
// (ΔE ≥ 15 normal, ≥ 8 daltonismo); no se ajustan a ojo en ninguno de los dos.
//
// Recordatorio de la validación que más fácil se rompe: amber-500 y
// orange-500 no pueden convivir. Por eso «Esp. Legal» es orange-600 y no 500.
// ═══════════════════════════════════════════════════════════════════════════

export type Tone = {
  /** Etiqueta singular, para pastillas */
  label: string;
  /** Etiqueta corta, para listas angostas */
  short: string;
  /** Hex, para barras y gráficas */
  hex: string;
  /** Clases Tailwind de la pastilla */
  tag: string;
};

export const STATUS = {
  new: { label: 'Nueva', short: 'Nueva', hex: '#3B82F6', tag: 'bg-blue-50 text-blue-700' },
  under_review: { label: 'En Revisión', short: 'En Revisión', hex: '#F59E0B', tag: 'bg-amber-50 text-amber-700' },
  awaiting_legal_response: { label: 'Esperando Respuesta Legal', short: 'Esp. Legal', hex: '#EA580C', tag: 'bg-orange-50 text-orange-700' },
  completed: { label: 'Completada', short: 'Completada', hex: '#22C55E', tag: 'bg-green-50 text-green-700' },
} satisfies Record<string, Tone>;

export const PRIORITY = {
  low: { label: 'Baja', short: 'Baja', hex: '#10B981', tag: 'bg-emerald-50 text-emerald-700' },
  medium: { label: 'Media', short: 'Media', hex: '#F59E0B', tag: 'bg-amber-50 text-amber-700' },
  high: { label: 'Alta', short: 'Alta', hex: '#EF4444', tag: 'bg-red-50 text-red-700' },
  critical: { label: 'Crítica', short: 'Crítica', hex: '#9F1239', tag: 'bg-rose-100 text-rose-800' },
} satisfies Record<string, Tone>;

export const RECORD_TYPE = {
  complaint: { label: 'Denuncia', short: 'Denuncia', hex: '#8B5CF6', tag: 'bg-violet-50 text-violet-700' },
  grievance: { label: 'Queja', short: 'Queja', hex: '#0891B2', tag: 'bg-cyan-50 text-cyan-700' },
  suggestion: { label: 'Sugerencia', short: 'Sugerencia', hex: '#10B981', tag: 'bg-emerald-50 text-emerald-700' },
} satisfies Record<string, Tone>;

export type StatusKey = keyof typeof STATUS;
export type PriorityKey = keyof typeof PRIORITY;
export type RecordTypeKey = keyof typeof RECORD_TYPE;
