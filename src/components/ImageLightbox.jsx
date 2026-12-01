import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, Download, ZoomIn, ZoomOut } from 'lucide-react';
import { useScrollLock } from '../animations/smoothScroll';
import { useLightboxMotion } from '../animations/useLightboxMotion';
import { useFocusTrap } from '../animations/useFocusTrap';
import { media } from '../data/media';

const sourceOf = (item) => (typeof item === 'string' ? item : item.src || item.image || '');

export default function ImageLightbox({ isOpen, images = [], currentIndex = 0, onClose, onNavigate }) {
  const [isZoomed, setIsZoomed] = useState(false);
  const overlayRef = useRef(null);
  const imageRef = useRef(null);
  const closeRef = useRef(null);

  // Pause smooth scrolling so the page behind the lightbox stays put
  useScrollLock(isOpen);

  // The image grows out of the clicked thumbnail and shrinks back into it on close
  const requestClose = useLightboxMotion({ isOpen, currentIndex, isZoomed, onClose, overlayRef, imageRef });

  // Keyboard focus starts on the close button, stays inside, and returns to the page on close
  useFocusTrap([overlayRef], isOpen, { initialFocus: () => closeRef.current });

  // Reset zoom state whenever currentIndex or isOpen changes
  useEffect(() => {
    setIsZoomed(false);
  }, [currentIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    // Capture exact scroll position so background does not move
    const savedScrollY = window.scrollY || window.pageYOffset || 0;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') requestClose();
      if (e.key === 'ArrowLeft' && images.length > 1) {
        onNavigate((currentIndex - 1 + images.length) % images.length);
      }
      if (e.key === 'ArrowRight' && images.length > 1) {
        onNavigate((currentIndex + 1) % images.length);
      }
    };

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    // Lock page scroll behind the modal
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      // Ensure the scroll position is exactly preserved
      if (typeof window.scrollTo === 'function') {
        window.scrollTo({ top: savedScrollY, behavior: 'instant' });
      }
    };
  }, [isOpen, currentIndex, images, requestClose, onNavigate]);

  if (!isOpen || !images || images.length === 0 || typeof document === 'undefined') return null;

  const currentItem = images[currentIndex] || images[0] || {};
  const original = sourceOf(currentItem);
  const imgTitle = typeof currentItem === 'string' ? `Slide ${currentIndex + 1} of ${images.length}` : currentItem.title || `Slide ${currentIndex + 1} of ${images.length}`;
  const imgCategory = typeof currentItem === 'string' ? '' : currentItem.category || '';
  const hasStrip = images.length > 1;

  const lightboxContent = (
    <div
      ref={overlayRef}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={imgTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div className="lightbox-header">
        <div className="lightbox-header__text">
          {imgCategory && <span className="lightbox-header__tag">{imgCategory}</span>}
          <h3 className="lightbox-header__title">{imgTitle}</h3>
        </div>

        <div className="lightbox-header__tools">
          <span className="lightbox-header__count">
            {currentIndex + 1} / {images.length}
          </span>
          <button
            type="button"
            className={`lightbox-btn${isZoomed ? ' is-on' : ''}`}
            onClick={() => setIsZoomed((prev) => !prev)}
            title={isZoomed ? 'Reset zoom' : 'Zoom in'}
            aria-label={isZoomed ? 'Reset zoom' : 'Zoom in'}
            aria-pressed={isZoomed}
          >
            {isZoomed ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
          </button>
          {original && (
            <a
              className="lightbox-btn"
              href={original}
              download
              target="_blank"
              rel="noopener noreferrer"
              title="Download original"
              aria-label="Download original"
            >
              <Download size={18} />
            </a>
          )}
          <button ref={closeRef} type="button" className="lightbox-btn lightbox-btn--close" onClick={requestClose} title="Close (Esc)" aria-label="Close">
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Main image */}
      <div
        className={`lightbox-stage${isZoomed ? ' is-zoomed' : ''}`}
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === e.currentTarget) requestClose();
        }}
      >
        {hasStrip && (
          <button
            type="button"
            className="lightbox-arrow lightbox-arrow--prev"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate((currentIndex - 1 + images.length) % images.length);
            }}
            aria-label="Previous image"
          >
            <ChevronLeft size={24} />
          </button>
        )}
        {hasStrip && (
          <button
            type="button"
            className="lightbox-arrow lightbox-arrow--next"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate((currentIndex + 1) % images.length);
            }}
            aria-label="Next image"
          >
            <ChevronRight size={24} />
          </button>
        )}

        <div
          className="lightbox-frame"
          onClick={(e) => {
            if (e.target === e.currentTarget) requestClose();
            else setIsZoomed((prev) => !prev);
          }}
          title={isZoomed ? 'Click to zoom out' : 'Click to zoom in'}
        >
          <img
            ref={imageRef}
            className={`lightbox-image${hasStrip ? '' : ' lightbox-image--tall'}`}
            src={media(original, 'lg')}
            alt={imgTitle}
            decoding="async"
          />
        </div>
      </div>

      {/* Thumbnails */}
      {hasStrip && (
        <div className="lightbox-strip">
          {images.map((item, idx) => {
            const thumbTitle = typeof item === 'string' ? `Slide ${idx + 1}` : item.title || `Slide ${idx + 1}`;
            return (
              <button
                key={idx}
                type="button"
                className="lightbox-thumb"
                aria-current={idx === currentIndex ? 'true' : undefined}
                aria-label={`Show ${thumbTitle}`}
                title={thumbTitle}
                onClick={() => onNavigate(idx)}
              >
                <img src={media(sourceOf(item))} alt="" loading="lazy" decoding="async" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return createPortal(lightboxContent, document.body);
}
