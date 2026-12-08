// Registro único de GSAP: se importa desde aquí y no desde 'gsap', para que los
// plugins estén registrados antes de usarse.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Se consulta en el momento y no una vez al cargar: la preferencia puede cambiar con la página abierta. */
export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** «Agendar una demo» vive en sitios muy distintos (navbar, hero, precios): todos abren el formulario con este evento. */
export const OPEN_DEMO_EVENT = 'landing:open-demo';
export const openDemo = () => window.dispatchEvent(new Event(OPEN_DEMO_EVENT));
