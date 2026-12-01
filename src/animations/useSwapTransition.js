import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from './gsapSetup';
import { prefersReducedMotion } from './tokens';
import { pauseTransitions } from './effects';

/**
 * Two-step content swap for tabbed sections.
 * `active` is what the tab bar shows right away; `shown` is the content on screen. When `active`
 * changes, everything matching `selector` fades out, then `setShown(active)` swaps the content
 * and `enter(q, timeline)` animates the new content in (q = scoped selector). Clicking back to
 * the tab already shown mid-fade brings it straight back. Reduced motion swaps instantly.
 */
export function useSwapTransition(scope, { active, shown, setShown, selector, enter }) {
  const leaving = useRef(null);
  const target = useRef(active);

  // Part 1: fade the current content out, then swap it
  useGSAP(
    () => {
      target.current = active;
      const content = gsap.utils.selector(scope)(selector);

      if (active === shown) {
        if (leaving.current?.isActive()) {
          leaving.current.kill();
          gsap.to(content, { autoAlpha: 1, y: 0, duration: 0.3, overwrite: true });
        }
        return;
      }
      if (prefersReducedMotion()) {
        setShown(active);
        return;
      }
      const resume = pauseTransitions(content);
      leaving.current = gsap.to(content, {
        autoAlpha: 0,
        y: -12,
        duration: 0.25,
        stagger: 0.02,
        ease: 'power2.in',
        overwrite: true,
        onComplete: () => {
          resume();
          setShown(target.current);
        },
      });
    },
    { dependencies: [active], scope },
  );

  // Part 2: bring the new content in
  const previous = useRef(shown);

  useGSAP(
    () => {
      if (previous.current === shown) return; // first render (and StrictMode re-run)
      previous.current = shown;
      if (prefersReducedMotion()) return;

      const q = gsap.utils.selector(scope);
      const resume = pauseTransitions(q(selector));
      const timeline = gsap.timeline({ onComplete: resume });
      enter(q, timeline);

      // The new content can have a different height; re-measure everything below
      ScrollTrigger.refresh();
    },
    { dependencies: [shown], scope },
  );
}
