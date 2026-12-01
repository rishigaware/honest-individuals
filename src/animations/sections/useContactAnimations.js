/**
 * Contact choreography.
 * - On scroll: badge pops, heading lines rise, the intro paragraph lights up with the scroll,
 *   the three channel cards tip up into place one after another, the form card rises and its
 *   fields slide in one by one. (Focused fields draw a scarlet underline: motion.css.)
 * - Submitting: the button shrinks into a circle with a spinner, then shows a checkmark that
 *   draws itself; the success panel then pops its icon, draws the check and bursts red dots.
 * - Popup modal: the blurred backdrop fades in and the panel springs up; it reverses on close.
 * Reduced motion: no animation (the form submits instantly).
 */
import { useCallback, useEffect, useRef } from 'react';
import { gsap, useGSAP } from '../gsapSetup';
import { EASE, MEDIA, REVEAL_START, prefersReducedMotion } from '../tokens';
import { burst, drawStrokes, pauseTransitions, revealLines, riseIn, scrubWords } from '../effects';

const once = (trigger, start = REVEAL_START.section) => ({ trigger, start, once: true });

/** Scroll reveals for the contact section on the page (not the popup). */
export function useContactAnimations(sectionRef) {
  useGSAP(
    () => {
      if (!sectionRef.current) return;
      const q = gsap.utils.selector(sectionRef);
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOK, () => {
        const [header] = q('.contact-header');
        gsap.from(q('.contact-header .badge'), { scale: 0.7, autoAlpha: 0, duration: 0.6, ease: EASE.pop, scrollTrigger: once(header) });
        revealLines(q('.contact-header h2')[0], { scrollTrigger: once(header) });
        scrubWords(q('.contact-intro')[0]);

        // Channel cards tip up from below like cards being dealt
        const channels = q('.contact-channel');
        const resumeChannels = pauseTransitions(channels);
        gsap.from(channels, {
          y: 50,
          rotationX: -35,
          transformPerspective: 900,
          transformOrigin: 'center bottom',
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: EASE.strong,
          clearProps: 'transform',
          onComplete: resumeChannels,
          scrollTrigger: once(channels[0], REVEAL_START.item),
        });

        const [form] = q('.contact-form-card');
        riseIn([form], { y: 40, clearProps: 'transform', scrollTrigger: once(form, REVEAL_START.item) });
        // The submit button has `transition: all`; without pausing it, the browser can still be
        // easing a previous state when GSAP records the end values and the button stays hidden
        const fields = q('.contact-field, .contact-submit');
        const resumeFields = pauseTransitions(fields);
        gsap.from(fields, {
          x: -24,
          autoAlpha: 0,
          duration: 0.55,
          stagger: 0.08,
          delay: 0.25,
          ease: EASE.strong,
          onComplete: resumeFields,
          scrollTrigger: once(form, REVEAL_START.item),
        });
      });
    },
    { scope: sectionRef },
  );
}

/** Submit button: shrinks into a circle with a spinner while sending, then pops a drawn check. */
export function useSubmitMorph(buttonRef, status) {
  useGSAP(
    () => {
      const button = buttonRef.current;
      if (!button || prefersReducedMotion()) return;
      if (status === 'sending') {
        const resume = pauseTransitions([button]);
        const size = button.offsetHeight;
        gsap.to(button, { width: size, paddingLeft: 0, paddingRight: 0, borderRadius: size / 2, duration: 0.45, ease: EASE.inOutStrong, onComplete: resume });
      }
      if (status === 'sent') {
        gsap.fromTo(button, { scale: 0.85 }, { scale: 1, duration: 0.5, ease: EASE.pop });
        drawStrokes(button.querySelectorAll('svg path'), { duration: 0.35 });
      }
    },
    { dependencies: [status] },
  );
}

/** Success panel: icon pops, its check draws itself, red dots burst out, the text rises. */
export function useSuccessCelebration(panelRef, iconRef, active) {
  useGSAP(
    () => {
      if (!active || prefersReducedMotion()) return undefined;
      const icon = iconRef.current;
      const panel = panelRef.current;
      if (!icon || !panel) return undefined;
      gsap.from(icon, { scale: 0.3, rotation: -25, duration: 0.7, ease: 'back.out(2.2)' });
      drawStrokes(icon.querySelectorAll('svg circle, svg path'), { duration: 0.6, stagger: 0.15 });
      gsap.from([...panel.children].slice(1), { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.08, delay: 0.25, ease: EASE.strong });
      return burst(icon);
    },
    { dependencies: [active] },
  );
}

/**
 * Popup modal: backdrop fades in and the panel springs up on open; Escape closes.
 * @returns requestClose — plays the closing animation, then calls onClose
 */
export function useModalMotion({ isOpen, backdropRef, panelRef, onClose }) {
  const closing = useRef(false);

  useGSAP(
    () => {
      if (!isOpen) return;
      closing.current = false;
      if (prefersReducedMotion()) return;
      const resume = pauseTransitions([panelRef.current]);
      gsap
        .timeline({ onComplete: resume })
        .fromTo(backdropRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power2.out' })
        .fromTo(panelRef.current, { y: 40, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.8, ease: 'elastic.out(1, 0.75)' }, 0.05);
    },
    { dependencies: [isOpen] },
  );

  const requestClose = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (prefersReducedMotion() || !panelRef.current) {
      onClose();
      return;
    }
    pauseTransitions([panelRef.current]);
    gsap
      .timeline({ onComplete: onClose })
      .to(panelRef.current, { y: 24, scale: 0.95, autoAlpha: 0, duration: 0.28, ease: 'power2.in' })
      .to(backdropRef.current, { autoAlpha: 0, duration: 0.3, ease: 'power2.out' }, 0.1);
  }, [backdropRef, panelRef, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, requestClose]);

  return requestClose;
}
