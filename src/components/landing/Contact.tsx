// src/components/landing/Contact.tsx
// ═══════════════════════════════════════════════════════════════════════════
// CIERRE + CONTACTO
//
// Un solo formulario con dos motivos, demo o pregunta. Al cambiar de motivo,
// los campos que solo sirven para la demo se pliegan animando su altura, y
// salen del árbol de foco con `inert` (si no, el tabulador entraría en
// campos invisibles). Los valores plegados NO se envían en una pregunta.
//
// Envía a `POST /contact-requests` de la API de Cliente (ver contact.api.ts).
// Si falla, el formulario lo dice y ofrece el correo de contacto. Nunca enseña
// «recibido» si no lo fue: es el único acuse que recibe esa persona, porque el
// servidor no le manda correo.
//
// Cualquier «Agendar una demo» de la página dispara OPEN_DEMO_EVENT: esta
// sección lo escucha, se pone en modo demo, baja hasta aquí y enfoca el
// primer campo.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CONTACT_LIMITS, ContactError, contactApi, type ContactIntent } from '../../api/contact.api';
import { OPEN_DEMO_EVENT, prefersReducedMotion } from './motion';
import RevealText from './RevealText';
import { Segmented, Wrap } from './ui';

// El valor es lo que se guarda en la base, así que va en inglés; la etiqueta
// es lo que se lee.
const ORG_TYPES = [
  { value: 'school', label: 'Escuela' },
  { value: 'university', label: 'Universidad o preparatoria' },
  { value: 'clinic', label: 'Clínica u hospital' },
  { value: 'hospitality', label: 'Hotel o restaurante' },
  { value: 'company', label: 'Empresa' },
  { value: 'other', label: 'Otro' },
];
const REPORTERS = [
  { value: 'lt_200', label: 'Menos de 200' },
  { value: '200_1000', label: 'De 200 a 1,000' },
  { value: '1000_5000', label: 'De 1,000 a 5,000' },
  { value: 'gt_5000', label: 'Más de 5,000' },
];

type Field = 'name' | 'organization' | 'email' | 'message';
const MESSAGES: Record<Field, string> = {
  name: 'Escriba su nombre.',
  organization: 'Escriba el nombre de su organización.',
  email: 'Escriba un correo válido, por ejemplo nombre@escuela.mx.',
  message: 'Escriba su pregunta.',
};

const input = 'w-full min-w-0 rounded-md border border-white/18 bg-white/6 px-3.5 py-3 text-base text-white transition-colors hover:border-white/35 focus:border-white focus:bg-white/10 focus:outline-none aria-[invalid=true]:border-red-300';

function F({ id, label, optional, error, children }: { id: string; label: ReactNode; optional?: boolean; error?: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-[7px]">
      <label htmlFor={id} className="text-sm font-medium text-white/90">
        {label}{optional && <small className="ml-1 font-normal text-white/55">(opcional)</small>}
      </label>
      {children}
      {error && <span id={`${id}-err`} className="text-[13px] text-red-200">{error}</span>}
    </div>
  );
}

/** Al cambiar, el texto entra con un fundido corto: se nota qué cambió sin que salte. */
function Swap({ children, k }: { children: ReactNode; k: string }) {
  return <span key={k} className="inline-block motion-safe:animate-[swap_.35s_ease]">{children}</span>;
}

