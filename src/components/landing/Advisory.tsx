// src/components/landing/Advisory.tsx
// «Usted decide quién investiga» y los casos de uso.
//
// La asesoría legal es un COMPLEMENTO que se suma a cualquier plan, no un
// atributo de plan (catálogo del 18-nov-2026). Incluye una respuesta escrita
// al mes y NO incluye representación; no prometer más que eso aquí.
// Sin tamaño de equipo ni tiempos de respuesta: decisión de Juls.
import RevealText from './RevealText';
import { Icon3D, Wrap } from './ui';

const CASES = [
  ['Acoso entre alumnos', 'Una alumna reporta de forma anónima que la molestan en el recreo. La coordinación lo marca como prioridad alta, habla con los grupos y registra cada paso.'],
  ['Queja de una familia', 'Un padre se queja del trato de un docente. En lugar de escalar en el grupo de WhatsApp, el caso llega a dirección con fecha, responsable y respuesta.'],
  ['Una sugerencia que sí se escucha', 'Varias familias piden mejorar la entrada en la mañana. Las gráficas muestran que es el tema más repetido del mes.'],
  ['Un caso que necesita abogado', 'Un empleado denuncia hostigamiento de un supervisor. El caso pasa a revisión legal y la empresa recibe una respuesta escrita antes de actuar.'],
];

export default function Advisory() {
  return (
    <section id="asesoria" className="py-20 sm:py-[120px]">
      <Wrap>
        <RevealText className="mb-10 font-display text-[clamp(34px,5vw,68px)] leading-[1.02] font-semibold tracking-[-.05em] text-neutral-950 sm:mb-14">
          Usted decide quién investiga.
        </RevealText>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-neutral-200 p-6 sm:p-8">
            <Icon3D name="magnifier-cross" className="h-24 w-24" />
            <h3 className="mb-2.5 font-display text-2xl font-semibold tracking-[-.03em] text-neutral-950">Sin asesoría</h3>
            <p className="text-neutral-700">Su equipo atiende todos los casos desde el panel. Para organizaciones con un responsable de convivencia o de RH que ya sabe cómo actuar.</p>
          </div>
          <div className="min-w-0 rounded-2xl bg-brand-blue/4 p-6 sm:p-8">
            <Icon3D name="magnifier" className="h-24 w-24" />
            <h3 className="mb-2.5 font-display text-2xl font-semibold tracking-[-.03em] text-brand-blue">Con asesoría legal</h3>
            <p className="text-neutral-700">Súmela a su plan. Cada mes, un abogado le responde por escrito sobre el caso que usted elija, para decidir con respaldo.</p>
          </div>
        </div>

        <div className="mt-20">
          <RevealText as="h3" className="mb-6 font-display text-[clamp(24px,2.6vw,34px)] font-semibold tracking-[-.04em] text-neutral-950">Cómo se usa</RevealText>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {CASES.map(([t, p]) => (
              <div key={t} className="min-w-0 rounded-2xl bg-neutral-50 p-6">
                <span className="mb-2.5 block text-xs text-neutral-500">Ejemplo</span>
                {/* h4: cuelgan de «Cómo se usa», que ya es h3. */}
                <h4 className="mb-2 font-display text-[19px] leading-snug font-semibold tracking-[-.02em] text-neutral-950">{t}</h4>
                <p className="text-[15.5px] text-neutral-700">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </Wrap>
    </section>
  );
}
