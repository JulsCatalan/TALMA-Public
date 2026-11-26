// src/components/shared/Navbar.tsx
// La comparten todas las páginas. Es fija (no sticky) porque las páginas
// legales ya reservan su alto arriba; si cambia el alto (h-16), revisar el
// padding superior de esas páginas.
//
// Desde el 22-nov-2026 cada enlace lleva a su PROPIA página (aprobado por
// Juls en la ronda 3 de la maqueta): Producto · Soluciones (Escuelas,
// Empresas) · Precios · Nosotros. Antes eran anclas dentro de la landing.
//
// «Soluciones» abre un menú: con el ratón al pasar por encima, y con un clic
// o con el teclado también, porque en una tableta no hay «pasar por encima».
// Desde el 22-nov-2026 el menú es solo texto (Juls no quiso los iconos 3D ahí)
// y tiene cuatro giros: los lugares donde mucha gente tiene algo que decir.
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { openDemo } from '../landing/motion';

import { LOGIN_URL, SHOW_ABOUT, SIGNUP_URL } from './links';
import { SOLUTIONS } from './solutions';


const top = 'cursor-pointer text-sm transition-colors hover:text-brand-blue';
const topOn = 'text-brand-blue underline decoration-[1.5px] underline-offset-[9px]';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [solOpen, setSolOpen] = useState(false);
  const solBtn = useRef<HTMLButtonElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const inSolutions = SOLUTIONS.some((s) => s.to === location.pathname);

  // Bajar a /#seccion al llegar de otra página lo hace ScrollAndFocus (App.tsx),
  // que es quien sabe si hay una posición que restaurar. Desde aquí no lo sabía,
  // y al volver con «Atrás» pisaba la posición restaurada saltando al ancla.

  // Con el menú abierto en el celular, la página de atrás no debe moverse.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  // Escape cierra el menú del celular y devuelve el foco al botón que lo abrió,
  // igual que el de Soluciones. Sin esto, con teclado no había forma de salir
  // más que recorrer todos los enlaces.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); menuBtn.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Un clic fuera cierra el menú de Soluciones.
  useEffect(() => {
    if (!solOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!solBtn.current?.parentElement?.contains(e.target as Node)) setSolOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [solOpen]);

  // Toda página termina en el formulario de contacto, salvo las legales: ahí
  // la demo se pide en la landing.
  const demo = () => {
    setOpen(false);
    if (document.querySelector('[data-contact-form]')) openDemo();
    else navigate('/#contacto');
  };

  const navClass = ({ isActive }: { isActive: boolean }) => `${top} ${isActive ? topOn : 'text-neutral-600'}`;

  return (
    // `data-site` marca las páginas del sitio para el anillo de foco (index.css).
    <header data-site className="fixed inset-x-0 top-0 z-50 border-b border-neutral-200 bg-white/90 backdrop-blur-md backdrop-saturate-150">
      {/* Lo primero que alcanza el tabulador: sin él, con teclado había que
          cruzar todo el navbar en cada página. Solo se ve al enfocarlo. El
          relleno va con `focus:` porque `not-sr-only` lo pone a cero. */}
      <a href="#contenido" onClick={(e) => { e.preventDefault(); document.getElementById('contenido')?.focus(); }}
        className="sr-only rounded-md bg-brand-blue text-sm font-medium text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-10 focus:px-4 focus:py-2.5">
        Saltar al contenido
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="TALMA TECH, inicio" onClick={() => setOpen(false)}>
          <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md bg-brand-blue">
            <img src="/logo-talma.webp" alt="" className="h-full w-full object-contain" />
          </span>
          <span className="font-display text-base font-bold tracking-tight whitespace-nowrap text-brand-blue sm:text-lg">TALMA TECH</span>
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-6 lg:flex">
          <NavLink to="/producto" className={navClass}>Producto</NavLink>

          <div className="group relative"
            onKeyDown={(e) => { if (e.key === 'Escape' && solOpen) { setSolOpen(false); solBtn.current?.focus(); } }}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSolOpen(false); }}>
            <button ref={solBtn} type="button" aria-expanded={solOpen} aria-controls="menu-soluciones" onClick={() => setSolOpen((v) => !v)}
              className={`${top} inline-flex items-center gap-1.5 ${inSolutions ? topOn : 'text-neutral-600'}`}>
              Soluciones
              <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                className={`h-2.5 w-2.5 transition-transform duration-300 ease-[cubic-bezier(.3,.9,.3,1)] group-hover:rotate-180 ${solOpen ? 'rotate-180' : ''}`}>
                <path d="M2 3.5 5 6.5 8 3.5" />
              </svg>
            </button>
            {/* El relleno superior une el botón con el menú: el ratón pasa de uno al otro sin cerrarlo. */}
            <div id="menu-soluciones"
              className={`absolute top-full left-1/2 -translate-x-1/2 pt-[22px] transition-[opacity,translate,visibility] duration-200 ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 ${solOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1.5 opacity-0'}`}>
              <div className="grid w-[320px] gap-0.5 rounded-2xl border border-neutral-200 bg-white p-2 shadow-[0_30px_60px_-30px_rgba(0,45,86,.4)]">
                {SOLUTIONS.map((s) => (
                  <NavLink key={s.to} to={s.to} onClick={() => setSolOpen(false)}
                    className={({ isActive }) => `block rounded-xl px-3.5 py-3 transition-colors hover:bg-neutral-50 ${isActive ? 'bg-neutral-50' : ''}`}>
                    <b className="block font-display text-base font-semibold tracking-[-.02em] text-neutral-950">{s.label}</b>
                    <small className="mt-0.5 block text-[13.5px] leading-snug text-neutral-500">{s.text}</small>
                  </NavLink>
                ))}
              </div>
            </div>
          </div>

          <NavLink to="/precios" className={navClass}>Precios</NavLink>
          {SHOW_ABOUT && <NavLink to="/nosotros" className={navClass}>Nosotros</NavLink>}
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <a href={LOGIN_URL} className="hidden px-1.5 text-sm text-neutral-600 transition-colors hover:text-brand-blue lg:inline">
            Iniciar sesión
          </a>
          <a href={SIGNUP_URL}
            className="hidden h-9 items-center rounded-md border border-neutral-300 px-3.5 text-sm font-medium text-neutral-900 transition-colors hover:border-brand-blue hover:text-brand-blue lg:inline-flex">
            Crear cuenta
          </a>
          <button type="button" onClick={demo}
            className="relative hidden h-9 cursor-pointer items-center rounded-md bg-brand-blue px-3.5 before:absolute before:inset-x-0 before:-inset-y-1 min-[380px]:inline-flex text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-brand-blue/90">
            Agendar una demo
          </button>
          {/* Se ve de 36 px, pero el `before` lo lleva a 44 para el dedo sin cambiar el dibujo. */}
          <button ref={menuBtn} type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="menu-movil"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            className="relative grid h-9 w-9 cursor-pointer place-items-center rounded-md border border-neutral-200 text-neutral-700 before:absolute before:-inset-1 lg:hidden">
            {open ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Se abre con CSS (filas de 0fr a 1fr), como el índice de las páginas
          legales. Antes lo animaba framer-motion, que solo se usaba aquí y pesaba
          más que todo el resto del sitio junto. Cerrado, `inert` lo saca del
          teclado e `invisible` del árbol de accesibilidad; la visibilidad entra
          en la transición para que se oculte al TERMINAR de cerrarse. */}
      <div id="menu-movil" inert={!open}
        className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none lg:hidden ${open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'}`}>
        <div className="min-h-0 overflow-hidden">
          {/* Con tope de alto y su propio scroll: abierto mide unos 620 px, y con
              el teléfono de lado (o un iPhone SE con la barra del navegador) lo
              de abajo —iniciar sesión, crear cuenta, la demo— no se alcanzaba,
              porque la página de atrás está bloqueada. */}
          <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-neutral-200 bg-white">
                <nav aria-label="Principal" className="mx-auto max-w-7xl px-4 pt-2 pb-6 sm:px-6">
                  <MobileLink to="/producto" onGo={() => setOpen(false)}>Producto</MobileLink>
                  <p className="pt-3.5 pb-0.5 text-[13px] text-neutral-500">Soluciones</p>
                  {SOLUTIONS.map((s) => <MobileLink key={s.to} to={s.to} sub onGo={() => setOpen(false)}>{s.label}</MobileLink>)}
                  <MobileLink to="/precios" onGo={() => setOpen(false)}>Precios</MobileLink>
                  {SHOW_ABOUT && <MobileLink to="/nosotros" onGo={() => setOpen(false)}>Nosotros</MobileLink>}
                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    <a href={LOGIN_URL} className="flex h-11 items-center justify-center rounded-md border border-neutral-300 text-sm font-medium text-neutral-900">
                      Iniciar sesión
                    </a>
                    <a href={SIGNUP_URL} className="flex h-11 items-center justify-center rounded-md border border-neutral-300 text-sm font-medium text-neutral-900">
                      Crear cuenta
                    </a>
                    {/* En la barra solo cabe desde 380 px; aquí está siempre. */}
                    <button type="button" onClick={demo}
                      className="col-span-2 flex h-11 cursor-pointer items-center justify-center rounded-md bg-brand-blue text-sm font-medium text-white">
                      Agendar una demo
                    </button>
                  </div>
                </nav>
          </div>
        </div>
      </div>
    </header>
  );
}

function MobileLink({ to, sub = false, onGo, children }: { to: string; sub?: boolean; onGo: () => void; children: string }) {
  return (
    <NavLink to={to} onClick={onGo}
      className={({ isActive }) => `block w-full border-b border-neutral-100 py-3.5 text-base ${sub ? 'pl-4' : ''} ${isActive ? 'font-medium text-brand-blue' : 'text-neutral-900'}`}>
      {children}
    </NavLink>
  );
}
