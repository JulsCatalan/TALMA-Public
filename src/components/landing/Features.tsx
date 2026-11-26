// src/components/landing/Features.tsx
// Funciones. Tres llevan más peso porque son lo que más pregunta quien
// compra: los tipos de reporte, los estados y prioridades, y los roles.
//
// La tabla de roles copia los permisos REALES de Cliente
// (`src/middleware/auth.middleware.js`): owner, admin y standard. Si allá
// cambia un permiso, cambia aquí.
import { Fragment, type ReactNode } from 'react';
import { PRIORITY, RECORD_TYPE, STATUS } from '../../theme/semantics';
import type { Catalog, Package } from '../../api/packages.api';
import { sinceText } from './format';
import RevealText from './RevealText';
import { CheckIcon, Tag, Wrap } from './ui';

const TYPES = [
  { tone: RECORD_TYPE.complaint, text: 'Un incidente, una irregularidad o una conducta indebida.' },
  { tone: RECORD_TYPE.grievance, text: 'Una inconformidad con un servicio o un trato.' },
  { tone: RECORD_TYPE.suggestion, text: 'Una idea para mejorar.' },
];

const FLOW = [STATUS.new, STATUS.under_review, STATUS.awaiting_legal_response, STATUS.completed];

// [permiso, propietario, administrador, usuario estándar]
const ROLES: [string, boolean, boolean, boolean][] = [
  ['Ver y atender registros', true, true, true],
  ['Configurar el canal', true, true, false],
  ['Invitar al equipo', true, false, false],
  ['Manejar la suscripción', true, false, false],
];

const MORE: [string, string, (keyof Package)?][] = [
  ['Su marca en el formulario', 'Su logo y sus colores. Quien reporta ve su organización, no la nuestra.'],
  ['Adjuntos', 'Fotos, video y audio, revisados antes de guardarse.'],
  ['Panel con gráficas', 'Cuántos reportes llegan, de qué tipo y cuánto tardan en cerrarse.'],
  // A qué plan pertenece sale del catálogo (`sinceText`), no se escribe aquí.
  ['Exportación', 'Expedientes en PDF y datos en CSV.', 'can_export'],
  ['Dos idiomas', 'El formulario en español e inglés.'],
];

export function Big({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
      <h3 className="font-display text-2xl font-semibold tracking-[-.03em] text-neutral-950">{title}</h3>
      <p className="mb-[18px] text-[15.5px] text-neutral-700">{lead}</p>
      {children}
    </div>
  );
}

/** Los tres tipos con su pastilla. La usa también la página de Producto. */
export function TypeList() {
  return (
    <ul className="grid gap-2.5">
      {TYPES.map((t) => (
        <li key={t.tone.label} className="grid grid-cols-[84px_minmax(0,1fr)] items-start gap-2.5 border-t border-neutral-200 pt-2.5 text-sm text-neutral-700">
          <span className="justify-self-start"><Tag tone={t.tone} /></span>{t.text}
        </li>
      ))}
    </ul>
  );
}

/** Los permisos de cada rol. Un solo sitio, porque copia los de `auth.middleware.js` de Cliente. */
export function RolesTable() {
  return (
    <>
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="text-[11.5px] leading-tight text-neutral-500">
            <th className="pb-2 text-left font-medium"><span className="sr-only">Permiso</span></th>
            {['Propietario', 'Administrador', 'Usuario estándar'].map((r) => <th key={r} className="px-1 pb-2 align-bottom font-medium">{r}</th>)}
          </tr>
        </thead>
        <tbody>
          {ROLES.map(([perm, ...who]) => (
            <tr key={perm} className="border-t border-neutral-200">
              <td className="py-[9px] pr-1 text-neutral-700">{perm}</td>
              {who.map((ok, i) => (
                <td key={i} className="px-1 py-[9px] text-center">
                  {ok ? <CheckIcon className="inline h-4 w-4 text-brand-blue" /> : <span className="text-neutral-300">—</span>}
                  <span className="sr-only">{ok ? 'Sí' : 'No'}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2.5 text-[13px] text-neutral-500">Un propietario por cuenta.</p>
    </>
  );
}

/** Los cuatro estados en orden, con flechas. Sobre navy, las flechas van en blanco. */
export function StatusFlow({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {FLOW.map((s, i) => (
        <Fragment key={s.label}>
          {i > 0 && <svg viewBox="0 0 16 8" className={`h-2 w-4 ${dark ? 'text-white/50' : 'text-neutral-400'}`} aria-hidden="true"><path d="M0 4h13M10 1l3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>}
          <Tag tone={s} />
        </Fragment>
      ))}
    </div>
  );
}

export default function Features({ catalog }: { catalog: Catalog | null }) {
  return (
    <section id="soluciones" className="bg-neutral-50 py-20 sm:py-[120px]">
      <Wrap>
        <RevealText className="mb-10 max-w-[16ch] font-display text-[clamp(34px,5vw,68px)] leading-[1.02] font-semibold tracking-[-.05em] text-neutral-950 sm:mb-14">
          Todo lo necesario para atender, nada que estorbe.
        </RevealText>

        <div className="mb-4 grid gap-4 xl:grid-cols-3">
          <Big title="Tres tipos de reporte" lead="Cada uno con su color, para distinguirlos de un vistazo.">
            <TypeList />
          </Big>

          <Big title="Estados y prioridades" lead="Cada caso dice en qué va y qué tan urgente es.">
            <StatusFlow />
            <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-neutral-200 pt-3.5">
              {Object.values(PRIORITY).map((p) => <Tag key={p.label} tone={p} />)}
            </div>
          </Big>

          <Big title="Roles" lead="Cada quien ve y hace lo que le corresponde.">
            <RolesTable />
          </Big>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {MORE.map(([t, p, field]) => (
            <div key={t} className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-6">
              <h3 className="mb-2 font-display text-[16.5px] leading-snug font-semibold tracking-[-.02em] text-neutral-950">{t}</h3>
              <p className="text-[14.5px] text-neutral-700">{p}{field && sinceText(catalog, field)}</p>
            </div>
          ))}
        </div>
      </Wrap>
    </section>
  );
}
