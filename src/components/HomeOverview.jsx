import React, { useRef, useState } from 'react';
import { ArrowRight, FileCheck, Landmark, Lock, Maximize2 } from 'lucide-react';
import ImageLightbox from './ImageLightbox';
import RollText from '../animations/RollText';
import { useHomeAnimations } from '../animations/sections/useHomeAnimations';
import { isPlainClick, pathOf } from '../routes';
import { BRAND_UDYAM } from '../constants/branding';
import { CAREER_SLIDES, CYBER_SLIDES, WEB_DEV_SLIDES } from '../data/presentationAssets';
import { media } from '../data/media';

const REASONS = [
  { icon: Landmark, title: 'Government-registered MSME', text: `Udyam ${BRAND_UDYAM}` },
  { icon: FileCheck, title: 'Milestone-based payments', text: 'Start with 35%, pay the rest as work is delivered.' },
  { icon: Lock, title: 'Authorised security testing', text: 'Written permission and an NDA before any test.' },
];

const STEPS = [
  { num: '01', title: 'Scope', text: 'Agree goals, budget and scope with our MD.' },
  { num: '02', title: 'Build', text: 'Design and build in short, reviewable sprints.' },
  { num: '03', title: 'Secure', text: 'Security-test every release before launch.' },
  { num: '04', title: 'Contract', text: 'Work under written agreements and NDAs.' },
  { num: '05', title: 'Launch', text: 'Go live, with monitoring and support after.' },
];

const DECKS = [
  { slides: WEB_DEV_SLIDES, label: 'Web & apps' },
  { slides: CYBER_SLIDES, label: 'Security' },
  { slides: CAREER_SLIDES, label: 'Careers' },
];

/**
 * Home page, below the services: why clients choose us, how we work, recent work and a contact
 * band. Each block is a short summary with a link to its full page.
 */
export default function HomeOverview({ onNavigate, onOpenContact }) {
  const rootRef = useRef(null);
  const [lightbox, setLightbox] = useState({ open: false, slides: [], index: 0 });
  useHomeAnimations(rootRef);

  // real links (so ctrl/cmd-click opens a new tab); a normal click switches page in place
  const linkTo = (page) => ({
    href: pathOf(page),
    onClick: (e) => {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      onNavigate(page);
    },
  });

  const moreLink = (page, label) => (
    <a className="btn-ghost home-block__more" {...linkTo(page)}>
      {label} <ArrowRight size={16} aria-hidden="true" />
    </a>
  );

  return (
    <div ref={rootRef}>
      {/* Why us */}
      <section className="section-padding section-alt home-block">
        <div className="container">
          <div className="section-head home-block__head">
            <span className="badge">Why us</span>
            <h2>Registered, contracted, accountable</h2>
            <p className="home-block__intro">Every project runs on paper, not promises.</p>
          </div>
          <div className="home-reasons">
            {REASONS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card panel-padding home-item home-reason">
                  <span className="icon-tile">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              );
            })}
          </div>
          <div className="home-block__foot">{moreLink('trust', 'Why trust us')}</div>
        </div>
      </section>

      {/* How we work */}
      <section className="section-padding home-block">
        <div className="container">
          <div className="section-head home-block__head">
            <span className="badge">Process</span>
            <h2>How we work</h2>
            <p className="home-block__intro">Five clear steps, from the first call to ongoing support.</p>
          </div>
          <ol className="home-steps">
            {STEPS.map((step) => (
              <li key={step.num} className="home-item home-step">
                <span className="home-step__num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="home-block__foot">{moreLink('process', 'See the full process')}</div>
        </div>
      </section>

      {/* Recent work */}
      <section className="section-padding section-alt home-block">
        <div className="container">
          <div className="section-head home-block__head">
            <span className="badge">Portfolio</span>
            <h2>Recent work</h2>
            <p className="home-block__intro">A look inside our service decks.</p>
          </div>
          <div className="home-work">
            {DECKS.map((deck) => (
              <figure key={deck.label} className="home-item deck-figure">
                <button
                  type="button"
                  className="home-work__tile"
                  data-cursor="view"
                  onClick={() => setLightbox({ open: true, slides: deck.slides, index: 0 })}
                  aria-label={`View the ${deck.label} deck`}
                >
                  <img src={media(deck.slides[0].src)} alt="" width="800" height="450" loading="lazy" decoding="async" />
                  <span className="media-hint" aria-hidden="true">
                    <Maximize2 size={18} /> View deck
                  </span>
                </button>
                <figcaption>
                  {deck.label} <span>· {deck.slides.length} slides</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="home-block__foot">{moreLink('portfolio', 'View the portfolio')}</div>
        </div>
      </section>

      {/* Contact band */}
      <section className="cta-band">
        <div className="container">
          <div className="card cta-band__inner glow-border">
            <div className="cta-band__copy">
              <h2>Have a project in mind?</h2>
              <p>Tell us what you need. We reply within 24 hours.</p>
            </div>
            <div className="cta-band__actions">
              <button type="button" className="btn-primary" data-magnetic onClick={() => onOpenContact('General enquiry')}>
                <RollText>Get a quote</RollText>
                <ArrowRight size={18} />
              </button>
              <a className="btn-secondary" {...linkTo('contact')}>
                Contact us
              </a>
            </div>
          </div>
        </div>
      </section>

      <ImageLightbox
        isOpen={lightbox.open}
        images={lightbox.slides}
        currentIndex={lightbox.index}
        onClose={() => setLightbox((state) => ({ ...state, open: false }))}
        onNavigate={(index) => setLightbox((state) => ({ ...state, index }))}
      />
    </div>
  );
}
