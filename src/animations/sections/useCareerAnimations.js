/**
 * Career Hub choreography.
 * - On scroll: badge pops, heading lines rise, the intro paragraph lights up with the scroll,
 *   the premium bundle banner rises (its benefit list staggers in, prices count up, the slide
 *   preview wipes open), the service picker rows slide in with their prices counting up, the
 *   summary card rises with the total rolling up from zero, and the workshop cards follow.
 * - Picking a service: the row lifts with a spring and its checkmark draws itself; summary
 *   rows that appear or disappear (bundle discount, savings) slide in/out with Flip while the
 *   rest glide to their new places, and the total rolls like an odometer (Odometer.jsx).
 * - CSS (motion.css) adds the rotating border light on the premium banner.
 * Reduced motion: no animation.
 */
import { useLayoutEffect, useRef } from 'react';
import { Flip, gsap, useGSAP } from '../gsapSetup';
import { EASE, MEDIA, REVEAL_START, prefersReducedMotion } from '../tokens';
import { countUp, drawStrokes, pauseTransitions, revealLines, riseIn, scrubWords, wipeIn } from '../effects';

const once = (trigger, start = REVEAL_START.section) => ({ trigger, start, once: true });

export function useCareerAnimations(scope) {
  useGSAP(
    () => {
      const q = gsap.utils.selector(scope);
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOK, () => {
        const restores = [];
        const [header] = q('.career-header');
        gsap.from(q('.career-header .badge'), { scale: 0.7, autoAlpha: 0, duration: 0.6, ease: EASE.pop, scrollTrigger: once(header) });
        revealLines(q('.career-header h2')[0], { scrollTrigger: once(header) });
        scrubWords(q('.career-intro')[0]);

        // Premium bundle banner
        const [premium] = q('.career-premium');
        riseIn([premium], { y: 50, clearProps: 'transform', scrollTrigger: once(premium) });
        riseIn(q('.career-premium__copy > *'), { stagger: 0.08, scrollTrigger: once(premium) });
        gsap.from(q('.career-premium__perk'), { x: -14, autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: EASE.strong, delay: 0.35, scrollTrigger: once(premium) });
        riseIn(q('.career-premium__price'), { y: 30, clearProps: 'transform', scrollTrigger: once(premium) });
        q('.career-count').forEach((el) => restores.push(countUp(el, { duration: 1.4, scrollTrigger: once(premium) })));
        wipeIn(q('.career-premium__slide')[0], { from: 'inset(0% 100% 0% 0%)', scrollTrigger: once(premium) });

        // Custom package builder
        const [builder] = q('.career-builder');
        riseIn(q('.career-builder__head > *'), { stagger: 0.08, scrollTrigger: once(builder) });
        const rows = q('.career-service');
        const resumeRows = pauseTransitions(rows);
        gsap.from(rows, { x: -24, autoAlpha: 0, duration: 0.5, stagger: 0.06, ease: EASE.strong, onComplete: resumeRows, scrollTrigger: once(rows[0], REVEAL_START.item) });
        q('.career-service__price').forEach((el) => restores.push(countUp(el, { duration: 1.2, scrollTrigger: once(rows[0], REVEAL_START.item) })));
        const [summary] = q('.career-summary');
        riseIn([summary], { y: 40, clearProps: 'transform', scrollTrigger: once(summary, REVEAL_START.item) });
        gsap.from(q('.career-summary .odometer__strip'), { yPercent: 0, duration: 1.4, stagger: 0.08, ease: EASE.strong, delay: 0.2, scrollTrigger: once(summary, REVEAL_START.item) });

        // Institutional workshops
        const [workshops] = q('.career-workshops');
        riseIn([workshops], { y: 40, scrollTrigger: once(workshops) });
        riseIn(q('.career-workshop'), { stagger: 0.12, delay: 0.2, scrollTrigger: once(workshops) });
        gsap.from(q('.career-workshop__list > *'), { x: -12, autoAlpha: 0, duration: 0.4, stagger: 0.05, delay: 0.45, ease: EASE.strong, scrollTrigger: once(workshops) });

        return () => restores.forEach((restore) => restore());
      });
    },
    { scope },
  );
}

/**
 * Feedback when a service is toggled. Call `capture()` in the click handler (before the state
 * changes) so Flip can record where the summary rows were.
 */
export function useServiceToggleMotion(scope, { toggleKey, toggledId, selectedIds }) {
  const flipState = useRef(null);

  const capture = () => {
    if (prefersReducedMotion()) return;
    flipState.current = Flip.getState(gsap.utils.selector(scope)('.career-flip'));
  };

  // Summary rows: entering/leaving rows slide in/out, the others glide to their new places
  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    if (!state) return;
    Flip.from(state, {
      duration: 0.5,
      ease: EASE.inOutStrong,
      nested: true, // the savings line sits inside the total block, both are tracked
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 0.4, delay: 0.1 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, y: -10, duration: 0.3 }),
    });
  }, [selectedIds]);

  // The toggled row lifts with a spring; a newly ticked box draws its checkmark
  useGSAP(
    () => {
      if (!toggleKey || prefersReducedMotion()) return;
      const row = gsap.utils.selector(scope)(`[data-service-id="${toggledId}"]`)[0];
      if (!row) return;
      const resume = pauseTransitions([row]);
      gsap
        .timeline({ onComplete: resume })
        .to(row, { y: -5, scale: 1.015, duration: 0.15, ease: 'power2.out' })
        .to(row, { y: 0, scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.5)', clearProps: 'transform' });
      if (selectedIds.includes(toggledId)) {
        drawStrokes(row.querySelectorAll('.career-service__check path:last-of-type'), { duration: 0.35 });
      }
    },
    { dependencies: [toggleKey], scope },
  );

  return capture;
}
