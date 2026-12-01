/**
 * Footer choreography.
 * - Desktop: curtain reveal — the page content scrolls away to uncover the footer sitting
 *   underneath (sticky layering in motion.css), and the footer content settles up into place
 *   as it is uncovered.
 * - As it comes into view: the HONEST INDIVIDUALS wordmark rises letter by letter and the
 *   columns stagger in. Links get a sliding underline on hover (motion.css).
 * Reduced motion: no animation, normal footer.
 */
import { gsap, useGSAP } from '../gsapSetup';
import { EASE, MEDIA } from '../tokens';
import { pauseTransitions, splitText } from '../effects';

export function useFooterAnimations(footerRef) {
  useGSAP(
    () => {
      const footer = footerRef.current;
      const main = document.querySelector('.site-main');
      if (!footer || !main) return;
      const q = gsap.utils.selector(footer);
      const mm = gsap.matchMedia();

      mm.add({ motionOK: MEDIA.motionOK, desktop: MEDIA.desktop }, (ctx) => {
        const { motionOK, desktop } = ctx.conditions;
        if (!motionOK) return undefined;

        // Wordmark letters + columns, once the footer starts to show
        const [brand] = q('.footer-brand');
        brand.classList.add('is-splitting'); // gradient text can't paint through moving letters
        const words = splitText(q('.footer-brand .brand-text-honest, .footer-brand .brand-text-individuals'), { type: 'chars', mask: 'chars' });
        const columns = q('.footer-col, .footer-bottom');
        const resume = pauseTransitions(columns);

        // refreshPriority -1 on both triggers: they measure the page's bottom edge, so they must
        // be measured after the pinned sections above have added their scroll length
        gsap
          .timeline({
            scrollTrigger: { trigger: main, start: 'bottom 95%', once: true, refreshPriority: -1 },
            onComplete: () => {
              words.revert();
              brand.classList.remove('is-splitting');
              resume();
            },
          })
          .from(columns, { y: 30, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: EASE.strong }, 0)
          .from(words.chars, { yPercent: 115, duration: 0.8, stagger: 0.035, ease: EASE.expo }, 0.15);

        // Desktop curtain: the content settles while the page scrolls off it
        if (desktop) {
          gsap.fromTo(
            q('.site-footer__inner'),
            { y: 60, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              ease: EASE.none,
              scrollTrigger: {
                trigger: main,
                start: 'bottom bottom',
                end: () => `bottom ${window.innerHeight - footer.offsetHeight}px`,
                scrub: true,
                invalidateOnRefresh: true,
                refreshPriority: -1,
              },
            },
          );
        }

        return () => brand.classList.remove('is-splitting');
      });
    },
    { scope: footerRef },
  );
}
