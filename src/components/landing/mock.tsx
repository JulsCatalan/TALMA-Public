// src/components/landing/mock.tsx
// ═══════════════════════════════════════════════════════════════════════════
// LAS PIEZAS DEL PANEL Y DEL FORMULARIO, PARA ENSEÑARLAS FUERA DEL PRODUCTO
//
// Nacieron dentro de «Cómo funciona». Las páginas nuevas (Producto, Escuelas,
// Empresas) enseñan las mismas pantallas, así que viven aquí y las dos partes
// las importan. Si se copiaran, la primera vez que cambie el panel real una
// de las dos copias se quedaría atrás.
//
// Copian el panel real de Cliente: Inter, esquinas rectas, neutral-100 de
// fondo. Los colores de las pastillas salen de `theme/semantics.ts`.
//
// El verde del formulario NO es de TALMA: es el color que eligió un colegio
// de ejemplo. En el formulario real ese color lo pone cada cliente. Desde el
// 24-nov-2026 el teléfono calcula sus colores con `channelVars()`, la MISMA
// función que el formulario real: el texto sobre el verde, el tinte de lo
// elegido y el color de las líneas salen igual en los dos sitios.
// ═══════════════════════════════════════════════════════════════════════════
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, Copy, EyeOff, FileText, KeyRound, Lightbulb, Megaphone, MessageSquare, Paperclip, Shield } from 'lucide-react';
import { channelVars } from '../channel/theme';
import { PRIORITY, RECORD_TYPE, STATUS, type PriorityKey, type RecordTypeKey, type StatusKey } from '../../theme/semantics';
import { Tag } from './ui';

export const CLIENT_COLOR = '#1E5631';  // color elegido por el colegio de ejemplo
export const CLIENT_BG = '#EEF3EF';
const CLIENT_VARS = channelVars(CLIENT_COLOR);

/** Lo que enseña la confirmación de ejemplo, y la fila del mismo caso en Registros. */
export const SAMPLE_CODE = 'H7QK-2M9X-TR4C-8WZB';

export const ease = 'transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none';

/* ── Lienzo fijo escalado al ancho ──────────────────────────────────────── */

/**
 * La maqueta se diseña a un ancho fijo y se ESCALA para caber, igual que el
 * panel del hero. Así se ve idéntica en todas las pantallas en lugar de
 * reacomodarse a su manera en cada una. Por debajo de `compactBelow` cambia
 * a su versión compacta, que se diseña a `compactWidth`.
 */
export function Fit({ width, compactWidth, compactBelow = 0, center = false, children }: {
  width: number;
  compactWidth?: number;
  compactBelow?: number;
  center?: boolean;
  children: (compact: boolean) => ReactNode;
}) {
  const slot = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, height: 0, compact: false });

  useLayoutEffect(() => {
    const s = slot.current, d = inner.current;
    if (!s || !d) return;
    const measure = () => {
      const w = s.clientWidth;
      if (!w) return;
      const compact = w < compactBelow;
      const designW = compact && compactWidth ? compactWidth : width;
      setFit({ scale: Math.min(1, w / designW), height: d.offsetHeight, compact });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(s);
    ro.observe(d);
    return () => ro.disconnect();
  }, [width, compactWidth, compactBelow]);

  const { scale, height, compact } = fit;
  const designW = compact && compactWidth ? compactWidth : width;
  return (
    <div ref={slot} className="relative w-full" style={{ height: height * scale }} aria-hidden="true">
      <div ref={inner} className={`absolute top-0 ${center ? 'left-1/2 origin-top' : 'left-0 origin-top-left'}`}
        style={{ width: designW, transform: `${center ? 'translateX(-50%) ' : ''}scale(${scale})` }}>
        {children(compact)}
      </div>
    </div>
  );
}

/* ── El teléfono y el formulario público ────────────────────────────────── */

