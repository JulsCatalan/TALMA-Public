// src/pages/PublicTrackingPage.tsx
// ═══════════════════════════════════════════════════════════════════════════
// CONSULTAR UN CASO POR SU CÓDIGO · /canal/:slug/seguimiento · 24-nov-2026
//
// Juls: quien envió una denuncia, queja o sugerencia tiene que poder saber
// qué pasó con ella, también si la envió en anónimo (los TRES tipos). Hasta
// ahora el código de seguimiento no abría nada.
//
// Lo que se enseña es lo mínimo: tipo, folio, estado y fechas. Nunca el
// contenido: quien tiene el código no tiene por qué ser quien lo envió.
//
// El código NO va en la URL (ni aquí ni en la petición) ni en el estado del
// router: los dos quedan en el historial. Si llega desde la confirmación, pasa
// en memoria (components/channel/handoff.ts).
//
// ⚠️ Depende de POST /api/complaints/public/:slug/track, que se encargó a
// Cliente el 24-nov-2026. Sin él, la pantalla dice «no pudimos consultar»
// (nunca «no existe»). No se despliega antes que el endpoint.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AlertCircle, Check, Loader2, Lock } from 'lucide-react';
import { channelApi } from '../api/channel.api';
import { complaintApi } from '../api/complaint.api';
import {
  ChannelFooter, ChannelHeader, ChannelLoading, ChannelNotFound, ChannelPage, ChannelUnavailable, LangToggle, Pane,
} from '../components/channel/ChannelChrome';
import { clearCode, peekCode } from '../components/channel/handoff';
import { CHROME, type Lang } from '../components/channel/strings';
import { FOCUS_RING } from '../components/channel/theme';
import { RECORD_TYPE } from '../theme/semantics';
import type { PublicChannelConfig } from '../types/channel.types';
import type { PublicTracking, PublicTrackingLookup } from '../types/complaint.types';

const es = {
  pageTitle: 'Consultar su caso',
  intro: 'Escriba el código de seguimiento que recibió al enviar su reporte.',
  codeLabel: 'Código de seguimiento',
  codePh: 'Pegue o escriba su código',
  check: 'Consultar',
  checking: 'Consultando…',
  emptyCode: 'Escriba su código de seguimiento.',
  notFound: 'No encontramos un registro con ese código en este canal. Revise que esté completo, tal como lo recibió.',
  unavailable: 'No pudimos consultar en este momento. Intente de nuevo en unos minutos.',
  rateLimited: 'Recibimos demasiadas consultas desde su conexión. Espere un momento y vuelva a intentarlo.',
  submittedOn: (d: string) => `Enviado el ${d}`,
  received: 'Recibido',
  receivedSub: (d: string) => (d ? `Llegó al equipo responsable el ${d}.` : 'Llegó al equipo responsable.'),
  inReview: 'En revisión',
  inReviewNow: 'El equipo responsable lo está revisando.',
  inReviewDone: 'El equipo responsable lo revisó.',
  inReviewTodo: 'Aparecerá aquí cuando el equipo empiece a revisarlo.',
  closed: 'Cerrado',
  closedDone: (d: string) => (d ? `Se cerró el ${d}.` : 'El caso se cerró.'),
  closedTodo: 'Cuando se cierre, aquí verá la fecha.',
  progress: 'Estado del caso',
  privacyNote: 'Por su privacidad, aquí solo se muestra el estado. El contenido del reporte no aparece.',
  another: 'Consultar otro código',
  newReport: 'Hacer un reporte nuevo',
};

const en: typeof es = {
  pageTitle: 'Check your case',
  intro: 'Enter the tracking code you received when you submitted your report.',
  codeLabel: 'Tracking code',
  codePh: 'Paste or type your code',
  check: 'Check',
  checking: 'Checking…',
  emptyCode: 'Enter your tracking code.',
  notFound: 'We could not find a record with that code in this channel. Check that it is complete, exactly as you received it.',
  unavailable: 'We could not check right now. Please try again in a few minutes.',
  rateLimited: 'Too many attempts from your connection. Please wait a moment and try again.',
  submittedOn: (d: string) => `Submitted on ${d}`,
  received: 'Received',
  receivedSub: (d: string) => (d ? `It reached the responsible team on ${d}.` : 'It reached the responsible team.'),
  inReview: 'Under review',
  inReviewNow: 'The responsible team is reviewing it.',
  inReviewDone: 'The responsible team reviewed it.',
  inReviewTodo: 'It will show here when the team starts reviewing it.',
  closed: 'Closed',
  closedDone: (d: string) => (d ? `It was closed on ${d}.` : 'The case was closed.'),
  closedTodo: 'When it is closed, you will see the date here.',
  progress: 'Case status',
  privacyNote: 'For your privacy, only the status is shown here. The content of the report does not appear.',
  another: 'Check another code',
  newReport: 'Submit a new report',
};

const TEXTS: Record<Lang, typeof es> = { es, en };

/** Como lo copia la gente: con espacios de más o en minúsculas. */
const normalize = (code: string) => code.trim().replace(/\s+/g, '').toUpperCase();

