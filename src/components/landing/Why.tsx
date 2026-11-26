// src/components/landing/Why.tsx
// «Por qué»: lo que pasa cuando no hay un canal.
import RevealText from './RevealText';
import { Icon3D, Wrap } from './ui';

const REASONS = [
  { icon: 'megaphone', title: 'Lo que no se dice, crece.', text: 'Un caso de acoso que nadie reportó a tiempo termina en una baja, una demanda o una nota en redes.' },
  { icon: 'clipboard', title: 'Lo que no se registra, no se puede demostrar.', text: 'Si una autoridad o una familia pregunta qué se hizo, usted necesita fechas, responsables y respuestas, no un chat.' },
  { icon: 'locked', title: 'Quien no confía, se calla.', text: 'Muchas personas solo hablan si pueden hacerlo sin dar su nombre. Sin anonimato real, se pierden los reportes más importantes.' },
];

export default function Why() {
  return (
    <section id="por-que" className="py-20 sm:py-[120px]">
      <Wrap>
        <div className="mb-10 grid max-w-[820px] gap-[18px] sm:mb-14">
          <RevealText className="font-display text-[clamp(34px,5vw,68px)] leading-[1.02] font-semibold tracking-[-.05em] text-neutral-950">
            Las quejas llegan igual. La diferencia es si llegan a usted.
          </RevealText>
          <p className="max-w-[62ch] text-[17px] leading-relaxed text-neutral-700 sm:text-lg">
            Cuando no hay un canal, la gente no deja de quejarse: lo hace por WhatsApp, en el pasillo, en una reseña de Google o directamente con un abogado. Para cuando usted se entera, el problema ya creció y no hay registro de nada.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {REASONS.map((r) => (
            <div key={r.title} className="min-w-0 rounded-2xl bg-neutral-50 p-6 sm:p-[30px]">
              <Icon3D name={r.icon} className="-mt-1.5 -ml-1.5 mb-4 h-[76px] w-[76px]" />
              <h3 className="mb-2 font-display text-[19px] leading-snug font-semibold tracking-[-.02em] text-neutral-950">{r.title}</h3>
              <p className="text-[15.5px] text-neutral-700">{r.text}</p>
            </div>
          ))}
        </div>
      </Wrap>
    </section>
  );
}
