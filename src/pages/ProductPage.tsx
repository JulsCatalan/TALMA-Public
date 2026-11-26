// src/pages/ProductPage.tsx
// ═══════════════════════════════════════════════════════════════════════════
// PRODUCTO · ronda 3 de la maqueta de páginas, aprobada por Juls el 22-nov-2026
//
// Ordenada por quién usa TALMA: quien reporta, quien atiende y quien dirige.
// Todo lo que enseña ya existe en el producto. Lo que depende del plan
// («desde el plan Estándar») se LEE del catálogo, igual que los precios: si
// mañana el resumen mensual pasa a otro plan, esta página cambia sola.
// ═══════════════════════════════════════════════════════════════════════════
import { Link } from 'react-router-dom';
import { since, sinceText } from '../components/landing/format';
import { Cell, Cells, PageHero, PageShell, Section, SectionHead } from '../components/landing/blocks';
import { Big, RolesTable, StatusFlow, TypeList } from '../components/landing/Features';
import { CaseSystemPane, CaseThread, DetailShell, Fit, Note, PhoneForm, PhoneFrame, RecordsCard, type SampleRecord } from '../components/landing/mock';
import { LegalAddonCard } from '../components/landing/Pricing';
import RevealText from '../components/landing/RevealText';
import Security, { SplitList } from '../components/landing/Security';
import { Tag, Wrap } from '../components/landing/ui';
import { useCatalog } from '../components/landing/useCatalog';
import { PRIORITY, STATUS } from '../theme/semantics';

/** Casos de un colegio inventado. Los mismos folios que la landing. */
const ROWS: SampleRecord[] = [
  { folio: 'COL-2026-0043', track: 'H7QK-2M9X-TR4C-8WZB', title: 'Acoso en el recreo', type: 'complaint', status: 'new', anon: true, prio: 'high', date: 'hoy', fresh: true },
  { folio: 'COL-2026-0039', track: 'TAMA-3XP8-73BD-0162', title: 'Cámaras sin funcionar en el estacionamiento', type: 'grievance', status: 'awaiting_legal_response', prio: 'high', date: '12 nov' },
  { folio: 'COL-2026-0041', track: 'RV9V-JA4A-Y0TN-M3JN', title: 'Fila en la entrada por la mañana', type: 'suggestion', status: 'new', prio: 'low', date: '16 nov' },
  { folio: 'COL-2026-0040', track: '80P2-TA15-VJR4-0BD1', title: 'Cobro duplicado de colegiatura', type: 'grievance', status: 'completed', prio: 'medium', date: '14 nov' },
];

/** El teléfono que envía, montado sobre la lista que lo recibe. */
function HeroVisual() {
  return (
    <Fit width={700} compactWidth={236} compactBelow={560} center>
      {(compact) => compact ? (
        <PhoneFrame><PhoneForm t={4} /></PhoneFrame>
      ) : (
        <div className="relative h-[520px] w-[700px]">
          <div className="absolute top-11 left-[196px] w-[504px]"><RecordsCard count="1–4 de 43" tabs={['Todos 43', 'Nuevas 6', 'En Revisión 9', 'Esp. Legal 2', 'Completadas 26']} rows={ROWS} inset /></div>
          <PhoneFrame className="absolute top-0 left-0 z-10"><PhoneForm t={4} /></PhoneFrame>
          <Note className="absolute top-[388px] left-[262px]">Llegó una denuncia anónima</Note>
          <Note className="absolute top-[440px] left-[318px]">Asignada a Coordinación</Note>
        </div>
      )}
    </Fit>
  );
}

