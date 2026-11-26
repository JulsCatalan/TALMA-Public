// src/pages/CookiesPage.tsx
// Política de cookies. El TEXTO lo redactó un abogado: no se cambia ni una
// palabra. El formato vive en components/legal/LegalLayout.tsx.
import type { ReactNode } from 'react';
import { Info, Server, Settings, Shield } from 'lucide-react';
import LegalLayout, { SectionHeading } from '../components/legal/LegalLayout';

const sections = [
  { id: "introduccion", label: "1. Introducción" },
  { id: "que-son", label: "2. ¿Qué son las cookies?" },
  { id: "cookies-requeridas", label: "3. Cookies requeridas" },
  { id: "cambios", label: "4. Cambios a la política" },
];

/**
 * Una familia de cookies: número, nombre y una etiqueta corta. La etiqueta
 * «imprescindibles» va en navy; las demás en gris.
 */
function CookieCard({
  icon, number, title, badge, badgeVariant, children,
}: {
  icon: ReactNode;
  number: string;
  title: string;
  badge: string;
  badgeVariant: 'red' | 'gray';
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 p-5 sm:p-6">
      <div className="mb-3 flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-50" aria-hidden="true">{icon}</div>
        <div className="flex min-h-10 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="text-sm text-neutral-500 tabular-nums">{number}.</span>
          <span className="font-display text-[17px] font-semibold tracking-[-.01em] text-neutral-950">{title}</span>
          <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-medium ${badgeVariant === 'red' ? 'bg-brand-blue/8 text-brand-blue' : 'bg-neutral-100 text-neutral-600'}`}>
            {badge}
          </span>
        </div>
      </div>
      <div className="sm:pl-[54px]">{children}</div>
    </div>
  );
}

export default function CookiesPage() {
  return (
    <LegalLayout
      title={<>Política de Cookies{" "}
          <span>de Uso de Talma Tech</span></>}
      sections={sections}
    >
            {/* 1. Introducción */}
            <div id="introduccion">
              <SectionHeading number="1" title="Introducción" />
              <p className="text-[16.5px] leading-[1.75] text-neutral-700">
                Talma Tech emplea cookies y tecnologías similares para garantizar
                el correcto funcionamiento de la Plataforma, proteger las sesiones
                de usuario y optimizar la experiencia.
              </p>
            </div>

            {/* 2. ¿Qué son? */}
            <div id="que-son">
              <SectionHeading number="2" title="¿Qué son las cookies?" />
              <p className="text-[16.5px] leading-[1.75] text-neutral-700">
                Son pequeñas unidades de texto que se almacenan en el dispositivo
                del usuario para permitir que la Plataforma recuerde información
                entre peticiones.
              </p>
            </div>

            {/* 3. Cookies requeridas */}
            <div id="cookies-requeridas">
              <SectionHeading number="3" title="Cookies requeridas" />

              <div className="mt-6 space-y-3">

                {/* 3.1 Autenticación */}
                <CookieCard
                  icon={<Shield className="h-5 w-5 text-brand-blue" />}
                  number="1"
                  title="Cookies de autenticación"
                  badge="imprescindibles"
                  badgeVariant="red"
                >
                  <p className="mb-3 text-[15.5px] leading-relaxed text-neutral-700">
                    Incluyen tokens de sesión basados en JWT que se almacenan en
                    cookies de sesión para autenticar y mantener la sesión del
                    usuario.
                  </p>
                  <p className="text-[15.5px] leading-relaxed text-neutral-700">
                    Estas cookies son necesarias para la autenticación, la gestión
                    de sesiones y la seguridad del acceso. Si se desactivan, la
                    Plataforma no podrá autenticar al usuario ni mantener sesiones
                    activas.
                  </p>
                </CookieCard>

                {/* 3.2 Funcionales */}
                <CookieCard
                  icon={<Settings className="h-5 w-5 text-neutral-500" />}
                  number="2"
                  title="Cookies funcionales limitadas"
                  badge="no comerciales"
                  badgeVariant="gray"
                >
                  <p className="mb-3 text-[15.5px] leading-relaxed text-neutral-700">
                    Guardan preferencias de uso o configuraciones no críticas que
                    mejoran la experiencia.
                  </p>
                  <p className="text-[15.5px] leading-relaxed text-neutral-700">
                    No se usan para crear perfiles comerciales ni para publicidad.
                  </p>
                </CookieCard>

                {/* 3.3 Terceros */}
                <CookieCard
                  icon={<Server className="h-5 w-5 text-neutral-500" />}
                  number="3"
                  title="Cookies de infraestructura de terceros"
                  badge="operativas"
                  badgeVariant="gray"
                >
                  <p className="text-[15.5px] leading-relaxed text-neutral-700">
                    Para la prestación técnica del servicio, Talma Tech puede
                    utilizar servicios de almacenamiento digital a través de
                    terceros. Estos proveedores pueden usar cookies operativas
                    relacionadas con balanceo de carga, seguridad anti-abuso o
                    mantenimiento de sesión en entornos distribuidos. Su uso se
                    limita a fines operativos y de seguridad.
                  </p>
                </CookieCard>
              </div>

              {/* Note */}
              <div className="mt-5 flex gap-3 rounded-2xl border border-brand-blue/15 bg-brand-blue/4 p-5 sm:p-6">
                <Info className="mt-1 h-4 w-4 shrink-0 text-brand-blue" aria-hidden="true" />
                <p className="text-[15.5px] leading-relaxed text-neutral-700">
                  Talma Tech no utiliza cookies para publicidad ni para elaborar
                  perfiles comerciales. Las cookies no esenciales solo se usan
                  con el consentimiento cuando lleguen a implementarse (por
                  ejemplo, futuras analíticas).
                </p>
              </div>
            </div>

            {/* 4. Cambios */}
            <div id="cambios">
              <SectionHeading number="4" title="Cambios a la política" />
              <p className="text-[16.5px] leading-[1.75] text-neutral-700">
                Talma Tech podrá actualizar esta Política para reflejar cambios
                técnicos, legales u operativos. Cualquier modificación será
                publicada en la Plataforma.
              </p>
            </div>

          
    </LegalLayout>
  );
}
