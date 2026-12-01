import React, { useRef, useState } from 'react';
import { ArrowRight, Check, CheckSquare, GraduationCap, Maximize2, School, Sparkles, Square } from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import ImageLightbox from './ImageLightbox';
import RollText from '../animations/RollText';
import Odometer from '../animations/Odometer';
import { useCareerAnimations, useServiceToggleMotion } from '../animations/sections/useCareerAnimations';
import { CAREER_SLIDES } from '../data/presentationAssets';
import { media } from '../data/media';

const SERVICES = [
  { id: 'counseling', name: 'Career counselling report', short: 'Counselling', price: 1500, desc: 'Personality, skills, match % and roadmap' },
  { id: 'resume', name: 'ATS resume', short: 'ATS resume', price: 1000, desc: 'Recruiter-ready, keyword-optimised resume' },
  { id: 'linkedin', name: 'LinkedIn optimisation', short: 'LinkedIn', price: 1000, desc: 'Headline, About and search visibility' },
  { id: 'interview', name: 'Interview preparation', short: 'Interviews', price: 2000, desc: 'Mock rounds, HR & technical Q&A' },
  { id: 'branding', name: 'Personal branding', short: 'Branding', price: 3000, desc: 'Bio, positioning and authority building' },
  { id: 'portfolio', name: 'Digital portfolio', short: 'Portfolio', price: 2000, desc: 'Web or PDF portfolio of your work' },
  { id: 'jobsearch', name: 'Job search strategy', short: 'Job search', price: 1000, desc: 'Hiring trends, target companies, plan' },
];

const PACKAGE_PRICE = 9999;
const STANDALONE_TOTAL = SERVICES.reduce((sum, s) => sum + s.price, 0);
const inr = (value) => `₹${value.toLocaleString('en-IN')}`;

const WORKSHOPS = [
  {
    icon: School,
    title: 'Schools (classes 9–12)',
    items: ['Options after 10th', 'Options after 12th', 'Careers in AI', 'Careers in cybersecurity'],
  },
  {
    icon: GraduationCap,
    title: 'Colleges',
    items: ['ATS resume masterclass', 'LinkedIn & personal branding', 'Interview preparation', 'Job-readiness program'],
  },
];

