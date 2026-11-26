// src/pages/PricingPage.tsx
// ═══════════════════════════════════════════════════════════════════════════
// PRECIOS · ronda 3 de la maqueta de páginas, aprobada por Juls el 22-nov-2026
//
// Igual que la sección de la landing: NI UN PRECIO NI UN LÍMITE escrito aquí.
// La rejilla es la misma pieza (`Pricing`), y la comparación se arma con los
// campos de cada plan. Si el catálogo cambia en la base, esta página cambia sola.
//
// Lo que NO entró de la maqueta, a propósito:
// · «…sube de plan»: los Términos dicen que el cambio se cobra desde el
//   periodo siguiente y el sistema cobra la diferencia en el acto
//   (`proration_behavior: 'always_invoice'`). Hasta que Juls y el abogado lo
//   decidan, la página no promete ninguna de las dos.
// · «…necesita factura»: Juls decidió (12-nov-2026) no mencionar el CFDI todavía.
// · «Si no contrata, sigue en Gratis» al terminar la prueba: era falso. La
//   prueba se convierte sola en suscripción el día 15, salvo que se cancele.
// ═══════════════════════════════════════════════════════════════════════════
import { useState, type ReactNode } from 'react';
import { isFree, isQuoted, monthsText, planName, sortPlans, yearlyFreeMonths, type Package } from '../api/packages.api';
import { Cell, Cells, H2, PageShell, Section, SectionHead } from '../components/landing/blocks';
import { FaqList } from '../components/landing/Faq';
import { mxn, num, retentionText } from '../components/landing/format';
import Pricing, { AddonCard, LegalAddonCard, type Period } from '../components/landing/Pricing';
import RevealText from '../components/landing/RevealText';
import { CheckIcon, Segmented } from '../components/landing/ui';
import { useCatalog } from '../components/landing/useCatalog';

const YES = <><CheckIcon className="inline h-4 w-4 text-brand-blue" /><span className="sr-only">Sí</span></>;
const NO = <><span className="text-neutral-300" aria-hidden="true">—</span><span className="sr-only">No</span></>;

type Row =
  | { group: string }
  | { label: string; cell: (p: Package) => ReactNode; field?: keyof Package };

/**
 * Cada fila de la comparación sale de un campo del plan. `field` es el campo
 * del que depende: si el backend no lo manda (el catálogo de hoy), la fila no
 * se enseña en lugar de llenarse de rayas que dirían «no incluye».
 */
function rows(period: Period, legal: Package | null): Row[] {
  const price = (p: Package) => (period === 'yearly' && p.yearly_price_mxn != null ? p.yearly_price_mxn : p.monthly_price_mxn);
  return [
    { label: 'Precio', cell: (p) => isQuoted(p) ? <b className="font-display text-xl font-semibold tracking-[-.03em] text-neutral-950">A cotizar</b> : (
      <>
        <b className="font-display text-xl font-semibold tracking-[-.03em] text-neutral-950 tabular-nums">{mxn(isFree(p) ? 0 : price(p)!)}</b>
        {/* neutral-600: sobre el tinte de la columna de Estándar, el 500 se quedaba en 4.4:1. */}
        <span className="block text-sm text-neutral-600">{isFree(p) ? 'para siempre' : `MXN al ${period === 'yearly' && p.yearly_price_mxn != null ? 'año' : 'mes'}`}</span>
      </>
    ) },
    // Va junto al precio: es parte de lo que se paga. Al final quedaba dentro
    // del grupo «Asesoría legal», y un lector de pantalla la anunciaba así.
    { label: 'Prueba gratis', cell: (p) => (p.tier_name === 'professional' ? '14 días' : NO) },
    { group: 'Uso' },
    { label: 'Usuarios incluidos', cell: (p) => (p.max_users === null ? 'A la medida' : num(p.max_users)) },
    {
      label: 'Usuarios extra', field: 'max_extra_users',
      cell: (p) => p.max_users === null ? 'A la medida'
        : p.max_extra_users === 0 ? NO
        : `${p.max_extra_users == null ? 'Los que necesite' : `Hasta ${num(p.max_extra_users)}`}${p.extra_user_price_mxn != null ? `, ${mxn(p.extra_user_price_mxn)} c/u` : ''}`,
    },
    { label: 'Registros al mes', field: 'max_records_per_month', cell: (p) => (p.max_records_per_month == null ? 'A la medida' : num(p.max_records_per_month)) },
    { label: 'Historial en línea', field: 'retention_months', cell: (p) => retentionText(p.retention_months ?? null) },
    { group: 'El canal' },
    // Los cuatro de «En todos los planes» de la rejilla, más los dos que el formulario ya hace en todos.
    { label: 'Formulario con su marca, logo y QR', cell: () => YES },
    { label: 'Reportes anónimos con código', cell: () => YES },
    { label: 'Adjuntos: fotos, video y audio', cell: () => YES },
    { label: 'Formulario en español e inglés', cell: () => YES },
    { group: 'El panel' },
    { label: 'Panel con gráficas', cell: () => YES },
    { label: 'Campana de avisos', cell: () => YES },
    { label: 'Aviso por correo de cada registro', field: 'email_notifications', cell: (p) => (p.email_notifications ? YES : NO) },
    { label: 'Resumen mensual por correo', field: 'monthly_summary', cell: (p) => (p.monthly_summary ? YES : NO) },
    { label: 'Exportación PDF y CSV', field: 'can_export', cell: (p) => (p.can_export ? YES : NO) },
    { label: 'Biblioteca documental', field: 'document_library', cell: (p) => (p.document_library ? YES : NO) },
    ...(legal?.monthly_price_mxn != null ? [
      { group: 'Asesoría legal' },
      { label: 'Respuesta escrita de un abogado, cada mes', field: 'kind' as const, cell: (p: Package) => (p.has_legal_advisory ? 'Incluida' : `Complemento, +${mxn(legal.monthly_price_mxn!)} al mes`) },
    ] : []),
  ];
}

