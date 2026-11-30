// src/components/shared/pendingFocus.ts
// Al cambiar de página, App.tsx lleva el foco a `#contenido`.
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
