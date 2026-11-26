// src/components/landing/DashboardDemo.tsx
// ═══════════════════════════════════════════════════════════════════════════
// EL PANEL DEL HERO, TRABAJANDO SOLO
//
// Copia la Vista General del panel real de Cliente (Inter, esquinas rectas,
// fondo neutral-100, riel de 264 px escalado), para que quien llega vea el
// producto que va a usar y no una ilustración genérica.
//
// Se diseña a un ancho fijo (900 px, o 600 en compacto) y se ESCALA para
// caber. Así la maqueta es idéntica en todas las pantallas en lugar de
// reacomodarse a su manera en cada una.
//
// El ciclo: llega un aviso → entra el registro y suben los números → un
// cursor le pone prioridad → lo pasa a «En Revisión». Se pausa cuando no está
// en pantalla o la pestaña está oculta, y no corre con «reducir movimiento».
// Los datos son de ejemplo y lo dice debajo.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Bell, Download, FileText, HandCoins, Headphones, LayoutDashboard, Megaphone, Search, Shield, Users } from 'lucide-react';
import { PRIORITY, RECORD_TYPE, STATUS, type PriorityKey, type RecordTypeKey, type StatusKey } from '../../theme/semantics';
import { prefersReducedMotion, sleep } from './motion';

type Row = {
  /** Único por aparición; el folio se repite cuando el ciclo da la vuelta. */
  uid: string;
  folio: string;
  track: string;
  title: string;
  type: RecordTypeKey;
  status: StatusKey;
  prio: PriorityKey | null;
  anon?: boolean;
  date: string;
  fresh?: boolean;
};

const BASE: Row[] = [
  { uid: 'b0', folio: 'COL-2026-0042', track: 'FABT-7D31-X1K8-4H21', title: 'Trato de un docente de 3.º B', type: 'grievance', status: 'under_review', prio: 'medium', date: '17 nov' },
  { uid: 'b1', folio: 'COL-2026-0041', track: 'RV9V-JA4A-Y0TN-M3JN', title: 'Fila en la entrada por la mañana', type: 'suggestion', status: 'new', prio: 'low', date: '16 nov' },
  { uid: 'b2', folio: 'COL-2026-0040', track: '80P2-TA15-VJR4-0BD1', title: 'Cobro duplicado de colegiatura', type: 'grievance', status: 'completed', prio: 'medium', date: '14 nov' },
  { uid: 'b3', folio: 'COL-2026-0039', track: 'TAMA-3XP8-73BD-0162', title: 'Cámaras sin funcionar en el estacionamiento', type: 'grievance', status: 'awaiting_legal_response', prio: 'high', date: '12 nov' },
];

const ARRIVALS: (Omit<Row, 'uid'> & { toast: [string, string]; set: PriorityKey })[] = [
  { folio: 'COL-2026-0043', track: 'H7QK-2M9X-TR4C-8WZB', title: 'Acoso en el recreo', type: 'complaint', status: 'new', prio: null, anon: true, date: 'hoy', toast: ['Nueva denuncia anónima', 'COL-2026-0043 · Acoso en el recreo'], set: 'high' },
  { folio: 'COL-2026-0044', track: '65BZ-T991-Y5WV-HKQW', title: 'Más bancas en el patio', type: 'suggestion', status: 'new', prio: null, date: 'hoy', toast: ['Nueva sugerencia', 'COL-2026-0044 · Más bancas en el patio'], set: 'low' },
  { folio: 'COL-2026-0045', track: 'QMW1-CCVN-CHMQ-1WXH', title: 'Comentario ofensivo en el grupo de familias', type: 'complaint', status: 'new', prio: null, anon: true, date: 'hoy', toast: ['Nueva denuncia anónima', 'COL-2026-0045 · Comentario ofensivo'], set: 'critical' },
];

const TREND_BASE = [18, 22, 19, 25, 21, 27, 24, 29, 26, 31, 28, 23];
const STATUS_BASE: Record<StatusKey, number> = { new: 6, under_review: 9, awaiting_legal_response: 2, completed: 111 };
const PRIO_BASE: Record<PriorityKey, number> = { low: 48, medium: 51, high: 24, critical: 5 };
const KPI_BASE = { total: 128, complaint: 41, grievance: 52, suggestion: 35, month: 23 };

/* ── Piezas de la maqueta ─────────────────────────────────────────────── */

