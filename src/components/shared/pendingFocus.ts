// src/components/shared/pendingFocus.ts
// Al cambiar de página, App.tsx lleva el foco a `#contenido`. Las páginas del
// canal primero enseñan «Cargando…» mientras piden la configuración, y ahí no
// hay `#contenido`: el foco caía en <body> y el lector de pantalla no se
// enteraba del cambio. Esto deja el encargo pendiente para que la página lo
// recoja cuando de verdad se monte.
let pending = false;

export function deferContentFocus(value: boolean) {
  pending = value;
}

/** Lo lee la página al montarse; leerlo lo consume. */
export function takeContentFocus() {
  const value = pending;
  pending = false;
  return value;
}
