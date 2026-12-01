/**
 * Keyboard focus for overlays (mobile menu, image lightbox, popup form). While `active`:
 * - focus moves inside, to `initialFocus(containers)` or the first focusable element. The
 *   overlays fade in with autoAlpha (visibility: hidden for the first frames, when nothing
 *   can take focus), so it keeps trying for a moment until the target is visible;
 * - Tab / Shift+Tab cycle through the overlay instead of the page underneath;
 * - on close, focus goes back to `returnFocus` (or whatever had it before), unless the user
 *   has already put it somewhere else.
 *
 * @param {Array<import('react').RefObject<HTMLElement>>} containerRefs elements that make up the overlay, in DOM order
 */
import { useEffect, useRef } from 'react';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

const FOCUS_WAIT_MS = 2000; // the lightbox can wait for its picture to load before fading in

function focusables(containers) {
  return containers
    .flatMap((el) => [...(el.matches(FOCUSABLE) ? [el] : []), ...el.querySelectorAll(FOCUSABLE)])
    .filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
}

/**
 * Focuses `el` as soon as it can take focus, and puts it back if the opening animation drops
 * it to the page while the overlay settles. Leaves focus alone once the user moves it.
 * Returns a cancel function.
 */
function focusWhenVisible(el) {
  const started = performance.now();
  const opener = document.activeElement;
  let landed = false;
  let frame = 0;
  const attempt = () => {
    if (!el.isConnected) return;
    const current = document.activeElement;
    const dropped = !current || current === document.body;
    if (current === el) landed = true;
    else if (dropped || (!landed && current === opener)) el.focus({ preventScroll: true });
    else return; // the user has put focus somewhere else: leave it there
    if (performance.now() - started < FOCUS_WAIT_MS) frame = requestAnimationFrame(attempt);
  };
  attempt();
  return () => cancelAnimationFrame(frame);
}

export function useFocusTrap(containerRefs, active, { initialFocus, returnFocus } = {}) {
  // Kept in refs so callers can pass inline arrays/functions without re-running the effect
  const options = useRef({ containerRefs, initialFocus, returnFocus });
  useEffect(() => {
    options.current = { containerRefs, initialFocus, returnFocus };
  });

  useEffect(() => {
    if (!active) return undefined;
    const { containerRefs: refs, initialFocus: pickInitial, returnFocus: returnRef } = options.current;
    const containers = () => refs.map((ref) => ref.current).filter(Boolean);
    if (!containers().length) return undefined;

    const previous = document.activeElement;
    const target = pickInitial?.(containers()) || focusables(containers())[0];
    const cancelFocus = target ? focusWhenVisible(target) : () => {};

    const onKeyDown = (e) => {
      if (e.key !== 'Tab') return;
      const items = focusables(containers());
      if (!items.length) return;
      const index = items.indexOf(document.activeElement);
      const last = items.length - 1;
      let next = null;
      if (index === -1) next = items[e.shiftKey ? last : 0];
      else if (e.shiftKey && index === 0) next = items[last];
      else if (!e.shiftKey && index === last) next = items[0];
      if (next) {
        e.preventDefault();
        cancelFocus();
        next.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      cancelFocus();
      document.removeEventListener('keydown', onKeyDown);
      // Hand focus back only if it is still in the overlay or was dropped with it
      const current = document.activeElement;
      const dropped = !current || current === document.body || containers().some((el) => el.contains(current));
      const back = returnRef?.current || previous;
      if (dropped && back instanceof HTMLElement && back !== document.body && back.isConnected) {
        back.focus({ preventScroll: true });
      }
    };
  }, [active]);
}
