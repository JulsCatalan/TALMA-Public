// src/api/packages.api.ts
// ═══════════════════════════════════════════════════════════════════════════
// LOS PLANES, LEÍDOS DEL BACKEND
//
// Antes esta lista estaba ESCRITA A MANO en `HomePage.tsx`, y para cuando se
// conectó ya mentía: anunciaba «Avanzado · 8 usuarios» cuando el plan real
// daba 10, y seguía ofreciendo un «Pro» que se había retirado del catálogo.
// Nadie hizo nada mal — es lo que pasa siempre que el mismo dato vive en dos
// sitios y solo uno es el que cobra.
//
// Un precio equivocado en la portada es peor que un precio feo: es lo
// primero que ve quien está decidiendo, y lo que se le cobra después no
// coincide con lo que se le prometió.
//
// ── CATÁLOGO NUEVO (aprobado por Juls el 18-nov-2026, todavía NO en la base) ──
// Gratis · Estándar · Profesional · Enterprise, más la asesoría legal como
// complemento. El endpoint va a añadir campos (`kind`, `max_records_per_month`,
// `can_export`…) y `tier_name` cambia de valores. Este módulo acepta las dos
// formas, la de hoy y la nueva, para que la landing no dependa del orden en
// que se desplieguen backend y frontend. Ver `normalize()`.
// ═══════════════════════════════════════════════════════════════════════════
import { handleResponse } from './http';

const API_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Tal y como lo devuelve el backend: en inglés y con los precios en MXN.
 * Los campos opcionales son los del catálogo nuevo; un backend anterior no
 * los manda.
 */
export interface Package {
  id?: string;
  name?: string;
  tier_name: string;
  slug?: string;
  description?: string | null;
  /** 'plan' para la rejilla; 'addon' para complementos como la asesoría legal. */
  kind?: 'plan' | 'addon';
  /** NULL = «a cotizar» (Enterprise). Es a propósito: un flag aparte podría quedar desincronizado del precio. */
  monthly_price_mxn: number | null;
  yearly_price_mxn: number | null;
  max_users: number | null;
  /** 0 = sin extras · NULL = sin tope */
  max_extra_users?: number | null;
  extra_user_price_mxn?: number | null;
  /** NULL = sin tope */
  max_records_per_month?: number | null;
  /** NULL = a la medida */
  retention_months?: number | null;
  can_export?: boolean;
  email_notifications?: boolean;
  monthly_summary?: boolean;
  document_library?: boolean;
  /**
   * En el catálogo nuevo significa «el plan YA la incluye» (solo Enterprise).
   * En el de hoy significaba «esta es la versión con asesoría» de un plan.
   */
  has_legal_advisory: boolean;
  display_order?: number;
}

/** Lo que la landing necesita, ya separado: la rejilla y los dos complementos. */
export interface Catalog {
  plans: Package[];
  legalAddon: Package | null;
  /** El usuario extra. Solo lo enseña la página de precios. */
  extraUserAddon: Package | null;
}

/**
 * `addons` va FUERA de `data` desde el contrato final (19-nov-2026): así un
 * complemento nunca se pinta como tarjeta de plan —«Asesoría legal $899»
 * parecería contratable por sí sola, y no lo es—. El backend de hoy lo manda
 * como array de filas `kind = 'addon'`; se acepta también un objeto por clave
 * (`{ legal_advisory, extra_user }`) para no depender de esa forma concreta.
 */
type RawAddons = Package[] | Record<string, Package | null | undefined> | undefined;

/** Hay dos complementos (asesoría y usuario extra): se elige por slug, nunca «el primero». */
const findAddon = (addons: RawAddons, data: Package[], slug: string, key: string): Package | null => {
  const list = Array.isArray(addons) ? addons : addons ? Object.values(addons) : [];
  const keyed = !Array.isArray(addons) && addons ? addons[key] : undefined;
  // Respaldo: un backend intermedio que aún mezclara complementos en `data`.
  const candidates = [...list, ...data.filter((p) => p.kind === 'addon')];
  return keyed ?? candidates.find((p) => p?.slug === slug) ?? null;
};

