// src/components/landing/motion.ts
// Registro único de GSAP para la landing. Se importa desde aquí y no desde
// 'gsap' directamente.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Se consulta en el momento y no una vez al cargar: */
export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Los botones de «Agendar una demo» viven en sitios muy distintos (navbar,
 * hero, precios).
 */
export const OPEN_DEMO_EVENT = 'landing:open-demo';
export const openDemo = () => window.dispatchEvent(new Event(OPEN_DEMO_EVENT));