function formatDate(iso: string | null, lang: Lang) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-MX' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
}

const statusLabel = (d: PublicTracking, t: typeof es) =>
  d.status === 'closed' ? t.closed : d.status === 'in_review' ? t.inReview : t.received;

type StepState = 'done' | 'now' | 'todo';

function Step({ label, detail, state, last = false }: { label: string; detail: string; state: StepState; last?: boolean }) {
  return (
    <li aria-current={state === 'now' ? 'step' : undefined} className={`relative grid grid-cols-[24px_minmax(0,1fr)] gap-x-3.5 ${last ? '' : 'pb-6'}`}>
      {!last && <span aria-hidden="true" className={`absolute top-6 bottom-0 left-[11.5px] w-px ${state === 'done' ? 'bg-(--p-ui)' : 'bg-neutral-200'}`} />}
      {state === 'done' ? (
        <span aria-hidden="true" className="relative inline-flex h-6 w-6 items-center justify-center bg-(--p) text-(--on-p)"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>
      ) : state === 'now' ? (
        <span aria-hidden="true" className="relative inline-flex h-6 w-6 items-center justify-center border-2 border-(--p-ui) bg-white"><span className="h-2 w-2 bg-(--p-ui)" /></span>
      ) : (
        <span aria-hidden="true" className="relative inline-flex h-6 w-6 border-2 border-neutral-300 bg-white" />
      )}
      <div className="pt-0.5">
        <p className={`text-[15px] font-semibold ${state === 'todo' ? 'text-neutral-500' : 'text-neutral-900'}`}>{label}</p>
        <p className={`text-sm ${state === 'todo' ? 'text-neutral-500' : 'text-neutral-600'}`}>{detail}</p>
      </div>
    </li>
  );
}

function Result({ data, lang }: { data: PublicTracking; lang: Lang }) {
  const t = TEXTS[lang];
  const sent = formatDate(data.submitted_at, lang);
  const review: StepState = data.status === 'received' ? 'todo' : data.status === 'in_review' ? 'now' : 'done';
  const closed: StepState = data.status === 'closed' ? 'done' : 'todo';
  return (
    <section className="border border-neutral-200 bg-white">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-neutral-100 px-5 py-3.5 sm:px-6">
        <span className={`inline-flex h-6 items-center px-2.5 text-xs font-semibold ${RECORD_TYPE[data.record_type].tag}`}>{CHROME[lang].recordType[data.record_type]}</span>
        <h2 className="font-mono text-[15px] font-semibold text-neutral-900">{data.folio}</h2>
        {sent && <span className="w-full text-sm text-neutral-500 sm:ml-auto sm:w-auto">{t.submittedOn(sent)}</span>}
      </div>
      <ol aria-label={t.progress} className="px-5 py-5 sm:px-6">
        <Step label={t.received} detail={t.receivedSub(sent)} state="done" />
        <Step label={t.inReview} state={review}
          detail={review === 'now' ? t.inReviewNow : review === 'done' ? t.inReviewDone : t.inReviewTodo} />
        <Step label={t.closed} state={closed} last
          detail={closed === 'done' ? t.closedDone(formatDate(data.closed_at, lang)) : t.closedTodo} />
      </ol>
      <p className="flex gap-2.5 border-t border-neutral-100 bg-neutral-50 px-5 py-3.5 text-sm text-neutral-600 sm:px-6">
        <Lock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
        {t.privacyNote}
      </p>
    </section>
  );
}

