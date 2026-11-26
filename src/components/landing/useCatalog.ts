// src/components/landing/useCatalog.ts
// El catálogo, pedido UNA vez por visita y compartido por todas las páginas.
//
// Antes lo pedía `HomePage` al montarse. Con páginas separadas eso haría una
// petición por cada cambio de página, y los precios parpadearían (esqueleto,
// cifra) cada vez que alguien va de Inicio a Precios y vuelve.
//
// Se guarda la PROMESA, no el resultado: dos páginas que lo pidan a la vez
// comparten la misma petición. Si falla, se olvida, para que la siguiente
// página lo vuelva a intentar en lugar de heredar el error para siempre.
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

/**
 * `catalog` es null mientras carga. `failed` es true si la API no contestó:
 * en ese caso los precios ofrecen el correo de contacto, nunca una cifra inventada.
 */
export function useCatalog(): { catalog: Catalog | null; failed: boolean } {
  const [catalog, setCatalog] = useState<Catalog | null>(loaded);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Sin atajo `if (loaded) return`: si el catálogo llegó entre el primer
    // pintado y este efecto, el estado inicial ya era null y la página se
    // quedaba en esqueletos. `load()` devuelve la promesa ya resuelta, así que
    // no hay petición nueva.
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
