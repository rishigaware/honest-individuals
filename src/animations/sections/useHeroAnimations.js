/**
 * Hero choreography.
 * - Intro (plays when the preloader hands over): the MSME badge drops in, HONEST / INDIVIDUALS
 *   rise letter by letter from masks with a shimmer in the theme colors across INDIVIDUALS,
 *   subtitle and tagline reveal line by line, the CTAs pop in, the deck mockup wipes open, then
 *   the teaser bar (with its slide count) and the key facts follow.
 * - The mockup floats gently, and tilts toward the mouse with a glare (mouse users only).
 * - Scrolling away: the copy drifts up, fades and blurs slightly while the mockup scales down.
 * Reduced motion: everything is shown as-is.
 */
import { gsap, ScrollTrigger, useGSAP } from '../gsapSetup';
import { EASE, MEDIA } from '../tokens';
import { onIntroDone } from '../intro';
import { countUp, pauseTransitions, revealLines, splitText, tiltOnHover, wipeIn } from '../effects';
import { tokenColor } from '../../theme/theme';

export function useHeroAnimations(scope) {
  useGSAP(
    () => {
      const hero = scope.current;
      if (!hero) return;
      const q = gsap.utils.selector(hero);
      const mm = gsap.matchMedia();

      mm.add({ motionOK: MEDIA.motionOK, pointerFx: MEDIA.pointerFx }, (ctx) => {
        const { motionOK, pointerFx } = ctx.conditions;
        if (!motionOK) return undefined;

        const [title] = q('.hero-title');
        const [mockup] = q('.hero-mockup');
        const [visual] = q('.hero-visual');
        const cleanups = [];

        // ── Intro ──────────────────────────────────────────────────────────
        const intro = gsap.timeline({ paused: true });
        cleanups.push(pauseTransitions(q('.hero-badge, .hero-cta, .hero-teaser, .hero-metric, .hero-mockup img')));

        title.classList.add('is-splitting');
        const honest = splitText(q('.hero-title .brand-text-honest'), { type: 'chars', mask: 'chars' });
        const individuals = splitText(q('.hero-title .brand-text-individuals'), { type: 'chars', mask: 'chars' });

        intro
          .from(q('canvas'), { autoAlpha: 0, duration: 1.4, ease: 'power1.out' }, 0)
          .from(q('.hero-badge'), { y: -28, autoAlpha: 0, duration: 0.8, ease: EASE.pop }, 0.05)
          .from(honest.chars, { yPercent: 115, duration: 0.9, stagger: 0.045, ease: EASE.expo }, 0.15)
          .from(individuals.chars, { yPercent: 115, duration: 0.9, stagger: 0.04, ease: EASE.expo }, 0.32)
          .to(
            individuals.chars,
            {
              color: tokenColor('--secondary'),
              textShadow: `0 0 26px ${tokenColor('--primary', 0.6)}`,
              duration: 0.22,
              stagger: 0.035,
              yoyo: true,
              repeat: 1,
              ease: 'sine.inOut',
            },
            1.05,
          );

        revealLines(q('.hero-subtitle')[0], { timeline: intro, at: 0.55, duration: 0.9 });
        revealLines(q('.hero-tagline')[0], { timeline: intro, at: 0.65, stagger: 0.08 });

        intro
          .from(q('.hero-cta'), { y: 20, autoAlpha: 0, scale: 0.92, duration: 0.8, stagger: 0.1, ease: EASE.pop }, 1)
          .from(q('.hero-mockup img'), { scale: 1.25, duration: 1.6, ease: EASE.expo }, 0.3)
          .from(q('.hero-teaser'), { y: 16, autoAlpha: 0, duration: 0.7, ease: EASE.strong }, 1.1)
          .from(q('.hero-metric'), { y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: EASE.strong }, 1.2);
        wipeIn(mockup, { timeline: intro, at: 0.3, duration: 1.2 });
        cleanups.push(countUp(q('.hero-teaser-count')[0], { timeline: intro, at: 1.25, duration: 1 }));

        // Gentle float once the intro has landed — only while the hero is on screen
        const float = gsap.to(visual, { y: -10, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
        let landed = false;
        const syncFloat = (zone) => (landed && zone.isActive ? float.play() : float.pause());
        const floatZone = ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: syncFloat });

        // Once everything has landed: restore the original markup, CSS transitions, start the float
        intro.call(
          () => {
            honest.revert();
            individuals.revert();
            title.classList.remove('is-splitting');
            cleanups[0]();
            landed = true;
            syncFloat(floatZone);
          },
          null,
          intro.duration(),
        );

        cleanups.push(onIntroDone(() => intro.play()));
        cleanups.push(() => title.classList.remove('is-splitting'));

        // ── Mockup tilt + glare (mouse users) ─────────────────────────────
        if (pointerFx) cleanups.push(tiltOnHover(mockup, { maxTilt: 7, glare: q('.hero-glare')[0] }));

        // ── Scroll away ────────────────────────────────────────────────────
        const [copy] = q('.hero-copy');
        gsap
          .timeline({
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
              // drop the blur filter entirely at rest so text renders crisply
              onLeaveBack: () => gsap.set(copy, { clearProps: 'filter' }),
            },
          })
          .to(copy, { y: -90, opacity: 0, ease: EASE.none }, 0)
          .fromTo(copy, { filter: 'blur(0px)' }, { filter: 'blur(6px)', ease: EASE.none, immediateRender: false }, 0.15)
          .to(visual, { scale: 0.86, ease: EASE.none }, 0);

        // ── Ambient glow drifts against the scroll ─────────────────────────
        q('.glow-orb').forEach((orb, i) => {
          gsap.to(orb, {
            yPercent: -(25 + (i % 3) * 15),
            xPercent: i % 2 === 0 ? 8 : -8,
            ease: EASE.none,
            scrollTrigger: { trigger: hero, start: 'clamp(top bottom)', end: 'bottom top', scrub: 1.5 },
          });
        });

        return () => cleanups.forEach((fn) => fn());
      });
    },
    { scope },
  );
}
