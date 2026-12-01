/**
 * Reusable motion effects shared by the section animations. Call them inside a useGSAP /
 * gsap.matchMedia callback so their tweens, ScrollTriggers and SplitText instances are
 * reverted with the component.
 */
import { gsap, SplitText } from './gsapSetup';
import { DURATION, EASE, STAGGER } from './tokens';
import { tokenColor } from '../theme/theme';

/** Class that switches CSS transitions off while GSAP animates an element (see motion.css). */
export const REVEALING = 'is-gsap-revealing';

/**
 * Pauses CSS transitions on `targets` (otherwise the browser re-eases every GSAP frame and the
 * motion lags). Returns a function that turns them back on.
 */
export function pauseTransitions(targets) {
  const list = [...(targets || [])];
  list.forEach((el) => el.classList.add(REVEALING));
  return () => list.forEach((el) => el.classList.remove(REVEALING));
}

/** Places `tween` on `timeline` at `at` when a timeline is given. */
function place(tween, timeline, at) {
  if (timeline) timeline.add(tween, at);
  return tween;
}

/**
 * SplitText.create that stays readable for screen readers. SplitText hides the split pieces
 * and labels the element with its text, but paragraphs and spans can't carry a label (screen
 * readers skip it), so the label is swapped for a visually hidden copy of the text inside the
 * element, which reads correctly everywhere. revert() restores the original markup.
 */
export function splitText(targets, vars = {}) {
  const { onSplit } = vars;
  return SplitText.create(targets, {
    ...vars,
    aria: 'auto',
    onSplit: (self) => {
      self.elements.forEach((element) => {
        const text = element.getAttribute('aria-label');
        if (!text) return;
        element.removeAttribute('aria-label');
        const copy = document.createElement('span');
        copy.className = 'visually-hidden';
        copy.textContent = text;
        element.appendChild(copy);
      });
      return onSplit?.(self);
    },
  });
}

/**
 * Masked line reveal: every line slides up from behind its own mask. Re-splits if the width
 * changes before it plays (fonts, resize), and restores the original markup once finished so
 * text gradients and glows render exactly as designed again.
 */
export function revealLines(element, { timeline, at, scrollTrigger, duration = 1, stagger = STAGGER.base, ease = EASE.expo } = {}) {
  if (!element) return null;
  return splitText(element, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    onSplit: (self) =>
      place(
        gsap.from(self.lines, {
          yPercent: 110,
          duration,
          stagger,
          ease,
          scrollTrigger: scrollTrigger && { ...scrollTrigger }, // fresh vars on every re-split
          onComplete: () => self.revert(),
        }),
        timeline,
        at,
      ),
  });
}

/**
 * Scroll-linked highlight: words go from dim to full strength as the paragraph scrolls
 * through the viewport (scrubbed, so it reverses when scrolling back up).
 */
export function scrubWords(element, { start = 'top 85%', end = 'top 45%' } = {}) {
  if (!element) return null;
  return splitText(element, {
    type: 'words',
    onSplit: (self) =>
      gsap.fromTo(
        self.words,
        { opacity: 0.18 },
        { opacity: 1, ease: EASE.none, stagger: 0.1, scrollTrigger: { trigger: element, start, end, scrub: true } },
      ),
  });
}

const formatLike = (value, sample) => (sample.includes(',') ? value.toLocaleString('en-IN') : String(value));

/**
 * Counts every number inside an element's text up from zero, keeping the surrounding text and
 * formatting ("₹1,000 - ₹3,000", "15 Slides"). Only touches the element's own text node, so
 * React keeps ownership of it. Returns a function that restores the original text.
 */
export function countUp(element, { timeline, at, scrollTrigger, duration = 1.4, ease = 'power2.out' } = {}) {
  const node = element && [...element.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && /\d/.test(n.nodeValue));
  if (!node) return () => {};

  const original = node.nodeValue;
  const parts = original.split(/(\d[\d,]*)/); // odd entries are the numbers
  const state = { progress: 0 };
  const render = () => {
    node.nodeValue = parts
      .map((part, i) => (i % 2 ? formatLike(Math.round(Number(part.replace(/,/g, '')) * state.progress), part) : part))
      .join('');
  };
  const restore = () => {
    node.nodeValue = original;
  };

  render();
  place(gsap.to(state, { progress: 1, duration, ease, scrollTrigger, onUpdate: render, onComplete: restore }), timeline, at);
  return restore;
}