export default function CareerPackageBuilder({ onOpenContact }) {
  // Everything selected to start with: the full bundle
  const [selectedIds, setSelectedIds] = useState(SERVICES.map((s) => s.id));
  const [lastToggle, setLastToggle] = useState({ id: null, count: 0 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const sectionRef = useRef(null);

  // Scroll reveals, plus feedback when a service is picked (row spring, checkmark, Flip summary)
  useCareerAnimations(sectionRef);
  const captureSummary = useServiceToggleMotion(sectionRef, {
    toggleKey: lastToggle.count,
    toggledId: lastToggle.id,
    selectedIds,
  });

  const openSlide = (idx = 0) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  const toggleService = (id) => {
    if (selectedIds.includes(id) && selectedIds.length === 1) return; // keep at least one
    captureSummary();
    setLastToggle((prev) => ({ id, count: prev.count + 1 }));
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  };

  const rawTotal = selectedIds.reduce((sum, id) => sum + (SERVICES.find((s) => s.id === id)?.price || 0), 0);

  // 4 or more services: 15% off (all 7: the package price)
  const isBundle = selectedIds.length >= 4;
  const finalPrice = isBundle ? (selectedIds.length === SERVICES.length ? PACKAGE_PRICE : Math.round(rawTotal * 0.85)) : rawTotal;
  const savings = rawTotal - finalPrice;

  return (
    <section ref={sectionRef} id="career-hub" className="section-padding section-alt career">
      <div className="container">
        <div className="section-head career-header">
          <span className="badge">
            <Sparkles size={14} aria-hidden="true" /> Careers
          </span>
          <h2>Career services that open doors</h2>
          <p className="career-intro">For students, graduates and professionals who want to stand out to recruiters.</p>
        </div>

        {/* Premium bundle (rotating border light) */}
        <div className="card career-premium glow-border">
          <div className="career-premium__copy">
            <div className="career-premium__tags">
              <span className="chip chip-accent">Most popular</span>
              <span className="career-premium__save career-count">Save {inr(STANDALONE_TOTAL - PACKAGE_PRICE)}</span>
            </div>
            <h3>Premium career package</h3>
            <p>All seven services in one bundle, from your first counselling session to your job offer.</p>
            <ul className="career-premium__perks">
              {SERVICES.map((s) => (
                <li key={s.id} className="career-premium__perk">
                  <Check size={14} aria-hidden="true" /> {s.short}
                </li>
              ))}
            </ul>
            <div className="career-premium__actions">
              <button type="button" className="btn-primary" data-magnetic onClick={() => onOpenContact(`Premium career package (${inr(PACKAGE_PRICE)})`)}>
                <RollText>Get the package</RollText> <ArrowRight size={18} />
              </button>
              <button type="button" className="btn-secondary" onClick={() => openSlide(0)}>
                <Maximize2 size={16} /> View deck
              </button>
            </div>
          </div>

          <div className="career-premium__side">
            <div className="card career-premium__price">
              <span className="career-premium__was">
                Separately <s className="career-count">{inr(STANDALONE_TOTAL)}</s>
              </span>
              <span className="career-premium__now career-count">{inr(PACKAGE_PRICE)}</span>
              <span className="career-premium__note">All 7 services</span>
            </div>

            <div className="career-premium__slide" data-cursor="view" onClick={() => openSlide(0)}>
              <img src={media(CAREER_SLIDES[0].src)} alt="Career services deck, cover slide" width="800" height="450" loading="lazy" decoding="async" />
              <div className="media-hint" aria-hidden="true">
                <Maximize2 size={18} /> View deck
              </div>
            </div>
          </div>
        </div>

        {/* Build your own package */}
        <div className="career-builder">
          <div className="career-builder__head">
            <h3>Build your own package</h3>
            <p>Pick any services. Choose 4 or more and save 15%.</p>
          </div>

          <div className="career-builder__grid">
            <div className="career-services" role="group" aria-label="Career services">
              {SERVICES.map((service) => {
                const isSelected = selectedIds.includes(service.id);
                return (
                  <button
                    key={service.id}
                    type="button"
                    className="career-service"
                    data-service-id={service.id}
                    aria-pressed={isSelected}
                    onClick={() => toggleService(service.id)}
                  >
                    <span className="career-service__check" aria-hidden="true">
                      {isSelected ? <CheckSquare size={20} /> : <Square size={20} />}
                    </span>
                    <span className="career-service__text">
                      <span className="career-service__name">{service.name}</span>
                      <span className="career-service__desc">{service.desc}</span>
                    </span>
                    <span className="career-service__price">{inr(service.price)}</span>
                  </button>
                );
              })}
            </div>

            {/* Live summary (rows that appear/disappear animate with Flip) */}
            <SpotlightCard className="career-summary">
              <h4>Your package</h4>

              <div className="career-summary__rows">
                <div className="career-flip career-summary__row">
                  <span>Services ({selectedIds.length})</span>
                  <span>{inr(rawTotal)}</span>
                </div>
                <div className="career-flip career-summary__row career-summary__row--discount" style={isBundle ? undefined : { display: 'none' }}>
                  <span>Bundle discount</span>
                  <span>-{inr(savings)}</span>
                </div>
              </div>

              <div className="career-flip career-summary__total">
                <div className="career-summary__total-row">
                  <span>Total</span>
                  <Odometer value={finalPrice} prefix="₹" className="career-total" />
                </div>
                <div className="career-flip career-summary__saving" style={savings > 0 ? undefined : { display: 'none' }}>
                  You save {inr(savings)}
                </div>
              </div>

              <button
                type="button"
                className="btn-primary btn-block"
                onClick={() => onOpenContact(`Custom career package (${selectedIds.length} services, ${inr(finalPrice)})`)}
              >
                <RollText>Book this package</RollText> <ArrowRight size={18} />
              </button>
            </SpotlightCard>
          </div>
        </div>

        {/* Workshops for institutions */}
        <div className="card career-workshops">
          <div className="career-workshops__head">
            <span className="badge badge-slate">
              <School size={14} aria-hidden="true" /> For institutions
            </span>
            <h3>Workshops for schools & colleges</h3>
          </div>

          <div className="career-workshops__grid">
            {WORKSHOPS.map((workshop) => {
              const Icon = workshop.icon;
              return (
                <div key={workshop.title} className="career-workshop">
                  <div className="career-workshop__title">
                    <span className="icon-tile">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <h4>{workshop.title}</h4>
                  </div>
                  <ul className="check-list career-workshop__list">
                    {workshop.items.map((item) => (
                      <li key={item}>
                        <Check size={16} aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <ImageLightbox
        isOpen={lightboxOpen}
        images={CAREER_SLIDES}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(newIdx) => setLightboxIndex(newIdx)}
      />
    </section>
  );
}
