// src/pages/HomePage.tsx
// ═══════════════════════════════════════════════════════════════════════════
// LA LANDING · rediseño aprobado por Juls el 18-nov-2026 (ronda 7)
//
// Solo compone las secciones; cada una vive en `components/landing/`.
// El catálogo se pide UNA vez (useCatalog) y se reparte: lo usan los precios, la
// cifra de la multa (años de plan Estándar), las preguntas («el anual le
// ahorra…») y el cierre («empiece con el plan gratis» solo si existe).
//
// La versión anterior de este fichero está en `stash@{0}` y en
// `.git/respaldo-18nov/HomePage.antes-del-rediseno.tsx`.
// ═══════════════════════════════════════════════════════════════════════════
import Footer from '../components/shared/Footer';
import Navbar from '../components/shared/Navbar';
import Advisory from '../components/landing/Advisory';
import Audience from '../components/landing/Audience';
import Compliance from '../components/landing/Compliance';
import ComplianceCost from '../components/landing/ComplianceCost';
import Contact from '../components/landing/Contact';
import Faq from '../components/landing/Faq';
import Features from '../components/landing/Features';
import Hero from '../components/landing/Hero';
import HowItWorks from '../components/landing/HowItWorks';
import Pricing from '../components/landing/Pricing';
import Security from '../components/landing/Security';
import Why from '../components/landing/Why';
import { hasFreePlan, useCatalog } from '../components/landing/useCatalog';
import '../components/landing/landing.css';

export default function HomePage() {
  // Una sola petición por visita, compartida con las demás páginas (useCatalog.ts).
  // Sin catálogo los precios ofrecen el correo de contacto; nunca una cifra inventada.
  const { catalog, failed } = useCatalog();
  const hasFree = hasFreePlan(catalog);

  return (
    <>
      <Navbar />
      {/* `contenido`: destino del «Saltar al contenido» y del foco al cambiar de página (App.tsx). */}
      <main id="contenido" tabIndex={-1} className="overflow-x-clip outline-none">
        <Hero />
        <ComplianceCost catalog={catalog} />
        <HowItWorks />
        <Audience />
        <Why />
        <Features catalog={catalog} />
        <Security />
        <Compliance />
        <Advisory />
        <Pricing catalog={catalog} failed={failed} />
        <Faq catalog={catalog} />
        <Contact hasFree={hasFree} />
      </main>
      <Footer />
    </>
  );
}
