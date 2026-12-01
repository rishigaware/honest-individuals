/**
 * Custom cursor for mouse/trackpad users who allow motion: a small dot plus a lagging ring
 * (mix-blend-mode: difference). The ring grows over interactive elements, and over clickable
 * image tiles (slide decks, documents) it turns into a scarlet "view" bubble with an expand icon.
 * Text fields keep the native cursor. Touch devices and reduced-motion users get nothing.
 */
import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2 } from 'lucide-react';
import { gsap, useGSAP } from './gsapSetup';
import { EASE, MEDIA } from './tokens';
import { useMediaQuery } from './useMediaQuery';

const TEXT_FIELDS =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]';
const INTERACTIVE =
  'a, button, [role="button"], label, summary, [data-cursor="hover"], [style*="cursor: pointer"], .brand-logo-group';
const RING_SCALE = { default: 1, hover: 1.7, view: 0.4, text: 0 };

/** Which look the cursor takes over a given element. */
function cursorMode(target) {
  if (!(target instanceof Element)) return 'default';
  if (target.closest(TEXT_FIELDS)) return 'text';
  if (target.closest('[data-cursor="view"]')) return 'view';
  const interactive = target.closest(INTERACTIVE);
  if (!interactive) return 'default';
  // Clickable image tiles open the lightbox, so they get the "view" bubble instead of the ring
  const isImageTile =
    !['A', 'BUTTON'].includes(interactive.tagName) &&
    !interactive.matches('.brand-logo-group') &&
    interactive.querySelector('img') !== null;
  return isImageTile ? 'view' : 'hover';
}

export default function CustomCursor() {
  const enabled = useMediaQuery(MEDIA.pointerFx);
  return enabled ? createPortal(<CursorLayer />, document.body) : null;
}

function CursorLayer() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const viewRef = useRef(null);

  useGSAP(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    const view = viewRef.current;
    const html = document.documentElement;
    html.classList.add('has-custom-cursor');

    gsap.set([dot, ring, view], { xPercent: -50, yPercent: -50 });
    const follow = (el, duration) => ({
      x: gsap.quickTo(el, 'x', { duration, ease: EASE.strong }),
      y: gsap.quickTo(el, 'y', { duration, ease: EASE.strong }),
    });
    const movers = [follow(dot, 0.1), follow(ring, 0.45), follow(view, 0.35)];

    let mode = 'default';
    let shown = false;
    let pressed = false;

    const render = () => {
      gsap.to(dot, {
        autoAlpha: shown && mode === 'default' ? 1 : 0,
        scale: mode === 'default' ? (pressed ? 0.6 : 1) : 0,
        duration: 0.3,
        ease: EASE.strong,
        overwrite: 'auto',
      });
      gsap.to(ring, {
        autoAlpha: shown && (mode === 'default' || mode === 'hover') ? 1 : 0,
        scale: RING_SCALE[mode] * (pressed ? 0.8 : 1),
        duration: 0.35,
        ease: EASE.strong,
        overwrite: 'auto',
      });
      gsap.to(view, {
        autoAlpha: shown && mode === 'view' ? 1 : 0,
        scale: mode === 'view' ? (pressed ? 0.9 : 1) : 0.3,
        duration: 0.35,
        ease: EASE.strong,
        overwrite: 'auto',
      });
    };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!shown) {
        // First movement: start at the pointer instead of flying in from the corner
        gsap.set([dot, ring, view], { x: e.clientX, y: e.clientY });
        shown = true;
        mode = cursorMode(e.target);
        render();
      }
      movers.forEach((m) => {
        m.x(e.clientX);
        m.y(e.clientY);
      });
    };
    const onOver = (e) => {
      const next = cursorMode(e.target);
      if (next === mode) return;
      mode = next;
      render();
    };
    const onDown = () => {
      pressed = true;
      render();
    };
    const onUp = () => {
      pressed = false;
      render();
    };
    const onLeaveWindow = (e) => {
      if (e.relatedTarget) return;
      shown = false;
      render();
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('mouseout', onLeaveWindow);

    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseout', onLeaveWindow);
      html.classList.remove('has-custom-cursor');
    };
  });

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={viewRef} className="cursor-view" aria-hidden="true">
        <Maximize2 size={20} strokeWidth={2.2} />
      </div>
    </>
  );
}
