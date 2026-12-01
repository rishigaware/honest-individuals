/**
 * Intro gate. The hero entrance waits until the preloader starts lifting (or is skipped),
 * so the page arrives in one continuous motion instead of animating behind the preloader.
 */
import { gsap } from './gsapSetup';

let done = false;
const waiting = new Set();

/**
 * Runs `fn` on the next GSAP tick, just after GSAP has updated its clock. Start timelines
 * built during the first render this way: lag smoothing is off (for Lenis), so a timeline
 * started straight away would count the time the page spent loading as already played and
 * skip its opening. Returns a cancel function.
 */
export function onNextTick(fn) {
  const queued = gsap.ticker.add(() => fn(), true);
  return () => gsap.ticker.remove(queued);
}

export const isIntroDone = () => done;

export function markIntroDone() {
  if (done) return;
  done = true;
  waiting.forEach((entry) => {
    entry.cancel = onNextTick(entry.fn);
  });
  waiting.clear();
}

/** Runs `fn` once the intro is done (on the next tick if it already is). Returns an unsubscribe function. */
export function onIntroDone(fn) {
  const entry = { fn, cancel: null };
  if (done) entry.cancel = onNextTick(fn);
  else waiting.add(entry);
  return () => {
    waiting.delete(entry);
    entry.cancel?.();
  };
}
