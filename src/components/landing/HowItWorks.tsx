// src/components/landing/HowItWorks.tsx
// ═══════════════════════════════════════════════════════════════════════════
// «CÓMO FUNCIONA» · cinco escenas que avanza el scroll
//
// La sección mide 560vh y su contenido se queda fijo (sticky): al bajar, el
// avance elige la escena. Así cada paso se ve completo, sin depender de que
// la persona haga clic.
//
// Cada escena enseña lo que pasa DE VERDAD en ese paso:
//   1. el formulario público real (esquinas rectas, el color del cliente,
//      secciones numeradas) con el anónimo marcándose,
//   2. la confirmación real, con folio y código de seguimiento,
//   3. la lista de Registros del panel,
//   4. el detalle del caso pasando a revisión legal,
//   5. el caso completado y su expediente en PDF.
//
// Las animaciones internas van por «tiempos» (useBeats): al activarse una
// escena, cada tiempo cambia el estado. Los colores de las pastillas salen
// de `theme/semantics.ts` en cada tiempo, en vez de vivir en el CSS.
//
// El verde del formulario NO es de TALMA: es el color que eligió un colegio
// de ejemplo. En el formulario real ese color lo pone cada cliente.
//
// Las piezas del teléfono y del panel viven en `mock.tsx`, porque las páginas
// de Producto, Escuelas y Empresas enseñan las mismas pantallas.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PRIORITY, RECORD_TYPE, STATUS } from '../../theme/semantics';
import { CaseSystemPane, CaseThread, ConfirmationBody, DetailShell, FormLang, ListRow, Note, Phone, ReportFormBody, SAMPLE_CODE, SidePane, ease } from './mock';
import { ScrollTrigger, prefersReducedMotion } from './motion';
import RevealText from './RevealText';
import { Tag, Wrap } from './ui';

const STEPS: [string, string][] = [
  ['Alguien reporta', 'Elige qué enviar y decide si da su nombre. Puede adjuntar fotos, video o audio.'],
  ['Recibe un código', 'Identifica su reporte sin revelar quién es.'],
  ['Su equipo lo recibe', 'Llega al panel como nuevo. Se le pone prioridad y un responsable.'],
  ['Se investiga', 'Pasa a revisión y, si hace falta, a revisión legal. Todo queda con fecha.'],
  ['Se resuelve', 'Se cierra y el expediente sale en PDF.'],
];

/**
 * Cuántos «tiempos» de la escena han pasado desde que se activó.
 * Con «reducir movimiento» salta directo al estado final.
 */
function useBeats(active: boolean, beats: number[]): number {
  const [n, setN] = useState(0);
  const key = beats.join(',');
  useEffect(() => {
    const marks = key.split(',').map(Number);
    if (!active) {
      const t = setTimeout(() => setN(0), 0);
      return () => clearTimeout(t);
    }
    if (prefersReducedMotion()) {
      const t = setTimeout(() => setN(marks.length), 0);
      return () => clearTimeout(t);
    }
    const ts = marks.map((ms, i) => setTimeout(() => setN(i + 1), ms));
    return () => ts.forEach(clearTimeout);
  }, [active, key]);
  return n;
}

/* ── Piezas de las escenas ──────────────────────────────────────────────── */

function Callout({ n, title, text, top, show }: { n: number; title: string; text: string; top: number; show: boolean }) {
  return (
    <div className={`absolute left-[330px] flex w-[270px] items-start gap-2.5 text-white ${ease} ${show ? 'translate-x-0 opacity-100' : 'translate-x-3.5 opacity-0'}`} style={{ top }}>
      <i className="mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-brand-blue not-italic">{n}</i>
      <div>
        <b className="block text-[15px] leading-snug font-semibold">{title}</b>
        <span className="mt-0.5 block text-[13px] leading-snug text-white/75">{text}</span>
      </div>
    </div>
  );
}

/* ── Escena 1 · el formulario público ───────────────────────────────────── */

