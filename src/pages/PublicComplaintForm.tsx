// src/pages/PublicComplaintForm.tsx
// ═══════════════════════════════════════════════════════════════════════════
// EL FORMULARIO PÚBLICO DE DENUNCIAS · /canal/:slug
//
// Rediseñado el 24-nov-2026 con las piezas del panel de Cliente (aprobado por
// Juls en https://claude.ai/artifact/KKxVyELvh7N8mX4pqMax6j). El marco vive en
// components/channel/, compartido con la consulta por código. Lo que cambió:
//
// · Cada paso es una caja blanca con encabezado, como `Pane` en el panel.
// · Funciona con CUALQUIER color de empresa: el texto sobre su color sale
//   oscuro si el color es claro (antes un amarillo dejaba ilegible el botón).
// · Campos a 16 px: a 14, el iPhone acerca la pantalla sola al tocar uno.
// · El tipo de registro es un grupo de radios de verdad, y cada campo tiene
//   su etiqueta asociada: antes un lector de pantalla no sabía qué se elegía
//   ni a qué pregunta respondía cada campo.
// · El selector de archivos se alcanza con el teclado (antes el input estaba
//   `hidden` y solo se podía abrir con el ratón).
//
// Lo que NO cambió y no se toca sin pensarlo (ver CLAUDE.md):
// · Al marcar «anónimo», los campos de identidad SALEN DEL DOM, y el envío no
//   manda lo que se hubiera escrito antes de marcarlo.
// · Lo que el canal acepta lo decide el backend; aquí solo se avisa antes.
// · Los colores son de la empresa y no siguen ningún modo oscuro.
// ═══════════════════════════════════════════════════════════════════════════
import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertCircle, Check, CheckCircle2, Copy, EyeOff, FileText, KeyRound,
  Lightbulb, Loader2, MessageSquare, Paperclip, Upload, X,
} from 'lucide-react';
import { channelApi } from '../api/channel.api';
import { complaintApi, SubmitError } from '../api/complaint.api';
import {
  ChannelFooter, ChannelHeader, ChannelLoading, ChannelNotFound, ChannelPage, ChannelUnavailable, LangToggle, Pane,
} from '../components/channel/ChannelChrome';
import { CHROME, type Lang } from '../components/channel/strings';
import { handOffCode } from '../components/channel/handoff';
import { FOCUS_RING, FOCUS_WITHIN_RING } from '../components/channel/theme';

import type {
  PublicChannelConfig,
  PublicChannelConfigActive,
  ComplaintCategories,
  CustomField
} from '../types/channel.types';
import type { RecordType } from '../types/complaint.types';

/* -------------------------------------------------- */
/* i18n */
/* -------------------------------------------------- */

// Los textos (24-nov-2026, Juls: «corrígelo»):
// · De usted, como el resto del sitio. Antes tuteaba.
// · Los mensajes de éxito por defecto (salen si la empresa no escribió el suyo)
//   no prometen un «equipo legal» que «se pondrá en contacto»: el formulario
//   es de la empresa, no nuestro, y a quien envía en anónimo no se le puede
//   contactar.
// · El código de seguimiento sirve para CONSULTAR el caso
//   (/canal/:slug/seguimiento). Esa promesa depende del endpoint de Cliente:
//   Public no se despliega antes que él.
// Los dos idiomas cambian a la par.
const es = {
  // Record types
  complaintLabel: 'Denuncia',
  complaintDesc: 'Reporte un incidente, irregularidad o conducta indebida.',
  complaintSubmit: 'Enviar denuncia',
  complaintSuccessTitle: 'Denuncia recibida',
  complaintSuccessDefault: 'Gracias por su denuncia. Llegó al equipo responsable de atenderla, que la revisará con confidencialidad.',

  grievanceLabel: 'Queja',
  grievanceDesc: 'Exprese una inconformidad sobre un servicio o trato recibido.',
  grievanceSubmit: 'Enviar queja',
  grievanceSuccessTitle: 'Queja registrada',
  grievanceSuccessDefault: 'Su queja quedó registrada y llegó al equipo responsable de atenderla.',

  suggestionLabel: 'Sugerencia',
  suggestionDesc: 'Comparta ideas o propuestas para mejorar procesos.',
  suggestionSubmit: 'Enviar sugerencia',
  suggestionSuccessTitle: 'Sugerencia recibida',
  suggestionSuccessDefault: 'Gracias por su sugerencia. Llegó al equipo responsable de revisarla.',

  // Encabezado
  alreadySent: '¿Ya envió un reporte?',
  checkCase: 'Consulte su caso',

  // Secciones
  sectionRecordType: '¿Qué desea enviar?',
  sectionIdentity: 'Sus datos',
  sectionDetailsPrefix: 'Detalles de la',
  sectionCustomFields: 'Información adicional',
  sectionFiles: 'Archivos adjuntos',

  // Identity
  sendAnonymously: 'Enviar de forma anónima',
  sendAnonymouslyDesc: 'No se envían su nombre, su correo ni su teléfono.',
  anonymousNotice: 'Enviará este registro de forma completamente anónima.',
  relationshipType: 'Tipo de relación',
  selectPlaceholder: 'Seleccione...',
  relEmployee: 'Empleado',
  relSupplier: 'Proveedor',
  relCustomer: 'Cliente',
  relExternal: 'Externo',
  relOther: 'Otro',
  fullName: 'Nombre completo',
  phone: 'Teléfono',
  email: 'Correo',
  companyRelationship: 'Relación con la empresa',
  companyRelationshipPh: 'Ej: Empleado del departamento de ventas',

  // Detalles
  category: 'Categoría',
  selectCategoryPh: 'Seleccione una categoría...',
  complaintType: 'Tipo de denuncia',
  selectTypePh: 'Seleccione un tipo...',
  title: 'Título',
  titlePh: 'Resumen breve de la situación',
  description: 'Descripción',
  descPhComplaint: 'Describa con detalle lo sucedido, incluyendo fechas, lugares y personas...',
  descPhGrievance: 'Describa su inconformidad con el mayor detalle posible...',
  descPhSuggestion: 'Describa su propuesta o sugerencia de mejora...',
  incidentDate: 'Fecha del incidente',
  incidentLocation: 'Lugar del incidente',
  incidentLocationPh: 'Ej: Oficina central, Sucursal norte...',
  involvedArea: 'Área o departamento involucrado',
  involvedAreaPh: 'Ej: Recursos Humanos, Ventas...',
  involvedPeople: 'Personas involucradas',
  involvedPeoplePh: 'Nombres, cargos o descripciones...',
  witnesses: 'Testigos',
  witnessesPh: 'Personas que presenciaron los hechos...',
  evidenceDescription: 'Descripción de evidencia',
  evidenceDescriptionPh: 'Documentos, correos, registros u otra evidencia disponible...',

  // Files
  clickToSelect: 'Haga clic para seleccionar archivos',
  fileKinds: { image: 'imagen', video: 'video', audio: 'audio' },
  or: 'o',
  filesInfo: (n: number, mb: number | null) => (mb ? `hasta ${n} archivos de ${mb} MB` : `hasta ${n} archivos`),
  fileTypeNotAllowed: (name: string) => `«${name}» no es un tipo de archivo que este canal acepte.`,
  removeFile: (name: string) => `Quitar ${name}`,
  maxFilesError: (n: number) => `Máximo ${n} archivos permitidos`,
  fileTooLarge: (name: string, mb: number) => `${name} supera el tamaño máximo de ${mb} MB`,

  // Submit / progress
  uploadingFiles: 'Subiendo archivos...',
  processing: 'Procesando...',
  doNotClose: 'No cierre esta ventana hasta que el envío se complete.',
  sending: 'Enviando...',

  // Validaciones
  titleDescRequired: 'El título y la descripción son requeridos',
  categoryTypeRequired: 'La categoría y el tipo de denuncia son requeridos',
  nameEmailRequired: 'Nombre y correo son requeridos',
  sendError: 'No se pudo enviar. Intente de nuevo.',
  networkError: 'No hay conexión con el servidor. Revise su internet e intente de nuevo; lo escrito sigue aquí.',
  rateLimited: 'Recibimos demasiados envíos desde su conexión. Espere un momento y vuelva a intentarlo.',
  invalidResponse: 'Respuesta inválida',

  // Success
  folio: 'Folio',
  beforeSubmitNote: 'Al enviar recibirá un código de seguimiento. Con él podrá consultar su caso cuando quiera, aunque lo envíe en anónimo.',
  trackingCode: 'Código de seguimiento',
  trackingCodeNote: 'Guárdelo: con él puede consultar su caso. Quien lo tenga puede ver el estado, así que no lo comparta.',
  copy: 'Copiar',
  copied: 'Copiado',
  copyLabel: 'Copiar el código de seguimiento',
  goToLookup: 'Consultar su caso',
  // El del servidor tutea, pide «contactar al administrador» y llega solo en
  // español: el mismo caso que el 429.
  channelInactive: 'Este canal está desactivado por ahora. Si necesita hacer un reporte, consulte a la empresa por otro medio.',
  filesFailedTitle: (n: number) => (n === 1 ? 'Un archivo no se pudo adjuntar' : `${n} archivos no se pudieron adjuntar`),
  filesFailedNote: 'Su reporte sí se recibió, pero sin estos archivos. Consérvelos: si quiere hacerlos llegar, envíe un reporte nuevo y mencione este folio en la descripción.',
};

