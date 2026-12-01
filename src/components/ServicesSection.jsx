import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building,
  Check,
  Database,
  FileCheck2,
  GraduationCap,
  Laptop,
  Lock,
  Maximize2,
  Search,
  ShieldAlert,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import ImageLightbox from './ImageLightbox';
import RollText from '../animations/RollText';
import { useSlidingIndicator } from '../animations/useSlidingIndicator';
import { useServicesAnimations } from '../animations/sections/useServicesAnimations';
import { WEB_DEV_SLIDES, CYBER_SLIDES, CAREER_SLIDES } from '../data/presentationAssets';
import { media } from '../data/media';

const getTab = (tabs, id) => tabs.querySelector(`[data-tab-id="${id}"]`);

const PILLARS = {
  web: {
    tab: 'Web & Apps',
    icon: Laptop,
    title: 'Websites and business software',
    desc: 'Responsive websites, ERP and CRM suites, and custom portals built to grow with your business.',
    cover: '/assets/web-dev/slide_01.png',
    slides: WEB_DEV_SLIDES,
    enquiry: 'Web & app development',
    services: [
      {
        icon: Laptop,
        title: 'Business websites',
        desc: 'Fast, responsive, SEO-ready sites that turn visitors into leads.',
        features: ['Lead-capture pages', 'Under 2-second loads', 'Ongoing maintenance'],
        slide: 0,
      },
      {
        icon: Database,
        title: 'ERP, CRM & HRMS',
        desc: 'One platform for sales, inventory, people and payroll.',
        features: ['Sales pipelines', 'Inventory & orders', 'Attendance & payroll'],
        slide: 5,
      },
      {
        icon: FileCheck2,
        title: 'Invoicing & portals',
        desc: 'Automated billing, dashboards and self-service customer portals.',
        features: ['PDF invoicing', 'Stock alerts', 'Role-based dashboards'],
        slide: 6,
      },
      {
        icon: Building,
        title: 'Industry platforms',
        desc: 'Workflow software for manufacturing, logistics, construction and more.',
        features: ['Fleet tracking', 'Factory automation', 'Booking portals'],
        slide: 8,
      },
    ],
  },
  cyber: {
    tab: 'Cybersecurity',
    icon: Lock,
    title: 'Security testing mapped to OWASP',
    desc: 'Manual penetration testing of web apps, APIs and Android apps — with clear, prioritised fixes.',
    cover: '/assets/cyber/1.png',
    slides: CYBER_SLIDES,
    enquiry: 'Security testing',
    services: [
      {
        icon: Lock,
        title: 'Web application testing',
        desc: 'Authentication, business logic and the OWASP Top 10, tested by hand.',
        features: ['Auth bypass checks', 'Logic flaw testing', 'Injection testing'],
        slide: 2,
      },
      {
        icon: ShieldAlert,
        title: 'API security',
        desc: 'REST and GraphQL testing for broken access control and token flaws.',
        features: ['BOLA / IDOR checks', 'JWT & session review', 'Proof-of-concept guides'],
        slide: 2,
      },
      {
        icon: Smartphone,
        title: 'Android app review',
        desc: 'Reverse engineering, runtime analysis and insecure-storage checks.',
        features: ['APK decompilation', 'Runtime analysis', 'Hardcoded secrets'],
        slide: 2,
      },
      {
        icon: ShieldAlert,
        title: 'Certified testers',
        desc: 'OSCP and CEH-certified testers with audit-ready reports.',
        features: ['OSCP & CEH methods', 'Audit-ready reports', 'Fix consultations'],
        slide: 3,
      },
    ],
  },
  career: {
    tab: 'Careers',
    icon: GraduationCap,
    title: 'Career guidance that gets results',
    desc: 'Counselling, ATS-ready resumes, LinkedIn optimisation and interview preparation.',
    cover: '/assets/career/student_slide_01.png',
    slides: CAREER_SLIDES,
    enquiry: 'Career services',
    services: [
      {
        icon: GraduationCap,
        title: 'Career counselling report',
        price: '₹1,500',
        desc: 'Personality, interests and skills turned into a clear roadmap.',
        features: ['Personality analysis', 'Career match %', 'Education roadmap'],
      },
      {
        icon: Search,
        title: 'ATS resume',
        price: '₹1,000',
        desc: 'A recruiter-ready resume built to pass automated screening.',
        features: ['Keyword optimisation', 'Recruiter-friendly format', 'Measurable impact'],
      },
      {
        icon: UserCheck,
        title: 'LinkedIn optimisation',
        price: '₹1,000 - ₹3,000',
        desc: 'A profile recruiters find: headline, story and visibility.',
        features: ['Headline & bio', 'Recruiter search strategy', 'Social proof'],
      },
      {
        icon: Briefcase,
        title: 'Interview preparation',
        price: '₹2,000',
        desc: 'Mock interviews and coaching for technical and HR rounds.',
        features: ['Mock interviews', 'Question bank', 'Salary negotiation'],
      },
    ],
  },
};

