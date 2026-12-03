import React, { useState, useEffect, Suspense, lazy } from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Home from './pages/Home';
import AboutPage from './pages/AboutPage';
import ProcessPage from './pages/ProcessPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';
import Footer from './components/Footer/Footer';
import WhatsAppButton from './components/WhatsAppButton/WhatsAppButton';
import ConsultationModal from './components/ConsultationModal/ConsultationModal';
import ScrollToTop from './components/common/ScrollToTop';
import SmoothScrollProvider from './components/SmoothScrollProvider';
import PageTransition from './components/PageTransition/PageTransition';
import Preloader from './components/Preloader/Preloader';
import LazyRoute from './components/LazyRoute/LazyRoute';

// Lazy-loaded: public visitors never need the admin bundle, so it's split
// into its own chunk and only fetched when someone actually visits /admin.
const AdminApp = lazy(() => import('./admin/AdminApp'));

// Lazy-loaded: the only public pages that read gallery data, so the Supabase
// client (most of their code) downloads only when one of them is visited.
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));

// Browser tab title per public route. Home keeps the site's default title
// (the one in index.html, shown before the app mounts); anything not listed
// is the not-found page.
const SITE_NAME = 'Black Shades Home Decors';
const HOME_TITLE = `${SITE_NAME} | Interior Design & Home Décor in Chennai`;
const PAGE_TITLES = {
  '/': HOME_TITLE,
  '/about': `About Us | ${SITE_NAME}`,
  '/services': `Interior Design & Décor Services in Chennai | ${SITE_NAME}`,
  '/projects': `Our Projects | ${SITE_NAME}`,
  '/process': `Our Interior & Sculpture Process | ${SITE_NAME}`,
  '/contact': `Contact Us | ${SITE_NAME}`,
};
const NOT_FOUND_TITLE = `Page Not Found | ${SITE_NAME}`;

// The public marketing site: Navbar/Footer/WhatsApp/Lenis/GSAP page
// transitions all live here, exactly as before. Unrelated to /admin.
function PublicSite() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const { pathname } = useLocation();

  // Route paths match with or without a trailing slash, so titles do too.
  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    document.title = PAGE_TITLES[path] ?? NOT_FOUND_TITLE;
  }, [pathname]);

  // `service` must be a service title (servicesData); `project` is optional
  // project context kept separate from it. Buttons that pass this directly as
  // an onClick handler hand it a click event, hence the string checks.
  const handleOpenConsultation = (service = '', project = '') => {
    setSelectedService(typeof service === 'string' ? service : '');
    setSelectedProject(typeof project === 'string' ? project : '');
    setIsConsultationOpen(true);
  };

  const handleCloseConsultation = () => {
    setIsConsultationOpen(false);
  };

  return (
    <>
      <SmoothScrollProvider />
      <Preloader />
      <div className="app-root">
        {/* First Tab stop. A plain href="#main-content" would be read as a
            route by the HashRouter, so focus the page's <main> directly. */}
        <a
          href="#main-content"
          className="skip-link"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('main-content')?.focus();
          }}
        >
          Skip to main content
        </a>

        {/* Sticky Header Navigation */}
        <Navbar onOpenConsultation={handleOpenConsultation} />

        {/* Main Content View with Routes */}
        <PageTransition>
          <Routes>
            <Route path="/" element={<Home onOpenConsultation={handleOpenConsultation} />} />
            <Route path="/about" element={<AboutPage onOpenConsultation={handleOpenConsultation} />} />
            <Route path="/services" element={<LazyRoute page={ServicesPage} onOpenConsultation={handleOpenConsultation} />} />
            <Route path="/projects" element={<LazyRoute page={ProjectsPage} onOpenConsultation={handleOpenConsultation} />} />
            <Route path="/process" element={<ProcessPage onOpenConsultation={handleOpenConsultation} />} />
            <Route path="/contact" element={<ContactPage />} />
            {/* Unknown public URLs. /admin/* never reaches here — App routes it to AdminApp. */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </PageTransition>

        {/* Dark Luxury Footer */}
        <Footer onOpenConsultation={handleOpenConsultation} />

        {/* Floating WhatsApp CTA */}
        <WhatsAppButton />

        {/* Booking / Consultation Modal */}
        <ConsultationModal
          isOpen={isConsultationOpen}
          onClose={handleCloseConsultation}
          defaultService={selectedService}
          project={selectedProject}
        />
      </div>
    </>
  );
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Admin portal: its own layout, no public-site chrome or animation. */}
        <Route
          path="/admin/*"
          element={(
            <Suspense fallback={null}>
              <AdminApp />
            </Suspense>
          )}
        />
        {/* Everything else is the existing public site, unchanged. */}
        <Route path="/*" element={<PublicSite />} />
      </Routes>
    </Router>
  );
}

export default App;
