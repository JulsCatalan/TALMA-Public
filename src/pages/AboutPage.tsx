// src/pages/AboutPage.tsx
// ═══════════════════════════════════════════════════════════════════════════
// NOSOTROS · ronda 3 de la maqueta, aprobada por Juls el 22-nov-2026
//
// ⚠️ TEXTO PROVISIONAL, A PROPÓSITO. Juls: «ahorita déjalo como lorem ipsum y
// después la voy llenando». Lo que se aprobó es la ESTRUCTURA: la historia
// como línea de tiempo (ahí el orden sí es información), quiénes están
// detrás y lo que los mueve. No desplegar con este texto.
//
// En desarrollo sale un aviso de «provisional», como la cifra de la multa en
// la landing; en producción no, porque no puede salir en la página pública.
//
// La página anterior (480 líneas) está en `.git/respaldo-22nov/AboutPage.tsx`.
// ═══════════════════════════════════════════════════════════════════════════
import { Cell, Cells, H2, PageShell, Section, SectionHead } from '../components/landing/blocks';
import RevealText from '../components/landing/RevealText';
import { Icon3D, Wrap } from '../components/landing/ui';

const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras justo odio, dapibus ac facilisis in.';

const STORY: [string, string, string][] = [
  ['Año', 'Lorem ipsum dolor sit', 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Cras mattis consectetur purus sit amet fermentum.'],
  ['Año', 'Consectetur adipiscing elit', 'Donec ullamcorper nulla non metus auctor fringilla. Vestibulum id ligula porta felis euismod semper. Nullam quis risus eget urna mollis ornare vel eu leo.'],
  ['Hoy', 'Sed do eiusmod tempor', 'Maecenas faucibus mollis interdum. Aenean lacinia bibendum nulla sed consectetur. Etiam porta sem malesuada magna mollis euismod.'],
];

export default function AboutPage() {
  return (
    <PageShell title="Nosotros">
      <section className="bg-linear-to-b from-brand-blue/4 to-white to-70% pt-16">
        <Wrap className="py-14 sm:py-20">
          <div className="grid max-w-[880px] gap-[22px]">
            {import.meta.env.DEV && (
              <span className="w-fit max-w-full rounded-xl border border-amber-200 bg-amber-50 px-3 py-1 text-[13px] leading-snug text-amber-700">
                Solo en desarrollo: texto provisional, lo escribe Juls
              </span>
            )}
            <RevealText as="h1" onLoad className="font-display text-[clamp(40px,5.4vw,76px)] leading-[.98] font-semibold tracking-[-.055em] text-balance text-neutral-950">
              Lorem ipsum dolor sit amet consectetur.
            </RevealText>
            <p className="max-w-[62ch] text-[clamp(17px,1.5vw,19px)] leading-relaxed text-neutral-500">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua, ut enim ad minim veniam.
            </p>
          </div>
        </Wrap>
      </section>

      <Section>
        <div className="grid gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-14">
          <RevealText className={H2}>Cómo empezó</RevealText>
          <ol className="grid gap-12 border-l border-neutral-200 pt-1.5 pl-8">
            {STORY.map(([when, title, text]) => (
              <li key={title} className="relative">
                <span aria-hidden="true" className="absolute top-[7px] -left-[38px] h-[11px] w-[11px] rounded-full bg-brand-blue shadow-[0_0_0_6px_#fff]" />
                <span className="text-sm text-neutral-500">{when}</span>
                <h3 className="mt-1.5 mb-2.5 font-display text-[clamp(22px,2.4vw,30px)] font-semibold tracking-[-.035em] text-neutral-950">{title}</h3>
                <p className="max-w-[60ch] text-neutral-500">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section alt>
        <SectionHead title="Quiénes estamos detrás" />
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-[30px]">
              <Icon3D name="bust-in-silhouette" className="-mt-1.5 -ml-1.5 mb-4 h-24 w-24" />
              <h3 className="font-display text-[19px] font-semibold tracking-[-.02em] text-neutral-950">Nombre Apellido</h3>
              <span className="mt-0.5 mb-3 block text-sm text-neutral-500">Cargo</span>
              <p className="text-[15.5px] text-neutral-500">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla vitae elit libero, a pharetra augue. Cras justo odio, dapibus ac facilisis in.</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHead title="Lo que nos mueve" />
        <Cells>
          <Cell icon="light-bulb" title="Lo que creemos"><span className="text-neutral-500">{LOREM}</span></Cell>
          <Cell icon="globe-showing-americas" title="Por qué México"><span className="text-neutral-500">{LOREM}</span></Cell>
          <Cell icon="rocket" title="Hacia dónde vamos"><span className="text-neutral-500">{LOREM}</span></Cell>
        </Cells>
      </Section>
    </PageShell>
  );
}
