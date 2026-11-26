export type RecordType = 'complaint' | 'grievance' | 'suggestion';

/**
 * Submit public complaint (request)
 * record_type discrimina qué campos son requeridos
 */
interface BaseSubmitData {
  record_type: RecordType;
  complainant_type: string;
  is_anonymous: boolean;
  complainant_name?: string;
  complainant_email?: string;
  complainant_phone?: string;
  company_relationship?: string;
  title: string;
  full_description: string;
  custom_fields?: Record<string, string>;
}

interface SubmitComplaintData extends BaseSubmitData {
  record_type: 'complaint';
  category: string;
  complaint_type: string;
  incident_date?: string;
  incident_location?: string;
  involved_area?: string;
  involved_people?: string;
  witnesses?: string;
  evidence_description?: string;
}

interface SubmitSimpleData extends BaseSubmitData {
  record_type: 'grievance' | 'suggestion';
}

export type SubmitPublicComplaintData = SubmitComplaintData | SubmitSimpleData;

/**
 * Submit public complaint (response payload)
 */
export interface SubmitComplaintResponse {
  folio: string;
  tracking_code: string | null;
  complaint_id: string;
  record_type: RecordType;
  /** Si algún archivo no se pudo guardar, el reporte se guarda igual y lo dice aquí. */
  files_attached?: number;
  files_failed?: number;
  files_failed_names?: string[];
}
/**
 * Consulta por código de seguimiento (POST /complaints/public/:slug/track).
 * El estado es el PÚBLICO, no el del panel: tres pasos, y «esperando respuesta
 * legal» se ve como `in_review` (quien denuncia no tiene por qué saber que su
 * caso pasó a revisión legal). Nunca trae el contenido ni datos de quien envió.
 */
export type PublicTrackingStatus = 'received' | 'in_review' | 'closed';

export interface PublicTracking {
  folio: string;
  record_type: RecordType;
  status: PublicTrackingStatus;
  submitted_at: string;
  closed_at: string | null;
}

/** Lo que puede pasar al consultar. `unavailable` cubre todo lo que no es el contrato. */
export type PublicTrackingLookup =
  | { kind: 'found'; data: PublicTracking }
  | { kind: 'not_found' }
  | { kind: 'rate_limited' }
  | { kind: 'unavailable' };
