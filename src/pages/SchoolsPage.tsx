// src/pages/SchoolsPage.tsx
// ═══════════════════════════════════════════════════════════════════════════
// SOLUCIONES · ESCUELAS · ronda 3 de la maqueta, aprobada por Juls el 22-nov-2026
//
// Las escuelas son el público principal (Juls, 12-nov-2026). La página habla
// de las cuatro personas que reportan en una escuela y de tres casos de
// todos los días. Los casos y los folios son de un colegio inventado.
//
// 22-nov-2026, para que no se vea igual que Empresas: los casos van en filas
// (`CaseList`) y la tabla de leyes con su título fijo al lado (`StickySplit`).
//
// ⚠️ La tabla de leyes sale de `LAWS` en landing/laws.ts, que sigue PENDIENTE
// de la revisión del abogado. Es requisito para desplegar, igual que en la
// landing; el aviso de «pendiente» no puede salir en la página pública.
// ═══════════════════════════════════════════════════════════════════════════
import { CaseList, PageHero, PageShell, Section, SectionHead, StickySplit } from '../components/landing/blocks';
import { WhoGrid, type Org } from '../components/landing/Audience';
import { LawTable } from '../components/landing/Compliance';
import { LAWS } from '../components/landing/laws';
import { Fit, Note, RecordsCard, type SampleRecord } from '../components/landing/mock';
import { RECORD_TYPE } from '../theme/semantics';

const ROWS: SampleRecord[] = [
  { folio: 'COL-2026-0045', track: 'QMW1-CCVN-CHMQ-1WXH', title: 'Comentario ofensivo en el grupo de familias', type: 'complaint', status: 'new', anon: true, prio: 'high', date: 'hoy', fresh: true },
  { folio: 'COL-2026-0044', track: '65BZ-T991-Y5WV-HKQW', title: 'Más bancas en el patio', type: 'suggestion', status: 'new', prio: 'low', date: 'hoy' },
  { folio: 'COL-2026-0042', track: 'FABT-7D31-X1K8-4H21', title: 'Trato de un docente de 3.º B', type: 'grievance', status: 'under_review', prio: 'medium', date: '17 nov' },
  { folio: 'COL-2026-0040', track: '80P2-TA15-VJR4-0BD1', title: 'Cobro duplicado de colegiatura', type: 'grievance', status: 'completed', prio: 'medium', date: '14 nov' },
];

const PEOPLE: Org[] = [
  { icon: 'backpack', title: 'Alumnos', text: 'Acoso, peleas o algo que no se atreven a contar en persona.' },
  { icon: 'busts-in-silhouette', title: 'Familias', text: 'El trato a sus hijos, cobros o la seguridad a la entrada.' },
  { icon: 'books', title: 'Docentes', text: 'Conflictos con colegas, con familias o con la dirección.' },
  { icon: 'clipboard', title: 'Personal administrativo', text: 'Condiciones de trabajo, trato y lo que ven en los pasillos.' },
];

export default function SchoolsPage() {
  return (
    <PageShell title="Escuelas">
      <PageHero title="Que lo que pasa en el recreo llegue a dirección."
        lead="Alumnos, familias, docentes y personal reportan desde el mismo enlace o el QR de la entrada. Dirección ve cada caso con fecha, responsable y respuesta."
        visual={
          <Fit width={640} compactWidth={420} compactBelow={560}>
            {(compact) => (
              <>
                <RecordsCard count="1–4 de 45" tabs={['Todos 45', 'Nuevas 8', 'En Revisión 9', 'Esp. Legal 2', 'Completadas 26']} rows={ROWS} compact={compact} />
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Note>Llegó una denuncia anónima</Note><Note>Prioridad: Alta</Note><Note>Asignada a Coordinación</Note>
                </div>
              </>
            )}
          </Fit>
        } />

      <Section>
        <SectionHead title="Cada quien reporta desde su lugar." />
        <WhoGrid icon="school" title="Toda la comunidad, en un solo canal" orgs={PEOPLE}>
          <p className="text-neutral-700">Un enlace y un código QR para la entrada, el salón o el grupo de familias. Nadie necesita crear una cuenta para reportar.</p>
          <p className="mt-3 text-neutral-700">Acoso escolar, trato de un docente, seguridad en la entrada, una sugerencia para la cafetería: todo tiene un lugar y un registro.</p>
        </WhoGrid>
      </Section>

      <Section alt>
        <SectionHead title="Tres casos de todos los días." />
        <CaseList cases={[
          { tag: RECORD_TYPE.complaint, title: 'Acoso entre alumnos', text: 'Una alumna reporta de forma anónima que la molestan en el recreo. La coordinación lo marca como prioridad alta, habla con los grupos y registra cada paso.' },
          { tag: RECORD_TYPE.grievance, title: 'Queja de una familia', text: 'Un padre se queja del trato de un docente. En lugar de escalar en el grupo de WhatsApp, el caso llega a dirección con fecha, responsable y respuesta.' },
          { tag: RECORD_TYPE.suggestion, title: 'Una sugerencia que sí se escucha', text: 'Varias familias piden mejorar la entrada en la mañana. Las gráficas muestran que es el tema más repetido del mes.' },
        ]} />
      </Section>

      <Section>
        <StickySplit title="Lo que piden las leyes de convivencia escolar."
          lead="TALMA le da el registro que la ley espera: qué se reportó, cuándo, quién lo atendió y cómo se resolvió."
          note="Esta tabla es informativa y no constituye asesoría legal.">
          <LawTable rows={LAWS.filter(([, , who]) => who === 'Escuelas')} showWho={false} />
        </StickySplit>
      </Section>
    </PageShell>
  );
}
