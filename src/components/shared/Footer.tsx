// src/components/shared/Footer.tsx
// Compartido por todas las páginas. Desde el 22-nov-2026 lleva también las
// páginas del sitio, las mismas del navbar: Producto y Soluciones con sus cuatro giros.
import { Link } from 'react-router-dom';
import { LOGIN_URL, SHOW_ABOUT, SIGNUP_URL } from './links';
import { SOLUTIONS } from './solutions';


export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white text-sm text-neutral-500">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr_1fr] lg:px-8">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" className="flex items-center gap-2.5" aria-label="TALMA TECH, inicio">
            <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-md bg-brand-blue">
              <img src="/logo-talma.webp" alt="" className="h-full w-full object-contain" />
            </span>
            <span className="font-display text-base font-bold tracking-tight text-brand-blue">TALMA TECH</span>
          </Link>
          <p className="mt-4 max-w-xs leading-relaxed">
            El canal para recibir quejas, sugerencias y denuncias, y darle seguimiento a cada caso.
          </p>
        </div>

        <div>
          <p className="mb-3 font-medium text-neutral-900">Producto</p>
          <ul className="space-y-2.5">
            <li><Link to="/producto" className="transition-colors hover:text-brand-blue">Producto</Link></li>
            <li><Link to="/precios" className="transition-colors hover:text-brand-blue">Precios</Link></li>
            {SHOW_ABOUT && <li><Link to="/nosotros" className="transition-colors hover:text-brand-blue">Nosotros</Link></li>}
            <li><a href={LOGIN_URL} className="transition-colors hover:text-brand-blue">Iniciar sesión</a></li>
            <li><a href={SIGNUP_URL} className="transition-colors hover:text-brand-blue">Crear cuenta</a></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 font-medium text-neutral-900">Soluciones</p>
          <ul className="space-y-2.5">
            {SOLUTIONS.map((s) => (
              <li key={s.to}><Link to={s.to} className="transition-colors hover:text-brand-blue">{s.label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 font-medium text-neutral-900">Contacto</p>
          <ul className="space-y-2.5">
            <li><a href="mailto:contacto@talmatech.com" className="transition-colors hover:text-brand-blue">contacto@talmatech.com</a></li>
            <li><a href="mailto:soporte@talmatech.com" className="transition-colors hover:text-brand-blue">soporte@talmatech.com</a></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 font-medium text-neutral-900">Legal</p>
          <ul className="space-y-2.5">
            <li><Link to="/privacidad" className="transition-colors hover:text-brand-blue">Privacidad</Link></li>
            <li><Link to="/terminos" className="transition-colors hover:text-brand-blue">Términos</Link></li>
            <li><Link to="/cookies" className="transition-colors hover:text-brand-blue">Política de cookies</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs sm:px-6 md:flex-row md:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} TALMA TECH. Todos los derechos reservados.</p>
          {/* Los iconos 3D son de Fluent Emoji (MIT): la licencia pide conservar el aviso. */}
          <p>Iconos 3D: Fluent Emoji de Microsoft, licencia MIT.</p>
        </div>
      </div>
    </footer>
  );
}
