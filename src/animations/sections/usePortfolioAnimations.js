/**
 * Portfolio choreography.
 * - On scroll: pill pops, heading lines rise, the intro paragraph lights up with the scroll,
 *   category tabs stagger in (their counts count up), the deck viewer rises with its slide wiping
 *   open, and the gallery heading and cards follow.
 * - Category switch: a red pill slides between the tabs (useSlidingIndicator in the component),
 *   the current deck + gallery fade out, then the new category's content staggers in.
 * - Next/previous slide in the deck viewer: the slide slides in from the direction of travel.
 * - Desktop (wide screen, motion allowed): when a category has more slides than fit, the gallery
 *   pins and vertical scrolling moves the cards sideways, with a progress line and each slide
 *   drifting inside its frame (parallax). Phones get a native swipe carousel (CSS) whose progress
 *   line follows the swipe.
 * Reduced motion: no animation, normal grid.
 */
import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../gsapSetup';
import { EASE, MEDIA, REVEAL_START, prefersReducedMotion } from '../tokens';
import { countUp, pauseTransitions, revealLines, riseIn, scrubWords, wipeIn } from '../effects';
import { useMediaQuery } from '../useMediaQuery';
import { useSwapTransition } from '../useSwapTransition';

const MIN_TRAVEL = 220; // px of sideways travel needed before the gallery is worth pinning
const once = (trigger, start = REVEAL_START.section) => ({ trigger, start, once: true });