type Translations = typeof es;

const en: Translations = {
  // Record types
  complaintLabel: 'Complaint',
  complaintDesc: 'Report an incident, irregularity, or misconduct.',
  complaintSubmit: 'Submit complaint',
  complaintSuccessTitle: 'Complaint received',
  complaintSuccessDefault: 'Thank you for your complaint. It has reached the team responsible for handling it, who will review it confidentially.',

  grievanceLabel: 'Grievance',
  grievanceDesc: 'Express a concern about a service or treatment received.',
  grievanceSubmit: 'Submit grievance',
  grievanceSuccessTitle: 'Grievance registered',
  grievanceSuccessDefault: 'Your grievance has been recorded and has reached the team responsible for handling it.',

  suggestionLabel: 'Suggestion',
  suggestionDesc: 'Share ideas or proposals to improve processes.',
  suggestionSubmit: 'Submit suggestion',
  suggestionSuccessTitle: 'Suggestion received',
  suggestionSuccessDefault: 'Thank you for your suggestion. It has reached the team responsible for reviewing it.',

  // Encabezado
  alreadySent: 'Already submitted a report?',
  checkCase: 'Check your case',

  // Secciones
  sectionRecordType: 'What would you like to submit?',
  sectionIdentity: 'Your information',
  sectionDetailsPrefix: 'Details of the',
  sectionCustomFields: 'Additional information',
  sectionFiles: 'Attached files',

  // Identity
  sendAnonymously: 'Submit anonymously',
  sendAnonymouslyDesc: 'Your name, email and phone number are not sent.',
  anonymousNotice: 'You will submit this record completely anonymously.',
  relationshipType: 'Relationship type',
  selectPlaceholder: 'Select...',
  relEmployee: 'Employee',
  relSupplier: 'Supplier',
  relCustomer: 'Customer',
  relExternal: 'External',
  relOther: 'Other',
  fullName: 'Full name',
  phone: 'Phone',
  email: 'Email',
  companyRelationship: 'Relationship with the company',
  companyRelationshipPh: 'E.g., Employee of the sales department',

  // Detalles
  category: 'Category',
  selectCategoryPh: 'Select a category...',
  complaintType: 'Complaint type',
  selectTypePh: 'Select a type...',
  title: 'Title',
  titlePh: 'Brief summary of the situation',
  description: 'Description',
  descPhComplaint: 'Describe in detail what happened, including dates, places, and people involved...',
  descPhGrievance: 'Describe your concern in as much detail as possible...',
  descPhSuggestion: 'Describe your proposal or improvement suggestion...',
  incidentDate: 'Incident date',
  incidentLocation: 'Incident location',
  incidentLocationPh: 'E.g., Main office, North branch...',
  involvedArea: 'Area or department involved',
  involvedAreaPh: 'E.g., Human Resources, Sales...',
  involvedPeople: 'People involved',
  involvedPeoplePh: 'Names, roles, or descriptions...',
  witnesses: 'Witnesses',
  witnessesPh: 'People who witnessed the events...',
  evidenceDescription: 'Evidence description',
  evidenceDescriptionPh: 'Documents, emails, records, or other available evidence...',

  // Files
  clickToSelect: 'Click to select files',
  fileKinds: { image: 'image', video: 'video', audio: 'audio' },
  or: 'or',
  filesInfo: (n: number, mb: number | null) => (mb ? `up to ${n} files of ${mb} MB` : `up to ${n} files`),
  fileTypeNotAllowed: (name: string) => `"${name}" is not a file type this channel accepts.`,
  removeFile: (name: string) => `Remove ${name}`,
  maxFilesError: (n: number) => `Maximum ${n} files allowed`,
  fileTooLarge: (name: string, mb: number) => `${name} exceeds the maximum size of ${mb} MB`,

  // Submit / progress
  uploadingFiles: 'Uploading files...',
  processing: 'Processing...',
  doNotClose: 'Do not close this window until the submission is complete.',
  sending: 'Sending...',

  // Validaciones
  titleDescRequired: 'Title and description are required',
  categoryTypeRequired: 'Category and complaint type are required',
  nameEmailRequired: 'Name and email are required',
  sendError: 'It could not be submitted. Please try again.',
  networkError: 'There is no connection to the server. Check your internet and try again; what you wrote is still here.',
  rateLimited: 'We received too many submissions from your connection. Please wait a moment and try again.',
  invalidResponse: 'Invalid response',

  // Success
  folio: 'Reference',
  beforeSubmitNote: 'After submitting you will receive a tracking code. With it you can check your case at any time, even if you submit anonymously.',
  trackingCode: 'Tracking code',
  trackingCodeNote: 'Keep it: you can use it to check your case. Anyone who has it can see the status, so do not share it.',
  copy: 'Copy',
  copied: 'Copied',
  copyLabel: 'Copy the tracking code',
  goToLookup: 'Check your case',
  channelInactive: 'This channel is turned off for now. If you need to make a report, please contact the company another way.',
  filesFailedTitle: (n: number) => (n === 1 ? 'One file could not be attached' : `${n} files could not be attached`),
  filesFailedNote: 'Your report was received, but without these files. Keep them: if you want to send them, submit a new report and mention this folio in the description.',
};

const translations: Record<Lang, Translations> = { es, en };

/* -------------------------------------------------- */
/* Type Guard */
/* -------------------------------------------------- */

function isActiveChannel(
  config: PublicChannelConfig | null
): config is PublicChannelConfigActive {
  return !!config && config.can_receive_complaints === true;
}

/* -------------------------------------------------- */
/* Record type config (sin texto, solo metadatos) */
/* -------------------------------------------------- */

const ALL_RECORD_TYPES = [
  { type: 'complaint' as RecordType, icon: FileText },
  { type: 'grievance' as RecordType, icon: MessageSquare },
  { type: 'suggestion' as RecordType, icon: Lightbulb }
] as const;

/**
 * Espejo de la lista del sistema (`src/utils/fileTypes.js` en el backend).
 * Solo se usa si el servidor no manda la suya; el servidor valida igualmente
 * MIME, extensión y los primeros bytes, así que esto no autoriza nada — solo
 * evita ofrecer al denunciante archivos que van a ser rechazados.
 */
