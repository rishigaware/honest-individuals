import React, { useRef, useState } from 'react';
import { ArrowRight, Maximize2, Presentation } from 'lucide-react';
import ParticleCanvas from './ParticleCanvas';
import ImageLightbox from './ImageLightbox';
import RollText from '../animations/RollText';
import { useHeroAnimations } from '../animations/sections/useHeroAnimations';
import { PORTFOLIO_SLIDES } from '../data/presentationAssets';
import { media } from '../data/media';
import { BRAND_LEADERSHIP, BRAND_UDYAM } from '../constants/branding';

const FACTS = [
  { label: 'MSME registration', value: BRAND_UDYAM },
  { label: 'Led by', value: BRAND_LEADERSHIP.replace('Mr. ', '') },
];

export default function Hero({ onNavigate, onOpenContact }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const heroRef = useRef(null);

  // Intro after the preloader, mockup tilt/float, and the scroll-away parallax
  useHeroAnimations(heroRef);

  const openSlide = (idx = 0) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  return (
    <div ref={heroRef} className="hero">
      {/* Drifting particles that make way for the mouse */}
      <ParticleCanvas />
      <div className="glow-orb" style={{ top: '-10%', right: '-8%', width: 'min(520px, 90vw)', height: 'min(520px, 90vw)' }} />

      <div className="container hero__grid">
        <div className="hero-copy">
          <span className="hero-badge">
            <span className="status-dot" aria-hidden="true" />
            Government-registered MSME
          </span>

          <h1 className="hero-title">
            <span className="brand-text-honest">HONEST</span>{' '}
            <span className="brand-text-individuals">INDIVIDUALS</span>
            <span className="hero-subtitle">Web · Security · Careers</span>
          </h1>

          <p className="hero-tagline">
            Expert-led web development, security testing and career services — delivered directly, at fair prices.
          </p>

          <div className="hero-actions">
            <button type="button" className="btn-primary hero-cta" data-magnetic onClick={() => onOpenContact('General enquiry')}>
              <RollText>Get a quote</RollText>
              <ArrowRight size={18} />
            </button>
            <button type="button" className="btn-secondary hero-cta" data-magnetic onClick={() => onNavigate('portfolio')}>
              <RollText>View our work</RollText>
            </button>
          </div>

          <dl className="hero-metrics">
            {FACTS.map((fact) => (
              <div key={fact.label} className="hero-metric">
                <dt className="hero-metric__label">{fact.label}</dt>
                <dd className="hero-metric__value">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="hero-visual">
          <div className="hero-mockup" data-cursor="view" onClick={() => openSlide(0)}>
            <img
              src={media(PORTFOLIO_SLIDES[0].src)}
              alt="Honest Individuals company profile, cover slide"
              width="800"
              height="450"
              fetchPriority="high"
            />
            {/* Light glare that follows the mouse while the mockup tilts */}
            <div className="hero-glare" aria-hidden="true" />
            <div className="media-hint" aria-hidden="true">
              <Maximize2 size={18} /> View deck
            </div>
          </div>

          <div className="hero-teaser">
            <span className="hero-teaser-count">
              <Presentation size={18} className="text-accent" aria-hidden="true" />
              Company profile · {PORTFOLIO_SLIDES.length} slides
            </span>
            <button type="button" className="btn-ghost btn-sm" onClick={() => openSlide(0)}>
              Open <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <ImageLightbox
        isOpen={lightboxOpen}
        images={PORTFOLIO_SLIDES}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(newIdx) => setLightboxIndex(newIdx)}
      />
    </div>
  );
}