/** El marco del teléfono, sin posición: quien lo usa decide dónde va. */
export function PhoneFrame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`h-[472px] w-[236px] rounded-[38px] bg-neutral-950 p-[9px] shadow-[0_30px_60px_-20px_rgba(0,0,0,.5)] ${className}`}>
      <div className="relative h-full w-full overflow-hidden rounded-[30px]" style={{ background: CLIENT_BG, ...CLIENT_VARS }}>
        <span className="absolute top-[9px] left-1/2 z-10 h-[19px] w-16 -translate-x-1/2 rounded-[10px] bg-neutral-950" />
        {children}
      </div>
    </div>
  );
}

/** El formulario quieto dentro del teléfono, en el momento `t` de la escena. */
export function PhoneForm({ t, sample }: { t: number; sample?: FormSample }) {
  return (
    <div className="absolute inset-0 overflow-hidden pt-9">
      <div className="grid gap-1.5 px-[9px] pb-3"><ReportFormBody t={t} sample={sample} /></div>
    </div>
  );
}

/** El teléfono en el escenario de «Cómo funciona». */
export function Phone({ children, compact, className = '' }: { children: ReactNode; compact: boolean; className?: string }) {
  return <PhoneFrame className={`absolute top-1 ${compact ? 'left-1/2 -translate-x-1/2' : 'left-[30px]'} ${className}`}>{children}</PhoneFrame>;
}

