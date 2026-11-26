// src/pages/ClinicsPage.tsx
// ═══════════════════════════════════════════════════════════════════════════
// SOLUCIONES · CLÍNICAS Y HOSPITALES · 22-nov-2026
//
// Juls pidió cuatro giros en Soluciones: escuelas, empresas, clínicas y
// hospitales, y hoteles y restaurantes. Esta página usa las mismas piezas que
// Escuelas y Empresas, pero armadas distinto (Juls: «variedad en 2, debería
// ser 4»): el hero va centrado con la lista ancha debajo, quién reporta va en
// fila sin tarjetas y los casos van en una banda navy.
//
// Lo legal es SOLO lo que ya está en `laws.ts` para todo centro de trabajo
// (la NOM-035 y compañía). No se cita ninguna norma de salud: ninguna está
// verificada, y la tabla entera sigue PENDIENTE de la revisión del abogado.
// Los casos y los folios son de una clínica inventada.
// ═══════════════════════════════════════════════════════════════════════════
import { CaseList, PageHero, PageShell, PeopleRow, Section, SectionHead, StickySplit, type CaseItem } from '../components/landing/blocks';
import type { Org } from '../components/landing/Audience';
import { LawTable } from '../components/landing/Compliance';
import { LAWS } from '../components/landing/laws';
import { Fit, Note, RecordsCard, type SampleRecord } from '../components/landing/mock';
import RevealText from '../components/landing/RevealText';
import { Wrap } from '../components/landing/ui';
import { RECORD_TYPE } from '../theme/semantics';

const ROWS: SampleRecord[] = [
  { folio: 'CLI-2026-0211', track: 'FMX1-8MPW-X7YB-VH08', title: 'Trato en la recepción de urgencias', type: 'grievance', status: 'new', prio: 'high', date: 'hoy', fresh: true },
  { folio: 'CLI-2026-0210', track: 'DR8D-HRN0-MNS8-F8KS', title: 'Equipo de esterilización con falla', type: 'complaint', status: 'under_review', anon: true, prio: 'critical', date: '18 nov' },
  { folio: 'CLI-2026-0207', track: '8NTZ-9TH1-WN1R-K80Z', title: 'Tiempo de espera en consulta externa', type: 'suggestion', status: 'new', prio: 'low', date: '17 nov' },
  { folio: 'CLI-2026-0203', track: 'HH7M-ZDVZ-2AJY-91BV', title: 'Cobro de un estudio que no se hizo', type: 'grievance', status: 'completed', prio: 'medium', date: '15 nov' },
];

const PEOPLE: Org[] = [
  { icon: 'person-in-bed', title: 'Pacientes', text: 'El trato, los tiempos de espera o una atención que no fue la esperada.' },
  { icon: 'busts-in-silhouette', title: 'Familiares', text: 'Lo que ven en la habitación, en urgencias o en la caja.' },
  { icon: 'health-worker', title: 'Personal médico y de enfermería', text: 'Cargas de trabajo, trato entre colegas o un riesgo para el paciente.' },
  { icon: 'clipboard', title: 'Personal administrativo y de apoyo', text: 'Limpieza, seguridad, turnos y condiciones de trabajo.' },
];

const CASES: CaseItem[] = [
  { tag: RECORD_TYPE.complaint, title: 'Un riesgo para el paciente', text: 'Una enfermera reporta de forma anónima que un equipo de esterilización falla. El caso se marca como crítico y queda registro de cuándo se corrigió.' },
  { tag: RECORD_TYPE.grievance, title: 'El trato en urgencias', text: 'Un familiar se queja del trato en la recepción. El caso llega a la dirección con fecha y responsable, y queda su respuesta.' },
  { tag: RECORD_TYPE.suggestion, title: 'La espera en consulta', text: 'Varios pacientes piden saber cuánto falta para su turno. Las gráficas muestran que es la sugerencia más repetida del mes.' },
];

export default function ClinicsPage() {
  return (
    <PageShell title="Clínicas y hospitales">
      <PageHero layout="stacked" title="Que cada queja de un paciente tenga respuesta."
        lead="Pacientes, familiares y personal reportan desde un enlace o el QR de la sala de espera, sin crear una cuenta. La dirección ve cada caso con fecha, responsable y respuesta."
        visual={
          <Fit width={880} compactWidth={420} compactBelow={560} center>
            {(compact) => (
              <>
                <RecordsCard count="1–4 de 64" tabs={['Todos 64', 'Nuevas 7', 'En Revisión 11', 'Esp. Legal 1', 'Completadas 45']} rows={ROWS} compact={compact} />
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Note>Llegó una queja de urgencias</Note><Note>Prioridad: Crítica</Note>{!compact && <Note>Asignada a Calidad</Note>}
                </div>
              </>
            )}
          </Fit>
        } />

      <Section>
        <SectionHead title="Del paciente al personal de piso."
          lead="El mismo enlace sirve para quien se atiende y para quien atiende. Cada reporte llega con su tipo: denuncia, queja o sugerencia." />
        <PeopleRow people={PEOPLE} />
      </Section>

      {/* Los casos, en navy: el respiro de color de la página, como el panel en Producto. */}
      <section className="bg-brand-blue py-20 text-white sm:py-[120px]">
        <Wrap>
          <RevealText className="mb-10 max-w-[18ch] font-display text-[clamp(34px,5vw,68px)] leading-[1.02] font-semibold tracking-[-.05em] text-white sm:mb-14">
            Tres casos de todos los días.
          </RevealText>
          <CaseList dark cases={CASES} />
        </Wrap>
      </section>

      <Section>
        <StickySplit title="Su personal también necesita un canal."
          lead="La NOM-035 pide a todo centro de trabajo un mecanismo confidencial para recibir quejas y denuncias. Una clínica o un hospital no es la excepción."
          note="Esta tabla es informativa y no constituye asesoría legal.">
          <LawTable rows={LAWS.filter(([, , who]) => who !== 'Escuelas')} />
        </StickySplit>
      </Section>
    </PageShell>
  );
}
