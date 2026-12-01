/**
 * Process choreography.
 * - On scroll: pill pops, heading lines rise, the intro paragraph lights up word by word, the step
 *   selectors fade up and the progress line grows in, then the detail card rises.
 * - Desktop (wide screen, enough height, motion allowed): the steps + detail card pin in the
 *   middle of the screen and scrolling walks through the five phases, with the progress line
 *   following the scroll. Clicking a step scrolls to it.
 * - Elsewhere: steps change by click/autoplay and the progress line steps along.
 * - Every phase change crossfades the detail panels: label, title, text and checklist stagger in.
 * Reduced motion: no pinning or animation.
 */
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../gsapSetup';
import { EASE, MEDIA, REVEAL_START, prefersReducedMotion } from '../tokens';
import { pauseTransitions, revealLines, riseIn, scrubWords } from '../effects';
import { scrollToTarget } from '../smoothScroll';
import { useMediaQuery } from '../useMediaQuery';

const STEP_SCROLL = 0.6; // viewport heights of scrolling per phase while pinned
const PIN_MARGIN = 40; // px the pinned stage must leave free inside the viewport
const once = (trigger, start = REVEAL_START.section) => ({ trigger, start, once: true });

/** True while `ref`'s element fits inside the viewport with `margin` to spare. */
function useFitsViewport(ref, margin, enabled) {
  const [fits, setFits] = useState(false);

  useLayoutEffect(() => {
    if (!enabled) return undefined;
    const check = () => setFits(!!ref.current && ref.current.offsetHeight + margin <= window.innerHeight);
    check();
    let timer = 0;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(check, 200);
    };
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [ref, margin, enabled]);

  return enabled && fits;
}

export function useProcessAnimations(rootRef, stageRef, { stepCount, activeStep, setActiveStep }) {
  const desktopMotion = useMediaQuery(MEDIA.desktopMotion);
  const scrollDriven = useFitsViewport(stageRef, PIN_MARGIN, desktopMotion);
  const pinRef = useRef(null);

  // ── Section reveal ────────────────────────────────────────────────────────
  useGSAP(
    () => {
      const q = gsap.utils.selector(rootRef);
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOK, () => {
        const [header] = q('.process-header');
        const [stepsRow] = q('.process-steps');

        gsap.from(q('.process-header .wf-float-pill'), { scale: 0.7, autoAlpha: 0, duration: 0.6, ease: EASE.pop, scrollTrigger: once(header) });
        revealLines(q('.process-header h2')[0], { scrollTrigger: once(header) });
        scrubWords(q('.process-intro')[0]);

        // Step buttons only fade (their lift is a React-controlled transform); their contents rise
        const steps = q('.process-step');
        const resume = pauseTransitions(steps);
        gsap.from(steps, { autoAlpha: 0, duration: 0.6, stagger: 0.08, onComplete: resume, scrollTrigger: once(stepsRow, REVEAL_START.item) });
        gsap.from(q('.process-step > *'), { y: 14, autoAlpha: 0, duration: 0.6, stagger: 0.04, ease: EASE.strong, scrollTrigger: once(stepsRow, REVEAL_START.item) });
        gsap.from(q('.process-progress'), { scaleX: 0, transformOrigin: 'left center', duration: 1.1, ease: EASE.strong, scrollTrigger: once(stepsRow, REVEAL_START.item) });

        riseIn(q('.process-detail'), { y: 40, clearProps: 'transform', scrollTrigger: once(q('.process-detail')[0], REVEAL_START.item) });
      });
    },
    { scope: rootRef },
  );

  // ── Desktop: pin the stage and let the scroll walk through the phases ─────
  useGSAP(
    () => {
      if (!scrollDriven) return undefined;
      const q = gsap.utils.selector(rootRef);
      let current = -1;

      const tween = gsap.fromTo(
        q('.process-progress__fill'),
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: EASE.none,
          scrollTrigger: {
            trigger: stageRef.current,
            pin: true,
            start: 'center center',
            end: () => `+=${window.innerHeight * STEP_SCROLL * (stepCount - 1)}`,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const step = Math.min(stepCount - 1, Math.floor(self.progress * stepCount));
              if (step !== current) {
                current = step;
                setActiveStep(step);
              }
            },
          },
        },
      );
      pinRef.current = tween.scrollTrigger;

      // The pin adds scroll length: re-measure every trigger in page order
      ScrollTrigger.sort();
      ScrollTrigger.refresh();

      return () => {
        pinRef.current = null;
      };
    },
    { dependencies: [scrollDriven], scope: rootRef, revertOnUpdate: true },
  );

  // ── Elsewhere: the progress line steps along with the active phase ───────
  useGSAP(
    () => {
      if (scrollDriven) return;
      const fill = gsap.utils.selector(rootRef)('.process-progress__fill');
      const scaleX = (activeStep + 1) / stepCount;
      if (prefersReducedMotion()) gsap.set(fill, { scaleX });
      else gsap.to(fill, { scaleX, duration: 0.6, ease: EASE.strong, overwrite: true });
    },
    { dependencies: [activeStep, scrollDriven], scope: rootRef },
  );

  // ── Phase change: crossfade the stacked detail panels ────────────────────
  const previousStep = useRef(activeStep);

  useGSAP(
    () => {
      const previous = previousStep.current;
      if (previous === activeStep) return; // first render (and StrictMode re-run)
      previousStep.current = activeStep;
      if (prefersReducedMotion()) return;

      const panels = gsap.utils.selector(rootRef)('.process-panel');
      const incoming = panels[activeStep];
      const inside = gsap.utils.selector(incoming);

      gsap.to(panels[previous], { autoAlpha: 0, duration: 0.25, overwrite: true });
      gsap
        .timeline({ defaults: { ease: EASE.strong, overwrite: 'auto' } })
        .fromTo(incoming, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
        .fromTo(inside('.process-phase'), { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45 }, 0.05)
        .fromTo(inside('.process-title, .process-desc'), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.07 }, 0.08)
        .fromTo(inside('.process-deliverable'), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55 }, 0.12)
        .fromTo(inside('.process-point'), { x: -16, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, stagger: 0.06 }, 0.18)
        .fromTo(inside('.process-actions'), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45 }, 0.3);
    },
    { dependencies: [activeStep], scope: rootRef },
  );

  /** In pinned mode, scrolls to a phase (returns false when steps are click-driven). */
  const goToStep = useCallback(
    (index) => {
      const pin = pinRef.current;
      if (!pin) return false;
      scrollToTarget(pin.start + ((index + 0.5) / stepCount) * (pin.end - pin.start));
      return true;
    },
    [stepCount],
  );

  return { scrollDriven, goToStep };
}