function MiniTag({ tone, cls = '' }: { tone: { short: string; tag: string }; cls?: string }) {
  return <span className={`inline-flex h-4 items-center px-1.5 text-[9px] font-semibold whitespace-nowrap ${tone.tag} ${cls}`}>{tone.short}</span>;
}

function RecordRow({ r, entering }: { r: Row; entering: boolean }) {
  return (
    <div data-uid={r.uid}
      className={`flex items-center gap-2.5 border-b border-neutral-100 px-3.5 py-2 transition-colors duration-700 ${r.fresh ? 'bg-brand-blue/5' : 'bg-white'} ${entering ? 'animate-[demo-row-in_.7s_cubic-bezier(.2,.8,.2,1)]' : ''}`}>
      <i className="h-[30px] w-[3px] shrink-0 transition-colors duration-500" style={{ background: r.prio ? PRIORITY[r.prio].hex : '#D4D4D4' }} />
      <div className="w-28 shrink-0">
        <b className="block font-mono text-[10.5px] font-semibold text-brand-blue">{r.folio}</b>
        <small className="block truncate font-mono text-[8.5px] text-neutral-500">{r.track}</small>
      </div>
      <div className="min-w-0 flex-1">
        <b className="block truncate text-xs font-medium">{r.title}</b>
        <div className="mt-[3px] flex items-center gap-1">
          <MiniTag tone={RECORD_TYPE[r.type]} />
          <span data-status><MiniTag tone={STATUS[r.status]} /></span>
          {r.anon && (
            <span className="inline-flex items-center gap-[3px] text-[9px] text-neutral-500">
              <Shield className="h-[9px] w-[9px]" strokeWidth={2.2} />Anónimo
            </span>
          )}
        </div>
      </div>
      <div data-prio className="flex w-11 shrink-0 justify-end">{r.prio && <MiniTag tone={PRIORITY[r.prio]} />}</div>
      <div className="w-[38px] shrink-0 text-right text-[10.5px] text-neutral-600">{r.date}</div>
    </div>
  );
}

function Trend({ data }: { data: number[] }) {
  const w = 240, h = 150, max = 40;
  const pts = data.map((v, i) => [i * (w / 11), h - 10 - (v / max) * (h - 24)] as const);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="demo-trend" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#002D56" stopOpacity=".22" /><stop offset="1" stopColor="#002D56" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[30, 70, 110].map((y) => <line key={y} x1="0" x2={w} y1={y} y2={y} stroke="#F5F5F5" />)}
      <path d={`${line} L${w} ${h} L0 ${h} Z`} fill="url(#demo-trend)" />
      <path d={line} fill="none" stroke="#002D56" strokeWidth="2" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={i === 11 ? 3.5 : 2} fill={i === 11 ? '#002D56' : '#fff'} stroke="#002D56" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

function Bars<K extends string>({ data, tones }: { data: Record<K, number>; tones: Record<K, { short: string; hex: string }> }) {
  const keys = Object.keys(data) as K[];
  const max = Math.max(...keys.map((k) => data[k]));
  return (
    <div className="py-2">
      {keys.map((k) => (
        <div key={k} className="grid grid-cols-[78px_minmax(0,1fr)_24px] items-center gap-2 px-3.5 py-1 text-[10.5px] text-neutral-600">
          <span>{tones[k].short}</span>
          <i className="relative block h-2 bg-neutral-100">
            <b className="absolute inset-y-0 left-0 transition-[width] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
              style={{ width: `${Math.max(4, (data[k] / max) * 100)}%`, background: tones[k].hex }} />
          </i>
          <em className="text-right font-semibold text-neutral-900 not-italic tabular-nums">{data[k]}</em>
        </div>
      ))}
    </div>
  );
}

function Pane({ title, aside, children, className = '' }: { title: string; aside?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`flex min-w-0 flex-col border border-neutral-200 bg-white ${className}`}>
      <div className="flex items-center border-b border-neutral-100 px-3.5 py-2 text-[12.5px] font-semibold">
        {title}{aside && <span className="ml-auto text-[10.5px] font-normal text-neutral-500">{aside}</span>}
      </div>
      {children}
    </div>
  );
}

/* ── La maqueta ────────────────────────────────────────────────────────── */

