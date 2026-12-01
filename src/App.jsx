import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ServicesSection from './components/ServicesSection';
import ProcessPipeline from './components/ProcessPipeline';
import SecurityLedger from './components/SecurityLedger';
import CareerPackageBuilder from './components/CareerPackageBuilder';
import TrustSection from './components/TrustSection';
import PortfolioSection from './components/PortfolioSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import { useScrollAnimations } from './animations/useScrollAnimations';
import { useSmoothScroll, scrollToTarget } from './animations/smoothScroll';
import { useMagneticButtons } from './animations/useMagneticButtons';
import Preloader from './animations/Preloader';
import CustomCursor from './animations/CustomCursor';
import Marquee from './animations/Marquee';
import BackToTop from './animations/BackToTop';
import { HERO_HIGHLIGHTS } from './data/heroHighlights';
import { initTheme } from './theme/theme';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const appRef = useRef(null);

  // Lenis smooth scrolling (native scrolling when reduced motion is preferred)
  useSmoothScroll();

  // GSAP ScrollTrigger animations for all sections, scoped to the app root
  useScrollAnimations(appRef);

  // CTAs lean toward the mouse (mouse/trackpad users who allow motion)
  useMagneticButtons();

  // Browser bar color + following the system light/dark setting (theme colors: src/theme/themes.css)
  useEffect(() => initTheme(), []);

  // ScrollSpy IntersectionObserver to update Navbar active tab on scroll
  useEffect(() => {
    const sectionIds = ['home', 'services', 'process', 'cybersecurity', 'career-hub', 'trust', 'portfolio', 'contact'];

    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            setActiveTab(id);
            if (window.history.replaceState) {
              window.history.replaceState(null, null, `#${id}`);
            }
          }
        });
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: 0.05,
      }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) spyObserver.observe(el);
    });

    return () => {
      spyObserver.disconnect();
    };
  }, []);

  // Smooth Scroll to Section when Tab is clicked (offset keeps it clear of the fixed navbar)
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    scrollToTarget(tabId);
  };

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

      {/* Fixed Navigation Bar with Active Tab Indicators */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleTabChange}
        onOpenContact={handleOpenContact}
      />

      {/* Main Single-Page View: All 8 Core Sections */}
      {/* site-main slides away over the footer on desktop (curtain reveal, motion.css) */}
      <main className="site-main">
        
        {/* Section 01: Home / Hero */}
        <section id="home">
          <Hero onNavigate={handleTabChange} onOpenContact={handleOpenContact} />
        </section>

        {/* Scrolling strip of the hero highlights */}
        <Marquee items={HERO_HIGHLIGHTS} />

        {/* Section 02: Digital Engineering & Services */}
        <ServicesSection onOpenContact={handleOpenContact} />

        {/* Section 03: Conscious Lifecycle & Manufacturing Process */}
        <section id="process">
          <ProcessPipeline onOpenContact={handleOpenContact} />
        </section>

        {/* Section 04: Offensive Cybersecurity & VAPT */}
        <SecurityLedger onOpenContact={handleOpenContact} />

        {/* Section 05: Career Hub & ATS Package Builder */}
        <CareerPackageBuilder onOpenContact={handleOpenContact} />

        {/* Section 06: Trust, Governance & MSME Compliance */}
        <TrustSection onOpenContact={handleOpenContact} />

        {/* Section 07: Selected Deliveries & Portfolio */}
        <PortfolioSection onOpenContact={handleOpenContact} />

        {/* Section 08: Direct Consultation & Contact Channels */}
        <ContactSection isOpen={false} initialService={selectedService} onClose={handleCloseContact} />

      </main>

      {/* Modal Popup Contact Overlay */}
      {contactModalOpen && (
        <ContactSection
          isOpen={true}
          initialService={selectedService}
          onClose={handleCloseContact}
        />
      )}

      {/* Footer with Smooth Section Scroll Links */}
      <Footer onSelectTab={handleTabChange} />

      {/* Floating back-to-top button with scroll-progress ring */}
      <BackToTop />
    </div>
  );
}