export default function PublicTrackingPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  // El idioma sí viaja en el estado del router: no dice nada de nadie. Desde
  // el enlace del formulario llega en la URL (`?lang=en`), porque ese abre
  // otra pestaña y una pestaña nueva no hereda el estado.
  const [lang, setLang] = useState<Lang>(() =>
    (location.state as { lang?: Lang } | null)?.lang
      ?? (new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'es'));
  const [fromForm] = useState(peekCode);
  const t = TEXTS[lang];
  const [config, setConfig] = useState<PublicChannelConfig | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'not_found' | 'unavailable'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [code, setCode] = useState(fromForm ?? '');
  const [checking, setChecking] = useState(false);
  const [emptyError, setEmptyError] = useState(false);
  const [lookup, setLookup] = useState<PublicTrackingLookup | null>(null);
  const autoRan = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const ids = { input: useId(), error: useId(), title: useId() };

  // Ya está en el estado de esta pantalla: fuera de la memoria compartida.
  useEffect(clearCode, []);

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    channelApi.getPublicConfig(slug).then((r) => {
      if (!alive) return;
      if (r.kind === 'found') { setConfig(r.data); setLoadState('ready'); } else setLoadState(r.kind);
    });
    return () => { alive = false; };
  }, [slug, attempt]);

  const run = async (raw: string) => {
    const value = normalize(raw);
    if (!value) { setEmptyError(true); setLookup(null); inputRef.current?.focus(); return; }
    setEmptyError(false);
    setCode(value); // el campo enseña el código tal como se consultó
    setChecking(true);
    const result = await complaintApi.trackPublic(slug!, value);
    setChecking(false);
    setLookup(result);
    // El botón se desactiva mientras consulta y el foco se pierde: en un error,
    // vuelve al campo, que es donde hay que corregir.
    if (result.kind !== 'found') inputRef.current?.focus();
  };

  // Desde la confirmación llega el código recién recibido: se consulta solo.
  useEffect(() => {
    if (autoRan.current || loadState !== 'ready') return;
    autoRan.current = true;
    if (fromForm) void run(fromForm);
    // Una sola vez, en cuanto hay canal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadState]);

  if (loadState === 'loading') return <ChannelLoading lang={lang} />;
  if (loadState === 'unavailable') {
    return <ChannelUnavailable lang={lang} onLang={setLang} onRetry={() => { setLoadState('loading'); setAttempt((n) => n + 1); }} />;
  }
  if (loadState === 'not_found' || !config) return <ChannelNotFound lang={lang} onLang={setLang} />;

  const onSubmit = (e: FormEvent) => { e.preventDefault(); void run(code); };
  const reset = () => { setLookup(null); setCode(''); inputRef.current?.focus(); };
  const error = emptyError ? t.emptyCode
    : lookup?.kind === 'not_found' ? t.notFound
    : lookup?.kind === 'rate_limited' ? t.rateLimited
    : lookup?.kind === 'unavailable' ? t.unavailable : '';
  const title = config.can_receive_complaints ? config.form_title : config.company_name;

  return (
    <ChannelPage primary={config.primary_color} secondary={config.secondary_color} lang={lang}
      title={`${t.pageTitle} | ${config.company_name}`} width="max-w-xl">
      <LangToggle lang={lang} onChange={setLang} disabled={checking} />
      <ChannelHeader title={title} company={config.company_name} logoUrl={config.logo_url} />

      <Pane title={t.pageTitle} titleId={ids.title}>
        <form onSubmit={onSubmit} noValidate>
          <p className="text-[15px] leading-relaxed text-neutral-700">{t.intro}</p>
          <div className="mt-4 grid gap-1.5">
            <label htmlFor={ids.input} className="text-sm font-medium text-neutral-800">{t.codeLabel}</label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input ref={inputRef} id={ids.input} name="tracking_code" value={code}
                // Al editar, lo de antes ya no corresponde al código escrito.
                onChange={(e) => { setCode(e.target.value); setEmptyError(false); setLookup(null); }}
                placeholder={t.codePh} autoComplete="off" autoCapitalize="characters" spellCheck={false}
                aria-invalid={emptyError || lookup?.kind === 'not_found'} aria-describedby={error ? ids.error : undefined}
                className={`min-h-12 w-full min-w-0 flex-1 border bg-white px-3.5 font-mono text-base text-neutral-900 uppercase outline-none transition-colors placeholder:font-sans placeholder:normal-case placeholder:text-neutral-500 focus:ring-1 ${
                  emptyError || lookup?.kind === 'not_found'
                    ? 'border-red-600 focus:border-red-600 focus:ring-red-600'
                    : 'border-neutral-300 hover:border-neutral-400 focus:border-(--p-ui) focus:ring-(--p-ui)'
                }`} />
              <button type="submit" disabled={checking}
                className={`inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 bg-(--p) px-6 text-base font-semibold text-(--on-p) transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}>
                {checking && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />}
                {checking ? t.checking : t.check}
              </button>
            </div>
            {error && (
              <p id={ids.error} role="alert" className="mt-1 flex gap-2 text-sm text-red-700">
                <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />{error}
              </p>
            )}
            {/* El resultado aparece en otra caja, más abajo: esto lo anuncia a
                un lector de pantalla. Va aquí dentro y no envolviendo la caja
                porque un envoltorio vacío añadía un hueco de más a la rejilla. */}
            <p aria-live="polite" className="sr-only">
              {lookup?.kind === 'found' ? `${lookup.data.folio}: ${statusLabel(lookup.data, t)}` : ''}
            </p>
          </div>
        </form>
      </Pane>

      {lookup?.kind === 'found' && <Result data={lookup.data} lang={lang} />}

      {/* Enlaces de 44 px de alto: se pulsan con el pulgar. */}
      <section className="flex flex-wrap gap-x-6 border border-neutral-200 bg-white px-5 py-1 text-sm font-medium text-neutral-800 sm:px-6">
        {lookup?.kind === 'found' && (
          <button type="button" onClick={reset} className={`inline-flex min-h-11 cursor-pointer items-center underline decoration-(--p-ui) decoration-2 underline-offset-4 ${FOCUS_RING}`}>{t.another}</button>
        )}
        <Link to={`/canal/${encodeURIComponent(slug!)}`} state={{ lang }} className={`inline-flex min-h-11 items-center underline decoration-(--p-ui) decoration-2 underline-offset-4 ${FOCUS_RING}`}>{t.newReport}</Link>
      </section>

      <ChannelFooter company={config.company_name} lang={lang} />
    </ChannelPage>
  );
}