function SceneForm({ active, compact }: { active: boolean; compact: boolean }) {
  // tipo elegido · anónimo marcado · campos fuera · aviso · baja · botón
  const t = useBeats(active, [600, 1400, 2000, 2300, 3000, 4800]);
  const screen = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState(0);

  // Cuánto sube el formulario para que el botón quede a la vista. Se mide con
  // los campos de identidad ya fuera (t ≥ 3), que es cuando baja.
  useLayoutEffect(() => {
    if (t < 3) return;
    const s = screen.current, c = content.current;
    if (s && c) setScroll(Math.max(0, c.offsetHeight + c.offsetTop - s.clientHeight + 10));
  }, [t]);

  return (
    <>
      <Phone compact={compact}>
        <div ref={screen} className="absolute inset-0 overflow-hidden pt-9">
          <div ref={content} className="grid gap-1.5 px-[9px] pb-3 transition-transform duration-[1600ms] ease-[cubic-bezier(.6,0,.2,1)] motion-reduce:transition-none"
            style={{ transform: `translateY(${t >= 5 ? -scroll : 0}px)` }}>
            <ReportFormBody t={t} />
          </div>
        </div>
      </Phone>
      {!compact && (
        <>
          <Callout n={1} top={70} show={active} title="Elige qué enviar" text="Denuncia, queja o sugerencia." />
          <Callout n={2} top={175} show={t >= 2} title="Marca «Enviar de forma anónima»" text="Nombre y correo salen del formulario: no se ocultan, no se envían." />
          <Callout n={3} top={290} show={t >= 5} title="Adjunta evidencia" text="Fotos, video o audio." />
        </>
      )}
    </>
  );
}

/* ── Escena 2 · la confirmación ─────────────────────────────────────────── */

function SceneCode({ active, compact }: { active: boolean; compact: boolean }) {
  const t = useBeats(active, [500, 1100]);
  return (
    <>
      <Phone compact={compact}>
        <div className="flex h-full flex-col justify-center gap-1.5 px-[9px] pt-11 pb-3">
          <FormLang />
          <ConfirmationBody t={t} />
        </div>
      </Phone>
      {!compact && (
        <>
          <Callout n={1} top={120} show={active} title="Lo supo antes de enviar" text="La promesa del código aparece en el formulario, no solo al final." />
          <Callout n={2} top={240} show={t >= 2} title="Sin datos personales" text="El código identifica el reporte, no a la persona." />
        </>
      )}
    </>
  );
}

/* ── Escena 3 · llega a Registros ───────────────────────────────────────── */

const LIST = [
  { folio: 'COL-2026-0042', track: 'FABT-7D31-X1K8-4H21', title: 'Trato de un docente de 3.º B', type: RECORD_TYPE.grievance, status: STATUS.under_review, prio: PRIORITY.medium, date: '17 nov' },
  { folio: 'COL-2026-0041', track: 'RV9V-JA4A-Y0TN-M3JN', title: 'Fila en la entrada por la mañana', type: RECORD_TYPE.suggestion, status: STATUS.new, prio: PRIORITY.low, date: '16 nov' },
  { folio: 'COL-2026-0040', track: '80P2-TA15-VJR4-0BD1', title: 'Cobro duplicado de colegiatura', type: RECORD_TYPE.grievance, status: STATUS.completed, prio: PRIORITY.medium, date: '14 nov' },
];