function Select({ id, options, value, onChange }: { id: string; options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${input} cursor-pointer appearance-none pr-9`}>
        {options.map((o) => <option key={o.value} value={o.value} className="bg-white text-neutral-950">{o.label}</option>)}
      </select>
      <svg viewBox="0 0 12 8" className="pointer-events-none absolute top-1/2 right-3.5 h-2 w-3 -translate-y-1/2 text-white" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
    </div>
  );
}

/**
 * `hasFree`: solo se promete el plan gratis cuando el catálogo lo trae.
 * `plansHref`: en la landing los planes están en la misma página (#precios);
 * en las demás páginas el enlace lleva a /precios.
 */
export default function Contact({ hasFree, plansHref = '#precios' }: { hasFree: boolean; plansHref?: string }) {
  const section = useRef<HTMLElement>(null);
  const firstField = useRef<HTMLInputElement>(null);
  const okRef = useRef<HTMLDivElement>(null);

  const [intent, setIntent] = useState<ContactIntent>('demo');
  const [v, setV] = useState({ name: '', organization: '', email: '', phone: '', message: '', website: '', organization_type: ORG_TYPES[0].value, reporters: REPORTERS[0].value });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const isDemo = intent === 'demo';

  const set = (k: keyof typeof v) => (val: string) => {
    setV((s) => ({ ...s, [k]: val }));
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  // «Agendar una demo» desde cualquier parte de la página
  useEffect(() => {
    const onOpen = () => {
      setIntent('demo');
      setSentTo(null);
      const reduce = prefersReducedMotion();
      section.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => firstField.current?.focus({ preventScroll: true }), reduce ? 0 : 700);
    };
    window.addEventListener(OPEN_DEMO_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_DEMO_EVENT, onOpen);
  }, []);

  useEffect(() => { if (sentTo) okRef.current?.focus(); }, [sentTo]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFailure(null);
    const bad: Partial<Record<Field, string>> = {};
    if (!v.name.trim()) bad.name = MESSAGES.name;
    if (!v.organization.trim()) bad.organization = MESSAGES.organization;
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) bad.email = MESSAGES.email;
    if (!isDemo && !v.message.trim()) bad.message = MESSAGES.message;
    setErrors(bad);
    const first = Object.keys(bad)[0];
    if (first) {
      document.getElementById(`c-${first}`)?.focus();
      return;
    }

    setSending(true);
    try {
      await contactApi.send({
        intent,
        name: v.name.trim(),
        organization: v.organization.trim(),
        email: v.email.trim(),
        phone: v.phone.trim() || undefined,
        // Los campos de la demo solo viajan en una demo: plegados no cuentan.
        ...(isDemo ? { organization_type: v.organization_type, reporters: v.reporters } : {}),
        message: v.message.trim() || undefined,
        ...(v.website ? { website: v.website } : {}),
      });
      setSentTo(v.email.trim());
    } catch (err) {
      const status = err instanceof ContactError ? err.status : 0;
      setFailure(
        status === 429 ? 'Recibimos demasiadas solicitudes seguidas. Espere unos minutos y vuelva a intentarlo.'
          : status === 400 && err instanceof ContactError && err.message ? err.message
          : 'No pudimos enviar su mensaje.',
      );
    } finally {
      setSending(false);
    }
  };

  // El botón pulsado desaparece con la confirmación: el foco va al primer
  // campo y no se pierde en <body>.
  const again = () => {
    setV((s) => ({ ...s, message: '' }));
    setSentTo(null);
    requestAnimationFrame(() => firstField.current?.focus());
  };

  const err = (k: Field) => (errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `c-${k}-err` } : {});

  return (
    // `data-contact-form`: el navbar lo busca para saber si la página tiene el
    // formulario. `#contacto` no sirve: Privacidad tiene una sección con ese id.
    <section ref={section} id="contacto" data-contact-form className="bg-brand-blue py-20 text-white sm:py-[120px]">
      <Wrap>
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-[72px]">
          <div>
            {/* Juls, 22-nov-2026: era el título más grande del sitio (hasta 104 px) y
                pesaba más que el propio hero. Ahora mide lo mismo que los demás. */}
            <RevealText className="font-display text-[clamp(34px,5vw,68px)] leading-[1.02] font-semibold tracking-[-.05em] text-white">
              Empiece a escuchar hoy.
            </RevealText>
            <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-white/80">Cuéntenos de su organización y le mostramos TALMA con un caso de su giro.</p>
            <p className="mt-8 text-[15px] text-white/70">
              ¿Prefiere empezar solo?{' '}
              {plansHref.startsWith('/')
                ? <Link to={plansHref} className="font-medium text-white underline underline-offset-3">{hasFree ? 'Empiece con el plan gratis.' : 'Vea los planes.'}</Link>
                : <a href={plansHref} className="font-medium text-white underline underline-offset-3">{hasFree ? 'Empiece con el plan gratis.' : 'Vea los planes.'}</a>}
            </p>
          </div>

          <div className="min-w-0">
            {sentTo ? (
              <div ref={okRef} tabIndex={-1} className="grid justify-items-start gap-3 py-10 outline-none motion-safe:animate-[rise_.5s_cubic-bezier(.2,.8,.2,1)]">
                <img src="/landing/icons/envelope.webp" alt="" className="h-24 w-24" />
                <h3 className="font-display text-[32px] font-semibold tracking-[-.03em]">Recibimos su mensaje.</h3>
                <p className="text-[17px] text-white/80">El equipo de TALMA le escribirá a {sentTo} {isDemo ? 'para acordar la fecha de la demo' : 'con la respuesta'}.</p>
                <button type="button" onClick={again} className="mt-2 inline-flex h-11 cursor-pointer items-center rounded-md border border-white/30 px-[18px] text-[15px] font-medium transition-colors hover:border-white">
                  Enviar otro mensaje
                </button>
              </div>
            ) : (
              <div className="motion-safe:animate-[rise_.5s_cubic-bezier(.2,.8,.2,1)]">
                <Segmented label="Motivo" dark full value={intent} onChange={(i) => { setIntent(i); setErrors({}); setFailure(null); }}
                  options={[{ value: 'demo', label: 'Agendar una demo' }, { value: 'question', label: 'Tengo una pregunta' }]} />
                <form onSubmit={submit} noValidate className="mt-7 grid gap-[18px]">
                  <div className="grid gap-[18px] sm:grid-cols-2">
                    <F id="c-name" label="Nombre" error={errors.name}>
                      <input ref={firstField} id="c-name" autoComplete="name" maxLength={CONTACT_LIMITS.name} value={v.name} onChange={(e) => set('name')(e.target.value)} className={input} {...err('name')} />
                    </F>
                    <F id="c-organization" label="Organización" error={errors.organization}>
                      <input id="c-organization" autoComplete="organization" maxLength={CONTACT_LIMITS.organization} value={v.organization} onChange={(e) => set('organization')(e.target.value)} className={input} {...err('organization')} />
                    </F>
                  </div>
                  <div className="grid gap-[18px] sm:grid-cols-2">
                    <F id="c-email" label="Correo" error={errors.email}>
                      <input id="c-email" type="email" autoComplete="email" maxLength={CONTACT_LIMITS.email} value={v.email} onChange={(e) => set('email')(e.target.value)} className={input} {...err('email')} />
                    </F>
                    <F id="c-phone" label="Teléfono" optional>
                      <input id="c-phone" type="tel" autoComplete="tel" maxLength={CONTACT_LIMITS.phone} value={v.phone} onChange={(e) => set('phone')(e.target.value)} className={input} />
                    </F>
                  </div>

                  {/* Solo para la demo. Se pliega animando la altura; `inert` lo saca del tabulador. */}
                  <div inert={!isDemo}
                    className={`grid transition-[grid-template-rows,opacity,margin] duration-[450ms] ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none ${isDemo ? 'grid-rows-[1fr] opacity-100' : '-mb-[18px] grid-rows-[0fr] opacity-0'}`}>
                    <div className="-m-0.5 min-h-0 overflow-hidden p-0.5">
                      <div className="grid gap-[18px] sm:grid-cols-2">
                        <F id="c-kind" label="Tipo de organización">
                          <Select id="c-kind" options={ORG_TYPES} value={v.organization_type} onChange={set('organization_type')} />
                        </F>
                        <F id="c-size" label="Personas que podrían reportar">
                          <Select id="c-size" options={REPORTERS} value={v.reporters} onChange={set('reporters')} />
                        </F>
                      </div>
                    </div>
                  </div>

                  <F id="c-message" label={<Swap k={intent}>{isDemo ? 'Mensaje' : 'Su pregunta'}</Swap>} optional={isDemo} error={errors.message}>
                    <textarea id="c-message" maxLength={CONTACT_LIMITS.message} value={v.message} onChange={(e) => set('message')(e.target.value)} className={`${input} min-h-[110px] resize-y`} {...err('message')} />
                  </F>

                  {/* Señuelo para bots. Fuera de la pantalla con CSS y no con
                      type="hidden", que algunos bots saben saltarse; fuera del
                      tabulador y de los lectores de pantalla, así que una persona
                      no lo llena nunca. Lleno, el servidor finge el éxito. */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    <label htmlFor="c-website">Sitio web</label>
                    <input id="c-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set('website')(e.target.value)} />
                  </div>

                  <button type="submit" disabled={sending}
                    className="h-[52px] w-full cursor-pointer rounded-md bg-white text-base font-semibold text-brand-blue transition-colors hover:bg-white/90 disabled:cursor-wait disabled:opacity-70">
                    {sending ? 'Enviando…' : <Swap k={intent}>{isDemo ? 'Solicitar demo' : 'Enviar mensaje'}</Swap>}
                  </button>

                  <div aria-live="polite">
                    {failure && (
                      <p className="rounded-md border border-red-300/40 bg-red-500/10 px-3.5 py-3 text-[15px] text-white">
                        {failure} Escríbanos a <a href="mailto:contacto@talmatech.com" className="font-medium underline underline-offset-3">contacto@talmatech.com</a>.
                      </p>
                    )}
                  </div>
                  <p className="text-[13px] text-white/55">Su mensaje llega al equipo de TALMA.</p>
                </form>
              </div>
            )}
          </div>
        </div>
      </Wrap>
    </section>
  );
}
