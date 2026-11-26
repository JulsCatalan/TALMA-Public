// src/components/landing/Faq.tsx
// Preguntas frecuentes. Cada respuesta abre y cierra animando su altura
// (grid-rows 0fr→1fr), con botón + región en lugar de <details>: <details>
// abre de golpe y no deja animar el cierre.
//
// `FaqList` se exporta: la página de precios tiene sus propias preguntas
// sobre el pago, con el mismo trazo.
import { useId, useState } from 'react';
import { monthsText, yearlyFreeMonths, type Catalog } from '../../api/packages.api';
import RevealText from './RevealText';
import { Wrap } from './ui';

/** Sin catálogo no se afirma una cifra: la respuesta dice solo que sale más barato. */
function yearlySaving(catalog: Catalog | null): string {
  const months = yearlyFreeMonths(catalog?.plans ?? []);
  return months ? `el anual le ahorra ${monthsText(months)}` : 'el anual sale más barato';
}

/** Preguntas que abren y cierran animando su altura. La usa también la página de precios. */
export function FaqList({ items }: { items: [string, string][] }) {
  // Por pregunta y no por posición: la del plan gratis entra cuando llega el
  // catálogo, y una respuesta ya abierta saltaba a otra pregunta.
  const [open, setOpen] = useState<string | null>(null);
  const base = useId();
  return (
    <div>
      {items.map(([q, a], i) => {
        const on = open === q;
        const id = `${base}-${i}`;
        return (
          <div key={q} className="border-t border-neutral-200 last:border-b">
            <h3>
              <button type="button" id={`${id}-q`} aria-expanded={on} aria-controls={`${id}-a`} onClick={() => setOpen(on ? null : q)}
                className="relative flex w-full cursor-pointer py-5 pr-9 text-left text-[17px] font-medium text-neutral-950 transition-colors hover:text-brand-blue">
                {q}
                <span aria-hidden="true" className={`absolute top-1/2 right-1.5 -mt-1.5 h-3 w-3 transition-transform duration-[350ms] ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none ${on ? 'rotate-45' : ''}`}>
                  <i className="absolute top-1/2 left-0 h-[1.5px] w-full -translate-y-1/2 bg-brand-blue" />
                  <i className="absolute top-0 left-1/2 h-full w-[1.5px] -translate-x-1/2 bg-brand-blue" />
                </span>
              </button>
            </h3>
            <div id={`${id}-a`} role="region" aria-labelledby={`${id}-q`} inert={!on}
              className={`grid transition-[grid-template-rows,opacity] duration-[380ms] ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none ${on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
              <div className="min-h-0 overflow-hidden">
                <p className="max-w-[68ch] pb-[22px] text-neutral-700">{a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Faq({ catalog }: { catalog: Catalog | null }) {
  const hasFree = catalog ? catalog.plans.some((p) => p.monthly_price_mxn === 0) : false;

  const items: [string, string][] = [
    ['¿De verdad es anónimo?', 'Sí. Si la persona elige el modo anónimo, el formulario no pide ni envía su nombre ni su correo.'],
    ['¿La NOM-035 me aplica si somos pocos?', 'Sí. El numeral 8.1 b) pide el mecanismo confidencial de denuncia a todo centro de trabajo, también a los de hasta 15 personas.'],
    ['¿Quién puede reportar?', 'Quien tenga el enlace o escanee el código QR: alumnos, familias, personal, clientes o proveedores. No necesitan cuenta.'],
    ['¿Cuánto tarda en estar listo?', 'El canal puede estar activo el mismo día: crea su cuenta, sube su logo, elige sus colores y comparte el enlace.'],
    ['¿Qué diferencia hay entre queja, sugerencia y denuncia?', 'Una queja es una inconformidad con un servicio o un trato. Una sugerencia es una idea para mejorar. Una denuncia es un posible incumplimiento, acoso o delito que necesita investigarse.'],
    ['¿Qué incluye la asesoría legal?', 'Es un complemento que se suma a su plan: cada mes, una respuesta escrita de un abogado sobre el caso que usted elija. No incluye representación: conciliación, juicio ni comparecencias.'],
    // Solo se afirma el plan gratis cuando el catálogo lo trae.
    ...(hasFree ? [['¿De verdad hay un plan gratis?', 'Sí. Puede abrir su canal sin pagar y pasar a un plan de pago cuando lo necesite.'] as [string, string]] : []),
    ['¿Hay contrato?', `No. Paga mes a mes o al año; ${yearlySaving(catalog)}.`],
    ['¿Puedo cambiar de plan?', 'Sí, desde el panel.'],
    ['¿Quién ve los reportes?', 'Solo los usuarios que usted invite al panel, según su rol: propietario, administrador o usuario estándar.'],
    ['¿Dónde se guardan los datos?', 'Los archivos adjuntos se guardan en México, en Amazon Web Services. La plataforma y la base de datos operan en servidores de Estados Unidos con conexión cifrada.'],
    ['¿Qué archivos se pueden adjuntar?', 'Fotos, video y audio.'],
    ['¿Me ayuda con la NOM-035?', 'Le da el mecanismo para recibir quejas del personal y el registro de cómo se atendió cada una. El resto de la norma, como las evaluaciones, se cumple por otros medios.'],
  ];

  return (
    <section id="preguntas" className="py-20 sm:py-[120px]">
      <Wrap>
        <div className="grid gap-2 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12">
          <RevealText className="mb-6 font-display text-[clamp(34px,5vw,68px)] leading-[1.02] font-semibold tracking-[-.05em] text-neutral-950 md:mb-0">
            Preguntas frecuentes
          </RevealText>
          <FaqList items={items} />
        </div>
      </Wrap>
    </section>
  );
}
