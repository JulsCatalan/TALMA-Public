// src/components/landing/useCatalog.ts
// El catálogo, pedido UNA vez por visita y compartido por todas las páginas.
import { useEffect, useState } from 'react';
import { packagesApi, type Catalog } from '../../api/packages.api';

let pending: Promise<Catalog> | null = null;
let loaded: Catalog | null = null;

function load(): Promise<Catalog> {
  pending ??= packagesApi.catalog().then(
    (c) => (loaded = c),
    (err) => {
      pending = null;
      throw err;
    },
  );
  return pending;
}

/** `catalog` es null mientras carga. `failed` es true si la API no contestó: */
export function useCatalog(): { catalog: Catalog | null; failed: boolean } {
  const [catalog, setCatalog] = useState<Catalog | null>(loaded);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Sin atajo `if (loaded) return`: si el catálogo llegó entre el primer
    // pintado y este efecto, el estado inicial ya era null y la página se
    // quedaba en esqueletos.
    let alive = true;
    load()
      .then((c) => { if (alive) setCatalog(c); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, []);

  return { catalog, failed };
}

/** Solo se promete el plan gratis cuando el catálogo lo trae. */
export const hasFreePlan = (catalog: Catalog | null): boolean =>
  catalog?.plans.some((p) => p.monthly_price_mxn === 0) ?? false;
