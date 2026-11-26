// src/components/landing/Audience.tsx
// «Para quién»: las escuelas primero (el público principal), y después los
// demás lugares donde mucha gente tiene algo que decir. Dirección y RH iban
// en navy; Juls no los quiso así (19-nov-2026), y ahora son tarjetas blancas
// como el resto de la sección.
import type { ReactNode } from 'react';
import { RECORD_TYPE } from '../../theme/semantics';
import RevealText from './RevealText';
import { Icon3D, Tag, Wrap } from './ui';

const ORGS: Org[] = [
  { icon: 'graduation-cap', title: 'Universidades y preparatorias', text: 'Acoso, trato injusto o fallas en instalaciones.' },
  { icon: 'hospital', title: 'Clínicas y hospitales', text: 'Atención, trato y seguridad del paciente.' },
  { icon: 'department-store', title: 'Empresas con sucursales', text: 'Servicio, conducta del personal o robos.' },
  { icon: 'hotel', title: 'Hoteles y restaurantes', text: 'Servicio, higiene y trato.' },
  { icon: 'factory', title: 'Manufactura y logística', text: 'Seguridad laboral, acoso o fraude.' },
  { icon: 'houses', title: 'Condominios y administradoras', text: 'Mantenimiento, convivencia y cuotas.' },
];

export type Org = { icon: string; title: string; text: string };

/**
 * Una tarjeta grande a la izquierda y las organizaciones (o las personas que
 * reportan) a la derecha. Lo usan «Para quién» y las páginas de Escuelas y
 * Empresas, que necesitan el mismo trazo con otro contenido.
 */
export function WhoGrid({ icon, title, children, orgs }: { icon: string; title: string; children: ReactNode; orgs: Org[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex min-w-0 flex-col rounded-2xl border border-neutral-200 bg-white p-7 sm:p-9">
        <Icon3D name={icon} className="-mt-2.5 -ml-2.5 mb-[18px] h-[120px] w-[120px]" />
        <h3 className="mb-3 font-display text-[32px] leading-[1.08] font-semibold tracking-[-.04em] text-neutral-950">{title}</h3>
        {children}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-6">
          <Tag tone={RECORD_TYPE.complaint} size="sm" /><Tag tone={RECORD_TYPE.grievance} size="sm" /><Tag tone={RECORD_TYPE.suggestion} size="sm" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {orgs.map((o) => (
          <div key={o.title} className="grid min-w-0 grid-cols-[48px_minmax(0,1fr)] gap-x-3.5 rounded-2xl border border-neutral-200 bg-white p-[18px] sm:block sm:p-[22px]">
            <Icon3D name={o.icon} className="row-span-2 h-12 w-12 sm:-mt-1 sm:-ml-1 sm:mb-2.5 sm:h-[58px] sm:w-[58px]" />
            <b className="block font-display text-[17px] font-semibold tracking-[-.02em] text-neutral-950">{o.title}</b>
            <span className="mt-1 block text-sm text-neutral-700">{o.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Audience() {
  return (
    <section id="para-quien" className="bg-neutral-50 py-20 sm:py-[120px]">
      <Wrap>
        <RevealText className="mb-10 max-w-[18ch] font-display text-[clamp(34px,5vw,68px)] leading-[1.02] font-semibold tracking-[-.05em] text-neutral-950 sm:mb-14">
          Hecho para lugares donde mucha gente tiene algo que decir.
        </RevealText>

        <WhoGrid icon="school" title="Escuelas" orgs={ORGS}>
          <p className="text-neutral-700">Alumnos, familias, docentes y personal administrativo reportan desde el mismo enlace o código QR. La dirección ve todo ordenado: qué llegó, quién lo atiende y en qué va.</p>
          <p className="mt-3 text-neutral-700">Acoso escolar, trato de un docente, seguridad en la entrada, una sugerencia para la cafetería: todo tiene un lugar y un registro.</p>
        </WhoGrid>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200 bg-white p-7 sm:p-[30px]">
            <h3 className="mb-2 font-display text-[22px] font-semibold tracking-[-.02em] text-neutral-950">Para la dirección</h3>
            <p className="text-neutral-700">Sepa qué pasa en su organización sin depender de que alguien se lo cuente en el pasillo.</p>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-white p-7 sm:p-[30px]">
            <h3 className="mb-2 font-display text-[22px] font-semibold tracking-[-.02em] text-neutral-950">Para Recursos Humanos</h3>
            <p className="text-neutral-700">Un solo lugar para quejas y denuncias, con evidencia de que se atendió cada una.</p>
          </div>
        </div>
      </Wrap>
    </section>
  );
}