const FALLBACK_FILE_TYPES = [
  'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/heic',
  'video/mp4', 'video/quicktime', 'video/webm', 'video/x-msvideo',
  'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/x-wav', 'audio/webm',
  'audio/ogg', 'audio/aac', 'audio/flac',
];

/**
 * Las extensiones de cada tipo, espejo de `src/utils/fileTypes.js`. El servidor
 * exige que la extensión corresponda al tipo. `accept` en el selector es solo
 * una sugerencia: con «Todos los archivos» se podía elegir un PDF, esperar a
 * que subiera entero (hasta 500 MB) y recibir el rechazo al final.
 */
const EXTENSIONS: Record<string, string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'], 'image/jpg': ['.jpg', '.jpeg'], 'image/png': ['.png'],
  'image/webp': ['.webp'], 'image/gif': ['.gif'], 'image/heic': ['.heic', '.heif'],
  'video/mp4': ['.mp4', '.m4v'], 'video/quicktime': ['.mov'], 'video/webm': ['.webm'], 'video/x-msvideo': ['.avi'],
  'audio/mpeg': ['.mp3'], 'audio/mp4': ['.m4a'], 'audio/aac': ['.aac'], 'audio/wav': ['.wav'],
  'audio/x-wav': ['.wav'], 'audio/ogg': ['.ogg', '.oga'], 'audio/webm': ['.weba'], 'audio/flac': ['.flac'],
};

/** ¿Lo aceptaría el servidor? Un tipo que no conocemos lo decide él. */
function acceptsFile(file: File, allowed: string[]) {
  if (!allowed.includes(file.type)) return false;
  const exts = EXTENSIONS[file.type];
  const ext = file.name.match(/\.[^.]+$/)?.[0].toLowerCase() ?? '';
  return !exts || exts.includes(ext);
}

/** Lo que acepta multer en el servidor (`MAX_FILES`), aunque el canal diga más. */
const SERVER_MAX_FILES = 10;

const DEFAULT_ENABLED_TYPES: RecordType[] = ['complaint', 'grievance', 'suggestion'];

function getRecordTypeTexts(type: RecordType, t: Translations) {
  switch (type) {
    case 'complaint':
      return {
        label: t.complaintLabel,
        description: t.complaintDesc,
        submitLabel: t.complaintSubmit,
        successTitle: t.complaintSuccessTitle,
        successDefault: t.complaintSuccessDefault,
      };
    case 'grievance':
      return {
        label: t.grievanceLabel,
        description: t.grievanceDesc,
        submitLabel: t.grievanceSubmit,
        successTitle: t.grievanceSuccessTitle,
        successDefault: t.grievanceSuccessDefault,
      };
    case 'suggestion':
      return {
        label: t.suggestionLabel,
        description: t.suggestionDesc,
        submitLabel: t.suggestionSubmit,
        successTitle: t.suggestionSuccessTitle,
        successDefault: t.suggestionSuccessDefault,
      };
  }
}

/**
 * «Imagen, video o audio»: las familias que el canal acepta de verdad, sacadas
 * de la lista EFECTIVA que manda el servidor. Así no se anuncia lo que se va
 * a rechazar.
 */
