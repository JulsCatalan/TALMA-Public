// src/components/landing/Security.tsx
// Seguridad. Cada punto describe algo que el producto ya hace; no añadir
// aquí nada que no esté implementado (ver CLAUDE.md: adjuntos validados por
// MIME, extensión y bytes; límite de envíos por canal y remitente; los
// adjuntos en S3 mx-central-1, la plataforma y la base en EE. UU.).
import type { ReactNode } from 'react';
import RevealText from './RevealText';
import { Icon3D, Wrap } from './ui';

const POINTS: [string, string][] = [
  ['Anonimato real', 'Si alguien elige enviar de forma anónima, los campos de nombre y correo desaparecen del formulario. No se ocultan: no se envían.'],
  ['Un código en lugar de un nombre', 'Cada reporte se identifica con su código de seguimiento, sin datos de quien lo envió.'],
  ['Acceso por roles', 'Solo las personas que usted autoriza entran al panel.'],
  ['Adjuntos guardados en México', 'Las fotos, videos y audios que se adjuntan se guardan en servidores de Amazon Web Services en México.'],
  ['Conexión cifrada', 'Todo viaja por HTTPS.'],
  ['Archivos revisados', 'Cada adjunto se valida por tipo y contenido antes de aceptarse.'],
  ['Límite de envíos', 'El canal frena envíos masivos para que nadie lo sature.'],
];

/**
 * Icono y título a la izquierda, la lista de puntos a la derecha. Es el
 * trazo de esta sección; la página de Producto lo usa también para lo que
 * ve la dirección.
 */
export function SplitList({ icon, title, points, id, alt = false, children }: {
  icon: string;
  title: string;
  points: [string, ReactNode][];
  id?: string;
  /** Fondo neutral-50, para alternar con la sección de al lado. */
  alt?: boolean;
  /** Lo que va debajo de la lista, a todo el ancho. */
  children?: ReactNode;
}) {
  return (
    <section id={id} className={`py-20 sm:py-[120px] ${alt ? 'bg-neutral-50' : ''}`}>
      <Wrap>
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14">
          <div>
            <Icon3D name={icon} className="mb-6 -ml-3 h-[110px] w-[110px] md:h-[150px] md:w-[150px]" />
            <RevealText className="font-display text-[clamp(34px,5vw,68px)] leading-[1.02] font-semibold tracking-[-.05em] text-neutral-950">
              {title}
            </RevealText>
          </div>
          <ul>
            {points.map(([t, d]) => (
              <li key={t} className={`grid gap-x-5 gap-y-1.5 border-t py-[18px] last:border-b lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)] ${alt ? 'border-neutral-300/70' : 'border-neutral-200'}`}>
                <b className="font-semibold text-neutral-950">{t}</b>
                <span className="text-[15px] text-neutral-700">{d}</span>
              </li>
            ))}
          </ul>
        </div>
        {children}
      </Wrap>
    </section>
  );
}

export default function Security({ alt = false }: { alt?: boolean }) {
  return <SplitList id="seguridad" icon="shield" title="Quien reporta arriesga mucho. Así lo cuidamos." points={POINTS} alt={alt} />;
}
