// src/components/landing/Pricing.tsx
// ═══════════════════════════════════════════════════════════════════════════
// PRECIOS · todo sale de GET /subscription/packages
//
// No se escribe aquí ni un precio, ni un límite, ni el ahorro anual: lo que
// incluye cada tarjeta se arma con los campos del plan, y el «2 meses
// gratis» se calcula comparando el anual con doce mensualidades. Si el
// catálogo cambia en la base, esta sección cambia sola.
//
// Si la API no contesta, la sección NO se queda muda y NO inventa cifras:
// ofrece el correo de contacto. Un precio equivocado en la portada es peor
// que ninguno.
//
// Antes de la migración del catálogo el endpoint manda los planes viejos,
// sin los campos nuevos: las tarjetas enseñan solo lo que sí llega (precio y
// usuarios). Ver `normalize()` en packages.api.ts.
//
// La misma sección es el arranque de la página /precios (`page`): ahí el
// título es el h1 y el complemento va en su propia sección, más abajo.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { isFree, isQuoted, monthsText, planName, sortPlans, yearlyFreeMonths, type Catalog, type Package } from '../../api/packages.api';
import { openDemo, prefersReducedMotion } from './motion';
import RevealText from './RevealText';
import { mxn, num, retentionText, saveLabelFor } from './format';
import { CheckIcon, Icon3D, Segmented, Wrap } from './ui';
import { SIGNUP_URL } from '../shared/links';


export type Period = 'monthly' | 'yearly';

/** Frases de posicionamiento por plan. No son funciones: lo que incluye sale del endpoint. */
const PITCH: Record<string, string> = {
  free: 'Para cumplir desde hoy, sin costo.',
  standard: 'Para la mayoría de las organizaciones.',
  professional: 'Para equipos con más volumen de casos.',
  enterprise: 'A la medida, con la asesoría legal incluida.',
};

/**
 * Lo que incluye el plan, leído de sus campos. Un campo que no llega (backend
 * anterior) no se enseña; NULL significa «a la medida» o «sin tope».
 */
function features(p: Package): [boolean, string][] {
  const out: [boolean, string][] = [];
  if (p.max_users === null) out.push([true, 'Usuarios a la medida']);
  else if (p.max_users != null) {
    let users = `${num(p.max_users)} usuarios`;
    const extra = p.extra_user_price_mxn != null ? mxn(p.extra_user_price_mxn) : null;
    if (extra && p.max_extra_users === null) users += `, más los que necesite a ${extra} c/u`;
    else if (extra && p.max_extra_users) users += `, hasta ${p.max_extra_users} más a ${extra} c/u`;
    out.push([true, users]);
  }
  if (p.max_records_per_month !== undefined) {
    out.push([true, p.max_records_per_month === null ? 'Registros a la medida' : `${num(p.max_records_per_month)} registros al mes`]);
  }
  if (p.retention_months !== undefined) {
    const r = p.retention_months;
    out.push([true, r === null ? 'Historial a la medida' : `${retentionText(r)} de historial`]);
  }
  const flags: [keyof Package, string][] = [
    ['can_export', 'Exportación PDF y CSV'],
    ['email_notifications', 'Aviso por correo de cada registro'],
    ['monthly_summary', 'Resumen mensual'],
    ['document_library', 'Biblioteca documental'],
  ];
  for (const [k, label] of flags) if (p[k] !== undefined) out.push([Boolean(p[k]), label]);
  // En el catálogo nuevo `has_legal_advisory` es «el plan ya la incluye».
  if (p.kind && p.has_legal_advisory) out.push([true, 'Asesoría legal incluida']);
  return out;
}

