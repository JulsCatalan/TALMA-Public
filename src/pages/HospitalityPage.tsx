// src/pages/HospitalityPage.tsx
// ═══════════════════════════════════════════════════════════════════════════
// SOLUCIONES · HOTELES Y RESTAURANTES · 22-nov-2026
//
// El cuarto giro de Soluciones. Aquí quien más reporta es alguien de paso, el
// huésped o el comensal, así que el hero enseña el TELÉFONO, no el panel: un
// QR en la habitación y una queja que llega con nombre (no anónima, porque al
// huésped hay que contestarle). Los casos van en filas, no en tarjetas.
//
// El formulario sí está en español e inglés (PublicComplaintForm), por eso se
// menciona: para un turista importa. No se promete nada por sucursal: no
// está comprobado que el panel las separe.
//
// Lo legal es SOLO lo de `laws.ts` para todo centro de trabajo, PENDIENTE de la
// revisión del abogado. El hotel, los casos y los folios son inventados.
// ═══════════════════════════════════════════════════════════════════════════
import { CaseList, PageHero, PageShell, Section, SectionHead, type CaseItem } from '../components/landing/blocks';
import { WhoGrid, type Org } from '../components/landing/Audience';
import { LawTable } from '../components/landing/Compliance';
import { LAWS } from '../components/landing/laws';
import { Fit, Note, PhoneForm, PhoneFrame, type FormSample } from '../components/landing/mock';
import { RECORD_TYPE } from '../theme/semantics';

const GUEST: FormSample = {
  org: 'Hotel Bahía Azul', pick: 'grievance', relation: 'Huésped', name: 'Daniel Ruiz', email: 'daniel@correo.com',
  title: 'Cargo duplicado en mi cuenta', description: 'Me cobraron dos veces la cena del restaurante en la cuenta de la habitación 412.',
  file: 'cuenta.jpg', size: '1.4 MB',
};

const PEOPLE: Org[] = [
  { icon: 'luggage', title: 'Huéspedes', text: 'La limpieza, el ruido o un cargo que no reconocen.' },
  { icon: 'fork-and-knife-with-plate', title: 'Comensales', text: 'El servicio, la higiene o un platillo que no llegó como debía.' },
  { icon: 'cook', title: 'Personal', text: 'Turnos, propinas o el trato de un gerente.' },
  { icon: 'delivery-truck', title: 'Proveedores', text: 'Entregas, pagos o un trato irregular.' },
];

const CASES: CaseItem[] = [
  { tag: RECORD_TYPE.grievance, title: 'Un cargo que no reconoce', text: 'Un huésped reporta desde el QR de su habitación un cargo duplicado. Recepción lo ve el mismo día y deja registro de cómo se resolvió.' },
  { tag: RECORD_TYPE.complaint, title: 'El trato de un gerente', text: 'Una mesera reporta de forma anónima el trato de su gerente. El caso pasa a revisión legal y la empresa recibe una respuesta escrita antes de actuar.' },
  { tag: RECORD_TYPE.suggestion, title: 'La carta en inglés', text: 'Varios comensales piden la carta en inglés. Las gráficas muestran que es la sugerencia más repetida del mes.' },
];

/** El teléfono del huésped y, al lado, lo que pasa en el panel. */
function HeroVisual() {
  return (
    <Fit width={560} compactWidth={236} compactBelow={480} center>
      {(compact) => compact ? (
        <PhoneFrame><PhoneForm t={1} sample={GUEST} /></PhoneFrame>
      ) : (
        <div className="relative h-[480px] w-[560px]">
          <PhoneFrame className="absolute top-0 left-0"><PhoneForm t={1} sample={GUEST} /></PhoneFrame>
          <Note className="absolute top-[132px] left-[262px]">Llegó una queja de la habitación 412</Note>
          <Note className="absolute top-[184px] left-[290px]">Recepción la vio a las 9:40</Note>
          <Note className="absolute top-[236px] left-[318px]">Resuelta el mismo día</Note>
        </div>
      )}
    </Fit>
  );
}

export default function HospitalityPage() {
  return (
    <PageShell title="Hoteles y restaurantes">
      <PageHero title="Que el huésped se queje con usted, no en una reseña."
        lead="Huéspedes, comensales y su personal reportan desde el QR de la habitación, la mesa o la recepción, en español o en inglés. Su equipo ve cada caso con fecha, responsable y respuesta."
        visual={<HeroVisual />} />

      <Section>
        <SectionHead title="Quien llega y quien trabaja, en el mismo canal." />
        <WhoGrid icon="hotel" title="Un QR en cada lugar" orgs={PEOPLE}>
          <p className="text-neutral-700">En la habitación, en la mesa o en la recepción. Nadie necesita descargar nada ni crear una cuenta para reportar.</p>
          <p className="mt-3 text-neutral-700">El formulario lleva el logo y los colores de su hotel o restaurante, y quien reporta elige el idioma.</p>
        </WhoGrid>
      </Section>

      <Section alt>
        <SectionHead title="Tres casos de todos los días." />
        <CaseList cases={CASES} />
      </Section>

      <Section>
        <SectionHead title="Lo que pide la ley para su personal."
          lead="La NOM-035 pide a todo centro de trabajo un mecanismo confidencial para recibir quejas y denuncias, sin importar el tamaño." />
        <LawTable rows={LAWS.filter(([, , who]) => who !== 'Escuelas')} />
        <p className="mt-4 text-[13px] text-neutral-500">Esta tabla es informativa y no constituye asesoría legal.</p>
      </Section>
    </PageShell>
  );
}
