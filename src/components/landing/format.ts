// src/components/landing/format.ts
// Cómo se escriben las cifras del catálogo. Vive aparte de Pricing.tsx porque
// lo usan dos componentes (la rejilla y la página de precios), y un fichero de
// componentes que exporta funciones rompe la recarga en caliente de Vite.
import { planName, sortPlans, yearlyFreeMonths, type Catalog, type Package } from '../../api/packages.api';

export const mxn = (v: number) => '$' + v.toLocaleString('es-MX');
export const num = (v: number) => v.toLocaleString('es-MX');

/** NULL es «a la medida»; 12 meses se dicen «1 año». */
export const retentionText = (r: number | null): string =>
  r === null ? 'A la medida' : r === 1 ? '1 mes' : r === 12 ? '1 año' : r % 12 === 0 ? `${r / 12} años` : `${r} meses`;

/**
 * El primer plan, en el orden de la rejilla, que tiene la función: «desde el
 * plan Estándar». Vacío si la tienen todos, o si no hay catálogo (o es el
 * viejo, que no trae el campo): entonces no se dice nada en lugar de adivinar.
 */
export function since(catalog: Catalog | null, key: keyof Package): string {
  const plans = sortPlans(catalog?.plans ?? []);
  const first = plans.find((p) => p[key] === true);
  return first && first !== plans[0] ? planName(first.tier_name) : '';
}

export const sinceText = (catalog: Catalog | null, key: keyof Package) => {
  const name = since(catalog, key);
  return name ? ` Desde el plan ${name}.` : '';
};

/** Lo que el anual ahorra, para la pastilla del interruptor: «2 meses gratis». */
export const saveLabelFor = (plans: Package[]): string => {
  const m = yearlyFreeMonths(plans);
  return m ? `${m === 1 ? '1 mes' : `${m} meses`} gratis` : '';
};
