// Todas las páginas del sitio, en un solo archivo de JS que App.tsx carga aparte
// del formulario de denuncias: quien denuncia no baja la landing ni GSAP.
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
