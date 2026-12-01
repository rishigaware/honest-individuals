/**
 * Floating back-to-top button with a circular scroll-progress ring.
 * Appears after roughly one screen of scrolling; magnetic like the other CTAs.
 */
import { useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP } from './gsapSetup';
import { EASE, prefersReducedMotion } from './tokens';
import { scrollToTarget } from './smoothScroll';

const SHOW_AFTER = 0.9; // fraction of the viewport height scrolled before it appears

export default function BackToTop() {
  const buttonRef = useRef(null);
  const ringRef = useRef(null);

  useGSAP(
    () => {
      const button = buttonRef.current;
      const ring = ringRef.current;

      // Progress ring: stroke draws from 0 to a full circle across the whole page
      const length = ring.getTotalLength();
      gsap.set(ring, { strokeDasharray: length, strokeDashoffset: length });
      // refreshPriority -1: measure "max" after pinned sections have added their scroll length
      gsap.to(ring, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true, refreshPriority: -1 } });

      const reduce = prefersReducedMotion();
      let shown = false;
      const setShown = (next) => {
        if (next === shown) return;
        shown = next;
        gsap.to(button, {
          autoAlpha: next ? 1 : 0,
          scale: next || reduce ? 1 : 0.6,
          duration: reduce ? 0 : next ? 0.5 : 0.3,
          ease: next ? EASE.pop : 'power2.in',
          overwrite: 'auto',
        });
      };

      gsap.set(button, { autoAlpha: 0, scale: reduce ? 1 : 0.6 });
      const pastFold = () => window.scrollY > window.innerHeight * SHOW_AFTER;
      ScrollTrigger.create({ start: 0, end: 'max', refreshPriority: -1, onUpdate: () => setShown(pastFold()) });
      setShown(pastFold());
    },
    { scope: buttonRef },
  );

  return (
    <button
      ref={buttonRef}
      type="button"
      className="back-to-top"
      aria-label="Back to top"
      data-magnetic
      onClick={() => scrollToTarget('home', { offset: 0 })}
    >
      <svg className="back-to-top__ring" viewBox="0 0 52 52" aria-hidden="true">
        <circle className="back-to-top__track" cx="26" cy="26" r="24" />
        <circle ref={ringRef} className="back-to-top__progress" cx="26" cy="26" r="24" />
      </svg>
      <ArrowUp size={18} />
    </button>
  );
}