/**
 * En escritorio, la tabla entera. En el celular no caben cuatro columnas: se
 * enseña un plan a la vez, con un interruptor arriba (empieza en Estándar,
 * que es el que se recomienda).
 */
function Comparison({ plans, period, legal }: { plans: Package[]; period: Period; legal: Package | null }) {
  const featured = Math.max(0, plans.findIndex((p) => p.tier_name === 'standard'));
  const [col, setCol] = useState(featured);
  const visible = rows(period, legal).filter((r) => !('field' in r) || !r.field || plans.some((p) => p[r.field!] !== undefined));
  // Un <tbody> por grupo («Uso», «El canal»…): así un lector de pantalla sabe a
  // qué grupo pertenece cada fila. Antes el encabezado decía `colgroup`, que
  // significa «estas columnas», justo lo contrario.
  const groups: { title: string | null; items: Exclude<Row, { group: string }>[] }[] = [];
  for (const r of visible) {
    if ('group' in r) groups.push({ title: r.group, items: [] });
    else if (groups.length) groups[groups.length - 1].items.push(r);
    else groups.push({ title: null, items: [r] });
  }
  const cellCls = (i: number) => `${i === col ? 'table-cell' : 'hidden'} md:table-cell ${i === featured ? 'bg-brand-blue/4' : ''}`;

  return (
    <>
      <div className="mb-4 md:hidden">
        <Segmented label="Plan que se muestra" full value={String(col)} onChange={(v) => setCol(Number(v))}
          options={plans.map((p, i) => ({ value: String(i), label: planName(p.tier_name) }))} />
      </div>
      {/* El mínimo de 780 px desde lg, no desde md: a 768 el contenedor mide 736 y
          la tabla se desplazaba de lado unos 40 px sin necesidad. */}
      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full border-collapse text-left text-[14.5px] lg:min-w-[780px]">
          <thead>
            <tr>
              <th className="px-3.5 py-5 md:px-[18px]"><span className="sr-only">Función</span></th>
              {plans.map((p, i) => (
                <th key={p.tier_name} scope="col"
                  className={`${cellCls(i)} px-3.5 py-5 align-bottom font-display text-lg font-semibold tracking-[-.02em] md:px-[18px] ${i === featured ? 'relative text-brand-blue before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-brand-blue' : 'text-neutral-950'}`}>
                  {planName(p.tier_name)}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.title ?? 'precio'}>
              {g.title && (
                <tr className="border-t border-neutral-200 bg-neutral-50">
                  <th scope="rowgroup" colSpan={plans.length + 1} className="px-3.5 py-2.5 text-[13px] font-medium text-neutral-500 md:px-[18px]">{g.title}</th>
                </tr>
              )}
              {g.items.map((r) => (
                <tr key={r.label} className="border-t border-neutral-200">
                  <th scope="row" className="w-[56%] px-3.5 py-3.5 align-top font-normal text-neutral-950 md:w-[30%] md:px-[18px]">{r.label}</th>
                  {plans.map((p, i) => <td key={p.tier_name} className={`${cellCls(i)} px-3.5 py-3.5 align-top text-neutral-700 md:px-[18px]`}>{r.cell(p)}</td>)}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="mt-4 text-[13px] text-neutral-500">Precios en pesos mexicanos.</p>
    </>
  );
}

/** «En Estándar, hasta 3 más; en Profesional, los que necesite.» Leído de los planes, no escrito. */
function extraUsersText(plans: Package[]): { where: string; notIn: string } {
  const can = plans.filter((p) => p.max_users !== null && p.max_extra_users !== undefined && p.max_extra_users !== 0);
  const where = can.map((p, i) => `${i ? 'en' : 'En'} ${planName(p.tier_name)}, ${p.max_extra_users == null ? 'los que necesite' : `hasta ${num(p.max_extra_users)} más`}`).join('; ');
  const not = plans.filter((p) => p.max_extra_users === 0).map((p) => planName(p.tier_name));
  return { where: where ? `${where}.` : '', notIn: not.length ? `No disponible en el plan ${not.join(' ni en el ')}.` : '' };
}

export default function PricingPage() {
  const { catalog, failed } = useCatalog();
  const [period, setPeriod] = useState<Period>('monthly');
  const plans = sortPlans(catalog?.plans ?? []);
  const legal = catalog?.legalAddon ?? null;
  const extra = catalog?.extraUserAddon ?? null;
  const hasFree = plans.some(isFree);
  const trial = plans.some((p) => p.tier_name === 'professional');
  const enterprise = plans.find((p) => p.tier_name === 'enterprise');
  const saved = yearlyFreeMonths(plans);
  // El catálogo de hoy no trae los campos nuevos: sin ellos la comparación diría muy poco.
  const newCatalog = plans.some((p) => p.kind);

  const extraPrice = extra?.monthly_price_mxn ?? plans.find((p) => p.extra_user_price_mxn != null)?.extra_user_price_mxn ?? null;
  const extraText = extraUsersText(plans);

  const faq: [string, string][] = [
    ['¿Hay contrato o permanencia?', 'No. Paga mes a mes o al año, y cancela cuando quiera.'],
    ['¿Cómo puedo pagar?', 'Con tarjeta, a través de Stripe. Si prefiere pagar por transferencia, escríbanos a contacto@talmatech.com.'],
    ...(saved ? [['¿Cuánto me ahorro con el anual?', `${monthsText(saved).replace(/^./, (c) => c.toUpperCase())} al año, comparado con pagar mes a mes.`] as [string, string]] : []),
    ...(enterprise ? [['¿Qué es Enterprise?', `Un plan a la medida para organizaciones grandes: usuarios, registros e historial según su tamaño${enterprise.has_legal_advisory ? ', con la asesoría legal incluida' : ''}. El precio se cotiza.`] as [string, string]] : []),
    // Términos, cláusula de cancelación: efecto al terminar el periodo, sin reembolso de la parte no usada.
    ['¿Si cancelo me devuelven lo que no usé?', 'No hay reembolso por la parte del periodo que no use, pero el servicio sigue activo hasta el final de ese periodo.'],
    ...(legal ? [['¿La asesoría incluye que un abogado nos represente?', 'No. Es una respuesta escrita al mes sobre el caso que usted elija. No incluye conciliación, juicio ni comparecencias.'] as [string, string]] : []),
  ];

  return (
    <PageShell title="Precios">
      <Pricing page catalog={catalog} failed={failed} period={period} onPeriod={setPeriod} />

      {(legal?.monthly_price_mxn != null || extraPrice != null) && (
        <Section>
          <SectionHead title="Complementos" lead="Se suman al plan que tenga. No se contratan solos." />
          <div className="grid gap-4">
            {legal?.monthly_price_mxn != null && <LegalAddonCard addon={legal} />}
            {extraPrice != null && extraText.where && (
              <AddonCard light icon="busts-in-silhouette" title="Usuario extra" price={extraPrice} unit="MXN al mes, cada uno" note={extraText.notIn || undefined}>
                Una persona más en el panel, sobre las que ya incluye su plan. {extraText.where}
              </AddonCard>
            )}
          </div>
        </Section>
      )}

      {newCatalog && (
        <Section alt>
          <SectionHead title="Comparación completa" />
          <Comparison plans={plans} period={period} legal={legal} />
        </Section>
      )}

      {newCatalog && (
        <Section>
          <SectionHead title="Lo que pasa cuando…" />
          <Cells cols={trial ? 4 : 3}>
            {/* El tope es suave: el registro entra completo y queda `blocked_at` (Cliente, P0.30). */}
            <Cell title="…llega a su límite de registros">Ningún reporte se rechaza. Los que pasan del límite entran completos y quedan en espera; en cuanto sube de plan, vuelven a su lista.</Cell>
            {/* La retención marca `offline_at` y nunca borra (Cliente, P0.30). */}
            <Cell title="…un registro pasa su historial">Sale de la vista, pero no se borra. Con un plan de más historial, vuelve a aparecer.</Cell>
            {/* Plan efectivo = suscripción no cancelada ?? 'free': cancelar es bajar a Gratis. */}
            <Cell title="…cancela">Su plan sigue activo hasta que termina el periodo que ya pagó.{hasFree && ' Después, su canal sigue funcionando en el plan Gratis.'}</Cell>
            {trial && (
              <Cell title="…termina la prueba de Profesional">
                El día 15 empieza el cobro del plan, salvo que lo cancele antes.{hasFree && ' Si lo cancela, su canal sigue en el plan Gratis.'}
              </Cell>
            )}
          </Cells>
        </Section>
      )}

      <Section alt>
        <div className="grid gap-2 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12">
          <RevealText className={`${H2} mb-6 md:mb-0`}>Preguntas sobre el pago</RevealText>
          <FaqList items={faq} />
        </div>
      </Section>
    </PageShell>
  );
}
