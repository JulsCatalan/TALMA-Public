// El formulario público de denuncias, quejas y sugerencias (`/canal/:slug`).
// Quien lo abre puede estar asustado y jugándose el empleo: en anónimo no sale
// nada que lo identifique, y un fallo nunca borra lo escrito.
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertCircle, Check, CheckCircle2, Copy, EyeOff, FileText, KeyRound,
  Lightbulb, Loader2, MessageSquare, Paperclip, Upload, X,
} from 'lucide-react';
import { channelApi } from '../api/channel.api';
import { complaintApi, SubmitError } from '../api/complaint.api';
import { acceptAttribute, acceptedFamilies, checkFile, fileRules, type FileRules } from '../api/files';
import {
  ChannelFooter, ChannelHeader, ChannelLoading, ChannelNotFound, ChannelPage, ChannelUnavailable, LangToggle, Pane,
} from '../components/channel/ChannelChrome';
import { explainFailure, restoreFileNames, type SubmitFailure } from '../components/channel/errors';
import { FORM_TEXTS, type FormTexts } from '../components/channel/formStrings';
import { clearCode, handOffCode } from '../components/channel/handoff';
import { CHROME, type Lang } from '../components/channel/strings';
import { EMAIL_PATTERN } from '../components/shared/email';
import { FOCUS_RING, FOCUS_WITHIN_RING } from '../components/channel/theme';
import type { ComplaintCategory, CustomField, PublicChannelConfig, PublicChannelConfigActive } from '../types/channel.types';
import type { RecordType } from '../types/complaint.types';

const ALL_RECORD_TYPES = [
  { type: 'complaint' as RecordType, icon: FileText },
  { type: 'grievance' as RecordType, icon: MessageSquare },
  { type: 'suggestion' as RecordType, icon: Lightbulb },
] as const;

/** Las seis que acepta el servidor, en el orden en que se ofrecen («otro» al final). */
const CATEGORY_KEYS = ['harassment', 'discrimination', 'fraud_corruption', 'theft_damage', 'safety_violations', 'other_crime'] as const;
/** Sin categorías activas en el canal, o sin tipos en la elegida, va la genérica: el servidor exige una. */
const FALLBACK_CATEGORY = 'other_crime';
const FALLBACK_TYPE = 'other';

/** El texto que sembraba el alta antigua: tutea y promete «en breve» un código que ya está en pantalla. */
const OLD_DEFAULT_CONFIRMATION = 'Tu denuncia ha sido recibida. En breve recibirás un código de seguimiento.';


// Los cortos son más estrictos que el servidor a propósito.
const CHAR_LIMITS = {
  title: 120,
  complainant_name: 100,
  complainant_email: 254,
  complainant_phone: 40,
  company_relationship: 200,
  incident_location: 150,
  involved_area: 150,
  full_description: 20000,
  involved_people: 2000,
  witnesses: 2000,
  evidence_description: 5000,
};
/** El tope del servidor para cada respuesta a una pregunta de la empresa. */
const ANSWER_LIMIT = 5000;

const EMPTY_FORM = {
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
  custom_fields: {} as Record<string, string>,
};
type FormState = typeof EMPTY_FORM;
type TextField = Exclude<keyof FormState, 'is_anonymous' | 'custom_fields'>;

/** En el orden en que aparecen: el foco va al primero que falle. */
const VALIDATED = ['complainant_type', 'complainant_name', 'complainant_email', 'category', 'complaint_type', 'title', 'full_description', 'incident_date'] as const;
type ValidatedField = (typeof VALIDATED)[number];
type FieldErrors = Partial<Record<ValidatedField, keyof FormTexts['fieldErrors']>>;

type FileIssue = { kind: 'type'; name: string } | { kind: 'too_large'; name: string; mb: number } | { kind: 'too_many'; max: number };

interface Receipt {
  folio: string;
  code: string;
  type: RecordType;
  failedFiles: string[];
}

const today = () => new Date().toLocaleDateString('en-CA');

function isActiveChannel(config: PublicChannelConfig | null): config is PublicChannelConfigActive {
  return !!config && config.can_receive_complaints === true;
}

function visibleRecordTypes(config: PublicChannelConfigActive) {
  const enabled = Array.isArray(config.enabled_record_types) ? config.enabled_record_types : [];
  const visible = ALL_RECORD_TYPES.filter((r) => enabled.includes(r.type));
  return visible.length > 0 ? visible : [...ALL_RECORD_TYPES];
}

/** La base guarda algunas listas como texto JSON; si no se puede leer, cuenta como vacía. */
function parseMaybeJson(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw;
  try { return JSON.parse(raw); } catch { return null; }
}

interface CategoryOption {
  key: string;
  label: string;
  types: { value: string; label: string }[];
}

