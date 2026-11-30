// src/api/packages.api.ts
// LOS PLANES, LEÍDOS DEL BACKEND Antes esta lista estaba ESCRITA A MANO en
// `HomePage.tsx`, y para cuando se conectó ya mentía:
import { handleResponse } from './http';

const API_URL = import.meta.env.VITE_API_URL || '/api';

/** Tal y como lo devuelve el backend: en inglés y con los precios en MXN. */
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
  /** En el catálogo nuevo significa «el plan YA la incluye» (solo Enterprise). */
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

/** `addons` va FUERA de `data` desde el contrato final (19-nov-2026): */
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
 * asesoría y tres sin ella.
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
    // Con tope de 10 s: Render en frío puede no contestar nunca, y sin tope
    // la sección se quedaba en esqueletos para siempre en vez de ofrecer el
    // correo.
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

/** `tier_name` viaja en inglés porque de esa columna tiran los otros dos repos. */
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
 * mensualidades.
 */
export const yearlyFreeMonths = (plans: Package[]): number => {
  const paid = plans.filter((p) => (p.monthly_price_mxn ?? 0) > 0 && p.yearly_price_mxn != null);
  if (!paid.length) return 0;
  return Math.max(0, Math.floor(Math.min(...paid.map((p) => 12 - p.yearly_price_mxn! / p.monthly_price_mxn!))));
};

/** 1 → «un mes», 2 → «dos meses», n → «n meses». */
export const monthsText = (n: number): string => (n === 1 ? 'un mes' : n === 2 ? 'dos meses' : `${n} meses`);
