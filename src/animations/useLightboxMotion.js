/**
 * Lightbox motion with a shared-element transition: the full-screen image grows out of the
 * thumbnail that was clicked (FLIP: measure both boxes, then animate the transform between
 * them) and shrinks back into it on close, while the backdrop and controls fade. When there is
 * no clicked image (opened from a button) it simply zooms in/out. Moving between slides
 * slides the new image in from the direction of travel. Reduced motion: no animation.
 *
 * Controls inside the overlay are found by class: .lightbox-header, .lightbox-strip, .lightbox-arrow
 */
import { useCallback, useLayoutEffect, useRef } from 'react';
import { gsap } from './gsapSetup';
import { EASE, prefersReducedMotion } from './tokens';

// Remember what was clicked last, so the lightbox knows which thumbnail it was opened from.
let lastClick = { target: null, time: 0 };
if (typeof document !== 'undefined') {
  document.addEventListener(
    'click',
    (e) => {
      lastClick = { target: e.target, time: performance.now() };
    },
    true,
  );
}

/** The image the user just clicked (or the image inside the clicked tile), if any. */
function clickedImage() {
  const { target, time } = lastClick;
  if (!(target instanceof Element) || performance.now() - time > 1000) return null;
  if (target.tagName === 'IMG') return target;
  const tile = target.closest('[data-cursor="view"]') || target.closest('[style*="cursor: pointer"]:not(button)');
  return tile ? tile.querySelector('img') : null;
}

/** The box the picture actually occupies (object-fit: contain letterboxes inside the element). */
function pictureRect(img) {
  const box = img.getBoundingClientRect();
  if (getComputedStyle(img).objectFit !== 'contain' || !img.naturalWidth) return box;
  const scale = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
  const width = img.naturalWidth * scale;
  const height = img.naturalHeight * scale;
  return { left: box.left + (box.width - width) / 2, top: box.top + (box.height - height) / 2, width, height };
}

const onScreen = (r) =>
  r.width > 0 && r.top + r.height > 0 && r.left + r.width > 0 && r.top < window.innerHeight && r.left < window.innerWidth;

/** Transform that places `img` (currently untransformed) exactly over the box `from`. */
function placeOver(from, img) {
  const to = img.getBoundingClientRect();
  return {
    x: from.left - to.left,
    y: from.top - to.top,
    scaleX: from.width / to.width,
    scaleY: from.height / to.height,
    transformOrigin: '0 0',
  };
}

const controls = (overlay) => overlay.querySelectorAll('.lightbox-header, .lightbox-strip, .lightbox-arrow');

/** @returns requestClose — use it instead of onClose so the closing animation can play */
export function useLightboxMotion({ isOpen, currentIndex, isZoomed, onClose, overlayRef, imageRef }) {
  const origin = useRef(null); // { img, index } the lightbox was opened from
  const shownIndex = useRef(currentIndex);
  const latestIndex = useRef(currentIndex);
  const closing = useRef(false);

  // Keep the latest index at hand for the open effect, which must not re-run on slide changes
  useLayoutEffect(() => {
    latestIndex.current = currentIndex;
  });

  // ── Open (runs only when the lightbox opens; slide changes are handled below) ──
  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    closing.current = false;
    shownIndex.current = latestIndex.current;
    origin.current = { img: clickedImage(), index: latestIndex.current };
    if (prefersReducedMotion()) return undefined;

    const overlay = overlayRef.current;
    const image = imageRef.current;
    gsap.set(overlay, { autoAlpha: 0 });

    let tl;
    const play = () => {
      tl = gsap.timeline();
      tl.to(overlay, { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, 0);
      const from = origin.current.img && pictureRect(origin.current.img);
      if (from && onScreen(from)) {
        gsap.set(image, { x: 0, y: 0, scaleX: 1, scaleY: 1 }); // measure the resting box
        tl.fromTo(image, placeOver(from, image), { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.65, ease: EASE.inOutStrong }, 0);
      } else {
        tl.fromTo(image, { scale: 0.92, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: EASE.strong }, 0.05);
      }
      // opacity, not autoAlpha: the overlay already hides everything until it fades in, and
      // hiding the controls again (visibility) would knock keyboard focus off the close button
      const bars = overlay.querySelectorAll('.lightbox-header, .lightbox-strip');
      tl.fromTo(bars, { opacity: 0, y: (i) => (i === 0 ? -12 : 12) }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: EASE.strong }, 0.25);
      const arrows = overlay.querySelectorAll('.lightbox-arrow');
      if (arrows.length) tl.fromTo(arrows, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.3);
    };

    // The full-size picture is usually cached already; if not, wait so it can be measured
    if (image.complete && image.naturalWidth) play();
    else image.addEventListener('load', play, { once: true });

    return () => {
      image.removeEventListener('load', play);
      tl?.revert();
    };
  }, [isOpen, overlayRef, imageRef]);

  // ── Next / previous: slide the new picture in from the direction of travel ──
  useLayoutEffect(() => {
    if (!isOpen) return;
    const previous = shownIndex.current;
    if (previous === currentIndex) return;
    shownIndex.current = currentIndex;
    if (prefersReducedMotion()) return;
    const direction = currentIndex > previous ? 1 : -1;
    gsap.fromTo(imageRef.current, { x: 60 * direction, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: EASE.strong, overwrite: true });
  }, [currentIndex, isOpen, imageRef]);

  // ── Close: shrink back into the thumbnail (when still on that slide and visible) ──
  return useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const overlay = overlayRef.current;
    const image = imageRef.current;
    if (prefersReducedMotion() || !overlay || !image) {
      onClose();
      return;
    }

    const tl = gsap.timeline({ onComplete: onClose });
    const opened = origin.current;
    const from = opened?.img && opened.index === shownIndex.current && !isZoomed && pictureRect(opened.img);
    if (from && onScreen(from)) {
      gsap.set(image, { x: 0, y: 0, scaleX: 1, scaleY: 1, autoAlpha: 1 });
      tl.to(image, { ...placeOver(from, image), duration: 0.5, ease: EASE.inOutStrong }, 0);
    } else {
      tl.to(image, { scale: 0.92, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 0);
    }
    tl.to(controls(overlay), { autoAlpha: 0, duration: 0.2 }, 0).to(overlay, { autoAlpha: 0, duration: 0.35, ease: 'power2.out' }, 0.15);
  }, [isZoomed, onClose, overlayRef, imageRef]);
}
