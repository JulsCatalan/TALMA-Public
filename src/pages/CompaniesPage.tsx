// src/pages/CompaniesPage.tsx
// ═══════════════════════════════════════════════════════════════════════════
// SOLUCIONES · EMPRESAS · ronda 3 de la maqueta, aprobada por Juls el 22-nov-2026
//
// La compra de una empresa es reactiva: se compra para cumplir la NOM-035.
// Por eso la norma va primero, con la MISMA afirmación verificada de la
// landing (numeral 8.1 b), los tres tamaños). La cifra de la multa no sale
// aquí: sigue sin fuente primaria (ver ComplianceCost.tsx).
//
// ⚠️ La tabla de normas sale de `LAWS` en landing/laws.ts, que sigue
// PENDIENTE de la revisión del abogado. Es requisito para desplegar.
// ═══════════════════════════════════════════════════════════════════════════
import { Cell, Cells, PageHero, PageShell, Section, SectionHead } from '../components/landing/blocks';
import { WhoGrid, type Org } from '../components/landing/Audience';
import { LawTable } from '../components/landing/Compliance';
import { LAWS } from '../components/landing/laws';
import { Nom035Tiers } from '../components/landing/ComplianceCost';
import { Fit, Note, RecordsCard, type SampleRecord } from '../components/landing/mock';
import { RECORD_TYPE } from '../theme/semantics';

/** Casos de una empresa de logística inventada. */
const ROWS: SampleRecord[] = [
  { folio: 'LDN-2026-0118', track: '17PZ-7XH7-AF3R-47M3', title: 'Hostigamiento de un supervisor', type: 'complaint', status: 'awaiting_legal_response', anon: true, prio: 'high', date: 'hoy', fresh: true },
  { folio: 'LDN-2026-0117', track: '1E4T-DFX3-6FCQ-PZXY', title: 'Salida de emergencia bloqueada en la planta', type: 'complaint', status: 'under_review', prio: 'critical', date: '17 nov' },
  { folio: 'LDN-2026-0116', track: 'SSEC-JNDM-AXRQ-PQJM', title: 'Mal trato en la sucursal Centro', type: 'grievance', status: 'new', prio: 'medium', date: '16 nov' },
  { folio: 'LDN-2026-0115', track: 'PGJ2-WZ7S-M3JW-876M', title: 'Más opciones en el comedor', type: 'suggestion', status: 'completed', prio: 'low', date: '14 nov' },
];

const PEOPLE: Org[] = [
  { icon: 'bust-in-silhouette', title: 'Personal', text: 'Acoso, hostigamiento o trato injusto.' },
  { icon: 'department-store', title: 'Clientes', text: 'El servicio y el trato en una sucursal.' },
  { icon: 'delivery-truck', title: 'Proveedores', text: 'Irregularidades en compras, entregas o pagos.' },
  { icon: 'factory', title: 'Planta y ruta', text: 'Un riesgo de seguridad que alguien vio y nadie había reportado.' },
];

export default function CompaniesPage() {
  return (
    <PageShell title="Empresas">
      <PageHero title="El canal confidencial que pide la NOM-035."
        lead="Su personal, sus clientes y sus proveedores reportan desde el mismo enlace. Recursos Humanos atiende cada caso y queda el registro de cómo se resolvió."
        visual={
          <Fit width={640} compactWidth={420} compactBelow={560}>
            {(compact) => (
              <>
                <RecordsCard count="1–4 de 118" tabs={['Todos 118', 'Nuevas 7', 'En Revisión 12', 'Esp. Legal 3', 'Completadas 96']} rows={ROWS} compact={compact} />
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Note>Pasó a revisión legal</Note><Note>Prioridad: Crítica</Note>
                </div>
              </>
            )}
          </Fit>
        } />

      <Section>
        <SectionHead title="La NOM-035 le aplica, sean 10 o 1,000."
          lead="La norma obliga a todo centro de trabajo a tener un mecanismo confidencial para recibir quejas y denuncias. No hay un tamaño que se salve." />
        <Nom035Tiers />
      </Section>

      <Section alt>
        <SectionHead title="Un canal para toda la empresa." />
        <WhoGrid icon="briefcase" title="Para Recursos Humanos" orgs={PEOPLE}>
          <p className="text-neutral-700">Un solo lugar para quejas y denuncias, con evidencia de que se atendió cada una. El mismo enlace sirve para oficinas, sucursales y plantas, y el QR se puede imprimir en cada una.</p>
          <p className="mt-3 text-neutral-700">Cuando un caso necesita abogado, la asesoría legal le responde por escrito antes de actuar.</p>
        </WhoGrid>
      </Section>

      <Section>
        <SectionHead title="Tres casos de todos los días." />
        <Cells>
          <Cell tag={RECORD_TYPE.complaint} title="Hostigamiento de un supervisor">Un empleado lo reporta sin dar su nombre. El caso pasa a revisión legal y la empresa recibe una respuesta escrita antes de actuar.</Cell>
          <Cell tag={RECORD_TYPE.complaint} title="Seguridad en la planta">Alguien manda la foto de una salida de emergencia bloqueada. Se marca como crítica y queda registro de cuándo se corrigió.</Cell>
          <Cell tag={RECORD_TYPE.grievance} title="Un cliente inconforme">Un cliente reporta un mal trato en una sucursal. El gerente lo ve el mismo día y deja registro de su respuesta.</Cell>
        </Cells>
      </Section>

      <Section alt>
        <SectionHead title="Las normas que le aplican." />
        <LawTable rows={LAWS.filter(([, , who]) => who !== 'Escuelas')} />
        <p className="mt-4 text-[13px] text-neutral-500">Esta tabla es informativa y no constituye asesoría legal.</p>
      </Section>
    </PageShell>
  );
}