function categoriesOf(raw: unknown): CategoryOption[] {
  const cats = parseMaybeJson(raw);
  if (!cats || typeof cats !== 'object') return [];
  return CATEGORY_KEYS.flatMap((key) => {
    const cat = (cats as Record<string, Partial<ComplaintCategory> | null | undefined>)[key];
    if (!cat?.enabled || typeof cat.label !== 'string') return [];
    const types = (Array.isArray(cat.complaints) ? cat.complaints : [])
      .filter((ct) => ct && ct.enabled !== false && typeof ct.value === 'string' && typeof ct.label === 'string')
      .map(({ value, label }) => ({ value, label }));
    return [{ key, label: cat.label, types }];
  });
}

/** Las preguntas propias de la empresa; el servidor ignora las que no tienen texto. */
function questionsOf(raw: unknown): CustomField[] {
  const list = parseMaybeJson(raw);
  return Array.isArray(list)
    ? list.filter((q): q is CustomField => !!q && typeof q.id === 'string' && typeof q.label === 'string' && q.label.trim() !== '')
    : [];
}

function getRecordTypeTexts(type: RecordType, t: FormTexts) {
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

/** «Imagen, video o audio · hasta 5 archivos de 10 MB». Con topes distintos por familia, cada uno lleva el suyo. */
function filesSummary(rules: FileRules, t: FormTexts) {
  const families = acceptedFamilies(rules);
  if (families.length === 0) return '';
  const sizes = families.map((f) => rules.maxMb[f]);
  const uniform = sizes.every((mb) => mb === sizes[0]);
  const words = families.map((f) => (uniform ? t.fileKinds[f] : `${t.fileKinds[f]} (${rules.maxMb[f]} MB)`));
  const list = words.length === 1 ? words[0] : `${words.slice(0, -1).join(', ')} ${t.or} ${words[words.length - 1]}`;
  const count = uniform ? t.filesOf(rules.maxFiles, sizes[0]) : t.filesCount(rules.maxFiles);
  return `${list.charAt(0).toUpperCase()}${list.slice(1)} · ${count}`;
}

// 16 px (`text-base`): a menos, Safari en iPhone acerca la pantalla al tocar
// el campo. El marcador de posición en neutral-500: el 400 daba 2.5:1 sobre blanco.
const inputCls = (disabled: boolean, invalid = false) =>
  `w-full min-h-12 px-3.5 py-2.5 border text-base outline-none transition-colors ${
    disabled
      ? 'bg-neutral-50 border-neutral-200 text-neutral-400 cursor-not-allowed'
      : invalid
      ? 'bg-white border-red-600 text-neutral-900 placeholder:text-neutral-500 focus:border-red-600 focus:ring-1 focus:ring-red-600'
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

/** Etiqueta, control y, si lo hay, su error debajo (`f-x-err`, al que apunta `aria-describedby`). */
function Field({
  id,
  label,
  labelLang,
  required,
  charLimit,
  charValue,
  error,
  children,
}: {
  id: string;
  label: string;
  labelLang?: string;
  required?: boolean;
  charLimit?: number;
  charValue?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} lang={labelLang} className="text-sm font-medium text-neutral-800">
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
      {error && (
        <p id={`${id}-err`} className="flex gap-1.5 text-sm text-red-700">
          <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export default function PublicComplaintForm() {
  // En minúsculas: el backend solo acepta slugs así, y `/canal/Empresa-Demo`
  // (escrito a mano o desde un QR) daba «no existe».
  const slug = useParams<{ slug: string }>().slug?.toLowerCase() ?? '';
  const location = useLocation();

  // El idioma arranca en español, sin persistencia. Solo se conserva al ir y
  // volver de la consulta por código, que lo pasa en el estado del router.
  const [lang, setLang] = useState<Lang>((location.state as { lang?: Lang } | null)?.lang ?? 'es');
  const t = FORM_TEXTS[lang];

  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'not_found' | 'unavailable'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [channelConfig, setChannelConfig] = useState<PublicChannelConfig | null>(null);
  const [recordType, setRecordType] = useState<RecordType>('complaint');
  const [formData, setFormData] = useState<FormState>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [answersCleared, setAnswersCleared] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [fileIssues, setFileIssues] = useState<FileIssue[]>([]);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [submitError, setSubmitError] = useState<{ failure: SubmitFailure; names: string[] } | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [copied, setCopied] = useState(false);

  const successHeading = useRef<HTMLHeadingElement>(null);
  const codeRef = useRef<HTMLSpanElement>(null);
  const dateInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const fileList = useRef<HTMLUListElement>(null);
  const submitButton = useRef<HTMLButtonElement>(null);
  const inFlight = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    channelApi.getPublicConfig(slug, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (result.kind !== 'found') {
        setLoadState(result.kind);
        return;
      }
      setChannelConfig(result.data);
      // El primero que se VE, no el primero guardado: si no, podía salir
      // marcada la tarjeta del medio.
      if (isActiveChannel(result.data)) setRecordType(visibleRecordTypes(result.data)[0].type);
      setLoadState('ready');
    });
    return () => controller.abort();
  }, [slug, attempt]);

  // Soltar un archivo FUERA de la zona de adjuntos hacía que el navegador lo
  // abriera en la pestaña, y se perdía todo lo escrito. Solo si lo que se
  // arrastra son archivos: arrastrar texto a un campo sigue funcionando.
  useEffect(() => {
    const stop = (e: DragEvent) => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); };
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', stop);
    return () => { window.removeEventListener('dragover', stop); window.removeEventListener('drop', stop); };
  }, []);

  // La confirmación sustituye al formulario: sin esto la página se quedaba
  // abajo y el foco en un botón que ya no existe, y un lector de pantalla no se
  // enteraba del folio.
  useEffect(() => {
    if (!receipt) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    successHeading.current?.focus();
  }, [receipt]);

  // Cerrar o recargar a mitad del envío pide confirmación: se perdería el
  // código de seguimiento, y quizá el reporte.
  useEffect(() => {
    if (!submitting) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [submitting]);

  // Si la página se desmonta a mitad del envío, la subida se corta.
  useEffect(() => {
    const pending = inFlight;
    return () => pending.current?.abort();
  }, []);

  const retry = () => {
    setLoadState('loading');
    setAttempt((n) => n + 1);
  };

  const rules = isActiveChannel(channelConfig) ? fileRules(channelConfig) : null;
  const categories = isActiveChannel(channelConfig) ? categoriesOf(channelConfig.complaint_categories) : [];
  const questions = isActiveChannel(channelConfig) ? questionsOf(channelConfig.custom_fields) : [];
  const selectedCategory = categories.find((c) => c.key === formData.category);
  const complaintTypes = selectedCategory?.types ?? [];
  const isComplaint = recordType === 'complaint';

  const clearErrors = (...names: ValidatedField[]) => {
    if (!names.some((n) => fieldErrors[n])) return;
    setFieldErrors((prev) => {
      const next = { ...prev };
      for (const n of names) delete next[n];
      return next;
    });
  };

  // Cambiar de tipo NO borra lo escrito: antes, una flecha de más sobre los
  // radios y se perdían los testigos. El envío de una queja o sugerencia ya
  // deja fuera los campos de denuncia.
  const handleRecordTypeChange = (type: RecordType) => {
    setRecordType(type);
    clearErrors('category', 'complaint_type', 'incident_date');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    // Se recorta, no se ignora: pegar un texto más largo que el tope no hacía
    // nada y no decía por qué. `maxLength` hace lo mismo en el navegador.
    const limit = CHAR_LIMITS[name as keyof typeof CHAR_LIMITS];
    setFormData((prev) => ({ ...prev, [name]: limit ? value.slice(0, limit) : value }));
    clearErrors(name as ValidatedField);
  };

  // Las respuestas a las preguntas de la empresa sí viajan en anónimo, y lo
  // escrito antes de marcar la casilla podía delatar a quien envía: se borran.
  const handleAnonymousChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const on = e.target.checked;
    const hadAnswers = Object.values(formData.custom_fields).some((v) => v.trim() !== '');
    setFormData((prev) => ({ ...prev, is_anonymous: on, custom_fields: on ? {} : prev.custom_fields }));
    setAnswersCleared(on && hadAnswers);
    if (on) clearErrors('complainant_type', 'complainant_name', 'complainant_email');
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, category: e.target.value, complaint_type: '' }));
    clearErrors('category', 'complaint_type');
  };

  const handleAnswerChange = (id: string, value: string) => {
    setFormData((prev) => ({ ...prev, custom_fields: { ...prev.custom_fields, [id]: value.slice(0, ANSWER_LIMIT) } }));
  };

  /** Añade archivos, vengan del selector o soltados en la zona. */
  const addFiles = (selected: File[]) => {
    if (!rules || submitting) return;
    const same = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

    const accepted: File[] = [];
    const issues: FileIssue[] = [];
    for (const file of selected) {
      if ([...files, ...accepted].some((f) => same(f, file))) continue;
      const problem = checkFile(file, rules);
      if (problem) { issues.push({ ...problem, name: file.name }); continue; }
      accepted.push(file);
    }
    const room = Math.max(rules.maxFiles - files.length, 0);
    if (accepted.length > room) { issues.push({ kind: 'too_many', max: rules.maxFiles }); accepted.length = room; }

    setFileIssues(issues);
    if (accepted.length === 0) return;
    setFiles((prev) => [...prev, ...accepted]);
    // Al llegar al tope el selector desaparece, y con él el foco: se lleva al
    // último archivo de la lista.
    if (files.length + accepted.length >= rules.maxFiles) {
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
    setFileIssues([]);
    requestAnimationFrame(() => {
      const buttons = fileList.current?.querySelectorAll('button');
      (buttons?.length ? buttons[Math.min(index, buttons.length - 1)] : fileInput.current)?.focus();
    });
  };

  /** Enter en un campo de una línea envía el formulario (así funciona HTML): el «Ir» del celular mandaba el reporte a medias. */
  const blockEnterSubmit = (e: React.KeyboardEvent<HTMLFormElement>) => {
    const el = e.target;
    if (e.key === 'Enter' && !e.nativeEvent.isComposing && el instanceof HTMLInputElement
      && !['submit', 'button', 'checkbox', 'radio', 'file'].includes(el.type)) {
      e.preventDefault();
    }
  };

  /** Copiar el código. Si el navegador no deja, se selecciona para copiarlo a mano. */
  const handleCopy = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.code);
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

  /** Lo mismo que rechazaría el servidor, dicho junto a cada campo y antes de subir nada. */
  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (!formData.is_anonymous) {
      if (!formData.complainant_type) errors.complainant_type = 'relation';
      if (!formData.complainant_name.trim()) errors.complainant_name = 'name';
      const email = formData.complainant_email.trim();
      if (!email) errors.complainant_email = 'email';
      else if (email.length > CHAR_LIMITS.complainant_email || !EMAIL_PATTERN.test(email)) errors.complainant_email = 'emailInvalid';
    }
    if (isComplaint) {
      if (categories.length > 0 && !selectedCategory) errors.category = 'category';
      else if (complaintTypes.length > 0 && !formData.complaint_type) errors.complaint_type = 'type';
      // Con `noValidate` el navegador ya no frena una fecha a medio escribir ni una futura.
      const date = formData.incident_date;
      if (dateInput.current?.validity.badInput || (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '1900-01-01'))) {
        errors.incident_date = 'date';
      } else if (date && date > today()) {
        errors.incident_date = 'dateFuture';
      }
    }
    if (!formData.title.trim()) errors.title = 'title';
    if (!formData.full_description.trim()) errors.full_description = 'description';
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isActiveChannel(channelConfig) || submitting) return;

    const errors = validate();
    setFieldErrors(errors);
    const first = VALIDATED.find((name) => errors[name]);
    if (first) {
      setSubmitError(null);
      // Al centro de la pantalla: arriba del todo quedaba pegado al borde.
      requestAnimationFrame(() => {
        const el = document.getElementById(`f-${first}`);
        el?.focus({ preventScroll: true });
        el?.scrollIntoView({ block: 'center' });
      });
      return;
    }

    // En anónimo no sale del navegador NADA de lo que identifica.
    const anon = formData.is_anonymous;
    const answers = Object.fromEntries(Object.entries(formData.custom_fields).filter(([, v]) => v.trim() !== ''));
    const base = {
      record_type: recordType,
      complainant_type: anon ? 'anonymous' : formData.complainant_type,
      is_anonymous: anon,
      complainant_name: anon ? undefined : formData.complainant_name || undefined,
      complainant_email: anon ? undefined : formData.complainant_email.trim() || undefined,
      complainant_phone: anon ? undefined : formData.complainant_phone || undefined,
      company_relationship: anon ? undefined : formData.company_relationship || undefined,
      title: formData.title,
      full_description: formData.full_description,
      custom_fields: Object.keys(answers).length > 0 ? answers : undefined,
    };
    const payload =
      recordType === 'complaint'
        ? {
            ...base,
            record_type: 'complaint' as const,
            category: selectedCategory?.key ?? FALLBACK_CATEGORY,
            complaint_type: complaintTypes.length > 0 ? formData.complaint_type : FALLBACK_TYPE,
            incident_date: formData.incident_date || undefined,
            incident_location: formData.incident_location || undefined,
            involved_area: formData.involved_area || undefined,
            involved_people: formData.involved_people || undefined,
            witnesses: formData.witnesses || undefined,
            evidence_description: formData.evidence_description || undefined,
          }
        : { ...base, record_type: recordType as 'grievance' | 'suggestion' };

    const names = anon ? files.map((f) => f.name) : [];
    const controller = new AbortController();
    inFlight.current = controller;
    setSubmitError(null);
    setSubmitting(true);
    setProgress(0);
    try {
      const result = await complaintApi.submitPublic(slug, payload, files, { onProgress: setProgress, signal: controller.signal });
      setReceipt({
        folio: result.folio,
        code: result.tracking_code ?? '',
        type: recordType,
        // Los que el servidor no pudo guardar (S3 caído, por ejemplo), con el
        // nombre que eligió quien envía.
        failedFiles: (result.files_failed_names ?? []).map((name) => restoreFileNames(name, names)),
      });
    } catch (err) {
      const failure = err instanceof SubmitError ? err : new SubmitError('rejected');
      // Junto al botón y no en un aviso arriba: en el celular, quien acaba de
      // pulsar Enviar está mirando el final de un formulario largo.
      setSubmitError({ failure: { kind: failure.kind, status: failure.status, code: failure.code, message: failure.message }, names });
      requestAnimationFrame(() => submitButton.current?.focus());
    } finally {
      inFlight.current = null;
      setSubmitting(false);
      setProgress(0);
    }
  };

  /** Deja la pantalla como recién abierta: en una computadora compartida, el código no se queda a la vista. */
  const finish = () => {
    clearCode();
    setReceipt(null);
    setCopied(false);
    setFormData(EMPTY_FORM);
    setFieldErrors({});
    setAnswersCleared(false);
    setFiles([]);
    setFileIssues([]);
    setSubmitError(null);
    if (isActiveChannel(channelConfig)) setRecordType(visibleRecordTypes(channelConfig)[0].type);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.getElementById('contenido')?.focus({ preventScroll: true });
    });
  };

  if (loadState === 'loading') return <ChannelLoading lang={lang} />;
  // «No existe» y «no se pudo cargar» son pantallas distintas: a quien tiene
  // el enlace bueno no se le dice que el canal no existe.
  if (loadState === 'unavailable') return <ChannelUnavailable lang={lang} onLang={setLang} onRetry={retry} />;
  if (loadState === 'not_found' || !channelConfig) return <ChannelNotFound lang={lang} onLang={setLang} />;

  const { primary_color: primary, secondary_color: secondary, company_name: company } = channelConfig;
  // El mismo título en el formulario, la confirmación y la consulta: el
  // historial del navegador no debe contar qué se hizo.
  const pageTitle = CHROME[lang].channelTitle(company);
  const lookupHref = `/canal/${encodeURIComponent(slug)}/seguimiento`;

  if (receipt) {
    const texts = getRecordTypeTexts(receipt.type, t);
    const custom = isActiveChannel(channelConfig) ? channelConfig.confirmation_message?.trim() : '';
    const companyMessage = custom && custom !== OLD_DEFAULT_CONFIRMATION ? custom : '';

    return (
      <ChannelPage primary={primary} secondary={secondary} lang={lang} title={pageTitle} width="max-w-xl">
        <LangToggle lang={lang} onChange={setLang} />
        <section className="border border-neutral-200 bg-white shadow-[inset_0_3px_0_var(--p)]">
          <div className="px-5 pt-7 pb-6 sm:px-7">
            <span aria-hidden="true" className="inline-flex h-11 w-11 items-center justify-center bg-(--p-tint2)">
              <CheckCircle2 className="h-6 w-6 text-(--p-ui)" />
            </span>
            <h1 ref={successHeading} tabIndex={-1} className="mt-4 text-2xl font-semibold tracking-tight text-neutral-900 outline-none">
              {texts.successTitle}
            </h1>
            {/* El de la empresa va en español aunque la página esté en inglés. */}
            <p lang={companyMessage ? 'es' : undefined} className="mt-2 text-[15px] leading-relaxed whitespace-pre-line text-neutral-700">
              {companyMessage || texts.successDefault}
            </p>
          </div>

          {receipt.failedFiles.length > 0 && (
            <div role="alert" className="flex gap-3 border-t border-red-200 bg-red-50 px-5 py-4 sm:px-7">
              <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
              <div className="min-w-0 text-sm text-red-800">
                <p className="font-semibold">{t.filesFailedTitle(receipt.failedFiles.length)}</p>
                <ul className="mt-1 list-disc pl-5 break-all">
                  {receipt.failedFiles.map((name, i) => <li key={i}>{name}</li>)}
                </ul>
                <p className="mt-2 text-pretty">{t.filesFailedNote}</p>
              </div>
            </div>
          )}

          <dl className="border-t border-neutral-100">
            <div className="border-b border-neutral-100 px-5 py-4 sm:px-7">
              <dt className="text-sm text-neutral-500">{t.folio}</dt>
              <dd className="mt-0.5 font-mono text-lg font-semibold text-neutral-900">{receipt.folio}</dd>
            </div>
            {receipt.code && (
              <div className="border-b border-amber-200 bg-amber-50 px-5 py-4 sm:px-7">
                <dt className="text-sm font-medium text-amber-800">{t.trackingCode}</dt>
                <dd className="mt-1 flex items-start gap-3">
                  <span ref={codeRef} className="min-w-0 flex-1 font-mono text-lg font-semibold break-all text-amber-950">{receipt.code}</span>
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

          <div className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:px-7">
            {receipt.code && (
              // El código pasa en memoria: ni en la URL ni en el historial.
              <Link to={lookupHref} state={{ lang }} onClick={() => handOffCode(receipt.code)}
                className={`inline-flex min-h-12 w-full items-center justify-center gap-2 border border-neutral-300 bg-white px-6 text-base font-semibold text-neutral-900 hover:border-neutral-400 hover:bg-neutral-50 sm:w-auto ${FOCUS_RING}`}>
                <KeyRound aria-hidden="true" className="h-4 w-4 text-neutral-500" />
                {t.goToLookup}
              </Link>
            )}
            <button type="button" onClick={finish}
              className={`inline-flex min-h-12 w-full cursor-pointer items-center justify-center px-4 text-base font-medium text-neutral-700 underline decoration-(--p-ui) decoration-2 underline-offset-4 hover:text-neutral-900 sm:w-auto ${FOCUS_RING}`}>
              {receipt.code ? t.finishWithCode : t.finish}
            </button>
          </div>
        </section>
        <ChannelFooter company={company} lang={lang} />
      </ChannelPage>
    );
  }

  const currentTexts = getRecordTypeTexts(recordType, t);
  const visibleTypes = isActiveChannel(channelConfig) ? visibleRecordTypes(channelConfig) : [];
  const uploading = files.length > 0 && progress < 100;
  const failureText = submitError ? explainFailure(submitError.failure, lang, submitError.names) : null;
  const errorFor = (name: ValidatedField) => {
    const key = fieldErrors[name];
    return key ? t.fieldErrors[key] : undefined;
  };
  /** Lo que comparten los campos de texto: id, valor, estado y su error. */
  const common = (name: TextField, extraClass = '') => {
    const invalid = !!fieldErrors[name as ValidatedField];
    return {
      id: `f-${name}`,
      name,
      value: formData[name],
      onChange: handleChange,
      disabled: submitting,
      'aria-invalid': invalid || undefined,
      'aria-describedby': invalid ? `f-${name}-err` : undefined,
      className: `${inputCls(submitting, invalid)}${extraClass}`,
    };
  };
  let step = 1;

  return (
    <ChannelPage primary={primary} secondary={secondary} lang={lang} title={pageTitle}>
      <LangToggle lang={lang} onChange={setLang} disabled={submitting} />

      <ChannelHeader
        title={isActiveChannel(channelConfig) ? channelConfig.form_title || company : company}
        company={company}
        logoUrl={channelConfig.logo_url}
        welcome={isActiveChannel(channelConfig) ? channelConfig.welcome_message : null}
      >
        {/* En OTRA pestaña, como los legales del pie: en la misma se perdía lo
            escrito, y durante un envío el reporte se creaba sin que se viera
            el código. El idioma va en la URL: una pestaña nueva no hereda nada. */}
        <a href={lang === 'en' ? `${lookupHref}?lang=en` : lookupHref} target="_blank" rel="noopener"
          className={`flex min-h-12 items-center gap-2.5 border-t border-neutral-100 bg-neutral-50 px-5 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100 sm:px-6 ${FOCUS_RING} focus-visible:ring-inset focus-visible:ring-offset-0`}>
          <KeyRound aria-hidden="true" className="h-4 w-4 shrink-0 text-neutral-500" />
          <span>{t.alreadySent} <span className="underline decoration-(--p-ui) decoration-2 underline-offset-4">{t.checkCase}</span>
            <span className="sr-only"> {CHROME[lang].newTab}</span></span>
        </a>
      </ChannelHeader>

      {!channelConfig.can_receive_complaints && (
        <section role="alert" className="flex gap-3 border border-neutral-200 bg-white p-5 sm:px-6">
          <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <p className="text-[15px] text-red-700">{t.channelInactive}</p>
        </section>
      )}

      {isActiveChannel(channelConfig) && (
        // `noValidate`: los errores salen junto a cada campo, en el idioma
        // elegido, y no en la burbuja del navegador. `autoComplete="off"`:
        // Chrome sugería lo escrito aquí en otros formularios.
        <form onSubmit={handleSubmit} onKeyDown={blockEnterSubmit} autoComplete="off" noValidate className="grid gap-3">

          {/* Radios de verdad: con teclado se cambia con las flechas, y un
              lector de pantalla dice cuál está elegido. */}
          {visibleTypes.length > 1 && (
            <Pane step={step++} title={t.sectionRecordType} titleId="sec-record-type">
              <div role="radiogroup" aria-labelledby="sec-record-type" className={`grid gap-2.5 ${
                visibleTypes.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
              }`}>
                {visibleTypes.map(({ type, icon: Icon }) => {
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
                  onChange={handleAnonymousChange}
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
                <Field id="f-complainant_type" label={t.relationshipType} required error={errorFor('complainant_type')}>
                  <select {...common('complainant_type')} required>
                    <option value="">{t.selectPlaceholder}</option>
                    <option value="employee">{t.relEmployee}</option>
                    <option value="supplier">{t.relSupplier}</option>
                    <option value="customer">{t.relCustomer}</option>
                    <option value="external">{t.relExternal}</option>
                    <option value="other">{t.relOther}</option>
                  </select>
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="f-complainant_name" label={t.fullName} required error={errorFor('complainant_name')}
                    charLimit={CHAR_LIMITS.complainant_name} charValue={formData.complainant_name}>
                    <input {...common('complainant_name')} type="text" maxLength={CHAR_LIMITS.complainant_name} autoComplete="name" required />
                  </Field>
                  <Field id="f-complainant_phone" label={t.phone}>
                    <input {...common('complainant_phone')} type="tel" maxLength={CHAR_LIMITS.complainant_phone} autoComplete="tel" />
                  </Field>
                </div>

                <Field id="f-complainant_email" label={t.email} required error={errorFor('complainant_email')}>
                  <input {...common('complainant_email')} type="email" maxLength={CHAR_LIMITS.complainant_email}
                    autoComplete="email" spellCheck={false} required />
                </Field>

                <Field id="f-company_relationship" label={t.companyRelationship}
                  charLimit={CHAR_LIMITS.company_relationship} charValue={formData.company_relationship}>
                  <input {...common('company_relationship')} type="text" maxLength={CHAR_LIMITS.company_relationship}
                    placeholder={t.companyRelationshipPh} />
                </Field>
              </div>
            )}

            {/* Siempre en el DOM: un aviso que aparece junto con su contenedor
                no siempre lo anuncia un lector de pantalla. */}
            {channelConfig.allow_anonymous_complaints && (
              <div role="status">
                {formData.is_anonymous && answersCleared && (
                  <p className="mt-4 flex gap-2.5 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                    {t.answersCleared}
                  </p>
                )}
              </div>
            )}
          </Pane>

          <Pane step={step++} title={`${t.sectionDetailsPrefix} ${currentTexts.label.toLowerCase()}`}>
            <div className="grid gap-5">
              {/* Un canal sin categorías activas no pregunta: se manda la genérica. */}
              {isComplaint && categories.length > 0 && (
                <>
                  <Field id="f-category" label={t.category} required error={errorFor('category')}>
                    <select {...common('category')} onChange={handleCategoryChange} required>
                      <option value="">{t.selectCategoryPh}</option>
                      {categories.map((cat) => (
                        <option key={cat.key} value={cat.key} lang="es">{cat.label}</option>
                      ))}
                    </select>
                  </Field>

                  {complaintTypes.length > 0 && (
                    <Field id="f-complaint_type" label={t.complaintType} required error={errorFor('complaint_type')}>
                      <select {...common('complaint_type')} required>
                        <option value="">{t.selectTypePh}</option>
                        {complaintTypes.map((ct) => (
                          <option key={ct.value} value={ct.value} lang="es">{ct.label}</option>
                        ))}
                      </select>
                    </Field>
                  )}
                </>
              )}

              <Field id="f-title" label={t.title} required error={errorFor('title')}
                charLimit={CHAR_LIMITS.title} charValue={formData.title}>
                <input {...common('title')} type="text" maxLength={CHAR_LIMITS.title} required placeholder={t.titlePh} />
              </Field>

              <Field id="f-full_description" label={t.description} required error={errorFor('full_description')}
                charLimit={CHAR_LIMITS.full_description} charValue={formData.full_description}>
                <textarea {...common('full_description', ' resize-y')} maxLength={CHAR_LIMITS.full_description} required rows={6}
                  placeholder={isComplaint ? t.descPhComplaint : recordType === 'grievance' ? t.descPhGrievance : t.descPhSuggestion} />
              </Field>

              {isComplaint && (
                <>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="f-incident_date" label={t.incidentDate} error={errorFor('incident_date')}>
                      <input {...common('incident_date')} ref={dateInput} type="date" min="1900-01-01" max={today()} />
                    </Field>
                    <Field id="f-incident_location" label={t.incidentLocation}
                      charLimit={CHAR_LIMITS.incident_location} charValue={formData.incident_location}>
                      <input {...common('incident_location')} type="text" maxLength={CHAR_LIMITS.incident_location}
                        placeholder={t.incidentLocationPh} />
                    </Field>
                  </div>

                  <Field id="f-involved_area" label={t.involvedArea}
                    charLimit={CHAR_LIMITS.involved_area} charValue={formData.involved_area}>
                    <input {...common('involved_area')} type="text" maxLength={CHAR_LIMITS.involved_area} placeholder={t.involvedAreaPh} />
                  </Field>

                  <Field id="f-involved_people" label={t.involvedPeople}
                    charLimit={CHAR_LIMITS.involved_people} charValue={formData.involved_people}>
                    <textarea {...common('involved_people', ' resize-y')} maxLength={CHAR_LIMITS.involved_people} rows={3}
                      placeholder={t.involvedPeoplePh} />
                  </Field>

                  <Field id="f-witnesses" label={t.witnesses} charLimit={CHAR_LIMITS.witnesses} charValue={formData.witnesses}>
                    <textarea {...common('witnesses', ' resize-y')} maxLength={CHAR_LIMITS.witnesses} rows={3} placeholder={t.witnessesPh} />
                  </Field>

                  <Field id="f-evidence_description" label={t.evidenceDescription}
                    charLimit={CHAR_LIMITS.evidence_description} charValue={formData.evidence_description}>
                    <textarea {...common('evidence_description', ' resize-y')} maxLength={CHAR_LIMITS.evidence_description} rows={3}
                      placeholder={t.evidenceDescriptionPh} />
                  </Field>
                </>
              )}
            </div>
          </Pane>

          {questions.length > 0 && (
            <Pane step={step++} title={t.sectionCustomFields}>
              <div className="grid gap-5">
                {formData.is_anonymous && (
                  <p className="flex gap-2.5 text-[15px] text-neutral-700">
                    <EyeOff aria-hidden="true" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-neutral-500" />
                    {t.answersSentNote}
                  </p>
                )}
                {questions.map((field) => {
                  const props = {
                    id: `cf-${field.id}`,
                    value: formData.custom_fields[field.id] ?? '',
                    maxLength: ANSWER_LIMIT,
                    placeholder: field.label,
                    disabled: submitting,
                  };
                  return (
                    <Field key={field.id} id={`cf-${field.id}`} label={field.label} labelLang="es"
                      charLimit={ANSWER_LIMIT} charValue={props.value}>
                      {field.type === 'text' ? (
                        <input {...props} type="text" onChange={(e) => handleAnswerChange(field.id, e.target.value)} className={inputCls(submitting)} />
                      ) : (
                        <textarea {...props} rows={4} onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                          className={`${inputCls(submitting)} resize-y`} />
                      )}
                    </Field>
                  );
                })}
              </div>
            </Pane>
          )}

          {rules && rules.maxFiles > 0 && (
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

                {files.length < rules.maxFiles && (
                  // `sr-only` y no `hidden`: con `hidden` el input no recibe
                  // foco y el selector solo se abría con el ratón.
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
                    <span className="text-sm text-neutral-500">{filesSummary(rules, t)}</span>
                    <input
                      ref={fileInput}
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      className="sr-only"
                      // Tipos, alias y extensiones: hay sistemas que filtran por una cosa y no por la otra.
                      accept={acceptAttribute(rules)}
                      disabled={submitting}
                    />
                  </label>
                )}

                {/* El `alert` va en un div: puesto en el <ul> le quitaba la
                    semántica de lista. */}
                {fileIssues.length > 0 && (
                  <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    <ul className="grid gap-1">
                      {fileIssues.map((issue, i) => (
                        <li key={i} className="break-words">
                          {issue.kind === 'type' ? t.fileTypeNotAllowed(issue.name)
                            : issue.kind === 'too_large' ? t.fileTooLarge(issue.name, issue.mb)
                            : t.maxFilesError(issue.max)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Pane>
          )}

          <section className="border border-neutral-200 bg-white">
            {submitting && (
              <div className="border-b border-neutral-100 px-5 py-4 sm:px-6">
                <div className="mb-2 flex items-center justify-between text-sm">
                  {/* Solo la fase es `status`: con el porcentaje dentro, el
                      lector de pantalla anunciaba cada número. */}
                  <span role="status" className="font-medium text-neutral-700">
                    {uploading ? t.uploadingFiles : t.processing}
                  </span>
                  {uploading && (
                    <span aria-hidden="true" className="font-semibold text-neutral-900 tabular-nums">{progress}%</span>
                  )}
                </div>
                {/* Sin `aria-valuenow` mientras el servidor procesa: ese avance no se puede medir. */}
                <div role="progressbar" aria-label={t.progressLabel} aria-valuemin={0} aria-valuemax={100}
                  aria-valuenow={uploading ? progress : undefined} className="h-1.5 overflow-hidden bg-neutral-100">
                  <div
                    className="h-full bg-(--p-ui) transition-[width] duration-300 ease-out motion-reduce:transition-none"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                {/* Hasta que llega la respuesta, no solo mientras sube: quien
                    cierra con todo subido pierde el código de seguimiento. */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
                  <p className="text-sm text-neutral-500">{t.doNotClose}</p>
                  {uploading && (
                    <button type="button" onClick={() => inFlight.current?.abort()}
                      className={`inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-neutral-700 underline underline-offset-4 hover:text-neutral-900 ${FOCUS_RING}`}>
                      {t.cancelSubmit}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Qué pasa después, dicho ANTES de pulsar: quien duda si enviar
                está calculando si va a perder el hilo del caso. */}
            <p className="flex gap-3 border-b border-neutral-100 px-5 py-4 text-[15px] leading-relaxed text-neutral-700 sm:px-6">
              <KeyRound aria-hidden="true" className="mt-[3px] h-[18px] w-[18px] shrink-0 text-neutral-500" />
              <span>{t.beforeSubmitNote}</span>
            </p>

            {failureText && (
              <p role="alert" lang={failureText.lang !== lang ? failureText.lang : undefined}
                className="flex gap-3 border-b border-neutral-100 px-5 py-4 text-sm text-red-700 sm:px-6">
                <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                {failureText.text}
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