/**
 * Clip-path wipe that uncovers an element (default: from the bottom edge upward).
 */
export function wipeIn(element, { timeline, at, scrollTrigger, from = 'inset(100% 0% 0% 0%)', duration = 1.1, ease = EASE.curtain } = {}) {
  if (!element) return null;
  return place(
    gsap.fromTo(element, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration, ease, scrollTrigger, clearProps: 'clipPath' }),
    timeline,
    at,
  );
}

/**
 * 3D tilt toward the mouse, with an optional glare layer that follows the pointer
 * (the glare reads --glare-x / --glare-y). Returns a cleanup function.
 */
export function tiltOnHover(element, { maxTilt = 8, perspective = 900, glare } = {}) {
  if (!element) return () => {};
  gsap.set(element, { transformPerspective: perspective });
  const rotateX = gsap.quickTo(element, 'rotationX', { duration: 0.5, ease: EASE.strong });
  const rotateY = gsap.quickTo(element, 'rotationY', { duration: 0.5, ease: EASE.strong });

  const onMove = (e) => {
    const rect = element.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width; // 0..1
    const py = (e.clientY - rect.top) / rect.height;
    rotateY((px - 0.5) * 2 * maxTilt);
    rotateX(-(py - 0.5) * 2 * maxTilt);
    if (glare) {
      glare.style.setProperty('--glare-x', `${px * 100}%`);
      glare.style.setProperty('--glare-y', `${py * 100}%`);
      gsap.to(glare, { opacity: 1, duration: 0.3, overwrite: 'auto' });
    }
  };
  const onLeave = () => {
    rotateX(0);
    rotateY(0);
    if (glare) gsap.to(glare, { opacity: 0, duration: 0.4, overwrite: 'auto' });
  };

  element.addEventListener('pointermove', onMove);
  element.addEventListener('pointerleave', onLeave);
  return () => {
    element.removeEventListener('pointermove', onMove);
    element.removeEventListener('pointerleave', onLeave);
  };
}

/** Characters cycled through by the hacker-style decode effects. */
export const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*<>/';

/**
 * Hacker-style decode: random characters resolve into each element's own text.
 * Only for elements that contain plain text (no nested markup).
 */
export function scrambleIn(targets, { timeline, at, scrollTrigger, duration = 0.9, stagger = 0.08, revealDelay = 0.3 } = {}) {
  if (!targets || !targets.length) return null;
  return place(
    gsap.to(targets, {
      duration,
      stagger,
      ease: EASE.none,
      scrollTrigger,
      scrambleText: { text: '{original}', chars: SCRAMBLE_CHARS, revealDelay, speed: 0.5 },
    }),
    timeline,
    at,
  );
}

/**
 * Decode effect for headings that contain nested markup (e.g. a highlighted span): words
 * appear one after another and each decodes from random characters. Word widths are locked
 * while scrambling so lines can't re-wrap, and the original markup is restored at the end.
 */
export function decodeWords(element, { scrollTrigger, timeline, at, stagger = 0.07 } = {}) {
  if (!element) return null;
  return splitText(element, {
    type: 'words',
    onSplit: (self) => {
      // Lock each word's exact (fractional) width so scrambled letters can't reflow the line.
      // offsetWidth rounds and can come out a hair narrower than the word, which wraps
      // hyphenated words ("Zero-Compromise") onto two lines; nowrap keeps each word on one.
      self.words.forEach((word) => {
        word.style.width = `${word.getBoundingClientRect().width}px`;
        word.style.whiteSpace = 'nowrap';
      });
      const tl = gsap
        .timeline({ scrollTrigger: scrollTrigger && { ...scrollTrigger }, onComplete: () => self.revert() })
        .from(self.words, { autoAlpha: 0, duration: 0.01, stagger }, 0)
        .to(
          self.words,
          { duration: 0.8, stagger, ease: EASE.none, scrambleText: { text: '{original}', chars: SCRAMBLE_CHARS, revealDelay: 0.3, speed: 0.6 } },
          0,
        );
      return place(tl, timeline, at);
    },
  });
}