export default function DashboardDemo() {
  const slot = useRef<HTMLDivElement>(null);
  const dash = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, height: 560, compact: false });

  const [rows, setRows] = useState<Row[]>(BASE);
  const [enteringUid, setEnteringUid] = useState<string | null>(null);
  const [kpi, setKpi] = useState(KPI_BASE);
  const [bumped, setBumped] = useState(false);
  const [badge, setBadge] = useState(2);
  const [badgePop, setBadgePop] = useState(false);
  const [toast, setToast] = useState<[string, string] | null>(null);
  const [trend, setTrend] = useState(TREND_BASE);
  const [byStatus, setByStatus] = useState(STATUS_BASE);
  const [byPrio, setByPrio] = useState(PRIO_BASE);
  const [cursor, setCursor] = useState({ x: 700, y: 520, click: 0 });

  // Escala: el ancho real del hueco entre el ancho de diseño. El alto sale del contenido.
  useLayoutEffect(() => {
    const s = slot.current, d = dash.current;
    if (!s || !d) return;
    const measure = () => {
      const compact = s.clientWidth < 560;
      const designW = compact ? 600 : 900;
      setFit({ scale: Math.min(1, s.clientWidth / designW), height: d.offsetHeight, compact });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(s);
    ro.observe(d);
    return () => ro.disconnect();
  }, []);

  // El ciclo. Corre en un bucle async con bandera de cancelación; cada paso
  // espera a que la maqueta esté en pantalla y la pestaña visible.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let alive = true, visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.2 });
    if (slot.current) io.observe(slot.current);
    const waitVisible = async () => { while (alive && (!visible || document.hidden)) await sleep(400); };

    // Posición de un elemento de la maqueta, en coordenadas sin escalar.
    const pointAt = (el: Element | null | undefined, dx: number, dy: number) => {
      const d = dash.current;
      if (!el || !d) return;
      const db = d.getBoundingClientRect(), r = el.getBoundingClientRect(), s = db.width / d.offsetWidth;
      setCursor((c) => ({ ...c, x: (r.left - db.left) / s + dx, y: (r.top - db.top) / s + dy }));
    };
    const click = async () => { setCursor((c) => ({ ...c, click: c.click + 1 })); await sleep(260); };

    (async () => {
      await sleep(900);
      for (let i = 0; alive; i++) {
        await waitVisible(); if (!alive) return;
        // El folio sigue contando al dar la vuelta: si no, a partir del segundo
        // ciclo la lista enseñaba el mismo folio dos veces.
        const base = ARRIVALS[i % ARRIVALS.length];
        const folio = `COL-2026-${String(43 + i).padStart(4, '0')}`;
        const a = { ...base, folio, toast: [base.toast[0], base.toast[1].replace(base.folio, folio)] as [string, string] };

        // 1 · llega el aviso
        setToast(a.toast);
        setBadge((b) => b + 1); setBadgePop(true); setTimeout(() => setBadgePop(false), 300);
        await sleep(700); if (!alive) return;

        // 2 · entra el registro y suben los números, las barras y la gráfica
        const uid = `a${i}`;
        setRows((rs) => [{ ...a, uid, fresh: true }, ...rs].slice(0, 4));
        setEnteringUid(uid);
        setKpi((k) => ({ ...k, total: k.total + 1, [a.type]: k[a.type] + 1, month: k.month + 1 }));
        setBumped(true); setTimeout(() => setBumped(false), 900);
        setTrend((t) => [...t.slice(0, 11), t[11] + 2]);
        setByStatus((s) => ({ ...s, new: s.new + 1 }));
        setTimeout(() => setRows((rs) => rs.map((r) => (r.uid === uid ? { ...r, fresh: false } : r))), 1600);
        await sleep(1500); if (!alive) return;
        setToast(null);

        // 3 · alguien del equipo le pone prioridad
        pointAt(dash.current?.querySelector(`[data-uid="${uid}"] [data-prio]`), 10, 4);
        await sleep(1000); if (!alive) return;
        await click();
        setRows((rs) => rs.map((r) => (r.uid === uid ? { ...r, prio: a.set } : r)));
        setByPrio((p) => ({ ...p, [a.set]: p[a.set] + 1 }));
        await sleep(700); if (!alive) return;

        // 4 · y lo pasa a revisión
        pointAt(dash.current?.querySelector(`[data-uid="${uid}"] [data-status]`), 18, 6);
        await sleep(1000); if (!alive) return;
        await click();
        setRows((rs) => rs.map((r) => (r.uid === uid ? { ...r, status: 'under_review' } : r)));
        setByStatus((s) => ({ ...s, new: s.new - 1, under_review: s.under_review + 1 }));
        await sleep(900); if (!alive) return;

        pointAt(dash.current?.querySelector('[data-export]'), 30, 10);
        await sleep(1600);

        // Cada dos vueltas completas se vuelve a la base, para que los números no crezcan sin fin.
        if ((i + 1) % 6 === 0) {
          setTrend(TREND_BASE); setByStatus(STATUS_BASE); setByPrio(PRIO_BASE); setKpi(KPI_BASE); setBadge(2);
        }
      }
    })();
    return () => { alive = false; io.disconnect(); };
  }, []);

  const { scale, height, compact } = fit;
  const designW = compact ? 600 : 900;
  const kpis: [string, string | number, boolean?][] = [
    ['Total', kpi.total, true], ['Denuncias', kpi.complaint, true], ['Quejas', kpi.grievance, true],
    ['Sugerencias', kpi.suggestion, true], ['Este mes', kpi.month, true], ['Resolución', '4 d'],
  ];

  return (
    <div>
      <div ref={slot} className="relative w-full" style={{ height: height * scale }} aria-hidden="true">
        <div ref={dash}
          className="absolute top-0 left-0 grid origin-top-left overflow-hidden border border-neutral-300 bg-neutral-100 text-xs text-neutral-900 shadow-[0_30px_70px_-30px_rgba(0,45,86,.45)]"
          style={{ width: designW, transform: `scale(${scale})`, gridTemplateColumns: compact ? 'minmax(0,1fr)' : '186px minmax(0,1fr)' }}>

          {!compact && (
            <aside className="flex flex-col border-r border-neutral-200 bg-white">
              <div className="flex h-[46px] items-center gap-2 border-b border-neutral-200 px-3">
                <b className="grid h-6 w-6 place-items-center bg-brand-blue text-[10px] text-white">TT</b>
                <span className="text-[13px] font-bold tracking-tight text-brand-blue">TALMA TECH</span>
              </div>
              <RailGroup>OPERACIÓN</RailGroup>
              <RailItem on icon={LayoutDashboard}>Vista General</RailItem>
              <RailItem icon={FileText}>Registros</RailItem>
              {[['Todos', kpi.total], ['Denuncias', kpi.complaint], ['Quejas', kpi.grievance], ['Sugerencias', kpi.suggestion]].map(([l, n]) => (
                <div key={l} className="flex justify-between py-[5px] pr-3 pl-[33px] text-[11px] text-neutral-600">{l}<i className="text-[9.5px] text-neutral-500 not-italic">{n}</i></div>
              ))}
              <RailGroup>CONFIGURACIÓN</RailGroup>
              <RailItem icon={Megaphone}>Canal</RailItem>
              <RailItem icon={Users}>Gestión</RailItem>
              <RailGroup>CUENTA</RailGroup>
              <RailItem icon={HandCoins}>Suscripción</RailItem>
              <RailItem icon={Headphones}>Soporte</RailItem>
            </aside>
          )}

          <div className="flex min-w-0 flex-col">
            <div className="flex h-[46px] items-center gap-3 border-b border-neutral-200 bg-white px-[18px]">
              <span className="text-[11px] text-neutral-500">Panel / <b className="text-neutral-900">Vista General</b></span>
              <span className="ml-auto flex h-7 w-[220px] items-center gap-1.5 border border-neutral-200 bg-neutral-50 px-2 text-[11px] text-neutral-500">
                <Search className="h-[13px] w-[13px]" />Buscar
                <kbd className="ml-auto border border-neutral-200 bg-white px-1 font-mono text-[9.5px]">⌘K</kbd>
              </span>
              <span className="relative grid h-7 w-7 place-items-center text-neutral-600">
                <Bell className="h-[15px] w-[15px]" />
                <em className={`absolute top-0.5 right-px grid h-3.5 min-w-3.5 place-items-center rounded-full bg-red-500 px-[3px] text-[8.5px] font-bold text-white not-italic transition-transform duration-300 ${badgePop ? 'scale-135' : ''}`}>{badge}</em>
              </span>
              <span className="grid h-[26px] w-[26px] place-items-center rounded-full bg-brand-blue text-[10px] font-semibold text-white">MA</span>
            </div>

            <div className="flex items-center border-b border-neutral-200 bg-white px-[18px] py-3.5">
              <div>
                <h4 className="text-[17px] font-semibold tracking-tight">¡Hola Mariana!</h4>
                <p className="mt-0.5 text-[11px] text-neutral-600">Resumen de Colegio Arboleda</p>
              </div>
              <span data-export className="ml-auto flex items-center gap-1.5 bg-brand-blue px-[11px] py-[7px] text-[11px] font-semibold text-white">
                <Download className="h-[13px] w-[13px]" />Exportar Reporte
              </span>
            </div>

            <div className="grid gap-2.5 p-2.5">
              <div className="grid border border-neutral-200 bg-white" style={{ gridTemplateColumns: `repeat(${compact ? 3 : 6},minmax(0,1fr))` }}>
                {kpis.slice(0, compact ? 3 : 6).map(([label, value, counts], i) => (
                  <div key={label} className={`px-3 py-2.5 ${i ? 'border-l border-neutral-100' : 'shadow-[inset_0_3px_0_#002D56]'}`}>
                    <b className={`block text-[22px] leading-tight font-semibold tracking-tight tabular-nums transition-colors duration-300 ${counts && bumped ? 'text-brand-blue' : ''}`}>{value}</b>
                    <small className="text-[9.5px] text-neutral-500">
                      {label}{label === 'Este mes' && <span className="ml-1 bg-red-50 px-1 align-[3px] text-[9px] font-semibold text-red-700">+12%</span>}
                    </small>
                  </div>
                ))}
              </div>

              <div className="grid gap-2.5" style={{ gridTemplateColumns: compact ? 'minmax(0,1fr)' : 'minmax(0,1.7fr) minmax(0,1fr)' }}>
                <Pane title="Últimos registros" aside="Ver todos →">
                  <div>{rows.map((r) => <RecordRow key={r.uid} r={r} entering={r.uid === enteringUid} />)}</div>
                </Pane>
                {!compact && (
                  <Pane title="Tendencia mensual" aside="últimos 12 meses">
                    <div className="flex flex-1 flex-col px-3 pt-2.5 pb-1.5">
                      <Trend data={trend} />
                      <div className="mt-0.5 flex justify-between text-[8.5px] text-neutral-400"><span>dic</span><span>jun</span><span>nov</span></div>
                    </div>
                  </Pane>
                )}
              </div>

              {!compact && (
                <div className="grid grid-cols-2 gap-2.5">
                  <Pane title="Por estado"><Bars data={byStatus} tones={STATUS} /></Pane>
                  <Pane title="Prioridad"><Bars data={byPrio} tones={PRIORITY} /></Pane>
                </div>
              )}
            </div>
          </div>

          {/* Aviso de registro nuevo */}
          <div className={`absolute top-14 right-3.5 z-10 flex w-[250px] items-start gap-2.5 border border-neutral-200 bg-white px-3 py-2.5 shadow-[0_20px_40px_-12px_rgba(0,0,0,.25)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${toast ? 'translate-x-0 opacity-100' : 'translate-x-[120%] opacity-0'}`}>
            <img src="/landing/icons/bell.webp" alt="" className="h-7 w-7 shrink-0" />
            <div>
              <b className="block text-[11.5px]">{toast?.[0] ?? ''}</b>
              <span className="text-[10.5px] text-neutral-600">{toast?.[1] ?? ''}</span>
            </div>
          </div>

          {/* Cursor de «alguien del equipo» */}
          <div className="pointer-events-none absolute top-0 left-0 z-20 h-[18px] w-[18px] transition-transform duration-900 ease-[cubic-bezier(.45,0,.2,1)]"
            style={{ transform: `translate(${cursor.x}px,${cursor.y}px)` }}>
            {cursor.click > 0 && <span key={cursor.click} className="absolute -top-2 -left-2 h-5 w-5 animate-[demo-click_.5s_ease-out_forwards] rounded-full bg-brand-blue/25" />}
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] drop-shadow-[0_2px_3px_rgba(0,0,0,.35)]">
              <path d="M5 3l14 7-6 2-2 6z" fill="#0A0A0A" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
      <p className="mt-2.5 text-right text-xs text-neutral-600">Datos de ejemplo. El panel trabaja solo.</p>
    </div>
  );
}

function RailGroup({ children }: { children: ReactNode }) {
  return <div className="px-3 pt-4 pb-1.5 text-[8.5px] font-semibold tracking-[.14em] text-neutral-500">{children}</div>;
}

function RailItem({ icon: I, on = false, children }: { icon: typeof Bell; on?: boolean; children: ReactNode }) {
  return (
    <div className={`flex items-center gap-2 border-l-2 px-3 py-[7px] font-medium ${on ? 'border-brand-blue bg-neutral-100 font-semibold text-brand-blue' : 'border-transparent text-neutral-600'}`}>
      <I className="h-[13px] w-[13px]" strokeWidth={2} />{children}
    </div>
  );
}