export default function ProductPage() {
  const { catalog } = useCatalog();
  const legal = catalog?.legalAddon ?? null;
  const mailFrom = since(catalog, 'email_notifications');

  return (
    <PageShell title="Producto">
      <PageHero title="Del reporte al cierre, en un solo lugar."
        lead="Quien reporta lo hace desde su celular y sin cuenta. Su equipo recibe cada caso ordenado y deja registro de cada paso. La dirección ve qué pasa y puede demostrar que se atendió."
        visual={<HeroVisual />} />

      {/* Quien reporta */}
      <Section>
        <SectionHead title="Reportar no le cuesta nada a nadie."
          lead="El canal es un enlace y un código QR. Se abre en el celular, sin descargar nada ni crear una cuenta, y lleva el logo y los colores de su organización." />
        <Cells cols={4}>
          <Cell icon="locked" title="Anónimo de verdad">Si la persona elige el modo anónimo, los campos de nombre y correo desaparecen del formulario. No se ocultan: no se envían.</Cell>
          <Cell icon="camera-with-flash" title="Evidencia adjunta">Fotos, video y audio. Cada archivo se revisa antes de guardarse.</Cell>
          <Cell icon="speech-balloon" title="En español o inglés">Quien reporta elige el idioma del formulario.</Cell>
          {/* El tope de registros es suave: el que pasa del límite entra completo y queda en espera (Cliente, P0.30). */}
          <Cell icon="inbox-tray" title="Ningún reporte se rechaza">Aunque su plan llegue a su límite del mes, el reporte entra completo. Quien se animó a escribir no se entera de cuotas.</Cell>
        </Cells>
      </Section>

      {/* Quien atiende */}
      <section className="bg-brand-blue py-20 text-white sm:py-[120px]">
        <Wrap>
          <div className="grid items-center gap-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
            <div>
              <RevealText className="font-display text-[clamp(34px,4.4vw,60px)] leading-[1.02] font-semibold tracking-[-.05em] text-white">
                Cada caso sabe en qué va y quién lo lleva.
              </RevealText>
              <p className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-white/80 sm:text-lg">
                Los reportes llegan al panel con su tipo, su fecha y su folio. Su equipo les pone prioridad, los mueve de estado y deja nota de lo que hizo.
              </p>
            </div>
            <Fit width={640} compactWidth={420} compactBelow={560}>
              {(compact) => (
                <div className="font-[Inter,system-ui,sans-serif] text-neutral-900">
                  <DetailShell compact={compact} status={<Tag tone={STATUS.awaiting_legal_response} size="sm" square />}>
                    <CaseThread t={5} />
                    {!compact && <CaseSystemPane />}
                  </DetailShell>
                </div>
              )}
            </Fit>
          </div>

          <div className="mt-14 grid gap-0 md:mt-20 md:grid-cols-3 md:gap-8">
            <div className="grid content-start gap-3.5 border-t border-white/20 py-[22px] md:pt-6">
              <h3 className="font-display text-[22px] font-semibold tracking-[-.03em]">Cuatro estados</h3>
              <StatusFlow dark />
              <p className="text-[15.5px] text-white/80">«Esp. Legal» marca los casos que esperan la respuesta de la asesoría legal.</p>
            </div>
            <div className="grid content-start gap-3.5 border-t border-white/20 py-[22px] md:pt-6">
              <h3 className="font-display text-[22px] font-semibold tracking-[-.03em]">Cuatro prioridades</h3>
              <div className="flex flex-wrap gap-1.5">{Object.values(PRIORITY).map((p) => <Tag key={p.label} tone={p} />)}</div>
              <p className="text-[15.5px] text-white/80">Cada una con su color, para ver de un vistazo qué urge.</p>
            </div>
            <div className="grid content-start gap-3.5 border-t border-white/20 py-[22px] md:pt-6">
              <h3 className="font-display text-[22px] font-semibold tracking-[-.03em]">Avisos</h3>
              <p className="text-[15.5px] text-white/80">
                {mailFrom ? `Una campana en el panel y, desde el plan ${mailFrom}, un correo por cada registro nuevo.` : 'Una campana en el panel y un correo por cada registro nuevo.'}
              </p>
            </div>
          </div>
        </Wrap>
      </section>

      {/* Tipos y roles */}
      <Section alt>
        <SectionHead title="Cada reporte en su lugar, y cada persona en el suyo." />
        <div className="grid gap-4 lg:grid-cols-2">
          <Big title="Tres tipos de reporte" lead="Cada uno con su color, para distinguirlos de un vistazo."><TypeList /></Big>
          <Big title="Tres roles" lead="Cada quien ve y hace lo que le corresponde."><RolesTable /></Big>
        </div>
      </Section>

      {/* Quien dirige */}
      <SplitList icon="bar-chart" title="Sepa qué pasa, y demuestre que se atendió." points={[
        ['Panel con gráficas', 'Cuántos reportes llegan, de qué tipo y cuánto tardan en cerrarse.'],
        // `monthlySummary.js` en Cliente: el resumen del mes anterior sale el día 1.
        ['Resumen del mes', `El día 1, un correo con lo que pasó el mes anterior.${sinceText(catalog, 'monthly_summary')}`],
        ['Expedientes en PDF y CSV', `Cada caso en PDF y los datos en CSV, para una auditoría o una autoridad.${sinceText(catalog, 'can_export')}`],
        ['Biblioteca documental', `Todos los archivos adjuntos y las respuestas legales en un solo lugar, sin abrir caso por caso.${sinceText(catalog, 'document_library')}`],
        // La retención saca de línea con `offline_at`; nunca borra (Cliente, P0.30).
        ['Nada se borra', 'Cuando un registro pasa el historial de su plan, sale de la vista, pero se conserva completo. Un canal de denuncias no debe perder pruebas.'],
      ]}>
        {legal && legal.monthly_price_mxn != null && (
          <div className="mt-16 sm:mt-[72px]">
            <LegalAddonCard addon={legal} action={<Link to="/precios" className="relative text-sm text-white underline underline-offset-3 before:absolute before:-inset-x-1 before:-inset-y-3">Ver planes</Link>} />
          </div>
        )}
      </SplitList>

      <Security alt />
    </PageShell>
  );
}