/** Lo que acaba de pasar, en una etiqueta bajo la tarjeta del panel. */
export function Note({ show = true, children, className = '' }: { show?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-2 bg-white px-3 py-2 text-[15px] font-medium whitespace-nowrap text-neutral-950 shadow-[0_12px_30px_-10px_rgba(0,0,0,.5)] ${ease} ${show ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'} ${className}`}>
      <span className="h-[7px] w-[7px] rounded-full bg-green-500" />{children}
    </div>
  );
}

/** Una caja del formulario (`Pane` en el real): encabezado con el número del paso. */
export function FormCard({ n, title, children }: { n?: number; title?: string; children: ReactNode }) {
  return (
    <div className="border border-neutral-200 bg-white">
      {title && (
        <div className="flex items-center gap-1.5 border-b border-neutral-100 px-[9px] py-1.5">
          <span className="grid h-[13px] w-[13px] shrink-0 place-items-center bg-(--p) text-[7.5px] font-semibold text-(--on-p)">{n}</span>
          <b className="text-[9px] font-semibold text-neutral-900">{title}</b>
        </div>
      )}
      <div className={title ? 'grid gap-1.5 px-[9px] py-2' : ''}>{children}</div>
    </div>
  );
}

export function FormField({ label, value, tall = false, gone = false }: { label: string; value: string; tall?: boolean; gone?: boolean }) {
  return (
    <div className={`grid gap-[3px] overflow-hidden ${ease} ${gone ? 'max-h-0 opacity-0' : tall ? 'max-h-[70px]' : 'max-h-10'}`}>
      <small className="text-[8px] font-medium text-neutral-800">{label} <em className="text-red-600 not-italic">*</em></small>
      <div className={`border border-neutral-300 bg-white px-[7px] py-[5px] text-[8.5px] text-neutral-900 ${tall ? 'min-h-[42px] leading-snug' : ''}`}>{value}</div>
    </div>
  );
}

/** ES | EN, como en el formulario: con su propio blanco, porque va sobre el fondo del cliente. */
export function FormLang() {
  return (
    <div className="flex justify-end">
      <div className="inline-flex border border-neutral-300 bg-white text-[8px] font-semibold">
        <span className="bg-neutral-100 px-2 py-[3px] text-neutral-900 shadow-[inset_0_-1.5px_0_var(--p-ui)]">ES</span>
        <span className="border-l border-neutral-300 px-2 py-[3px] text-neutral-500">EN</span>
      </div>
    </div>
  );
}

/** Lo que alguien escribe en el formulario de ejemplo. Cambia según el giro de la página. */
export type FormSample = {
  org: string;
  pick: RecordTypeKey;
  relation: string;
  name: string;
  email: string;
  title: string;
  description: string;
  file: string;
  size: string;
};

/** El del colegio: lo usan la landing y Producto. */
const SCHOOL_FORM: FormSample = {
  org: 'Colegio Arboleda', pick: 'complaint', relation: 'Familia', name: 'Mariana López', email: 'mariana@correo.com',
  title: 'Acoso en el recreo', description: 'Dos alumnos de 5.º molestan a una compañera todos los días en el recreo.',
  file: 'recreo.jpg', size: '2.1 MB',
};

/**
 * El formulario público de ejemplo, copiado de PublicComplaintForm. Si cambia
 * un texto allá, cambia aquí (el 24-nov-2026 los dos pasaron a «usted»).
 * `t` es el tiempo de la escena: 1 eligió el tipo, 2 marcó «anónimo», 3 los
 * campos de identidad salieron, 4 el aviso de anónimo, 6 el botón se pulsa.
 */
export function ReportFormBody({ t, sample = SCHOOL_FORM }: { t: number; sample?: FormSample }) {
  const types = [
    { key: 'complaint' as const, icon: FileText, ...RECORD_TYPE.complaint, desc: 'Reporte un incidente, irregularidad o conducta indebida.' },
    { key: 'grievance' as const, icon: MessageSquare, ...RECORD_TYPE.grievance, desc: 'Exprese una inconformidad sobre un servicio o trato recibido.' },
    { key: 'suggestion' as const, icon: Lightbulb, ...RECORD_TYPE.suggestion, desc: 'Comparta ideas o propuestas para mejorar procesos.' },
  ].map((x) => ({ ...x, pick: x.key === sample.pick }));
  // Los tres tipos son femeninos: «Detalles de la Queja», «Enviar Sugerencia».
  const label = RECORD_TYPE[sample.pick].label;
  return (
    <>
      <FormLang />
      <div className="border border-neutral-200 bg-white shadow-[inset_0_2px_0_var(--p)]">
        <div className="flex items-center gap-2 px-[9px] pt-[11px] pb-[9px]">
          <span className="grid h-7 w-7 shrink-0 place-items-center bg-(--p) text-(--on-p)"><Megaphone className="h-[13px] w-[13px]" /></span>
          <div><b className="block text-[10.5px] leading-tight font-semibold text-neutral-900">Buzón {sample.org}</b><small className="block text-[8px] text-neutral-500">{sample.org}</small></div>
        </div>
        <div className="flex items-center gap-[5px] border-t border-neutral-100 bg-neutral-50 px-[9px] py-[5px] text-[7.5px] font-medium text-neutral-800">
          <KeyRound className="h-2.5 w-2.5 shrink-0 text-neutral-500" />
          <span>¿Ya envió un reporte? <u className="decoration-(--p-ui) underline-offset-2">Consulte su caso</u></span>
        </div>
      </div>
      <FormCard n={1} title="¿Qué desea enviar?">
        {types.map(({ icon: I, label, desc, pick }) => {
          const on = pick && t >= 1;
          return (
            <div key={label} className={`relative flex gap-[7px] border px-[7px] py-1.5 ${ease} ${on ? 'border-(--p-ui) bg-(--p-tint)' : 'border-neutral-200'}`}>
              <i className={`absolute inset-x-0 top-0 h-0.5 bg-(--p) ${ease} ${on ? 'opacity-100' : 'opacity-0'}`} />
              <span className={`grid h-[18px] w-[18px] shrink-0 place-items-center ${ease} ${on ? 'bg-(--p) text-(--on-p)' : 'bg-neutral-100 text-neutral-500'}`}><I className="h-2.5 w-2.5" /></span>
              <div>
                <b className="block text-[9px] font-semibold text-neutral-900">{label}</b>
                <small className="mt-px block text-[7.5px] leading-snug text-neutral-600">{desc}</small>
              </div>
            </div>
          );
        })}
      </FormCard>
      <FormCard n={2} title="Sus datos">
        <div className="flex items-start justify-between gap-2 border border-neutral-200 bg-neutral-50 px-[7px] py-1.5">
          <div><b className="block text-[9px] font-semibold text-neutral-900">Enviar de forma anónima</b><small className="block text-[7.5px] text-neutral-600">No se envían su nombre, su correo ni su teléfono.</small></div>
          {/* El interruptor: la única pieza redonda, como en el real. */}
          <i className={`relative mt-px h-[11px] w-5 shrink-0 rounded-full ${ease} ${t >= 2 ? 'bg-(--p-ui)' : 'bg-neutral-300'}`}>
            <i className={`absolute top-[1.5px] h-2 w-2 rounded-full bg-white ${ease} ${t >= 2 ? 'left-[10.5px]' : 'left-[1.5px]'}`} />
          </i>
        </div>
        <FormField label="Tipo de relación" value={sample.relation} gone={t >= 3} />
        <FormField label="Nombre completo" value={sample.name} gone={t >= 3} />
        <FormField label="Correo" value={sample.email} gone={t >= 3} />
        <p className={`flex items-center gap-[5px] overflow-hidden text-[8px] text-neutral-700 ${ease} ${t >= 4 ? 'max-h-8 opacity-100' : 'max-h-0 opacity-0'}`}>
          <EyeOff className="h-2.5 w-2.5 shrink-0 text-neutral-500" />Enviará este registro de forma completamente anónima.
        </p>
      </FormCard>
      <FormCard n={3} title={`Detalles de la ${label.toLowerCase()}`}>
        <FormField label="Título" value={sample.title} />
        <FormField label="Descripción" value={sample.description} tall />
      </FormCard>
      <FormCard n={4} title="Archivos adjuntos">
        <div className="flex items-center gap-[5px] border border-neutral-200 bg-neutral-50 px-[7px] py-[5px] text-[8.5px] text-neutral-800">
          <Paperclip className="h-2.5 w-2.5 shrink-0 text-neutral-500" /><span className="flex-1">{sample.file}</span><small className="text-[7.5px] text-neutral-500">{sample.size}</small>
        </div>
      </FormCard>
      <div className="border border-neutral-200 bg-white">
        <p className="flex gap-[5px] border-b border-neutral-100 px-[9px] py-[7px] text-[8px] leading-snug text-neutral-700">
          <KeyRound className="mt-px h-2.5 w-2.5 shrink-0 text-neutral-500" />
          Al enviar recibirá un código de seguimiento. Con él podrá consultar su caso cuando quiera, aunque lo envíe en anónimo.
        </p>
        <div className="px-[9px] py-[7px]">
          <span className={`block bg-(--p) py-[7px] text-center text-[9px] font-semibold text-(--on-p) ${ease} ${t >= 6 ? 'scale-95 opacity-85' : ''}`}>Enviar {label.toLowerCase()}</span>
        </div>
      </div>
    </>
  );
}

/**
 * La confirmación de ejemplo, copiada de la del formulario real. `t`: 1 sale
 * el folio, 2 el código.
 */
export function ConfirmationBody({ t }: { t: number }) {
  const show = (n: number) => `${ease} ${t >= n ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`;
  return (
    <div className="border border-neutral-200 bg-white shadow-[inset_0_2px_0_var(--p)]">
      <div className="px-[11px] pt-3 pb-2.5">
        <span className="grid h-[26px] w-[26px] place-items-center bg-(--p-tint2)"><CheckCircle2 className="h-[15px] w-[15px] text-(--p-ui)" /></span>
        <h5 className="mt-2 text-[13px] font-semibold tracking-tight text-neutral-900">Denuncia recibida</h5>
        <p className="mt-1 text-[8.5px] leading-snug text-neutral-700">Gracias por su denuncia. Llegó al equipo responsable de atenderla, que la revisará con confidencialidad.</p>
      </div>
      <div className={`border-t border-neutral-100 px-[11px] py-[7px] ${show(1)}`}>
        <small className="block text-[7.5px] text-neutral-500">Folio</small>
        <b className="mt-px block font-mono text-[10px] text-neutral-900">COL-2026-0043</b>
      </div>
      <div className={`border-y border-amber-200 bg-amber-50 px-[11px] py-[7px] ${show(2)}`}>
        <small className="block text-[7.5px] font-medium text-amber-800">Código de seguimiento</small>
        <div className="mt-0.5 flex items-center justify-between gap-1.5">
          <b className="font-mono text-[10px] text-amber-950">{SAMPLE_CODE}</b>
          <span className="flex items-center gap-[3px] border border-amber-300 bg-white px-[5px] py-[3px] text-[7.5px] font-medium text-amber-900"><Copy className="h-2 w-2" />Copiar</span>
        </div>
        <span className="mt-1 block text-[7.5px] leading-snug text-amber-800">Guárdelo: con él puede consultar su caso. Quien lo tenga puede ver el estado, así que no lo comparta.</span>
      </div>
      <div className={`px-[11px] py-2 ${show(2)}`}>
        <span className="flex items-center justify-center gap-1 border border-neutral-300 py-1.5 text-[8.5px] font-semibold text-neutral-900"><KeyRound className="h-2.5 w-2.5 text-neutral-500" />Consultar su caso</span>
      </div>
    </div>
  );
}

/* ── La lista de Registros ──────────────────────────────────────────────── */

export function ListRow({ folio, track, title, tags, prio, stripe, date, extra, compact = false, className = '' }: {
  folio: string; track: string; title: string; tags: ReactNode; prio: ReactNode; stripe: string; date: string; extra?: ReactNode;
  /** En la versión compacta no caben el folio ni la fecha. */
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-2.5 px-4 py-[11px] ${className}`}>
      <i className={`h-[30px] w-[3px] shrink-0 ${ease}`} style={{ background: stripe }} />
      {!compact && (
        <div className="w-28 shrink-0">
          <b className="block font-mono text-[10.5px] font-semibold text-brand-blue">{folio}</b>
          <small className="block truncate font-mono text-[8.5px] text-neutral-500">{track}</small>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <b className="block truncate text-xs font-medium">{title}</b>
        <div className="mt-[3px] flex items-center gap-1">{tags}{extra}</div>
      </div>
      <div className="flex w-11 shrink-0 justify-end">{prio}</div>
      {!compact && <div className="w-[38px] shrink-0 text-right text-[10.5px] text-neutral-600">{date}</div>}
    </div>
  );
}

export type SampleRecord = {
  folio: string;
  track: string;
  title: string;
  type: RecordTypeKey;
  status: StatusKey;
  prio: PriorityKey;
  anon?: boolean;
  date: string;
  /** Recién llegado: va resaltado, como en el panel. */
  fresh?: boolean;
};

/**
 * La lista de Registros, quieta, con casos de ejemplo. `inset` deja hueco a la
 * izquierda para que el teléfono se le monte encima sin tapar el contenido.
 */
export function RecordsCard({ count, tabs, rows, compact = false, inset = false }: {
  count: string;
  tabs: string[];
  rows: SampleRecord[];
  compact?: boolean;
  inset?: boolean;
}) {
  const pad = inset ? 'pl-[58px]' : '';
  return (
    <div className="border border-neutral-300 bg-white text-neutral-900 shadow-[0_30px_70px_-30px_rgba(0,45,86,.45)]">
      <div className={`flex items-center border-b border-neutral-100 px-4 py-[11px] text-[13.5px] font-semibold ${pad}`}>
        Registros<span className="ml-auto text-[11px] font-normal text-neutral-500">{count} · página 1</span>
      </div>
      <div className={`flex border-b border-neutral-100 px-4 py-2.5 ${pad}`}>
        {(compact ? tabs.slice(0, 3) : tabs).map((s, i) => (
          <span key={s} className={`-ml-px border px-2.5 py-[5px] text-[11px] first:ml-0 ${i ? 'border-neutral-200 text-neutral-700' : 'border-brand-blue bg-brand-blue text-white'}`}>{s}</span>
        ))}
      </div>
      {rows.map((r) => (
        <div key={r.folio} className={`border-b border-neutral-100 last:border-0 ${r.fresh ? 'bg-brand-blue/5' : ''}`}>
          <ListRow {...r} compact={compact} className={pad} stripe={PRIORITY[r.prio].hex}
            tags={<>
              <Tag tone={RECORD_TYPE[r.type]} size="xs" square /><Tag tone={STATUS[r.status]} size="xs" square />
              {r.anon && <span className="inline-flex items-center gap-[3px] text-[9px] text-neutral-500"><Shield className="h-[9px] w-[9px]" strokeWidth={2.2} />Anónimo</span>}
            </>}
            prio={<Tag tone={PRIORITY[r.prio]} size="xs" square />} />
        </div>
      ))}
    </div>
  );
}

/* ── El detalle de un caso ──────────────────────────────────────────────── */

export function DetailShell({ status, children, compact = false }: { status: ReactNode; children: ReactNode; compact?: boolean }) {
  return (
    <div className="border border-white/25 bg-neutral-100 text-neutral-900 shadow-[0_30px_70px_-24px_rgba(0,0,0,.55)]">
      <div className="flex items-end gap-4 border-b border-white/15 bg-brand-blue px-5 py-[18px] text-white">
        <div>
          <span className="mb-2 inline-block bg-white/15 px-[7px] py-0.5 text-[10px] font-semibold">Denuncia</span>
          <small className="block font-mono text-[10px] tracking-[.12em] text-white/70">COL-2026-0043 · {SAMPLE_CODE}</small>
          <h5 className="mt-1.5 text-[22px] font-semibold tracking-tight">Acoso en el recreo</h5>
        </div>
        <div className="ml-auto flex gap-1.5 whitespace-nowrap">
          {!compact && <Tag tone={PRIORITY.high} size="sm" square />}
          {status}
        </div>
      </div>
      <div className={`grid gap-2.5 p-3 ${compact ? 'grid-cols-1' : 'grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]'}`}>{children}</div>
    </div>
  );
}

export function SidePane({ title, rows }: { title: string; rows: [string, ReactNode, boolean?][] }) {
  return (
    <div className="border border-neutral-200 bg-white">
      <div className="border-b border-neutral-100 px-3.5 py-2 text-[12.5px] font-semibold">{title}</div>
      <dl className="grid gap-2 px-3.5 py-2.5">
        {rows.map(([k, v, mono]) => (
          <div key={k}>
            <dt className="text-[8.5px] tracking-[.08em] text-neutral-500 uppercase">{k}</dt>
            <dd className={mono ? 'font-mono text-[9.5px] break-all' : 'text-[11px]'}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * El comentario del equipo y la respuesta legal. `t` es el tiempo de la
 * escena: 1 aparece el comentario, 4 la respuesta legal.
 */
export function CaseThread({ t }: { t: number }) {
  return (
    <div className="border border-neutral-200 bg-white">
      <div className="border-b border-neutral-100 px-3.5 py-2 text-[12.5px] font-semibold">Comentarios y seguimiento</div>
      <div className="grid gap-2.5 px-3.5 py-2.5">
        <div className={`flex gap-2 text-[11px] leading-snug ${ease} ${t >= 1 ? 'translate-y-0 opacity-100' : 'translate-y-2.5 opacity-0'}`}>
          <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full bg-neutral-200 text-[9px] font-semibold text-neutral-700">CO</span>
          <div><b>Coordinación</b><small className="ml-1 text-[9.5px] text-neutral-400">hoy, 10:40</small>
            <p className="mt-0.5 text-neutral-700">Se entrevistó por separado a los grupos de 5.º. Se envía a revisión legal.</p></div>
        </div>
        <div className={`border border-orange-200 bg-orange-50 p-3 ${ease} ${t >= 4 ? 'translate-y-0 opacity-100' : 'translate-y-2.5 opacity-0'}`}>
          <div className="mb-1.5 flex items-center gap-2">
            <img src="/landing/icons/balance-scale.webp" alt="" className="h-[34px] w-[34px]" />
            <b className="text-xs">Respuesta legal de TALMA</b>
          </div>
          <ol className="grid list-decimal gap-[3px] pl-4 text-[10.5px] text-neutral-700">
            <li>Aplicar el protocolo de convivencia escolar.</li>
            <li>Informar a las familias por escrito.</li>
            <li>Seguimiento semanal durante un mes.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

/** «Información del sistema» del caso de ejemplo. */
export function CaseSystemPane() {
  return (
    <SidePane title="Información del sistema" rows={[
      ['Denunciante', <i key="a">Anónimo</i>], ['Folio', 'COL-2026-0043', true],
      ['Código de seguimiento', SAMPLE_CODE, true], ['Creado el', '18 nov 2026'],
    ]} />
  );
}
