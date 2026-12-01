import React, { useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Code2, Download, FileText, GraduationCap, Landmark, Layers, Maximize2, ShieldCheck, Sparkles } from 'lucide-react';
import ImageLightbox from './ImageLightbox';
import RollText from '../animations/RollText';
import { useSlidingIndicator } from '../animations/useSlidingIndicator';
import { usePortfolioAnimations } from '../animations/sections/usePortfolioAnimations';
import { PORTFOLIO_SLIDES, WEB_DEV_SLIDES, CYBER_SLIDES, CAREER_SLIDES, MSME_ASSETS, CLIENT_LETTERS } from '../data/presentationAssets';
import { media } from '../data/media';

const getCategoryTab = (tabs, id) => tabs.querySelector(`[data-cat-id="${id}"]`);

const CATEGORIES = {
  portfolio: { name: 'Company', icon: Layers, items: PORTFOLIO_SLIDES },
  'web-dev': { name: 'Web & Apps', icon: Code2, items: WEB_DEV_SLIDES },
  cyber: { name: 'Security', icon: ShieldCheck, items: CYBER_SLIDES },
  career: { name: 'Careers', icon: GraduationCap, items: CAREER_SLIDES },
  msme: { name: 'MSME', icon: Landmark, items: MSME_ASSETS },
  client: { name: 'Client letters', icon: FileText, items: CLIENT_LETTERS },
};

