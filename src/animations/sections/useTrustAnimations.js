/**
 * Trust choreography.
 * - On scroll: badge pops, heading lines rise, the intro paragraph lights up with the scroll.
 * - Trust pillars: each card rises, its icon pops and its check icons draw themselves; the Udyam
 *   registration box stamps in. On desktop the three cards are sticky stacking cards (layout in
 *   motion.css): each one shrinks and dims slightly as the next card slides over it.
 * - Documents: each thumbnail wipes open with its image settling from a zoom, its label stamps
 *   on like a rubber stamp, and its caption rises.
 * - Structure banner: copy rises, policy chips pop, slide previews wipe open (plus the rotating
 *   border light from motion.css).
 * Reduced motion: no animation, and the pillars stay in their normal grid.
 */
import { gsap, useGSAP } from '../gsapSetup';
import { EASE, MEDIA, REVEAL_START } from '../tokens';
import { drawStrokes, pauseTransitions, revealLines, riseIn, scrubWords, stampIn, wipeIn } from '../effects';

const once = (trigger, start = REVEAL_START.section) => ({ trigger, start, once: true });

export function useTrustAnimations(scope) {
  useGSAP(
    () => {
      const q = gsap.utils.selector(scope);
      const mm = gsap.matchMedia();

      mm.add({ motionOK: MEDIA.motionOK, desktop: MEDIA.desktop }, (ctx) => {
        const { motionOK, desktop } = ctx.conditions;
        if (!motionOK) return;

        const [header] = q('.trust-header');
        gsap.from(q('.trust-header .badge'), { scale: 0.7, autoAlpha: 0, duration: 0.6, ease: EASE.pop, scrollTrigger: once(header) });
        revealLines(q('.trust-header h2')[0], { scrollTrigger: once(header) });
        scrubWords(q('.trust-intro')[0]);

        // Trust pillars
        q('.trust-pillar').forEach((card) => {
          const trigger = once(card, REVEAL_START.item);
          riseIn([card], { y: 50, clearProps: 'transform', scrollTrigger: trigger });
          gsap.from(card.querySelector('.trust-pillar__icon'), { scale: 0, rotation: -25, duration: 0.6, delay: 0.15, ease: EASE.pop, scrollTrigger: trigger });
          drawStrokes(card.querySelectorAll('.trust-point svg circle, .trust-point svg path'), { stagger: 0.06, duration: 0.5, scrollTrigger: trigger });
        });
        stampIn(q('.trust-udyam'), { fromScale: 1.5, scrollTrigger: once(q('.trust-udyam')[0], REVEAL_START.item) });

        // Desktop: sticky stacking — each card shrinks/dims while the next one slides over it
        if (desktop) {
          const items = q('.trust-stack__item');
          items.forEach((item, i) => {
            const next = items[i + 1];
            if (!next) return;
            gsap.to(item, {
              scale: 0.94,
              opacity: 0.55,
              ease: EASE.none,
              transformOrigin: 'center top',
              scrollTrigger: {
                trigger: next,
                start: 'top bottom',
                // until the next card reaches its own sticky offset
                end: () => `top ${parseFloat(getComputedStyle(next).top) || 0}px`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            });
          });
        }

        // Verified documents
        const [docs] = q('.trust-docs');
        riseIn(q('.trust-docs__head > *'), { stagger: 0.08, scrollTrigger: once(docs) });
        const docCards = q('.trust-doc');
        const resumeDocs = pauseTransitions(docCards);
        const docsTl = gsap.timeline({ scrollTrigger: once(docCards[0], REVEAL_START.item), onComplete: resumeDocs });
        // cards only fade: their hover lift is an inline transform
        docsTl.from(docCards, { autoAlpha: 0, duration: 0.5, stagger: 0.12 }, 0);
        docCards.forEach((card, i) => {
          const at = i * 0.12;
          wipeIn(card.querySelector('.trust-doc__media'), { timeline: docsTl, at, duration: 0.9 });
          docsTl.from(card.querySelector('.trust-doc__media img'), { scale: 1.2, duration: 1.2, ease: EASE.expo }, at);
          docsTl.from(card.querySelector('.trust-doc__body'), { y: 16, autoAlpha: 0, duration: 0.5, ease: EASE.strong }, at + 0.3);
          stampIn([card.querySelector('.trust-doc__badge')], { timeline: docsTl, at: at + 0.55 });
        });

        // Statutory structure banner
        const [structure] = q('.trust-structure');
        riseIn(q('.trust-structure__copy > *'), { stagger: 0.08, scrollTrigger: once(structure) });
        gsap.from(q('.trust-chip'), { scale: 0.8, autoAlpha: 0, duration: 0.45, stagger: 0.08, delay: 0.4, ease: EASE.pop, scrollTrigger: once(structure) });
        const tiles = gsap.timeline({ scrollTrigger: once(structure) });
        q('.trust-structure__tile').forEach((tile, i) => wipeIn(tile, { timeline: tiles, at: 0.2 + i * 0.15, duration: 0.9 }));
      });
    },
    { scope },
  );
}