/** El precio cuenta desde el valor anterior al cambiar de periodo. */
function Price({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    from.current = value;
    if (start === value || prefersReducedMotion()) {
      const t = setTimeout(() => setShown(value), 0);
      return () => clearTimeout(t);
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 520);
      setShown(Math.round(start + (value - start) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className="mt-[18px] font-display text-[44px] leading-none font-semibold tracking-[-.05em] text-neutral-950 tabular-nums">{mxn(shown)}</span>;
}

function PlanCard({ p, period, featured, heading: H = 'h3' }: { p: Package; period: Period; featured: boolean; heading?: 'h2' | 'h3' }) {
  const quoted = isQuoted(p), free = isFree(p);
  const yearly = period === 'yearly' && p.yearly_price_mxn != null;
  const price = free ? 0 : yearly ? p.yearly_price_mxn! : p.monthly_price_mxn!;
  const name = planName(p.tier_name) || p.name || '';
  const btn = 'mt-[18px] inline-flex h-[42px] cursor-pointer items-center justify-center rounded-md px-[18px] text-[15px] font-medium transition-colors';

  return (
    <div className={`flex min-w-0 flex-col rounded-2xl border bg-white p-[30px] ${featured ? 'border-brand-blue ring-1 ring-brand-blue' : 'border-neutral-200'}`}>
      <H className="font-display text-xl font-semibold text-neutral-950">{name}</H>
      <span className="min-h-11 text-[14.5px] text-neutral-700">{PITCH[p.tier_name] ?? p.description ?? ''}</span>
      {quoted ? (
        <>
          <span className="mt-[18px] font-display text-[34px] leading-[1.3] font-semibold tracking-[-.04em] text-neutral-950">A cotizar</span>
          <span className="text-sm text-neutral-500">según su organización</span>
        </>
      ) : (
        <>
          <Price value={price} />
          <span className="text-sm text-neutral-500">{free ? 'para siempre' : `MXN al ${yearly ? 'año' : 'mes'}`}</span>
        </>
      )}
      <ul className="mt-[18px] grid flex-1 content-start gap-[9px] border-t border-neutral-200 pt-3.5 text-sm text-neutral-700">
        {/* Lo que no incluye va en neutral-500 (4.7:1) y no en 400 (2.6:1), que con poca vista no se leía. */}
        {features(p).map(([ok, label]) => (
          <li key={label} className={`grid grid-cols-[16px_minmax(0,1fr)] gap-2 leading-snug ${ok ? '' : 'text-neutral-500'}`}>
            {ok ? <CheckIcon className="mt-px h-4 w-4 text-brand-blue" /> : <span className="text-center" aria-hidden="true">—</span>}
            <span>{ok ? label : <><span className="sr-only">No incluye: </span>{label}</>}</span>
          </li>
        ))}
      </ul>
      {quoted ? (
        <button type="button" onClick={openDemo} className={`${btn} bg-brand-blue text-white hover:bg-brand-blue/90`}>Agendar una demo</button>
      ) : free ? (
        <a href={SIGNUP_URL} className={`${btn} bg-brand-blue text-white hover:bg-brand-blue/90`}>Empezar gratis</a>
      ) : (
        <a href={SIGNUP_URL} className={`${btn} border border-neutral-300 text-neutral-900 hover:border-brand-blue hover:text-brand-blue`}>
          {p.tier_name === 'professional' ? 'Probar 14 días gratis' : `Elegir ${name}`}
        </a>
      )}
    </div>
  );
}

/**
 * Un complemento: se suma al plan, nunca se contrata solo. Navy para la
 * asesoría; `light` (blanco) para lo que no necesita llamar la atención.
 */
export function AddonCard({ icon, title, price, unit = 'MXN al mes', note, light = false, action, children }: {
  icon: string;
  title: string;
  price: number;
  unit?: string;
  /** La letra pequeña: lo que NO incluye. */
  note?: ReactNode;
  light?: boolean;
  /** Un enlace bajo el precio. */
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`grid items-center gap-3.5 rounded-2xl p-6 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-7 sm:p-8 ${light ? 'border border-neutral-200 bg-white text-neutral-950' : 'bg-brand-blue text-white'}`}>
      <Icon3D name={icon} className="h-16 w-16 sm:h-[84px] sm:w-[84px]" />
      <div>
        <h3 className="font-display text-2xl font-semibold tracking-[-.03em]">{title}</h3>
        <p className={`mt-1.5 max-w-[60ch] text-[15.5px] ${light ? 'text-neutral-700' : 'text-white/85'}`}>{children}</p>
        {note && <p className={`mt-1.5 text-sm ${light ? 'text-neutral-500' : 'text-white/60'}`}>{note}</p>}
      </div>
      <div className="sm:text-right">
        <b className="block font-display text-[40px] leading-none font-semibold tracking-[-.05em] tabular-nums">+{mxn(price)}</b>
        <span className={`text-sm ${light ? 'text-neutral-500' : 'text-white/70'}`}>{unit}</span>
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}

/** La asesoría legal, igual en la landing, en Producto y en Precios. */
export function LegalAddonCard({ addon, action }: { addon: Package; action?: ReactNode }) {
  return (
    <AddonCard icon="balance-scale" title="Asesoría legal" price={addon.monthly_price_mxn!} action={action}
      note="No incluye representación: conciliación, juicio ni comparecencias.">
      Se suma a cualquier plan, incluso al Gratis. Cada mes, una respuesta escrita de un abogado sobre el caso que usted elija. En Enterprise ya viene incluida.
    </AddonCard>
  );
}

const IN_ALL_PLANS = ['Formulario con su marca, logo y QR', 'Reportes anónimos con código', 'Panel con gráficas', 'Campana de avisos'];

export default function Pricing({ catalog, failed, page = false, period: periodProp, onPeriod }: {
  catalog: Catalog | null;
  failed: boolean;
  /** Arranque de la página /precios: h1, sin complemento y sin el enlace a la comparación. */
  page?: boolean;
  /** Controlado desde fuera cuando otra parte de la página (la comparación) depende del periodo. */
  period?: Period;
  onPeriod?: (p: Period) => void;
}) {
  const [ownPeriod, setOwnPeriod] = useState<Period>('monthly');
  const period = periodProp ?? ownPeriod;
  const setPeriod = onPeriod ?? setOwnPeriod;

  const plans = sortPlans(catalog?.plans ?? []);
  const addon = catalog?.legalAddon ?? null;
  const hasFree = plans.some(isFree);

  // El ahorro anual, calculado: doce mensualidades contra el precio anual.
  const paid = plans.filter((p) => (p.monthly_price_mxn ?? 0) > 0 && p.yearly_price_mxn != null);
  const freeMonths = yearlyFreeMonths(plans);
  const saveLabel = saveLabelFor(plans);
  const trial = plans.some((p) => p.tier_name === 'professional');

  return (
    <section id="precios" className={page ? 'bg-linear-to-b from-brand-blue/4 to-white to-70% pt-16 pb-14 sm:pb-[72px]' : 'bg-neutral-50 py-20 sm:py-[120px]'}>
      <Wrap className={page ? 'pt-14 sm:pt-20' : ''}>
        <div className={`mb-10 grid gap-[18px] sm:mb-14 ${page ? 'max-w-[880px]' : 'max-w-[820px]'}`}>
          {/* `key`: el título cambia cuando llega el catálogo, y SplitText ya lo
              había partido con el texto viejo. Sin volver a montarlo, el lector
              de pantalla leía el título anterior y, al girar el teléfono, volvía
              a salir en pantalla. */}
          <RevealText key={hasFree ? 'free' : 'paid'} as={page ? 'h1' : 'h2'} onLoad={page}
            className={`font-display font-semibold text-neutral-950 ${page ? 'text-[clamp(40px,5.4vw,76px)] leading-[.98] tracking-[-.055em] text-balance' : 'text-[clamp(34px,5vw,68px)] leading-[1.02] tracking-[-.05em]'}`}>
            {hasFree ? 'Empiece gratis. Crezca cuando lo necesite.' : 'Precios claros, sin sorpresas.'}
          </RevealText>
          {catalog && (
            <p className="max-w-[62ch] text-[17px] leading-relaxed text-neutral-700 sm:text-lg">
              {saveLabel ? `Pague mes a mes, o al año y ahórrese ${monthsText(freeMonths)}.` : paid.length ? 'Pague mes a mes o al año.' : ''}
              {trial && ' Profesional se puede probar 14 días gratis.'}
            </p>
          )}
        </div>

        {failed ? (
          <div className="rounded-2xl border border-neutral-200 bg-white p-8">
            <p className="text-lg text-neutral-950">No pudimos cargar los planes en este momento.</p>
            <p className="mt-2 text-neutral-700">
              Escríbanos a <a href="mailto:contacto@talmatech.com" className="font-medium text-brand-blue underline underline-offset-3">contacto@talmatech.com</a> y le enviamos los precios, o{' '}
              <button type="button" onClick={openDemo} className="cursor-pointer font-medium text-brand-blue underline underline-offset-3">agende una demo</button>.
            </p>
          </div>
        ) : !catalog ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true" aria-label="Cargando planes">
            {[0, 1, 2, 3].map((i) => <div key={i} className="h-[440px] animate-pulse rounded-2xl bg-neutral-100 motion-reduce:animate-none" />)}
          </div>
        ) : (
          <>
            {paid.length > 0 && (
              <div className="mb-7">
                <Segmented label="Periodo de pago" value={period} onChange={setPeriod} options={[
                  { value: 'monthly', label: 'Mensual' },
                  { value: 'yearly', label: <>Anual{saveLabel && <span className={`ml-1.5 text-xs transition-colors ${period === 'yearly' ? 'text-green-300' : 'text-green-700'}`}>{saveLabel}</span>}</> },
                ]} />
              </div>
            )}
            <div className={`grid gap-4 sm:grid-cols-2 ${plans.length >= 4 ? 'xl:grid-cols-4' : 'lg:grid-cols-3'}`}>
              {plans.map((p) => <PlanCard key={p.id ?? p.tier_name} p={p} period={period} featured={p.tier_name === 'standard'} heading={page ? 'h2' : 'h3'} />)}
            </div>

            {!page && addon && addon.monthly_price_mxn != null && <div className="mt-4"><LegalAddonCard addon={addon} /></div>}

            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-[14.5px] text-neutral-700">
              <li className="font-medium text-neutral-950">En todos los planes:</li>
              {IN_ALL_PLANS.map((i) => (
                <li key={i} className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-brand-blue" />{i}</li>
              ))}
            </ul>

            {!page && (
              <p className="mt-6 text-[15px] text-neutral-700">
                <Link to="/precios" className="font-medium text-brand-blue underline underline-offset-3">Ver la comparación completa de los planes</Link>
              </p>
            )}
          </>
        )}
      </Wrap>
    </section>
  );
}