export function usePortfolioAnimations(scope, { activeCategory, shownCategory, setShownCategory, deckIndex }) {
  const desktopMotion = useMediaQuery(MEDIA.desktopMotion);

  // ── Scroll reveals ────────────────────────────────────────────────────────
  useGSAP(
    () => {
      const q = gsap.utils.selector(scope);
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOK, () => {
        const restores = [];
        const [header] = q('.portfolio-header');
        gsap.from(q('.portfolio-header .wf-float-pill'), { scale: 0.7, autoAlpha: 0, duration: 0.6, ease: EASE.pop, scrollTrigger: once(header) });
        revealLines(q('.portfolio-header h2')[0], { scrollTrigger: once(header) });
        scrubWords(q('.portfolio-intro')[0]);

        const [tabs] = q('.portfolio-tabs');
        riseIn(q('.portfolio-tab'), { y: 18, stagger: 0.06, scrollTrigger: once(tabs, REVEAL_START.item) });
        q('.portfolio-tab-count').forEach((el) => restores.push(countUp(el, { duration: 1, scrollTrigger: once(tabs, REVEAL_START.item) })));

        const [deck] = q('.portfolio-deck');
        riseIn([deck], { y: 50, clearProps: 'transform', scrollTrigger: once(deck, REVEAL_START.item) });
        wipeIn(q('.portfolio-stage')[0], { from: 'inset(0% 100% 0% 0%)', scrollTrigger: once(deck, REVEAL_START.item) });
        riseIn(q('.portfolio-deck__info > *'), { stagger: 0.07, delay: 0.25, scrollTrigger: once(deck, REVEAL_START.item) });
        gsap.from(q('.portfolio-thumb'), { x: 24, autoAlpha: 0, duration: 0.45, stagger: 0.04, delay: 0.4, ease: EASE.strong, scrollTrigger: once(deck, REVEAL_START.item) });

        const [gallery] = q('.portfolio-gallery');
        riseIn(q('.portfolio-gallery__head > *'), { stagger: 0.08, scrollTrigger: once(gallery, REVEAL_START.item) });
        riseIn(q('.portfolio-card'), { y: 40, stagger: 0.06, clearProps: 'transform', scrollTrigger: once(gallery, REVEAL_START.item) });

        return () => restores.forEach((restore) => restore());
      });
    },
    { scope },
  );

  // ── Category switch ──────────────────────────────────────────────────────
  useSwapTransition(scope, {
    active: activeCategory,
    shown: shownCategory,
    setShown: setShownCategory,
    selector: '.portfolio-deck__swap, .portfolio-gallery__head, .portfolio-card',
    enter: (q, tl) => {
      tl.fromTo(q('.portfolio-deck__swap'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: EASE.strong }, 0)
        .fromTo(q('.portfolio-gallery__head'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: EASE.strong }, 0.1)
        .fromTo(
          q('.portfolio-card'),
          { autoAlpha: 0, y: 40 },
          { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, ease: EASE.strong, clearProps: 'transform' },
          0.15,
        );
    },
  });

  // ── Next / previous slide in the deck viewer ─────────────────────────────
  const previousSlide = useRef({ index: deckIndex, category: shownCategory });

  useGSAP(
    () => {
      const previous = previousSlide.current;
      previousSlide.current = { index: deckIndex, category: shownCategory };
      // first render, or a category switch (animated by the swap above)
      if (previous.category !== shownCategory || previous.index === deckIndex) return;
      if (prefersReducedMotion()) return;

      const q = gsap.utils.selector(scope);
      const direction = deckIndex > previous.index ? 1 : -1;
      const image = q('.portfolio-stage img');
      const resume = pauseTransitions(image);
      gsap.fromTo(image, { xPercent: 8 * direction, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.5, ease: EASE.strong, overwrite: 'auto', onComplete: resume });
      gsap.fromTo(q('.portfolio-deck__info > *'), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.05, ease: EASE.strong, overwrite: 'auto' });
    },
    { dependencies: [deckIndex, shownCategory], scope },
  );

  // ── Desktop: pinned sideways gallery with parallax slides ────────────────
  useGSAP(
    () => {
      if (!desktopMotion) return undefined;
      const q = gsap.utils.selector(scope);
      const [gallery] = q('.portfolio-gallery');
      const [viewport] = q('.portfolio-track-viewport');
      const [track] = q('.portfolio-track');
      if (!gallery || !track) return undefined;

      gallery.classList.add('is-horizontal');
      const travel = () => track.scrollWidth - viewport.clientWidth;
      if (travel() < MIN_TRAVEL) {
        // fits (or nearly fits) on screen: keep the normal grid
        gallery.classList.remove('is-horizontal');
        return undefined;
      }

      const move = gsap.to(track, {
        x: () => -travel(),
        ease: EASE.none,
        scrollTrigger: {
          trigger: gallery,
          pin: true,
          start: 'center center',
          end: () => `+=${travel()}`,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      const pin = move.scrollTrigger;
      gsap.fromTo(
        q('.portfolio-progress__fill'),
        { scaleX: 0 },
        { scaleX: 1, ease: EASE.none, scrollTrigger: { trigger: gallery, start: () => pin.start, end: () => pin.end, scrub: true, invalidateOnRefresh: true } },
      );

      // each slide drifts inside its frame as the row slides past
      q('.portfolio-card img').forEach((image) => {
        gsap.set(image, { scale: 1.15 });
        gsap.fromTo(
          image,
          { xPercent: -5 },
          { xPercent: 5, ease: EASE.none, scrollTrigger: { trigger: image.closest('.portfolio-card'), containerAnimation: move, start: 'left right', end: 'right left', scrub: true } },
        );
      });

      // The pin adds scroll length: re-measure every trigger in page order
      ScrollTrigger.sort();
      ScrollTrigger.refresh();

      return () => gallery.classList.remove('is-horizontal');
    },
    { dependencies: [shownCategory, desktopMotion], scope, revertOnUpdate: true },
  );

  // ── Phones: the progress line follows the swipe carousel ─────────────────
  useEffect(() => {
    if (desktopMotion) return undefined;
    const root = scope.current;
    const track = root?.querySelector('.portfolio-track');
    const fill = root?.querySelector('.portfolio-progress__fill');
    if (!track || !fill) return undefined;
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      gsap.set(fill, { scaleX: max > 0 ? Math.max(0.08, track.scrollLeft / max) : 1 });
    };
    update();
    track.addEventListener('scroll', update, { passive: true });
    return () => track.removeEventListener('scroll', update);
  }, [scope, desktopMotion, shownCategory]);
}
