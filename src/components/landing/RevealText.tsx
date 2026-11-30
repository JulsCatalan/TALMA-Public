// src/components/landing/RevealText.tsx
// Títulos que aparecen línea por línea, como en la maqueta aprobada.
import { useRef, type ElementType, type ReactNode } from 'react';
import { gsap, SplitText, useGSAP, prefersReducedMotion } from './motion';

type Props = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  /** El del hero entra al cargar; los demás, al llegar con el scroll. */
  onLoad?: boolean;
  id?: string;
};

export default function RevealText({ as: Tag = 'h2', className = '', children, onLoad = false, id }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let split: SplitText | null = null;
    let cancelled = false;
    // Hasta que la fuente cargue, el título espera oculto: partirlo con la
    // fuente de respaldo daría líneas que cambian al llegar Geist.
    gsap.set(el, { autoAlpha: 0 });
    document.fonts.ready.then(() => {
      if (cancelled) return;
      gsap.set(el, { autoAlpha: 1 });
      split = SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'line',
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 110,
            duration: 1,
            ease: 'expo.out',
            stagger: 0.09,
            ...(onLoad ? { delay: 0.1 } : { scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
          });
        },
      });
    });
    return () => {
      cancelled = true;
      split?.revert();
    };
  }, { scope: ref });

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
