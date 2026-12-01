import React, { useRef, useState } from 'react';
import { CheckCircle2, FileCheck, FileText, Landmark, Lock, Maximize2, ShieldCheck } from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import ImageLightbox from './ImageLightbox';
import { useTrustAnimations } from '../animations/sections/useTrustAnimations';
import { MSME_ASSETS, CLIENT_LETTERS, PORTFOLIO_SLIDES } from '../data/presentationAssets';
import { media } from '../data/media';
import { BRAND_LEADERSHIP, BRAND_UDYAM } from '../constants/branding';

const PILLARS = [
  {
    icon: Landmark,
    title: 'Government-registered MSME',
    desc: 'Registered with the Ministry of MSME, Government of India.',
    udyam: true,
    points: ['Verified on the MSME portal', 'Bank transfers only, no cash'],
  },
  {
    icon: FileCheck,
    title: 'Milestone-based payments',
    desc: 'Work starts with a 35% advance; the rest follows agreed milestones.',
    points: ['Formal project authorisation', 'Master collaboration agreement', 'Fixed 8–10 or 52-week timelines'],
  },
  {
    icon: Lock,
    title: 'Authorised security testing',
    desc: 'We only test with written client permission, under NDA.',
    points: ['Black-, grey- and white-box scopes', 'Legal indemnity & NDA', 'Confidential reporting'],
  },
];

const DOCS = [
  { images: MSME_ASSETS, index: 0, label: 'Govt. certificate', title: 'MSME Udyam registration', meta: BRAND_UDYAM, mono: true, cover: true },
  { images: CLIENT_LETTERS, index: 0, label: 'Client letter', title: 'Corporate website', meta: '8–10 week project' },
  { images: CLIENT_LETTERS, index: 1, label: 'Client letter', title: 'Application development', meta: '52-week project · 35% advance' },
  { images: CLIENT_LETTERS, index: 2, label: 'Security scope', title: 'Penetration testing', meta: 'Written OWASP scope' },
];

const slideIndex = (file) => Math.max(0, PORTFOLIO_SLIDES.findIndex((s) => s.src.endsWith(file)));

export default function TrustSection() {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxImages, setLightboxImages] = useState([]);
  const sectionRef = useRef(null);

  // Reveals, stamped labels, drawn check icons, sticky stacking pillars on desktop
  useTrustAnimations(sectionRef);

  const openDocumentLightbox = (images, index) => {
    setLightboxImages(images);
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <section ref={sectionRef} id="trust" className="section-padding trust">
      <div className="container">
        <div className="section-head trust-header">
          <span className="badge wf-float-pill">
            <ShieldCheck size={14} aria-hidden="true" /> Trust
          </span>
          <h2>Registered, contracted, accountable</h2>
          <p className="trust-intro">Every project runs under our MSME registration, written authorisation and NDAs.</p>
        </div>

        {/* Three pillars (sticky stacking cards on desktop, see motion.css) */}
        <div className="trust-pillars">
          {PILLARS.map((pillar, i) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="trust-stack__item" style={{ '--i': i }}>
                <SpotlightCard className="panel-padding trust-pillar">
                  <span className="icon-tile trust-pillar__icon">
                    <Icon size={24} aria-hidden="true" />
                  </span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.desc}</p>
                  {pillar.udyam && (
                    <div className="trust-udyam">
                      <span>Udyam number</span>
                      <strong>{BRAND_UDYAM}</strong>
                    </div>
                  )}
                  <ul className="check-list">
                    {pillar.points.map((point) => (
                      <li key={point} className="trust-point">
                        <CheckCircle2 size={18} aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </SpotlightCard>
              </div>
            );
          })}
        </div>

        {/* Certificates and client letters */}
        <div className="card trust-docs">
          <div className="trust-docs__head">
            <span className="badge badge-slate">
              <FileText size={14} aria-hidden="true" /> Documents
            </span>
            <h3>Certificates & client letters</h3>
          </div>

          <div className="trust-docs__grid">
            {DOCS.map((doc) => (
              <button
                key={doc.title}
                type="button"
                className="trust-doc"
                data-cursor="view"
                onClick={() => openDocumentLightbox(doc.images, doc.index)}
                aria-label={`View ${doc.title}`}
              >
                <span className={`trust-doc__media${doc.cover ? ' is-cover' : ''}`}>
                  <img src={media(doc.images[doc.index].src)} alt="" width="400" height="300" loading="lazy" decoding="async" />
                  <span className="trust-doc__badge">{doc.label}</span>
                  <span className="media-hint" aria-hidden="true">
                    <Maximize2 size={20} />
                  </span>
                </span>
                <span className="trust-doc__body">
                  <span className="trust-doc__title">{doc.title}</span>
                  <span className={`trust-doc__meta${doc.mono ? ' mono' : ''}`}>{doc.meta}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Company structure */}
        <div className="card trust-structure glow-border">
          <div className="trust-structure__copy">
            <h3>How we're organised</h3>
            <p>
              A sole proprietorship led by Project MD {BRAND_LEADERSHIP.replace('Mr. ', '')}, delivering through vetted prime contractors under binding
              agreements.
            </p>
            <div className="trust-structure__chips">
              <span className="chip trust-chip">Pay-when-paid</span>
              <span className="chip trust-chip">No cash payments</span>
              <span className="chip trust-chip">12-month non-circumvention</span>
            </div>
          </div>

          <div className="trust-structure__tiles">
            {[
              { file: '6.png', caption: 'Team structure' },
              { file: '7.png', caption: 'Contractor framework' },
            ].map((tile) => (
              <figure key={tile.file} className="deck-figure">
                <button
                  type="button"
                  className="trust-structure__tile"
                  data-cursor="view"
                  onClick={() => openDocumentLightbox(PORTFOLIO_SLIDES, slideIndex(tile.file))}
                  aria-label={`View slide: ${tile.caption}`}
                >
                  <img src={media(`/assets/portfolio/${tile.file}`)} alt="" width="800" height="450" loading="lazy" decoding="async" />
                  <span className="media-hint" aria-hidden="true">
                    <Maximize2 size={18} />
                  </span>
                </button>
                <figcaption>{tile.caption}</figcaption>
              </figure>
            ))}
          </div>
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
