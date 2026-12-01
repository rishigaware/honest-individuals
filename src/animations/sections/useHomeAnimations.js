/**
 * Home page blocks below the services (why us, how we work, recent work, contact band).
 * - On scroll, per block: the badge pops, the heading lines rise, the intro lights up word by
 *   word, then the cards / steps / previews rise one after another and the "more" link follows.
 * - The contact band rises into place.
 * Reduced motion: no animation.
 */
import { gsap, useGSAP } from '../gsapSetup';
import { EASE, MEDIA, REVEAL_START, STAGGER } from '../tokens';
import { revealLines, riseIn, scrubWords } from '../effects';

const once = (trigger, start = REVEAL_START.section) => ({ trigger, start, once: true });

export function useHomeAnimations(scope) {
  useGSAP(
    () => {
      const q = gsap.utils.selector(scope);
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOK, () => {
        q('.home-block').forEach((block) => {
          const inBlock = gsap.utils.selector(block);
          const [head] = inBlock('.home-block__head');
          gsap.from(inBlock('.home-block__head .badge'), { scale: 0.7, autoAlpha: 0, duration: 0.6, ease: EASE.pop, scrollTrigger: once(head) });
          revealLines(inBlock('.home-block__head h2')[0], { scrollTrigger: once(head) });
          scrubWords(inBlock('.home-block__intro')[0]);

          const items = inBlock('.home-item');
          riseIn(items, { y: 40, stagger: STAGGER.base, clearProps: 'transform', scrollTrigger: once(items[0], REVEAL_START.item) });
          riseIn(inBlock('.home-block__more'), { y: 14, scrollTrigger: once(inBlock('.home-block__foot')[0], REVEAL_START.edge) });
        });

        const [band] = q('.cta-band__inner');
        riseIn([band], { y: 40, clearProps: 'transform', scrollTrigger: once(band, REVEAL_START.item) });
      });
    },
    { scope },
  );
}