/**
 * El catálogo de hoy no trae `kind`: son seis planes cruzados, tres con
 * asesoría y tres sin ella. Mostrarlos así en la rejilla nueva repetiría
 * «Starter» dos veces, así que mientras no exista `kind` se enseñan solo
 * los tres sin asesoría. Esa rama se puede borrar cuando la migración esté
 * en producción.
 */
const normalize = (data: Package[], addons: RawAddons): Catalog => {
  const hasKind = data.some((p) => p.kind);
  if (!hasKind) {
    return { plans: data.filter((p) => !p.has_legal_advisory), legalAddon: null, extraUserAddon: null };
  }
  return {
    plans: data.filter((p) => p.kind === 'plan'),
    legalAddon: findAddon(addons, data, 'legal-advisory', 'legal_advisory'),
    extraUserAddon: findAddon(addons, data, 'extra-user', 'extra_user'),
  };
};

export const packagesApi = {
  catalog: async (): Promise<Catalog> => {
    // Con tope de 10 s: Render en frío puede no contestar nunca, y sin tope la
    // sección se quedaba en esqueletos para siempre en vez de ofrecer el correo.
    // Sin `Content-Type`: un GET no lleva cuerpo, y esa cabecera obligaba a una
    // petición previa de CORS.
    const res = await fetch(`${API_URL}/subscription/packages`, {
      signal: AbortSignal.timeout(10_000),
      credentials: 'omit',
    });
    const json = (await handleResponse<Package[]>(res)) as { data?: Package[]; addons?: RawAddons };
    const catalog = normalize(json.data ?? [], json.addons);
    // Un catálogo vacío es un fallo, no «no hay planes»: sin esto la sección
    // enseñaba una rejilla vacía y ni precios ni el correo de contacto.
    if (catalog.plans.length === 0) throw new Error('empty catalog');
    return catalog;
  },
};

/**
 * `tier_name` viaja en inglés porque de esa columna tiran los otros dos
 * repos. La traducción vive aquí, en el único sitio que la enseña a un
 * visitante — igual que en el panel del cliente.
 *
 * Lleva los valores de los DOS catálogos. Si faltara uno, se pintaría el
 * valor crudo en inglés, que es el bug que el panel ya corrigió una vez.
 */
const NAME: Record<string, string> = {
  // catálogo nuevo
  free: 'Gratis',
  standard: 'Estándar',
  professional: 'Profesional',
  enterprise: 'Enterprise',
  // catálogo de hoy
  starter: 'Starter',
  pro: 'Pro',
  advanced: 'Avanzado',
  premium: 'Premium',
};

export const planName = (tier: string): string =>
  NAME[tier?.toLowerCase()] ?? (tier ? tier.charAt(0).toUpperCase() + tier.slice(1) : '');

/** El orden de la rejilla: el que diga la base y, si no lo dice, de más barato a más caro (Enterprise al final). */
export const sortPlans = (plans: Package[]): Package[] =>
  [...plans].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0) || (a.monthly_price_mxn ?? Infinity) - (b.monthly_price_mxn ?? Infinity));

/** NULL en el precio mensual es «a cotizar», no cero. */
export const isQuoted = (p: Package): boolean => p.monthly_price_mxn == null;
export const isFree = (p: Package): boolean => p.monthly_price_mxn === 0;

/**
 * Cuántos meses enteros regala el pago anual, comparado con doce
 * mensualidades. Se toma el plan que MENOS ahorra, para que la frase sea
 * cierta en todos. 0 si no hay planes de pago con precio anual.
 * Se calcula y no se escribe: si cambia un precio, cambia la frase.
 */
export const yearlyFreeMonths = (plans: Package[]): number => {
  const paid = plans.filter((p) => (p.monthly_price_mxn ?? 0) > 0 && p.yearly_price_mxn != null);
  if (!paid.length) return 0;
  return Math.max(0, Math.floor(Math.min(...paid.map((p) => 12 - p.yearly_price_mxn! / p.monthly_price_mxn!))));
};

/** 1 → «un mes», 2 → «dos meses», n → «n meses». */
export const monthsText = (n: number): string => (n === 1 ? 'un mes' : n === 2 ? 'dos meses' : `${n} meses`);
