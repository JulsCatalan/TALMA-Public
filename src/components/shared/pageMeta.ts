// El título y la descripción de cada página, también los que leen las redes al
// compartir un enlace. Solo los ven quienes ejecutan JS: los demás, siempre los
// de index.html.
import { useEffect } from 'react';

const TAGS: [selector: string, kind: 'title' | 'description'][] = [
  ['meta[name="description"]', 'description'],
  ['meta[property="og:description"]', 'description'],
  ['meta[name="twitter:description"]', 'description'],
  ['meta[property="og:title"]', 'title'],
  ['meta[name="twitter:title"]', 'title'],
];

/** Mientras la página está montada; al salir quedan los que había. */
export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    const full = `${title} | TALMA TECH`;
    const beforeTitle = document.title;
    document.title = full;
    const restore = TAGS.flatMap(([selector, kind]) => {
      const el = document.querySelector(selector);
      const value = kind === 'title' ? full : description;
      if (!el || !value) return [];
      const before = el.getAttribute('content');
      el.setAttribute('content', value);
      return [() => { if (before != null) el.setAttribute('content', before); }];
    });
    return () => {
      document.title = beforeTitle;
      restore.forEach((undo) => undo());
    };
  }, [title, description]);
}