/**
 * Draws SVG strokes (icon paths, circles, lines) from nothing to complete.
 * Pass the shape elements, e.g. svg.querySelectorAll('path, circle').
 */
export function drawStrokes(shapes, { timeline, at, scrollTrigger, duration = 0.6, stagger = 0.05, ease = 'power2.inOut' } = {}) {
  const list = [...(shapes || [])].filter((shape) => typeof shape.getTotalLength === 'function');
  if (!list.length) return null;
  list.forEach((shape) => {
    const length = shape.getTotalLength();
    // extra gap/offset keeps round line caps from showing a dot before the stroke starts
    gsap.set(shape, { strokeDasharray: `${length} ${length + 10}`, strokeDashoffset: length + 5 });
  });
  return place(
    gsap.to(list, { strokeDashoffset: 0, duration, stagger, ease, scrollTrigger, clearProps: 'strokeDasharray,strokeDashoffset' }),
    timeline,
    at,
  );
}

/** Rubber-stamp impact: drops from large and tilted onto its spot while the shadow settles. */
export function stampIn(targets, { timeline, at, scrollTrigger, stagger = 0.12, fromScale = 2.2 } = {}) {
  if (!targets || !targets.length) return null;
  const resume = pauseTransitions(targets);
  return place(
    gsap.fromTo(
      targets,
      { scale: fromScale, rotation: -14, autoAlpha: 0, boxShadow: `0 18px 30px ${tokenColor('--black', 0.6)}` },
      {
        scale: 1,
        rotation: 0,
        autoAlpha: 1,
        boxShadow: `0 2px 6px ${tokenColor('--black', 0.25)}`,
        duration: 0.55,
        stagger,
        ease: 'back.out(2.2)',
        scrollTrigger,
        onComplete: resume,
      },
    ),
    timeline,
    at,
  );
}

/**
 * Small celebratory burst: dots in the theme colors fly out from the centre of `container`
 * (which must be positioned) and fade. Returns a function that removes any dots still on screen.
 */
export function burst(container, { count = 14, colors = ['var(--primary)', 'var(--secondary)', 'var(--primary-ink)'], distance = [40, 95] } = {}) {
  if (!container) return () => {};
  const dots = Array.from({ length: count }, (_, i) => {
    const dot = document.createElement('span');
    dot.className = 'burst-dot';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.background = colors[i % colors.length];
    container.appendChild(dot);
    const angle = (i / count) * Math.PI * 2 + gsap.utils.random(-0.25, 0.25);
    const reach = gsap.utils.random(distance[0], distance[1]);
    gsap.fromTo(
      dot,
      { x: 0, y: 0, scale: gsap.utils.random(0.7, 1.3), autoAlpha: 1 },
      {
        x: Math.cos(angle) * reach,
        y: Math.sin(angle) * reach,
        scale: 0,
        autoAlpha: 0,
        duration: gsap.utils.random(0.7, 1.1),
        ease: EASE.strong,
        onComplete: () => dot.remove(),
      },
    );
    return dot;
  });
  return () => dots.forEach((dot) => dot.remove());
}

/**
 * Standard stagger-up entrance for a group of elements. CSS transitions are paused while it
 * runs; `clearProps` can remove GSAP's inline styles afterwards (e.g. 'transform' for cards
 * that have their own hover transforms).
 */
export function riseIn(
  targets,
  { timeline, at, scrollTrigger, y = 24, duration = DURATION.base, stagger = STAGGER.base, ease = EASE.strong, delay = 0, clearProps } = {},
) {
  if (!targets || !targets.length) return null;
  const resume = pauseTransitions(targets);
  const vars = { y, autoAlpha: 0, duration, stagger, ease, delay, scrollTrigger, onComplete: resume };
  if (clearProps) vars.clearProps = clearProps; // GSAP fails on an explicit undefined clearProps
  return place(gsap.from(targets, vars), timeline, at);
}
