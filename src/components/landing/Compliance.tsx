// src/components/landing/Compliance.tsx
// La tabla de normas, en tres columnas (Juls quitó «Qué pide, en corto»).
//
// ⚠️ PENDIENTE: el contenido de esta tabla necesita la revisión del abogado
// antes de publicarse. En la maqueta llevaba un aviso de «pendiente»; en el
// código no, porque ese aviso no puede salir en la página pública. Por eso
// esta revisión es requisito para desplegar, no un detalle para después.
import { LAWS } from './laws';
import RevealText from './RevealText';
import { Wrap } from './ui';

/** `showWho` en false quita la columna «Aplica a»: en la página de Escuelas todas dirían lo mismo. */
export function LawTable({ rows, showWho = true }: { rows: [string, string, string][]; showWho?: boolean }) {
  return (
    // En el celular cada fila es una tarjeta: una tabla de tres columnas no cabe en 390 px.
    <div className="md:overflow-x-auto md:rounded-2xl md:border md:border-neutral-200 md:bg-white">
      <table className="block w-full border-collapse text-[15px] md:table md:min-w-[640px]">
        <thead className="hidden md:table-header-group">
          <tr className="bg-neutral-50 text-left text-[13px] text-neutral-500">
            <th className="px-5 py-4 font-medium">Norma</th>
            <th className="px-5 py-4 font-medium">Cómo ayuda TALMA</th>
            {showWho && <th className="px-5 py-4 font-medium">Aplica a</th>}
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {rows.map(([law, how, who]) => (
            <tr key={law} className="mb-2.5 block rounded-xl border border-neutral-200 bg-white p-4 md:mb-0 md:table-row md:rounded-none md:border-0 md:border-t md:p-0">
              <td className="mb-1.5 block font-medium text-neutral-950 md:mb-0 md:table-cell md:w-[38%] md:px-5 md:py-4 md:align-top">{law}</td>
              <td className="block text-neutral-700 md:table-cell md:px-5 md:py-4 md:align-top">{how}</td>
              {showWho && <td className="mt-2.5 block text-[13px] text-neutral-500 md:mt-0 md:table-cell md:px-5 md:py-4 md:align-top md:text-[15px] md:text-neutral-700">{who}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Compliance() {
  return (
    <section id="cumplimiento" className="bg-neutral-50 py-20 sm:py-[120px]">
      <Wrap>
        <div className="mb-10 grid max-w-[820px] gap-[18px] sm:mb-14">
          <RevealText className="font-display text-[clamp(34px,5vw,68px)] leading-[1.02] font-semibold tracking-[-.05em] text-neutral-950">
            Le ayuda a cumplir, y a demostrar que cumplió.
          </RevealText>
          <p className="max-w-[62ch] text-[17px] leading-relaxed text-neutral-700 sm:text-lg">
            TALMA le da el registro que la ley espera: qué se reportó, cuándo, quién lo atendió y cómo se resolvió.
          </p>
        </div>

        <LawTable rows={LAWS} />
        <p className="mt-4 text-[13px] text-neutral-500">Esta tabla es informativa y no constituye asesoría legal.</p>
      </Wrap>
    </section>
  );
}
