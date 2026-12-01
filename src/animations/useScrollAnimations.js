/**
 * Page-wide animations that don't belong to a single section: the navbar logo entrance + tilt
 * (played once the preloader hands over), the glow-orb parallax, and re-measuring
 * ScrollTriggers whenever the page height changes. Each section's own choreography lives in
 * ./sections.
 *
 * Built on useGSAP, so every tween and ScrollTrigger is scoped to the app root and reverted
 * on unmount (safe under React StrictMode), and on gsap.matchMedia, so users who prefer
 * reduced motion get still content.
 */
import { useEffect } from 'react';
import { gsap, ScrollTrigger, useGSAP } from './gsapSetup';
import { DURATION, EASE, MEDIA } from './tokens';
import { onIntroDone } from './intro';

/** Adds the navbar logo entrance to `intro` and wires a mouse-following 3D tilt. Returns a cleanup. */
function animateBrandLogo(root, withTilt, intro) {
  const logo = root.querySelector('#navbar-brand-logo');
  if (!logo) return undefined;

  const q = gsap.utils.selector(logo);
  const [emblem] = q('.brand-logo-img');

  // [selector, from, to, start time]
  const entrance = [
    ['.brand-logo-img', { scale: 0.4, opacity: 0, rotation: -12 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.9, ease: EASE.elastic }, 0.2],
    ['.brand-emblem-halo', { scale: 0, opacity: 0 }, { scale: 1, opacity: 0.5, duration: DURATION.base, ease: EASE.pop }, 0.4],
    ['.brand-text-honest', { x: -20, opacity: 0, filter: 'blur(4px)' }, { x: 0, opacity: 1, filter: 'blur(0px)', duration: DURATION.fast }, 0.45],
    ['.brand-text-individuals', { x: -15, opacity: 0, scale: 0.85 }, { x: 0, opacity: 1, scale: 1, duration: 0.7, ease: EASE.pop }, 0.55],
    ['.brand-subtitle-badge', { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 0.7],
  ];
  entrance.forEach(([selector, from, to, at]) => {
    const targets = q(selector);
    if (targets.length) intro.fromTo(targets, from, to, at);
  });

  if (!withTilt || !emblem) return undefined;

  gsap.set(emblem, { transformPerspective: 400 });
  const tiltX = gsap.quickTo(emblem, 'rotationX', { duration: 0.3, ease: 'power1.out' });
  const tiltY = gsap.quickTo(emblem, 'rotationY', { duration: 0.3, ease: 'power1.out' });

  const onMove = (e) => {
    const rect = logo.getBoundingClientRect();
    tiltY((e.clientX - rect.left - rect.width / 2) * 0.15);
    tiltX(-(e.clientY - rect.top - rect.height / 2) * 0.15);
  };
  const onLeave = () => {
    tiltX(0);
    tiltY(0);
  };

  logo.addEventListener('mousemove', onMove);
  logo.addEventListener('mouseleave', onLeave);
  return () => {
    logo.removeEventListener('mousemove', onMove);
    logo.removeEventListener('mouseleave', onLeave);
  };
}

/** Ambient glow orbs drift against the scroll direction. */
function parallaxOrbs(root) {
  gsap.utils.toArray('.glow-orb', root).forEach((orb, i) => {
    gsap.to(orb, {
      yPercent: -(25 + (i % 3) * 15),
      xPercent: i % 2 === 0 ? 8 : -8,
      ease: EASE.none,
      scrollTrigger: {
        trigger: orb.closest('section') || orb.parentElement,
        start: 'clamp(top bottom)',
        end: 'bottom top',
        scrub: 1.5,
      },
    });
  });
}

/** @param {import('react').RefObject<HTMLElement>} scope app root element */
export function useScrollAnimations(scope) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add({ motionOK: MEDIA.motionOK, finePointer: MEDIA.finePointer }, (ctx) => {
        const { motionOK, finePointer } = ctx.conditions;
        if (!motionOK) return undefined; // reduced motion: content stays visible and still

        // Built now (so the logo starts hidden) and played when the preloader hands over
        const intro = gsap.timeline({ paused: true });
        const cleanupLogo = animateBrandLogo(root, finePointer, intro);
        parallaxOrbs(root);
        const stopWaiting = onIntroDone(() => intro.play());

        return () => {
          stopWaiting();
          cleanupLogo?.();
        };
      });
    },
    { scope },
  );

  // Re-measure trigger positions whenever the page height changes after load: web fonts,
  // tab content of different heights, pins being added or removed.
  // (ScrollTrigger already refreshes by itself on window load and resize.)
  useEffect(() => {
    const root = scope.current;
    if (!root) return undefined;
    let timer = 0;
    let lastHeight = root.offsetHeight;
    const observer = new ResizeObserver(() => {
      const height = root.offsetHeight;
      if (height === lastHeight) return;
      lastHeight = height;
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    observer.observe(root);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [scope]);
}
