// src/SiteRoutes.tsx
// ═══════════════════════════════════════════════════════════════════════════
// TODAS LAS PÁGINAS DEL SITIO, EN UN SOLO ARCHIVO DE JS · 24-nov-2026
//
// App.tsx carga esto aparte del formulario de denuncias, para que quien abre
// /canal/:slug —el denunciante, a veces desde el celular y con mala señal— no
// descargue la landing, GSAP ni las maquetas, que son la mitad del peso.
//
// Van JUNTAS a propósito, no una por página: una vez cargado el sitio, pasar
// de Producto a Precios no pide nada a la red ni deja la página en blanco.
//
// Las rutas son relativas porque esto cuelga de la ruta comodín de App.tsx.
// ═══════════════════════════════════════════════════════════════════════════
import { Route, Routes } from 'react-router-dom';
import AboutPage from './pages/AboutPage';
import { SHOW_ABOUT } from './components/shared/links';
import ClinicsPage from './pages/ClinicsPage';
import CompaniesPage from './pages/CompaniesPage';
import CookiesPage from './pages/CookiesPage';
import HomePage from './pages/HomePage';
import HospitalityPage from './pages/HospitalityPage';
import NotFoundPage from './pages/NotFoundPage';
import PricingPage from './pages/PricingPage';
import PrivacyPage from './pages/PrivacyPage';
import ProductPage from './pages/ProductPage';
import SchoolsPage from './pages/SchoolsPage';
import TermsPage from './pages/TermsPage';

export default function SiteRoutes() {
  return (
    <Routes>
      <Route index element={<HomePage />} />
      <Route path="producto" element={<ProductPage />} />
      <Route path="precios" element={<PricingPage />} />
      <Route path="escuelas" element={<SchoolsPage />} />
      <Route path="empresas" element={<CompaniesPage />} />
      <Route path="clinicas-y-hospitales" element={<ClinicsPage />} />
      <Route path="hoteles-y-restaurantes" element={<HospitalityPage />} />
      {/* Solo en desarrollo hasta que tenga su texto (ver SHOW_ABOUT). */}
      {SHOW_ABOUT && <Route path="nosotros" element={<AboutPage />} />}
      <Route path="cookies" element={<CookiesPage />} />
      <Route path="privacidad" element={<PrivacyPage />} />
      <Route path="terminos" element={<TermsPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
