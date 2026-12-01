/**
 * Motion tokens: every easing, duration, stagger, scroll setting and media query
 * the animation system uses. Tune the site's feel here instead of inside components.
 */

export const EASE = {
  out: 'power2.out', // default reveal
  strong: 'power3.out', // longer, more confident moves
  expo: 'expo.out', // masked text and image reveals
  inOut: 'power2.inOut', // two-way transitions (tabs, modals)
  inOutStrong: 'power3.inOut', // overlays that open and close (mobile menu)
  curtain: 'power4.inOut', // full-screen wipes (preloader)
  pop: 'back.out(2)', // badges and pills
  spring: 'elastic.out(1, 0.35)', // magnetic buttons settling back
  lift: 'back.out(1.2)', // cards
  elastic: 'elastic.out(1.1, 0.4)', // logo emblem
  none: 'none', // scroll-scrubbed tweens must stay linear
};

export const DURATION = {
  fast: 0.6,
  base: 0.8,
  slow: 1.2,
};

export const STAGGER = {
  tight: 0.08,
  base: 0.1,
  loose: 0.12,
};

/** ScrollTrigger start positions for one-shot reveals. */
export const REVEAL_START = {
  section: 'top 85%',
  item: 'top 88%',
  edge: 'top 92%',
};

/** Smooth scrolling (Lenis) and programmatic scroll-to-section timing. */
export const SCROLL = {
  lerp: 0.1,
  navDuration: 1.2,
  navEasing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)), // expo out
  navOffset: -70, // keeps sections clear of the fixed navbar
};

export const MEDIA = {
  desktop: '(min-width: 1024px)',
  mobile: '(max-width: 1023.98px)',
  motionOK: '(prefers-reduced-motion: no-preference)',
  reduceMotion: '(prefers-reduced-motion: reduce)',
  finePointer: '(hover: hover) and (pointer: fine)',
  // mouse/trackpad users who allow motion: custom cursor and magnetic buttons
  pointerFx: '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
  // wide screens that allow motion: pinned, scroll-driven sections
  desktopMotion: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(MEDIA.reduceMotion).matches;
