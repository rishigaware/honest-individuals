import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import HomeOverview from './components/HomeOverview';
import ServicesSection from './components/ServicesSection';
import ProcessPipeline from './components/ProcessPipeline';
import SecurityLedger from './components/SecurityLedger';
import CareerPackageBuilder from './components/CareerPackageBuilder';
import TrustSection from './components/TrustSection';
import PortfolioSection from './components/PortfolioSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import { gsap, ScrollTrigger } from './animations/gsapSetup';
import { useScrollAnimations } from './animations/useScrollAnimations';
import { getLenis, scrollToTarget, useSmoothScroll } from './animations/smoothScroll';
import { useMagneticButtons } from './animations/useMagneticButtons';
import { prefersReducedMotion } from './animations/tokens';
import Preloader from './animations/Preloader';
import CustomCursor from './animations/CustomCursor';
import Marquee from './animations/Marquee';
import BackToTop from './animations/BackToTop';
import { HERO_HIGHLIGHTS } from './data/heroHighlights';
import { initTheme } from './theme/theme';
import { titleOf, usePageRouter } from './routes';

const SITE_TITLE = document.title;

// Every page change starts at the top, so the browser shouldn't restore old scroll positions
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

export default function App() {
  const [page, navigate] = usePageRouter();
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const appRef = useRef(null);
  const pageRef = useRef(null);
  const firstPage = useRef(true);

  // Lenis smooth scrolling (native scrolling when reduced motion is preferred)
  useSmoothScroll();

  // Page-wide animations (navbar logo, re-measuring scroll triggers), scoped to the app root
  useScrollAnimations(appRef);

  // CTAs lean toward the mouse (mouse/trackpad users who allow motion)
  useMagneticButtons();

  // Browser bar color + following the system light/dark setting (theme colors: src/theme/themes.css)
  useEffect(() => initTheme(), []);

  // A new page: tab title, start at the top, fade the content in
  useLayoutEffect(() => {
    document.title = titleOf(page, SITE_TITLE);
    if (firstPage.current) {
      firstPage.current = false;
      return;
    }
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    if (!prefersReducedMotion()) {
      gsap.fromTo(pageRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: 'power2.out', clearProps: 'opacity,visibility' });
    }
  }, [page]);

  // ...and re-measure the scroll animations for it (pins, progress bar, footer curtain)
  useEffect(() => {
    const timer = setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => clearTimeout(timer);
  }, [page]);

  // Going to the page you're already on scrolls back to its top
  const goTo = useCallback(
    (id) => {
      if (id === page) scrollToTarget(0);
      else navigate(id);
    },
    [page, navigate],
  );

  const handleOpenContact = (serviceName = '') => {
    setSelectedService(serviceName);
    setContactModalOpen(true);
  };

  const handleCloseContact = () => {
    setContactModalOpen(false);
    setSelectedService('');
  };

  return (
    <div ref={appRef} className="app">
      {/* First-visit preloader and the custom cursor (both render nothing when not applicable) */}
      <Preloader />
      <CustomCursor />

      <Navbar activeTab={page} onSelectTab={goTo} onOpenContact={handleOpenContact} />

      {/* site-main slides away over the footer on desktop (curtain reveal, motion.css) */}
      <main className="site-main">
        <div key={page} ref={pageRef} className={`page${page === 'home' ? ' page--home' : ' page--sub'}`}>
          {page === 'home' && (
            <>
              <section id="home">
                <Hero onNavigate={goTo} onOpenContact={handleOpenContact} />
              </section>
              <Marquee items={HERO_HIGHLIGHTS} />
              <ServicesSection onOpenContact={handleOpenContact} />
              <HomeOverview onNavigate={goTo} onOpenContact={handleOpenContact} />
            </>
          )}
          {page === 'services' && <ServicesSection onOpenContact={handleOpenContact} />}
          {page === 'process' && (
            <section id="process">
              <ProcessPipeline onOpenContact={handleOpenContact} />
            </section>
          )}
          {page === 'cybersecurity' && <SecurityLedger onOpenContact={handleOpenContact} />}
          {page === 'career-hub' && <CareerPackageBuilder onOpenContact={handleOpenContact} />}
          {page === 'trust' && <TrustSection />}
          {page === 'portfolio' && <PortfolioSection onOpenContact={handleOpenContact} />}
          {page === 'contact' && <ContactSection isOpen={false} initialService={selectedService} onClose={handleCloseContact} />}
        </div>
      </main>

      {/* Popup contact form (opened by the quote / enquiry buttons on any page) */}
      {contactModalOpen && <ContactSection isOpen={true} initialService={selectedService} onClose={handleCloseContact} />}

      <Footer onSelectTab={goTo} />

      {/* Floating back-to-top button with scroll-progress ring */}
      <BackToTop />
    </div>
  );
}