export default function ServicesSection({ onOpenContact }) {
  // activeTab drives the tab bar right away; shownTab is the content on screen, which swaps
  // once the previous tab's content has animated out
  const [activeTab, setActiveTab] = useState('web');
  const [shownTab, setShownTab] = useState('web');
  const sectionRef = useRef(null);
  const tabsRef = useRef(null);
  const tabPillRef = useRef(null);

  useSlidingIndicator(tabsRef, tabPillRef, activeTab, getTab);
  useServicesAnimations(sectionRef, { activeTab, shownTab, setShownTab });

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxImages, setLightboxImages] = useState([]);

  const openLightbox = (items, index = 0) => {
    setLightboxImages(items);
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const pillar = PILLARS[shownTab];

  return (
    <section ref={sectionRef} id="services" className="section-padding services">
      <div className="container">
        <div className="section-head services-header">
          <span className="badge">Services</span>
          <h2>What we do</h2>
          <p className="services-intro">Software, security and career services from one accountable team.</p>

          {/* Pillar tabs (a pill slides behind the active one) */}
          <div ref={tabsRef} className="tabs services-tabs" role="group" aria-label="Service areas">
            <span ref={tabPillRef} className="services-tab-pill" aria-hidden="true" />
            {Object.entries(PILLARS).map(([id, item]) => {
              const Icon = item.icon;
              return (
                <button
                  key={id}
                  type="button"
                  data-tab-id={id}
                  className="tab services-tab"
                  aria-pressed={activeTab === id}
                  onClick={() => setActiveTab(id)}
                >
                  <Icon size={16} aria-hidden="true" />
                  {item.tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured deck for the selected pillar */}
        <div className="card services-banner">
          <div className="services-banner-copy">
            <h3>{pillar.title}</h3>
            <p>{pillar.desc}</p>
            <div className="services-banner-actions">
              <button type="button" className="btn-primary" data-magnetic onClick={() => onOpenContact(pillar.enquiry)}>
                <RollText>Get a proposal</RollText>
                <ArrowRight size={18} />
              </button>
              <button type="button" className="btn-secondary" onClick={() => openLightbox(pillar.slides, 0)}>
                <Maximize2 size={16} /> View deck
              </button>
            </div>
          </div>

          <div className="services-banner-frame" data-cursor="view" onClick={() => openLightbox(pillar.slides, 0)}>
            <img src={media(pillar.cover)} alt={`${pillar.tab} presentation, cover slide`} width="800" height="450" loading="lazy" decoding="async" />
            <div className="media-hint" aria-hidden="true">
              <Maximize2 size={18} /> View deck
            </div>
          </div>
        </div>

        {/* Services in the selected pillar */}
        <div className="services-grid">
          {pillar.services.map((srv) => {
            const Icon = srv.icon;
            return (
              <SpotlightCard key={srv.title} className="panel-padding service-card">
                <div className="service-card__top">
                  <span className="icon-tile service-card__icon">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  {srv.price && <span className="chip chip-accent service-price">{srv.price}</span>}
                </div>

                <h3>{srv.title}</h3>
                <p>{srv.desc}</p>

                <ul className="check-list">
                  {srv.features.map((feature) => (
                    <li key={feature}>
                      <Check size={16} aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="service-card__foot">
                  <button type="button" className="btn-ghost btn-sm" onClick={() => onOpenContact(srv.title)}>
                    {srv.price ? 'Book now' : 'Enquire'} <ArrowRight size={16} />
                  </button>
                  {srv.slide !== undefined && (
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => openLightbox(pillar.slides, srv.slide)}
                      aria-label={`View slide: ${srv.title}`}
                      title="View slide"
                    >
                      <Maximize2 size={16} />
                    </button>
                  )}
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>

      <ImageLightbox
        isOpen={lightboxOpen}
        images={lightboxImages}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(newIdx) => setLightboxIndex(newIdx)}
      />
    </section>
  );
}