function acceptedKinds(types: string[], t: Translations) {
  const kinds = (['image', 'video', 'audio'] as const).filter((k) => types.some((m) => m.startsWith(`${k}/`)));
  if (kinds.length === 0) return '';
  const words = kinds.map((k) => t.fileKinds[k]);
  const text = words.length === 1 ? words[0] : `${words.slice(0, -1).join(', ')} ${t.or} ${words[words.length - 1]}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* -------------------------------------------------- */
/* Límites de caracteres */
/* -------------------------------------------------- */

// Los cortos son más estrictos que el servidor a propósito. Los largos son
// los del servidor (`LIMITS` en submitPublicComplaint): sin ellos, un relato
// de más de 20 000 caracteres se rechazaba DESPUÉS de subir todos los archivos,
// con un mensaje que nombraba el campo interno y siempre en español.
const CHAR_LIMITS = {
  title: 120,
  complainant_name: 100,
  complainant_email: 320,
  complainant_phone: 40,
  company_relationship: 200,
  incident_location: 150,
  involved_area: 150,
  full_description: 20000,
  involved_people: 2000,
  witnesses: 2000,
  evidence_description: 5000,
};

/* -------------------------------------------------- */
/* UI helpers */
/* -------------------------------------------------- */

// 16 px (`text-base`): a menos, Safari en iPhone acerca la pantalla al tocar
// el campo y hay que alejarla a mano. El marcador de posición en neutral-500,
// no 400: el 400 daba 2.5:1 sobre blanco.
const inputCls = (disabled: boolean) =>
  `w-full min-h-12 px-3.5 py-2.5 border text-base outline-none transition-colors ${
    disabled
      ? 'bg-neutral-50 border-neutral-200 text-neutral-400 cursor-not-allowed'
      : 'bg-white border-neutral-300 text-neutral-900 placeholder:text-neutral-500 hover:border-neutral-400 focus:border-(--p-ui) focus:ring-1 focus:ring-(--p-ui)'
  }`;

function CharCount({ value, max }: { value: string; max: number }) {
  const remaining = max - value.length;
  const isNear = remaining <= 20;
  const isOver = remaining < 0;
  return (
    <span className={`text-xs tabular-nums ${
      isOver ? 'text-red-600 font-semibold' : isNear ? 'text-amber-700' : 'text-neutral-500'
    }`}>
      {value.length}/{max}
    </span>
  );
}

/** Etiqueta + control. `id` asocia la etiqueta al control (antes no lo estaba). */
function Field({
  id,
  label,
  required,
  charLimit,
  charValue,
  children
}: {
  id: string;
  label: string;
  required?: boolean;
  charLimit?: number;
  charValue?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-neutral-800">
          {label}
          {required && <span className="ml-0.5 text-red-600" aria-hidden="true">*</span>}
        </label>
        {/* En los campos largos el contador sale solo cerca del tope: «0/20000»
            todo el rato era ruido. */}
        {charLimit !== undefined && charValue !== undefined && (charLimit <= 300 || charValue.length >= charLimit * 0.9) && (
          <CharCount value={charValue} max={charLimit} />
        )}
      </div>
      {children}
    </div>
  );
}

/* ================================================== */
/* Componente principal */
/* ================================================== */

export default function PublicComplaintForm() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();

  // El idioma arranca en español, sin persistencia. Solo se conserva al ir y
  // volver de la consulta por código, que lo pasa en el estado del router.
  const [lang, setLang] = useState<Lang>((location.state as { lang?: Lang } | null)?.lang ?? 'es');
  const t = translations[lang];

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [channelConfig, setChannelConfig] = useState<PublicChannelConfig | null>(null);
  const [error, setError] = useState('');
  const [errorType, setErrorType] = useState<'not_found' | 'unavailable' | 'inactive' | null>(null);
  const [trackingCode, setTrackingCode] = useState('');
  const [folio, setFolio] = useState('');
  const [copied, setCopied] = useState(false);
  const [recordType, setRecordType] = useState<RecordType>('complaint');

  // ✅ Fix: ref para capturar el recordType exacto al momento del submit
  const submittedRecordTypeRef = useRef<RecordType>('complaint');
  const successHeading = useRef<HTMLHeadingElement>(null);
  const codeRef = useRef<HTMLSpanElement>(null);

  const [formData, setFormData] = useState({
    complainant_type: '',
    is_anonymous: false,
    complainant_name: '',
    complainant_email: '',
    complainant_phone: '',
    company_relationship: '',
    category: '',
    complaint_type: '',
    title: '',
    full_description: '',
    incident_date: '',
    incident_location: '',
    involved_area: '',
    involved_people: '',
    witnesses: '',
    evidence_description: '',
    custom_fields: {} as Record<string, string>
  });

  const [files, setFiles] = useState<File[]>([]);
  const [fileProblems, setFileProblems] = useState<string[]>([]);
  const [failedFiles, setFailedFiles] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const fileList = useRef<HTMLUListElement>(null);
  const submitButton = useRef<HTMLButtonElement>(null);

  // Soltar un archivo FUERA de la zona de adjuntos hacía que el navegador lo
  // abriera en la pestaña, y se perdía todo lo escrito. Solo si lo que se
  // arrastra son archivos: arrastrar texto a un campo sigue funcionando.
  useEffect(() => {
    const stop = (e: DragEvent) => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); };
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', stop);
    return () => { window.removeEventListener('dragover', stop); window.removeEventListener('drop', stop); };
  }, []);

  /* ---- Load channel ---- */

  useEffect(() => {
    if (slug) loadChannelConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Al enviar, la confirmación sustituye al formulario. Sin esto la página se
  // quedaba donde estaba el botón (abajo del todo) y el foco, en un botón que
  // ya no existe: un lector de pantalla no se enteraba del folio.
  useEffect(() => {
    if (!submitted) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    successHeading.current?.focus();
  }, [submitted]);

  const loadChannelConfig = async () => {
    try {
      setLoading(true);
      setError('');
      setErrorType(null);

      const result = await channelApi.getPublicConfig(slug!);

      if (result.kind === 'found') {
        const config = result.data;

        if (!config.can_receive_complaints) {
          setChannelConfig(config);
          setError(config.subscription_message);
          setErrorType('inactive');
          return;
        }

        let allowedFileTypes: string[] = [];
        if (Array.isArray(config.allowed_file_types)) {
          allowedFileTypes = config.allowed_file_types;
        } else if (typeof config.allowed_file_types === 'string') {
          try {
            allowedFileTypes = JSON.parse(config.allowed_file_types);
          } catch {
            allowedFileTypes = [];
          }
        }
        // Si no queda nada, se cae al RESPALDO, nunca a una lista vacía: esta
        // lista alimenta el `accept` del selector, y ahí vacío significa
        // «acepta cualquier cosa». El denunciante elegiría un PDF, esperaría
        // la subida entera y el servidor se lo rechazaría al final. Ante la
        // duda, la puerta se cierra — el servidor sigue siendo la autoridad.
        if (allowedFileTypes.length === 0) allowedFileTypes = FALLBACK_FILE_TYPES;

        const enabledTypes: RecordType[] =
          Array.isArray(config.enabled_record_types) && config.enabled_record_types.length > 0
            ? config.enabled_record_types
            : DEFAULT_ENABLED_TYPES;

        // El primero que se VE, no el primero guardado: si no, podía salir
        // marcada la tarjeta del medio.
        const first = ALL_RECORD_TYPES.find((r) => enabledTypes.includes(r.type))?.type ?? 'complaint';
        setRecordType(first);
        submittedRecordTypeRef.current = first;
        setChannelConfig({ ...config, allowed_file_types: allowedFileTypes });
      } else {
        // «No existe» y «no se pudo cargar» son pantallas distintas: a quien
        // tiene el enlace bueno no se le dice que el canal no existe.
        setChannelConfig(null);
        setErrorType(result.kind);
      }
    } finally {
      setLoading(false);
    }
  };

  /* ---- Helpers ---- */

  const getEnabledRecordTypes = () => {
    if (!isActiveChannel(channelConfig)) return ALL_RECORD_TYPES;
    const enabled: RecordType[] =
      Array.isArray(channelConfig.enabled_record_types) && channelConfig.enabled_record_types.length > 0
        ? channelConfig.enabled_record_types
        : DEFAULT_ENABLED_TYPES;
    return ALL_RECORD_TYPES.filter(r => enabled.includes(r.type));
  };

  /* ---- Handlers ---- */

  // Cambiar de tipo NO borra lo escrito: antes, una flecha de más sobre los
  // radios y se perdían los testigos. No hace falta borrarlo para que no viaje:
  // el envío de una queja o sugerencia ya deja fuera los campos de denuncia.
  const handleRecordTypeChange = (type: RecordType) => {
    setRecordType(type);
    submittedRecordTypeRef.current = type;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
      return;
    }
    // Se recorta, no se ignora: antes, pegar un texto más largo que el tope no
    // hacía nada y no decía por qué. `maxLength` hace lo mismo en el navegador.
    const limit = CHAR_LIMITS[name as keyof typeof CHAR_LIMITS];
    setFormData(prev => ({ ...prev, [name]: limit ? value.slice(0, limit) : value }));
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, category: e.target.value, complaint_type: '' }));
  };

  const handleCustomFieldChange = (fieldId: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      custom_fields: { ...prev.custom_fields, [fieldId]: value }
    }));
  };

  /**
   * Añade archivos, vengan del selector o soltados en la zona. Se queda con los
   * que valen y dice cuáles no y por qué, junto a la zona y no en un aviso
   * arriba a la derecha (en el celular, fuera de la vista). Antes, un solo
   * archivo de más tamaño tiraba toda la selección.
   */
  const addFiles = (selected: File[]) => {
    if (!isActiveChannel(channelConfig) || submitting) return;
    const maxFiles = Math.min(channelConfig.max_files, SERVER_MAX_FILES);
    // El tope real es el MENOR de dos: el que puso el cliente para su canal
    // y el que aplica el servidor según la familia del archivo (un video
    // admite mucho más que una foto). Comprobando solo el del canal, un
    // video legítimo se rechazaba aquí sin motivo, o una imagen enorme
    // pasaba el filtro y moría tras subirse — que es el peor momento para
    // decir que no. Sin tope de canal (null), manda solo el de la familia:
    // `Math.min(null, 25)` daba 0 y rechazaba todo.
    const byFamily = channelConfig.file_size_limits_mb;
    const limitFor = (file: File): number => {
      const family = file.type.startsWith('image/') ? 'image'
        : file.type.startsWith('video/') ? 'video'
        : file.type.startsWith('audio/') ? 'audio' : null;
      return Math.min(channelConfig.max_file_size_mb || Infinity, family && byFamily ? byFamily[family] : Infinity);
    };
    const same = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

    const accepted: File[] = [];
    const problems: string[] = [];
    for (const file of selected) {
      if ([...files, ...accepted].some((f) => same(f, file))) continue;
      if (!acceptsFile(file, channelConfig.allowed_file_types)) { problems.push(t.fileTypeNotAllowed(file.name)); continue; }
      const limit = limitFor(file);
      if (file.size > limit * 1024 * 1024) { problems.push(t.fileTooLarge(file.name, limit)); continue; }
      accepted.push(file);
    }
    const room = Math.max(maxFiles - files.length, 0);
    if (accepted.length > room) { problems.push(t.maxFilesError(maxFiles)); accepted.length = room; }

    setFileProblems(problems);
    if (accepted.length === 0) return;
    setFiles((prev) => [...prev, ...accepted]);
    // Al llegar al tope el selector desaparece, y con él el foco: se lleva al
    // último archivo de la lista.
    if (files.length + accepted.length >= maxFiles) {
      requestAnimationFrame(() => {
        const buttons = fileList.current?.querySelectorAll('button');
        buttons?.[buttons.length - 1]?.focus();
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    // Vaciar el input: si no, volver a elegir el mismo archivo (después de
    // quitarlo) no dispara `change` y parece que el botón no hace nada.
    e.target.value = '';
    addFiles(selected);
  };

  /** Quitar uno lleva el foco al siguiente (o al selector), no a la nada. */
  const handleRemoveFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setFileProblems([]);
    requestAnimationFrame(() => {
      const buttons = fileList.current?.querySelectorAll('button');
      (buttons?.length ? buttons[Math.min(index, buttons.length - 1)] : fileInput.current)?.focus();
    });
  };

  /**
   * Enter en un campo de una línea envía el formulario (así funciona HTML), y
   * los opcionales del final (lugar, área, preguntas de la empresa) van
   * DESPUÉS de todos los obligatorios: el «Ir» del teclado del celular mandaba
   * el reporte a medias, sin testigos ni archivos, y eso no se deshace.
   */
  const blockEnterSubmit = (e: React.KeyboardEvent<HTMLFormElement>) => {
    const el = e.target;
    if (e.key === 'Enter' && !e.nativeEvent.isComposing && el instanceof HTMLInputElement
      && !['submit', 'button', 'checkbox', 'radio', 'file'].includes(el.type)) {
      e.preventDefault();
    }
  };

  /** Copiar el código. Si el navegador no deja, se selecciona para copiarlo a mano. */
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trackingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const node = codeRef.current;
      if (node) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
  };

  /* ---- Submit ---- */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isActiveChannel(channelConfig)) return;

    if (!formData.title.trim() || !formData.full_description.trim()) {
      setError(t.titleDescRequired);
      return;
    }
    if (recordType === 'complaint' && (!formData.category || !formData.complaint_type)) {
      setError(t.categoryTypeRequired);
      return;
    }
    if (!formData.is_anonymous) {
      if (!formData.complainant_name.trim() || !formData.complainant_email.trim()) {
        setError(t.nameEmailRequired);
        return;
      }
    }

    try {
      setError('');
      setSubmitting(true);
      setUploadProgress(0);

      submittedRecordTypeRef.current = recordType;

      // En anónimo no sale del navegador NADA de lo que identifica. Los campos
      // salen del DOM al marcar la casilla, pero lo que se escribió ANTES de
      // marcarla seguía en el estado y viajaba al servidor. El servidor lo
      // descartaba al guardar, pero ya había viajado: comprobado el 24-nov-2026
      // escribiendo nombre y correo y marcando «anónimo» después.
      // `'anonymous'` es lo mismo que guarda el servidor en ese caso.
      const anon = formData.is_anonymous;
      const base = {
        record_type: recordType,
        complainant_type: anon ? 'anonymous' : formData.complainant_type,
        is_anonymous: anon,
        complainant_name: anon ? undefined : formData.complainant_name || undefined,
        complainant_email: anon ? undefined : formData.complainant_email || undefined,
        complainant_phone: anon ? undefined : formData.complainant_phone || undefined,
        company_relationship: anon ? undefined : formData.company_relationship || undefined,
        title: formData.title,
        full_description: formData.full_description,
        custom_fields:
          Object.keys(formData.custom_fields).length > 0
            ? formData.custom_fields
            : undefined
      };

      const payload =
        recordType === 'complaint'
          ? {
              ...base,
              record_type: 'complaint' as const,
              category: formData.category,
              complaint_type: formData.complaint_type,
              incident_date: formData.incident_date || undefined,
              incident_location: formData.incident_location || undefined,
              involved_area: formData.involved_area || undefined,
              involved_people: formData.involved_people || undefined,
              witnesses: formData.witnesses || undefined,
              evidence_description: formData.evidence_description || undefined
            }
          : { ...base, record_type: recordType as 'grievance' | 'suggestion' };

      const response = await complaintApi.submitPublic(slug!, payload, files, setUploadProgress);
      if (!response.data) throw new Error(t.invalidResponse);

      setFolio(response.data.folio);
      setTrackingCode(response.data.tracking_code ?? '');
      // Los archivos que el servidor no pudo guardar (S3 caído, por ejemplo).
      // El reporte sí se guardó, y antes la confirmación lo daba todo por
      // recibido: quien denuncia podía borrar su única copia. En anónimo los
      // nombres vuelven como `adjunto-N`; se traducen a los que la persona eligió.
      const failed = response.data.files_failed_names ?? [];
      setFailedFiles(failed.map((name) => {
        const n = anon ? name.match(/^adjunto-(\d+)/)?.[1] : undefined;
        return (n && files[Number(n) - 1]?.name) || name;
      }));
      setSubmitted(true);
    } catch (err: unknown) {
      // El 429 y la falta de red llevan texto propio, de usted y en el idioma
      // elegido. El 429 del servidor tutea porque lo comparte con el panel
      // (Juls, 24-nov-2026: «debiese ser como "espere un momento"»). Los demás
      // (un campo inválido, un archivo rechazado) traen el detalle del servidor.
      const message =
        err instanceof SubmitError
          ? err.status === 429 ? t.rateLimited
            : err.status === 0 ? t.networkError
            : err.message || t.sendError
          : err instanceof Error ? err.message : t.sendError;
      // Junto al botón y no en un aviso arriba a la derecha: en el celular,
      // quien acaba de pulsar Enviar está mirando el final de un formulario
      // largo y el aviso de 4 segundos le pasaba de largo.
      setError(message);
      requestAnimationFrame(() => submitButton.current?.focus());
    } finally {
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  /* ---- Form helpers ---- */

  const getActiveCategories = () => {
    if (!isActiveChannel(channelConfig)) return [];
    return Object.entries(channelConfig.complaint_categories)
      .filter(([, cat]) => cat.enabled)
      .map(([key, cat]) => ({ key, label: cat.label }));
  };

  const getComplaintTypesForCategory = () => {
    if (!isActiveChannel(channelConfig) || !formData.category) return [];
    const cats = channelConfig.complaint_categories;
    if (!(formData.category in cats)) return [];
    return cats[formData.category as keyof ComplaintCategories].complaints.filter(
      c => c.enabled !== false
    );
  };

  /* ================================================== */
  /* RENDER */
  /* ================================================== */

  if (loading) return <ChannelLoading lang={lang} />;
  if (errorType === 'unavailable') return <ChannelUnavailable lang={lang} onLang={setLang} onRetry={loadChannelConfig} />;
  if (errorType === 'not_found' || !channelConfig) return <ChannelNotFound lang={lang} onLang={setLang} />;

  const { primary_color: primary, secondary_color: secondary, company_name: company } = channelConfig;
  const lookupHref = `/canal/${encodeURIComponent(slug!)}/seguimiento`;

  /* ---- Success ---- */
  if (submitted) {
    const currentTexts = getRecordTypeTexts(submittedRecordTypeRef.current, t);

    const confirmMsg =
      isActiveChannel(channelConfig) && channelConfig.confirmation_message
        ? channelConfig.confirmation_message
        : currentTexts.successDefault;

    return (
      <ChannelPage primary={primary} secondary={secondary} lang={lang} title={`${currentTexts.successTitle} | ${company}`} width="max-w-xl">
        <LangToggle lang={lang} onChange={setLang} />
        <section className="border border-neutral-200 bg-white shadow-[inset_0_3px_0_var(--p)]">
          <div className="px-5 pt-7 pb-6 sm:px-7">
            <span aria-hidden="true" className="inline-flex h-11 w-11 items-center justify-center bg-(--p-tint2)">
              <CheckCircle2 className="h-6 w-6 text-(--p-ui)" />
            </span>
            <h1 ref={successHeading} tabIndex={-1} className="mt-4 text-2xl font-semibold tracking-tight text-neutral-900 outline-none">
              {currentTexts.successTitle}
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-line text-neutral-700">{confirmMsg}</p>
          </div>

          {failedFiles.length > 0 && (
            <div role="alert" className="flex gap-3 border-t border-red-200 bg-red-50 px-5 py-4 sm:px-7">
              <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
              <div className="min-w-0 text-sm text-red-800">
                <p className="font-semibold">{t.filesFailedTitle(failedFiles.length)}</p>
                <ul className="mt-1 list-disc pl-5 break-all">
                  {failedFiles.map((name, i) => <li key={i}>{name}</li>)}
                </ul>
                <p className="mt-2 text-pretty">{t.filesFailedNote}</p>
              </div>
            </div>
          )}

          <dl className="border-t border-neutral-100">
            <div className="border-b border-neutral-100 px-5 py-4 sm:px-7">
              <dt className="text-sm text-neutral-500">{t.folio}</dt>
              <dd className="mt-0.5 font-mono text-lg font-semibold text-neutral-900">{folio}</dd>
            </div>
            {trackingCode && (
              <div className="border-b border-amber-200 bg-amber-50 px-5 py-4 sm:px-7">
                <dt className="text-sm font-medium text-amber-800">{t.trackingCode}</dt>
                <dd className="mt-1 flex items-start gap-3">
                  <span ref={codeRef} className="min-w-0 flex-1 font-mono text-lg font-semibold break-all text-amber-950">{trackingCode}</span>
                  <button type="button" onClick={handleCopy} aria-label={copied ? t.copied : t.copyLabel}
                    className={`inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 border border-amber-300 bg-white px-3 text-sm font-medium text-amber-900 hover:bg-amber-100 ${FOCUS_RING}`}>
                    {copied ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
                    <span aria-live="polite">{copied ? t.copied : t.copy}</span>
                  </button>
                </dd>
                {/* En un <dd> y no suelto: dentro de <dl> solo caben <dt> y <dd>. */}
                <dd className="mt-2 text-sm text-amber-800">{t.trackingCodeNote}</dd>
              </div>
            )}
          </dl>

          {trackingCode && (
            <div className="px-5 py-4 sm:px-7">
              {/* El código pasa en memoria: ni en la URL ni en el historial. */}
              <Link to={lookupHref} state={{ lang }} onClick={() => handOffCode(trackingCode)}
                className={`inline-flex min-h-12 w-full items-center justify-center gap-2 border border-neutral-300 bg-white px-6 text-base font-semibold text-neutral-900 hover:border-neutral-400 hover:bg-neutral-50 sm:w-auto ${FOCUS_RING}`}>
                <KeyRound aria-hidden="true" className="h-4 w-4 text-neutral-500" />
                {t.goToLookup}
              </Link>
            </div>
          )}
        </section>
        <ChannelFooter company={company} lang={lang} />
      </ChannelPage>
    );
  }

  /* ---- Form ---- */

  const activeCategories = getActiveCategories();
  const complaintTypes = getComplaintTypesForCategory();
  const isComplaint = recordType === 'complaint';
  const currentTexts = getRecordTypeTexts(recordType, t);
  const visibleRecordTypes = getEnabledRecordTypes();
  let step = 1;

  return (
    <ChannelPage primary={primary} secondary={secondary} lang={lang}
      title={isActiveChannel(channelConfig) ? `${channelConfig.form_title} | ${company}` : company}>
      <LangToggle lang={lang} onChange={setLang} disabled={submitting} />

      {/* ---- Header empresa ---- */}
      <ChannelHeader
        title={isActiveChannel(channelConfig) ? channelConfig.form_title : company}
        company={company}
        logoUrl={channelConfig.logo_url}
        welcome={isActiveChannel(channelConfig) ? channelConfig.welcome_message : null}
      >
        {/* En OTRA pestaña, como los legales del pie: en la misma, quien lo
            pulsaba a mitad de un reporte perdía todo lo escrito, y si lo pulsaba
            mientras se enviaba, el reporte se creaba pero nunca veía su código.
            El idioma va en la URL porque la pestaña nueva no hereda nada. */}
        <a href={lang === 'en' ? `${lookupHref}?lang=en` : lookupHref} target="_blank" rel="noopener"
          className={`flex min-h-12 items-center gap-2.5 border-t border-neutral-100 bg-neutral-50 px-5 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100 sm:px-6 ${FOCUS_RING} focus-visible:ring-inset focus-visible:ring-offset-0`}>
          <KeyRound aria-hidden="true" className="h-4 w-4 shrink-0 text-neutral-500" />
          <span>{t.alreadySent} <span className="underline decoration-(--p-ui) decoration-2 underline-offset-4">{t.checkCase}</span>
            <span className="sr-only"> {CHROME[lang].newTab}</span></span>
        </a>
      </ChannelHeader>

      {/* ---- Canal inactivo ---- */}
      {!channelConfig.can_receive_complaints && (
        <section role="alert" className="flex gap-3 border border-neutral-200 bg-white p-5 sm:px-6">
          <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <p className="text-[15px] text-red-700">{t.channelInactive}</p>
        </section>
      )}

      {/* ---- Form ---- */}
      {isActiveChannel(channelConfig) && (
        // `autoComplete="off"`: Chrome guarda lo que se escribe en un formulario
        // enviado y lo sugiere después en otros campos con el mismo nombre, en
        // ese perfil y en los que sincroniza. En una computadora compartida, el
        // título de una denuncia aparecería como sugerencia. Los campos de
        // identidad llevan su propio `autoComplete` y lo conservan.
        <form onSubmit={handleSubmit} onKeyDown={blockEnterSubmit} autoComplete="off" className="grid gap-3">

          {/* PASO 1 — Tipo de registro. Radios de verdad: con teclado se
              cambia con las flechas, y un lector de pantalla dice cuál está
              elegido. Antes eran botones sueltos sin estado. */}
          {visibleRecordTypes.length > 1 && (
            <Pane step={step++} title={t.sectionRecordType} titleId="sec-record-type">
              <div role="radiogroup" aria-labelledby="sec-record-type" className={`grid gap-2.5 ${
                visibleRecordTypes.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
              }`}>
                {visibleRecordTypes.map(({ type, icon: Icon }) => {
                  const active = recordType === type;
                  const texts = getRecordTypeTexts(type, t);
                  return (
                    <label key={type}
                      className={`flex gap-3.5 border p-4 transition-colors sm:flex-col sm:gap-3 ${FOCUS_WITHIN_RING} ${
                        active
                          ? 'border-(--p-ui) bg-(--p-tint) shadow-[inset_0_3px_0_var(--p)]'
                          : 'border-neutral-200 hover:border-neutral-400'
                      } ${submitting ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}>
                      <input type="radio" name="record_type" value={type} checked={active}
                        onChange={() => handleRecordTypeChange(type)} disabled={submitting} className="sr-only" />
                      <span aria-hidden="true" className={`inline-flex h-9 w-9 shrink-0 items-center justify-center transition-colors ${
                        active ? 'bg-(--p) text-(--on-p)' : 'bg-neutral-100 text-neutral-500'
                      }`}>
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[15px] font-semibold text-neutral-900">{texts.label}</span>
                        <span className="mt-0.5 block text-sm leading-snug text-neutral-600">{texts.description}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </Pane>
          )}

          {/* PASO 2 — Identidad */}
          <Pane step={step++} title={t.sectionIdentity}>
            {channelConfig.allow_anonymous_complaints && (
              // El interruptor, la única pieza redonda del panel: «encendido /
              // apagado» se lee de un vistazo. Por dentro sigue siendo el
              // checkbox #is_anonymous, con su `role="switch"`.
              <label htmlFor="is_anonymous"
                className={`flex items-start justify-between gap-4 border border-neutral-200 bg-neutral-50 p-4 ${FOCUS_WITHIN_RING} ${submitting ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                <span>
                  <span className="block text-[15px] font-semibold text-neutral-900">{t.sendAnonymously}</span>
                  <span className="mt-0.5 block text-sm text-neutral-600">{t.sendAnonymouslyDesc}</span>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  name="is_anonymous"
                  id="is_anonymous"
                  checked={formData.is_anonymous}
                  onChange={handleChange}
                  disabled={submitting}
                  className="sr-only"
                />
                <span aria-hidden="true" className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 rounded-full transition-colors motion-reduce:transition-none ${
                  formData.is_anonymous ? 'bg-(--p-ui)' : 'bg-neutral-300'
                }`}>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-[left] motion-reduce:transition-none ${
                    formData.is_anonymous ? 'left-[22px]' : 'left-0.5'
                  }`} />
                </span>
              </label>
            )}

            {/* En anónimo los campos SALEN DEL DOM, no se ocultan con CSS. */}
            {formData.is_anonymous ? (
              <p className="mt-4 flex items-center gap-2.5 text-[15px] text-neutral-700">
                <EyeOff aria-hidden="true" className="h-[18px] w-[18px] shrink-0 text-neutral-500" />
                {t.anonymousNotice}
              </p>
            ) : (
              <div className={`grid gap-5 ${channelConfig.allow_anonymous_complaints ? 'mt-5' : ''}`}>
                <Field id="f-complainant_type" label={t.relationshipType} required>
                  <select
                    id="f-complainant_type"
                    name="complainant_type"
                    value={formData.complainant_type}
                    onChange={handleChange}
                    required
                    disabled={submitting}
                    className={inputCls(submitting)}
                  >
                    <option value="">{t.selectPlaceholder}</option>
                    <option value="employee">{t.relEmployee}</option>
                    <option value="supplier">{t.relSupplier}</option>
                    <option value="customer">{t.relCustomer}</option>
                    <option value="external">{t.relExternal}</option>
                    <option value="other">{t.relOther}</option>
                  </select>
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    id="f-complainant_name"
                    label={t.fullName}
                    required
                    charLimit={CHAR_LIMITS.complainant_name}
                    charValue={formData.complainant_name}
                  >
                    <input
                      id="f-complainant_name"
                      type="text"
                      name="complainant_name"
                      maxLength={CHAR_LIMITS.complainant_name}
                      autoComplete="name"
                      value={formData.complainant_name}
                      onChange={handleChange}
                      required
                      disabled={submitting}
                      className={inputCls(submitting)}
                    />
                  </Field>
                  <Field id="f-complainant_phone" label={t.phone}>
                    <input
                      id="f-complainant_phone"
                      type="tel"
                      name="complainant_phone"
                      maxLength={CHAR_LIMITS.complainant_phone}
                      autoComplete="tel"
                      value={formData.complainant_phone}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputCls(submitting)}
                    />
                  </Field>
                </div>

                <Field id="f-complainant_email" label={t.email} required>
                  <input
                    id="f-complainant_email"
                    type="email"
                    name="complainant_email"
                    maxLength={CHAR_LIMITS.complainant_email}
                    autoComplete="email"
                    spellCheck={false}
                    value={formData.complainant_email}
                    onChange={handleChange}
                    required
                    disabled={submitting}
                    className={inputCls(submitting)}
                  />
                </Field>

                <Field
                  id="f-company_relationship"
                  label={t.companyRelationship}
                  charLimit={CHAR_LIMITS.company_relationship}
                  charValue={formData.company_relationship}
                >
                  <input
                    id="f-company_relationship"
                    type="text"
                    name="company_relationship"
                    maxLength={CHAR_LIMITS.company_relationship}
                    value={formData.company_relationship}
                    onChange={handleChange}
                    placeholder={t.companyRelationshipPh}
                    disabled={submitting}
                    className={inputCls(submitting)}
                  />
                </Field>
              </div>
            )}
          </Pane>

          {/* PASO 3 — Detalles */}
          <Pane step={step++} title={`${t.sectionDetailsPrefix} ${currentTexts.label.toLowerCase()}`}>
            <div className="grid gap-5">
              {isComplaint && (
                <>
                  <Field id="f-category" label={t.category} required>
                    <select
                      id="f-category"
                      name="category"
                      value={formData.category}
                      onChange={handleCategoryChange}
                      required
                      disabled={submitting}
                      className={inputCls(submitting)}
                    >
                      <option value="">{t.selectCategoryPh}</option>
                      {activeCategories.map(cat => (
                        <option key={cat.key} value={cat.key}>{cat.label}</option>
                      ))}
                    </select>
                  </Field>

                  {formData.category && (
                    <Field id="f-complaint_type" label={t.complaintType} required>
                      <select
                        id="f-complaint_type"
                        name="complaint_type"
                        value={formData.complaint_type}
                        onChange={handleChange}
                        required
                        disabled={submitting}
                        className={inputCls(submitting)}
                      >
                        <option value="">{t.selectTypePh}</option>
                        {complaintTypes.map(ct => (
                          <option key={ct.value} value={ct.value}>{ct.label}</option>
                        ))}
                      </select>
                    </Field>
                  )}
                </>
              )}

              <Field
                id="f-title"
                label={t.title}
                required
                charLimit={CHAR_LIMITS.title}
                charValue={formData.title}
              >
                <input
                  id="f-title"
                  type="text"
                  name="title"
                  maxLength={CHAR_LIMITS.title}
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder={t.titlePh}
                  disabled={submitting}
                  className={inputCls(submitting)}
                />
              </Field>

              <Field id="f-full_description" label={t.description} charLimit={CHAR_LIMITS.full_description} charValue={formData.full_description} required>
                <textarea
                  id="f-full_description"
                  name="full_description"
                  maxLength={CHAR_LIMITS.full_description}
                  value={formData.full_description}
                  onChange={handleChange}
                  required
                  rows={6}
                  placeholder={
                    isComplaint
                      ? t.descPhComplaint
                      : recordType === 'grievance'
                      ? t.descPhGrievance
                      : t.descPhSuggestion
                  }
                  disabled={submitting}
                  className={`${inputCls(submitting)} resize-y`}
                />
              </Field>

              {isComplaint && (
                <>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="f-incident_date" label={t.incidentDate}>
                      <input
                        id="f-incident_date"
                        type="date"
                        name="incident_date"
                        max={new Date().toLocaleDateString('en-CA')}
                        value={formData.incident_date}
                        onChange={handleChange}
                        disabled={submitting}
                        className={inputCls(submitting)}
                      />
                    </Field>
                    <Field
                      id="f-incident_location"
                      label={t.incidentLocation}
                      charLimit={CHAR_LIMITS.incident_location}
                      charValue={formData.incident_location}
                    >
                      <input
                        id="f-incident_location"
                        type="text"
                        name="incident_location"
                        maxLength={CHAR_LIMITS.incident_location}
                        value={formData.incident_location}
                        onChange={handleChange}
                        placeholder={t.incidentLocationPh}
                        disabled={submitting}
                        className={inputCls(submitting)}
                      />
                    </Field>
                  </div>

                  <Field
                    id="f-involved_area"
                    label={t.involvedArea}
                    charLimit={CHAR_LIMITS.involved_area}
                    charValue={formData.involved_area}
                  >
                    <input
                      id="f-involved_area"
                      type="text"
                      name="involved_area"
                      maxLength={CHAR_LIMITS.involved_area}
                      value={formData.involved_area}
                      onChange={handleChange}
                      placeholder={t.involvedAreaPh}
                      disabled={submitting}
                      className={inputCls(submitting)}
                    />
                  </Field>

                  <Field id="f-involved_people" label={t.involvedPeople} charLimit={CHAR_LIMITS.involved_people} charValue={formData.involved_people}>
                    <textarea
                      id="f-involved_people"
                      name="involved_people"
                      maxLength={CHAR_LIMITS.involved_people}
                      value={formData.involved_people}
                      onChange={handleChange}
                      rows={3}
                      placeholder={t.involvedPeoplePh}
                      disabled={submitting}
                      className={`${inputCls(submitting)} resize-y`}
                    />
                  </Field>

                  <Field id="f-witnesses" label={t.witnesses} charLimit={CHAR_LIMITS.witnesses} charValue={formData.witnesses}>
                    <textarea
                      id="f-witnesses"
                      name="witnesses"
                      maxLength={CHAR_LIMITS.witnesses}
                      value={formData.witnesses}
                      onChange={handleChange}
                      rows={3}
                      placeholder={t.witnessesPh}
                      disabled={submitting}
                      className={`${inputCls(submitting)} resize-y`}
                    />
                  </Field>

                  <Field id="f-evidence_description" label={t.evidenceDescription} charLimit={CHAR_LIMITS.evidence_description} charValue={formData.evidence_description}>
                    <textarea
                      id="f-evidence_description"
                      name="evidence_description"
                      maxLength={CHAR_LIMITS.evidence_description}
                      value={formData.evidence_description}
                      onChange={handleChange}
                      rows={3}
                      placeholder={t.evidenceDescriptionPh}
                      disabled={submitting}
                      className={`${inputCls(submitting)} resize-y`}
                    />
                  </Field>
                </>
              )}
            </div>
          </Pane>

          {/* PASO N — Campos personalizados */}
          {channelConfig.custom_fields.length > 0 && (
            <Pane step={step++} title={t.sectionCustomFields}>
              <div className="grid gap-5">
                {channelConfig.custom_fields.map((field: CustomField) => (
                  <Field key={field.id} id={`cf-${field.id}`} label={field.label}>
                    {field.type === 'text' ? (
                      <input
                        id={`cf-${field.id}`}
                        type="text"
                        value={formData.custom_fields[field.id] || ''}
                        onChange={e => handleCustomFieldChange(field.id, e.target.value)}
                        placeholder={field.label}
                        disabled={submitting}
                        className={inputCls(submitting)}
                      />
                    ) : (
                      <textarea
                        id={`cf-${field.id}`}
                        value={formData.custom_fields[field.id] || ''}
                        onChange={e => handleCustomFieldChange(field.id, e.target.value)}
                        placeholder={field.label}
                        rows={4}
                        disabled={submitting}
                        className={`${inputCls(submitting)} resize-y`}
                      />
                    )}
                  </Field>
                ))}
              </div>
            </Pane>
          )}

          {/* PASO N — Archivos */}
          {channelConfig.allow_file_attachments && (
            <Pane step={step++} title={t.sectionFiles}>
              <div className="grid gap-2.5">
                {files.length > 0 && (
                  <ul ref={fileList} className="grid gap-2">
                    {files.map((file, index) => (
                      <li key={`${file.name}-${index}`}
                        className="flex items-center justify-between gap-3 border border-neutral-200 bg-neutral-50 pl-4">
                        <span className="flex min-w-0 items-center gap-3 py-3">
                          <Paperclip aria-hidden="true" className="h-4 w-4 shrink-0 text-neutral-500" />
                          <span className="truncate text-sm text-neutral-800">{file.name}</span>
                          <span className="shrink-0 text-xs text-neutral-500 tabular-nums">
                            {(file.size / 1024 / 1024).toFixed(1)} MB
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(index)}
                          disabled={submitting}
                          aria-label={t.removeFile(file.name)}
                          className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-neutral-500 transition-colors hover:text-red-600 ${FOCUS_RING}`}
                        >
                          <X aria-hidden="true" className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {files.length < Math.min(channelConfig.max_files, SERVER_MAX_FILES) && (
                  // `sr-only` y no `hidden`: con `hidden` el input no recibe
                  // foco y el selector solo se abría con el ratón.
                  // Parece una zona para soltar archivos, así que lo es: antes,
                  // soltar uno aquí lo abría el navegador y se perdía lo escrito.
                  <label
                    onDragOver={(e) => { e.preventDefault(); if (!submitting) setDragging(true); }}
                    onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false); }}
                    onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(Array.from(e.dataTransfer.files)); }}
                    className={`flex flex-col items-center justify-center gap-2.5 border border-dashed px-4 py-8 text-center transition-colors ${FOCUS_WITHIN_RING} ${
                      submitting
                        ? 'cursor-not-allowed border-neutral-200 bg-neutral-50'
                        : dragging
                        ? 'cursor-copy border-(--p-ui) bg-(--p-tint)'
                        : 'cursor-pointer border-neutral-300 bg-neutral-50 hover:border-neutral-400 hover:bg-neutral-100'
                    }`}
                  >
                    <span aria-hidden="true" className="inline-flex h-10 w-10 items-center justify-center border border-neutral-200 bg-white">
                      <Upload className="h-5 w-5 text-neutral-600" />
                    </span>
                    <span className="text-[15px] font-medium text-neutral-800">{t.clickToSelect}</span>
                    <span className="text-sm text-neutral-500">
                      {[acceptedKinds(channelConfig.allowed_file_types, t), t.filesInfo(Math.min(channelConfig.max_files, SERVER_MAX_FILES), channelConfig.max_file_size_mb)]
                        .filter(Boolean).join(' · ')}
                    </span>
                    <input
                      ref={fileInput}
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      className="sr-only"
                      // Tipos y extensiones: hay sistemas que filtran por una y no por la otra.
                      accept={[...new Set([...channelConfig.allowed_file_types, ...channelConfig.allowed_file_types.flatMap((m) => EXTENSIONS[m] ?? [])])].join(',')}
                      disabled={submitting}
                    />
                  </label>
                )}

                {/* El `alert` va en un div: puesto en el <ul> le quitaba la
                    semántica de lista. */}
                {fileProblems.length > 0 && (
                  <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    <ul className="grid gap-1">
                      {fileProblems.map((p, i) => <li key={i} className="break-words">{p}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </Pane>
          )}

          {/* Enviar */}
          <section className="border border-neutral-200 bg-white">
            {submitting && (
              <div className="border-b border-neutral-100 px-5 py-4 sm:px-6">
                <div className="mb-2 flex items-center justify-between text-sm">
                  {/* Solo la fase es `status`: con el porcentaje dentro, el
                      lector de pantalla anunciaba cada número. */}
                  <span role="status" className="font-medium text-neutral-700">
                    {files.length > 0 && uploadProgress < 100 ? t.uploadingFiles : t.processing}
                  </span>
                  {files.length > 0 && uploadProgress < 100 && (
                    <span aria-hidden="true" className="font-semibold text-neutral-900 tabular-nums">{uploadProgress}%</span>
                  )}
                </div>
                <div className="h-1.5 overflow-hidden bg-neutral-100">
                  <div
                    className="h-full bg-(--p-ui) transition-[width] duration-300 ease-out motion-reduce:transition-none"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                {uploadProgress < 100 && (
                  <p className="mt-2 text-sm text-neutral-500">{t.doNotClose}</p>
                )}
              </div>
            )}

            {/* Qué pasa después, dicho ANTES de pulsar: quien duda si enviar
                está calculando si va a perder el hilo del caso. */}
            <p className="flex gap-3 border-b border-neutral-100 px-5 py-4 text-[15px] leading-relaxed text-neutral-700 sm:px-6">
              <KeyRound aria-hidden="true" className="mt-[3px] h-[18px] w-[18px] shrink-0 text-neutral-500" />
              <span>{t.beforeSubmitNote}</span>
            </p>

            {error && (
              <p role="alert" className="flex gap-3 border-b border-neutral-100 px-5 py-4 text-sm text-red-700 sm:px-6">
                <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </p>
            )}

            <div className="flex px-5 py-4 sm:justify-end sm:px-6">
              <button
                ref={submitButton}
                type="submit"
                disabled={submitting}
                className={`inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 bg-(--p) px-7 text-base font-semibold text-(--on-p) transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${FOCUS_RING}`}
              >
                {submitting ? (
                  <>
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                    {t.sending}
                  </>
                ) : (
                  currentTexts.submitLabel
                )}
              </button>
            </div>
          </section>
        </form>
      )}

      <ChannelFooter company={company} lang={lang} />
    </ChannelPage>
  );
}
