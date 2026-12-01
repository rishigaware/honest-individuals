/**
 * Services choreography.
 * - On scroll: badge pops, heading lines rise from masks, the intro paragraph lights up word by
 *   word with the scroll, tabs stagger in and their slide counts count up, the featured deck
 *   copy rises while its preview wipes open (the image then settles from a slight zoom as you
 *   scroll), and the solution cards stagger up.
 * - Switching tabs: the current content fades out, then the new tab's content comes in
 *   (deck preview wipes open, cards stagger up, career prices count up).
 * Reduced motion: no animation; tabs switch instantly.
 */
import { gsap, useGSAP } from '../gsapSetup';
import { EASE, MEDIA, REVEAL_START, STAGGER } from '../tokens';
import { countUp, revealLines, riseIn, scrubWords, wipeIn } from '../effects';
import { useSwapTransition } from '../useSwapTransition';

const once = (trigger, start = REVEAL_START.section) => ({ trigger, start, once: true });

export function useServicesAnimations(scope, { activeTab, shownTab, setShownTab }) {
  // ── Scroll reveals ────────────────────────────────────────────────────────
  useGSAP(
    () => {
      const section = scope.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOK, () => {
        const restores = [];
        const [header] = q('.services-header');
        const [tabs] = q('.services-tabs');
        const [banner] = q('.services-banner');
        const [frame] = q('.services-banner-frame');

        gsap.from(q('.services-header .badge'), { scale: 0.7, autoAlpha: 0, duration: 0.6, ease: EASE.pop, scrollTrigger: once(header) });
        revealLines(q('.services-header h2')[0], { scrollTrigger: once(header) });
        scrubWords(q('.services-intro')[0]);

        riseIn(q('.services-tab'), { y: 18, stagger: 0.08, scrollTrigger: once(tabs, REVEAL_START.item) });
        q('.services-tab-count').forEach((el) => restores.push(countUp(el, { scrollTrigger: once(tabs, REVEAL_START.item), duration: 1.2 })));

        riseIn(q('.services-banner-copy > *'), { stagger: 0.08, scrollTrigger: once(banner) });
        wipeIn(frame, { from: 'inset(0% 100% 0% 0%)', scrollTrigger: once(banner) });
        // the preview settles from a slight zoom as it scrolls into the middle of the screen
        gsap.fromTo(
          q('.services-banner-frame img'),
          { scale: 1.15 },
          { scale: 1, ease: EASE.none, scrollTrigger: { trigger: frame, start: 'top bottom', end: 'center center', scrub: true } },
        );

        riseIn(q('.service-card'), {
          y: 50,
          stagger: STAGGER.loose,
          clearProps: 'transform',
          scrollTrigger: once(q('.services-grid')[0], REVEAL_START.item),
        });

        return () => restores.forEach((restore) => restore());
      });
    },
    { scope },
  );

  // ── Tab switch: fade out, swap, bring the new tab's content in ───────────
  useSwapTransition(scope, {
    active: activeTab,
    shown: shownTab,
    setShown: setShownTab,
    selector: '.services-banner-copy > *, .services-banner-frame, .service-card',
    enter: (q, tl) => {
      tl.fromTo(q('.services-banner-copy > *'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: EASE.strong }, 0)
        .fromTo(
          q('.services-banner-frame'),
          { autoAlpha: 1, y: 0, clipPath: 'inset(0% 100% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: EASE.curtain, clearProps: 'clipPath' },
          0,
        )
        .fromTo(
          q('.service-card'),
          { autoAlpha: 0, y: 40 },
          { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: EASE.strong, clearProps: 'transform' },
          0.1,
        );
      q('.service-price').forEach((el) => countUp(el, { timeline: tl, at: 0.35, duration: 1 }));
    },
  });
}
