// src/components/landing/ComplianceCost.tsx
// ═══════════════════════════════════════════════════════════════════════════
// LO QUE CUESTA NO TENERLO
//
// La compra de un canal de denuncias es reactiva: se compra para no
// arriesgarse a una multa. Por eso esta sección va justo después del hero.
//
// Dos afirmaciones, con distinto grado de comprobación:
//
// 1. «La NOM-035 aplica a todo centro de trabajo.» VERIFICADA: el numeral
//    8.1 b) exige el mecanismo confidencial en los tres tamaños. Es la misma
//    que usa el panel (`TALMA-Cliente/client/src/lib/facts.ts`), con su
//    fuente en el DOF. Se publica siempre.
//
// 2. «La multa mínima equivale a N años de plan Estándar.» SIN VERIFICAR.
//    El rango (250 a 5,000 UMA) sale de blogs de consultoras que se
//    contradicen, no de la STPS. La base que todos citan es el art. 994 de
//    la Ley Federal del Trabajo. Regla del proyecto: fuente primaria,
//    localizable y fechada, o no entra.
//    → En desarrollo se enseña con su aviso de «pendiente», para poder verla.
//    → En producción NO se enseña hasta que `FINE.sourceUrl` tenga el enlace.
//
// Se usa la multa MÍNIMA a propósito. «El plan es el 1% de la multa» solo
// se sostiene contra la máxima; contra la mínima es cerca del 15%. Con el
// extremo conservador la frase no se puede atacar.
//
// Los años se calculan con el precio anual que manda el endpoint, nunca con
// uno escrito aquí: si el plan cambia de precio, la frase cambia sola.
// ═══════════════════════════════════════════════════════════════════════════
import type { Catalog } from '../../api/packages.api';
import RevealText from './RevealText';
import { Wrap } from './ui';

const NOM035_SOURCE = 'https://dof.gob.mx/normasOficiales/7415/stps2a11_C/stps2a11_C.html';

const FINE = {
  minUma: 250,
  /** Valor de la UMA 2026, en pesos */
  umaMxn: 117.31,
  /** Enlace al texto del art. 994 de la LFT. Mientras sea null, la cifra no sale en producción. */
  sourceUrl: null as string | null,
};

const mxn = (v: number) => '$' + v.toLocaleString('es-MX');

const TIERS = ['Hasta 15 trabajadores', 'De 16 a 50 trabajadores', 'Más de 50 trabajadores'];

/**
 * Los tres tamaños de centro de trabajo y la fuente. La página de Empresas
 * los enseña igual: es la misma afirmación, con la misma comprobación.
 */
export function Nom035Tiers({ className = '' }: { className?: string }) {
  return (
    <>
      <div className={`grid border-t border-neutral-200 md:grid-cols-3 ${className}`}>
        {TIERS.map((t, i) => (
          <div key={t} className={`grid gap-1.5 py-[18px] md:pt-6 md:pb-0 ${i ? 'border-t border-neutral-200 md:border-t-0 md:border-l md:pl-6' : 'md:pr-6'}`}>
            <span className="text-[15px] text-neutral-700">{t}</span>
            <b className="flex items-center gap-2.5 font-display text-[clamp(22px,2.2vw,28px)] font-semibold tracking-[-.03em] text-brand-blue">
              <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full bg-brand-blue">
                <svg viewBox="0 0 16 16" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
              </span>
              Le aplica
            </b>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-neutral-500">
        NOM-035-STPS-2018, numeral 8.1 b): el mecanismo confidencial de denuncia se exige en los tres tamaños de centro de trabajo.{' '}
        <a href={NOM035_SOURCE} target="_blank" rel="noopener noreferrer" className="text-brand-blue underline underline-offset-3">Ver la norma en el Diario Oficial</a>
      </p>
    </>
  );
}

export default function ComplianceCost({ catalog }: { catalog: Catalog | null }) {
  const standard = catalog?.plans.find((p) => p.tier_name === 'standard');
  const yearly = standard?.yearly_price_mxn ?? null;
  const fine = Math.floor(FINE.minUma * FINE.umaMxn); // 29,327.5 → el extremo conservador
  const showFine = yearly != null && yearly > 0 && (FINE.sourceUrl != null || import.meta.env.DEV);
  // Un decimal, truncado y no redondeado: 6.53 dice 6.5, nunca 6.6.
  const years = yearly ? Math.floor((fine / yearly) * 10) / 10 : 0;

  return (
    <section id="norma" className="py-20 sm:py-[120px]">
      <Wrap>
        <div className={`grid items-end gap-9 ${showFine ? 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16' : ''}`}>
          <div>
            <RevealText className="mb-5 max-w-[16ch] font-display text-[clamp(34px,5vw,68px)] leading-[1.02] font-semibold tracking-[-.05em] text-neutral-950">
              La ley ya le exige un canal de denuncias.
            </RevealText>
            <p className="max-w-[56ch] text-lg leading-relaxed text-neutral-700">
              La NOM-035 obliga a todo centro de trabajo a tener un mecanismo confidencial para recibir quejas y denuncias. No importa si son 10 personas o 1,000.
            </p>
          </div>

          {showFine && (
            <div className="grid justify-items-start gap-2.5">
              {!FINE.sourceUrl && (
                <span className="w-fit max-w-full rounded-xl border border-amber-200 bg-amber-50 px-3 py-1 text-[13px] leading-snug text-amber-700">
                  Solo en desarrollo: falta confirmar la cifra en el art. 994 de la Ley Federal del Trabajo
                </span>
              )}
              <b className="font-display text-[clamp(72px,9vw,132px)] leading-[.9] font-semibold tracking-[-.06em] text-brand-blue tabular-nums">
                {years.toLocaleString('es-MX')} años
              </b>
              <p className="max-w-[24ch] text-[19px] leading-snug text-neutral-950">de plan Estándar equivalen a la multa mínima por no cumplir.</p>
              <dl className="mt-2 grid grid-cols-[auto_auto] gap-x-[18px] gap-y-1 text-sm text-neutral-500">
                <dt>Multa mínima ({FINE.minUma} UMA)</dt><dd className="text-right text-neutral-700 tabular-nums">{mxn(fine)}</dd>
                <dt>Plan Estándar, un año</dt><dd className="text-right text-neutral-700 tabular-nums">{mxn(yearly!)}</dd>
              </dl>
              {FINE.sourceUrl && (
                <a href={FINE.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-blue underline underline-offset-3">
                  Fuente: Ley Federal del Trabajo, art. 994
                </a>
              )}
            </div>
          )}
        </div>

        <Nom035Tiers className="mt-16" />
      </Wrap>
    </section>
  );
}