export default function PortfolioSection({ onOpenContact }) {
  // activeCategory drives the tab bar right away; shownCategory is the content on screen,
  // which swaps once the previous category has animated out
  const [activeCategory, setActiveCategory] = useState('portfolio');
  const [shownCategory, setShownCategory] = useState('portfolio');
  const [currentDeckIndex, setCurrentDeckIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxImages, setLightboxImages] = useState([]);
  const sectionRef = useRef(null);
  const tabsRef = useRef(null);
  const tabPillRef = useRef(null);

  const showCategory = (catId) => {
    setShownCategory(catId);
    setCurrentDeckIndex(0);
  };

  useSlidingIndicator(tabsRef, tabPillRef, activeCategory, getCategoryTab);
  usePortfolioAnimations(sectionRef, {
    activeCategory,
    shownCategory,
    setShownCategory: showCategory,
    deckIndex: currentDeckIndex,
  });

  const category = CATEGORIES[shownCategory];
  const activeItems = category.items;
  const currentSlide = activeItems[currentDeckIndex] || activeItems[0];
  const points = (currentSlide.points || []).slice(0, 3);

  const handlePrevSlide = () => setCurrentDeckIndex((prev) => (prev - 1 + activeItems.length) % activeItems.length);
  const handleNextSlide = () => setCurrentDeckIndex((prev) => (prev + 1) % activeItems.length);

  const openLightboxWithItems = (items, index) => {
    setLightboxImages(items);
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <section ref={sectionRef} id="portfolio" className="section-padding section-alt portfolio">
      <div className="container">
        <div className="section-head portfolio-header">
          <span className="badge wf-float-pill">
            <Sparkles size={14} aria-hidden="true" /> Portfolio
          </span>
          <h2>Our work</h2>
          <p className="portfolio-intro">Company and service decks, plus the documents behind them.</p>

          {/* Category tabs (a pill slides behind the active one) */}
          <div ref={tabsRef} className="tabs portfolio-tabs" role="group" aria-label="Portfolio categories">
            <span ref={tabPillRef} className="portfolio-tab-pill" aria-hidden="true" />
            {Object.entries(CATEGORIES).map(([key, data]) => {
              const Icon = data.icon;
              return (
                <button
                  key={key}
                  type="button"
                  data-cat-id={key}
                  className="tab portfolio-tab"
                  aria-pressed={activeCategory === key}
                  onClick={() => setActiveCategory(key)}
                >
                  <Icon size={16} aria-hidden="true" />
                  {data.name}
                  <span className="portfolio-tab-count">{data.items.length}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Slide viewer */}
        <div className="card portfolio-deck">
          <div className="portfolio-deck__bar">
            <span className="portfolio-deck__swap portfolio-deck__label">{category.name}</span>
            <div className="portfolio-deck__controls">
              <span className="portfolio-deck__count">
                {currentDeckIndex + 1} / {activeItems.length}
              </span>
              <button type="button" className="icon-btn" onClick={handlePrevSlide} aria-label="Previous slide">
                <ChevronLeft size={18} />
              </button>
              <button type="button" className="icon-btn" onClick={handleNextSlide} aria-label="Next slide">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="portfolio-deck__swap portfolio-deck__body">
            <div className="portfolio-stage" data-cursor="view" onClick={() => openLightboxWithItems(activeItems, currentDeckIndex)}>
              <img src={media(currentSlide.src)} alt={currentSlide.title} width="800" height="450" loading="lazy" decoding="async" />
              <div className="media-hint" aria-hidden="true">
                <Maximize2 size={18} /> Full screen
              </div>
            </div>

            <div className="portfolio-deck__info">
              <span className="portfolio-deck__category">{currentSlide.category}</span>
              <h3>{currentSlide.title}</h3>
              {currentSlide.subtitle && <p>{currentSlide.subtitle}</p>}
              {points.length > 0 && (
                <ul className="check-list">
                  {points.map((point) => (
                    <li key={point}>
                      <Check size={16} aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              )}
              <div className="portfolio-deck__actions">
                <button type="button" className="btn-primary btn-sm" data-magnetic onClick={() => openLightboxWithItems(activeItems, currentDeckIndex)}>
                  <Maximize2 size={16} /> <RollText>Full screen</RollText>
                </button>
                <a className="icon-btn" href={currentSlide.src} download target="_blank" rel="noopener noreferrer" aria-label="Download slide" title="Download slide">
                  <Download size={16} />
                </a>
                <button type="button" className="btn-ghost btn-sm" onClick={() => onOpenContact(`Enquiry: ${currentSlide.title}`)}>
                  Enquire <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="portfolio-deck__swap portfolio-thumbs">
            {activeItems.map((item, idx) => (
              <button
                key={item.id || idx}
                type="button"
                className="portfolio-thumb"
                aria-current={idx === currentDeckIndex ? 'true' : undefined}
                aria-label={`Show slide ${idx + 1}: ${item.title}`}
                onClick={() => setCurrentDeckIndex(idx)}
              >
                <img src={media(item.src)} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        </div>

        {/* Every slide in the category. Desktop: pins and scrolls sideways when the slides
            don't fit. Phones: swipe carousel. Reduced motion on desktop: a grid. (motion.css) */}
        <div className="portfolio-gallery">
          <div className="portfolio-gallery__head">
            <h3>
              All slides <span className="portfolio-gallery__count">{activeItems.length}</span>
            </h3>
            <button type="button" className="btn-secondary btn-sm" onClick={() => openLightboxWithItems(activeItems, 0)}>
              <Maximize2 size={16} /> Slideshow
            </button>
          </div>

          <div className="portfolio-track-viewport">
            <div className="portfolio-track">
              {activeItems.map((item, idx) => (
                <button
                  key={item.id || idx}
                  type="button"
                  className="portfolio-card"
                  data-cursor="view"
                  onClick={() => {
                    setCurrentDeckIndex(idx);
                    openLightboxWithItems(activeItems, idx);
                  }}
                >
                  <span className="portfolio-card__media">
                    <img src={media(item.src)} alt="" width="400" height="225" loading="lazy" decoding="async" />
                    <span className="portfolio-card__num">{String(idx + 1).padStart(2, '0')}</span>
                  </span>
                  <span className="portfolio-card__title">{item.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Progress through the slides (sideways scroll on desktop, swipe on phones) */}
          <div className="portfolio-progress" aria-hidden="true">
            <span className="portfolio-progress__fill" />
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
