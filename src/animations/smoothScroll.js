/**
 * Lenis smooth scrolling, driven by GSAP's ticker so Lenis and ScrollTrigger share one frame loop.
 * There is a single instance for the whole page, and none at all when the user prefers
 * reduced motion (the page then scrolls natively).
 *
 * Nested scroll areas that must keep native wheel scrolling need a `data-lenis-prevent` attribute.
 */
import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from './gsapSetup';
import { MEDIA, SCROLL, prefersReducedMotion } from './tokens';

let lenis = null;
let lockCount = 0;
let pendingScroll = null; // a scroll-to requested while an overlay held the lock
let navigating = false; // true during a programmatic scroll-to-section
let navigatingTimer = 0;

const tick = (time) => lenis?.raf(time * 1000);

function endNavigation() {
  navigating = false;
  clearTimeout(navigatingTimer);
}

function createLenis() {
  if (lenis) return;
  lenis = new Lenis({ lerp: SCROLL.lerp });
  lenis.on('scroll', ScrollTrigger.update);
  lenis.on('virtual-scroll', endNavigation); // the user took over with wheel/touch
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  if (lockCount > 0) lenis.stop();
}

function destroyLenis() {
  if (!lenis) return;
  gsap.ticker.remove(tick);
  gsap.ticker.lagSmoothing(500, 33); // GSAP's default
  lenis.destroy();
  lenis = null;
}

/** The live Lenis instance, or null when scrolling is native. */
export const getLenis = () => lenis;

/** True while the page is being scrolled to a section by code (navbar, footer, buttons). */
export const isNavigating = () => navigating;

/** Mounts smooth scrolling for the app's lifetime and follows live reduced-motion changes. */
export function useSmoothScroll() {
  useEffect(() => {
    const reduceMotion = window.matchMedia(MEDIA.reduceMotion);
    const sync = () => (reduceMotion.matches ? destroyLenis() : createLenis());
    sync();
    reduceMotion.addEventListener('change', sync);
    return () => {
      reduceMotion.removeEventListener('change', sync);
      destroyLenis();
    };
  }, []);
}

/**
 * Scrolls to a section id, an element, or a page position in px, keeping elements clear of the
 * fixed navbar. If an overlay (menu, modal, preloader) currently locks scrolling, the scroll
 * runs once it closes.
 */
export function scrollToTarget(target, { offset = typeof target === 'number' ? 0 : SCROLL.navOffset } = {}) {
  if (lockCount > 0) {
    pendingScroll = () => scrollToTarget(target, { offset });
    return;
  }

  const el = typeof target === 'string' ? document.getElementById(target) : target;
  if (el === null || el === undefined) return;

  if (lenis) {
    navigating = true;
    clearTimeout(navigatingTimer);
    navigatingTimer = setTimeout(endNavigation, SCROLL.navDuration * 1000 + 400); // safety net
    lenis.scrollTo(el, {
      offset,
      duration: SCROLL.navDuration,
      easing: SCROLL.navEasing,
      onComplete: endNavigation,
    });
    return;
  }

  const top = (typeof el === 'number' ? el : el.getBoundingClientRect().top + window.scrollY) + offset;
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/** Freezes page scrolling while `active` is true (modals, lightbox, menu). Overlapping locks are counted. */
export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return undefined;
    lockCount += 1;
    lenis?.stop();
    return () => {
      lockCount -= 1;
      if (lockCount > 0) return;
      lenis?.start();
      if (pendingScroll) {
        const run = pendingScroll;
        pendingScroll = null;
        run();
      }
    };
  }, [active]);
}