function SceneList({ active }: { active: boolean }) {
  // entra · aviso · prioridad · aviso · responsable · aviso
  const t = useBeats(active, [500, 900, 1700, 2000, 2400, 2700]);
  return (
    <div className="absolute inset-x-0 top-0">
      <div className="border border-neutral-300 bg-white text-neutral-900 shadow-[0_30px_70px_-24px_rgba(0,0,0,.55)]">
        <div className="flex items-center border-b border-neutral-100 px-4 py-[11px] text-[13.5px] font-semibold">Registros<span className="ml-auto text-[11px] font-normal text-neutral-500">1–4 de 43 · página 1</span></div>
        <div className="flex border-b border-neutral-100 px-4 py-2.5">
          {['Todos 43', 'Nuevas 6', 'En Revisión 9', 'Esp. Legal 2', 'Completadas 26'].map((s, i) => (
            <span key={s} className={`-ml-px border px-2.5 py-[5px] text-[11px] first:ml-0 ${i ? 'border-neutral-200 text-neutral-700' : 'border-brand-blue bg-brand-blue text-white'}`}>{s}</span>
          ))}
        </div>
        <div className={`grid overflow-hidden bg-brand-blue/5 ${ease} ${t >= 1 ? 'grid-rows-[1fr] border-b border-neutral-100 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
          <div className="min-h-0">
            <ListRow folio="COL-2026-0043" track={SAMPLE_CODE} title="Acoso en el recreo" date="hoy"
              stripe={t >= 3 ? PRIORITY.high.hex : '#D4D4D4'}
              tags={<><Tag tone={RECORD_TYPE.complaint} size="xs" square /><Tag tone={STATUS.new} size="xs" square /><span className="text-[9px] text-neutral-500">Anónimo</span></>}
              extra={<span className={`bg-neutral-100 px-1.5 py-0.5 text-[9.5px] text-neutral-700 ${ease} ${t >= 5 ? 'opacity-100' : 'opacity-0'}`}>Responsable: Coordinación</span>}
              prio={<span className={`${ease} ${t >= 3 ? 'scale-100 opacity-100' : 'scale-60 opacity-0'}`}><Tag tone={PRIORITY.high} size="xs" square /></span>} />
          </div>
        </div>
        {LIST.map((r) => (
          <div key={r.folio} className="border-b border-neutral-100 last:border-0">
            <ListRow {...r} stripe={r.prio.hex} tags={<><Tag tone={r.type} size="xs" square /><Tag tone={r.status} size="xs" square /></>} prio={<Tag tone={r.prio} size="xs" square />} />
          </div>
        ))}
      </div>
      <div className="mt-3.5 flex flex-wrap gap-2.5">
        <Note show={t >= 2}>Llegó un registro nuevo</Note>
        <Note show={t >= 4}>Prioridad: Alta</Note>
        <Note show={t >= 6}>Asignado a Coordinación</Note>
      </div>
    </div>
  );
}

/* ── Escenas 4 y 5 · el detalle del caso ────────────────────────────────── */

function SceneInvestigate({ active }: { active: boolean }) {
  // comentario · pasa a legal · aviso · respuesta legal · aviso
  const t = useBeats(active, [500, 1100, 1300, 1900, 2100]);
  return (
    <div className="absolute inset-x-0 top-0">
      <DetailShell status={<span className={ease}><Tag tone={t >= 2 ? STATUS.awaiting_legal_response : STATUS.under_review} size="sm" square /></span>}>
        <CaseThread t={t} />
        <CaseSystemPane />
      </DetailShell>
      <div className="mt-3.5 flex flex-wrap gap-2.5">
        <Note show={t >= 3}>Pasó a revisión legal</Note>
        <Note show={t >= 5}>Llegó la respuesta legal</Note>
      </div>
    </div>
  );
}

function SceneResolve({ active }: { active: boolean }) {
  // aviso · exportar · expediente · aviso
  const t = useBeats(active, [400, 700, 1300, 1600]);
  return (
    <div className="absolute inset-x-0 top-0">
      <DetailShell status={<Tag tone={STATUS.completed} size="sm" square />}>
        <div className="border border-neutral-200 bg-white">
          <div className="border-b border-neutral-100 px-3.5 py-2 text-[12.5px] font-semibold">Expediente</div>
          <div className="grid gap-3 px-3.5 py-2.5">
            <span className={`flex items-center gap-1.5 justify-self-start bg-brand-blue px-3 py-2 text-[11px] font-semibold text-white ${ease} ${t >= 2 ? 'scale-95' : ''}`}>Exportar Reporte · PDF</span>
            <div className={`flex items-center gap-2.5 border border-neutral-200 bg-white px-3 py-2.5 ${ease} ${t >= 3 ? 'translate-y-0 opacity-100' : 'translate-y-2.5 opacity-0'}`}>
              <img src="/landing/icons/check-mark.webp" alt="" className="h-[34px] w-[34px]" />
              <div><b className="block font-mono text-xs">COL-2026-0043.pdf</b><span className="text-[10.5px] text-neutral-600">Expediente completo: reporte, comentarios y respuesta legal.</span></div>
            </div>
          </div>
        </div>
        <SidePane title="Resolución" rows={[
          ['Tiempo para cerrar', <span key="d" className="text-[30px] font-semibold tracking-tight">4 d</span>], ['Última actualización', '22 nov 2026'],
        ]} />
      </DetailShell>
      <div className="mt-3.5 flex flex-wrap gap-2.5">
        <Note show={t >= 1}>Caso completado</Note>
        <Note show={t >= 4}>Expediente listo en PDF</Note>
      </div>
    </div>
  );
}

/* ── La sección ─────────────────────────────────────────────────────────── */

export default function HowItWorks() {
  const section = useRef<HTMLElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const [step, setStep] = useState(0);
  const [fit, setFit] = useState({ scale: 1, compact: false });

  // El lienzo de las escenas mide 640×480 y se escala al hueco.
  useLayoutEffect(() => {
    const s = slot.current;
    if (!s) return;
    const measure = () => setFit({ scale: Math.min(1, s.clientWidth / 640), compact: s.clientWidth < 600 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(s);
    return () => ro.disconnect();
  }, []);

  // El scroll decide la escena. Las barras de avance se mueven por estilo
  // directo, sin pasar por el estado: cambian en cada fotograma del scroll.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top+=64',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = self.progress;
        setStep(Math.min(4, Math.floor(p * 5)));
        bars.current.forEach((b, i) => b?.style.setProperty('--f', String(Math.max(0, Math.min(1, p * 5 - i)))));
      },
    });
    // ScrollTrigger mide dónde empieza la sección una vez. Si lo de arriba
    // cambia de alto después (el hero del celular se encoge al medirse, llegan
    // los precios), la medida queda vieja: los pasos cambiaban tarde y la
    // última barra no se llenaba. Se vuelve a medir cuando cambia el alto.
    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => st.refresh());
    });
    ro.observe(document.body);
    return () => { ro.disconnect(); cancelAnimationFrame(frame); st.kill(); };
  }, []);

  // Clic en una barra: baja hasta la mitad del tramo de ese paso.
  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 64;
    const span = el.offsetHeight - (window.innerHeight - 64);
    window.scrollTo({ top: top + span * ((i + 0.5) / 5), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const { scale, compact } = fit;
  const scenes = [
    <SceneForm key={0} active={step === 0} compact={compact} />,
    <SceneCode key={1} active={step === 1} compact={compact} />,
    <SceneList key={2} active={step === 2} />,
    <SceneInvestigate key={3} active={step === 3} />,
    <SceneResolve key={4} active={step === 4} />,
  ];

  return (
    <section ref={section} id="como-funciona" aria-label="Cómo funciona" className="relative h-[560vh] bg-brand-blue text-white">
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] items-start overflow-hidden pt-5 lg:items-center lg:pt-0">
        <Wrap>
          {/* En el celular la columna de texto se disuelve (`contents`) para que
              el orden sea escena → paso → barras; en escritorio, texto a la izquierda. */}
          <div className="grid items-center gap-[18px] lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
            <div className="contents lg:block">
              <RevealText className="hidden font-display text-[clamp(34px,4vw,56px)] leading-none font-semibold tracking-[-.05em] text-white lg:block">Cómo funciona</RevealText>
              {/* En el celular el título no se ve, pero los pasos (h3) necesitan
                  de qué colgar para quien navega por encabezados. */}
              <h2 className="sr-only lg:hidden">Cómo funciona</h2>

              {/* Solo el paso actual; al cambiar, el anterior se va y el nuevo sube con un fundido. */}
              <ol className="relative order-2 min-h-[170px] lg:order-none lg:mt-10 lg:min-h-[210px]" aria-live="polite">
                {STEPS.map(([title, text], i) => {
                  const on = i === step;
                  return (
                    <li key={title} aria-hidden={!on}
                      className={`absolute inset-x-0 top-0 transition-[opacity,transform] duration-[550ms] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${on ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-[18px] opacity-0'}`}>
                      <span className="font-mono text-[15px] text-white/60">Paso {i + 1} de 5</span>
                      <h3 className="mt-1.5 mb-2 font-display text-[28px] leading-[1.05] font-semibold tracking-[-.04em] text-white lg:mt-2.5 lg:mb-3.5 lg:text-[clamp(30px,3.2vw,44px)]">{title}</h3>
                      <p className="max-w-[36ch] text-[17px] leading-normal text-white/85 lg:text-[19px]">{text}</p>
                    </li>
                  );
                })}
              </ol>

              {/* Avance: cada barra se llena con su tramo de scroll. Clic = ir a ese paso. */}
              <div className="order-3 mt-1 flex gap-1.5 lg:order-none lg:mt-7">
                {STEPS.map(([title], i) => (
                  <button key={title} type="button" onClick={() => goTo(i)} aria-label={`Ir al paso ${i + 1}: ${title}`}
                    className="group relative flex-1 cursor-pointer py-2 before:absolute before:inset-x-0 before:-inset-y-3">
                    <i className="relative block h-[3px] overflow-hidden rounded-sm bg-white/20 transition-colors group-hover:bg-white/35">
                      <b className="absolute inset-0 origin-left bg-white" style={{ transform: 'scaleX(var(--f,0))' }}
                        ref={(n) => { bars.current[i] = n; }} />
                    </i>
                  </button>
                ))}
              </div>
            </div>

            {/* Las escenas */}
            <div ref={slot} className="relative order-1 mx-auto w-full max-w-[640px] lg:order-none" style={{ height: 480 * scale }} aria-hidden="true">
              <div className="absolute top-0 left-0 h-[480px] w-[640px] origin-top-left text-neutral-900" style={{ transform: `scale(${scale})` }}>
                {scenes.map((s, i) => (
                  <div key={i} className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${i === step ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none translate-y-5 scale-[.98] opacity-0'}`}>
                    {s}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Wrap>
      </div>
    </section>
  );
}
