/**
 * Theme state: the color theme and light/dark mode live as attributes on <html>
 * (data-theme, data-mode); src/theme/themes.css maps them to colors. The choice is
 * remembered in localStorage. Until the visitor picks a mode, it follows the system
 * setting. index.html applies the saved choice before first paint (same storage keys).
 */
import { useSyncExternalStore } from 'react';

export const THEMES = [
  { id: 'crimson', label: 'Crimson' },
  { id: 'ocean', label: 'Ocean' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'violet', label: 'Violet' },
  { id: 'amber', label: 'Amber' },
];
export const DEFAULT_THEME = 'crimson';

const THEME_KEY = 'hi:theme';
const MODE_KEY = 'hi:mode';
const CHANGE_EVENT = 'hi:themechange';
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

function store(key, value) {
  try {
    if (value == null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // storage blocked: the choice simply isn't remembered
  }
}

function stored(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** The theme on screen right now: { theme, mode } */
export function readTheme() {
  const root = document.documentElement;
  return { theme: root.dataset.theme || DEFAULT_THEME, mode: root.dataset.mode || 'light' };
}

function apply({ theme, mode }) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.mode = mode;
  // keep the mobile browser bar in step with the page background
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { theme, mode } }));
}

/**
 * Switches theme and/or mode. With `origin` ({ x, y } in viewport px) the new colors grow
 * out of that point as a circle (View Transitions), otherwise they swap instantly.
 */
export function setTheme(next, origin) {
  const current = readTheme();
  const target = { ...current, ...next };
  if (target.theme === current.theme && target.mode === current.mode) return;
  if (next.theme) store(THEME_KEY, target.theme);
  if (next.mode) store(MODE_KEY, target.mode);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce || !origin) {
    apply(target);
    return;
  }
  const transition = document.startViewTransition(() => apply(target));
  transition.ready
    .then(() => {
      const radius = Math.hypot(Math.max(origin.x, window.innerWidth - origin.x), Math.max(origin.y, window.innerHeight - origin.y));
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${radius}px at ${origin.x}px ${origin.y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => {});
}

/**
 * Call once the stylesheets are in: syncs the browser bar color and follows the system
 * light/dark setting until the visitor picks a mode themselves. Returns a cleanup function.
 */
export function initTheme() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    if (!stored(MODE_KEY)) apply({ ...readTheme(), mode: systemDark() ? 'dark' : 'light' });
  };
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Calls `fn({ theme, mode })` whenever the theme changes. Returns an unsubscribe function. */
export function onThemeChange(fn) {
  const handler = (e) => fn(e.detail);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => window.removeEventListener(CHANGE_EVENT, handler);
}

let snapshot = null;
const getSnapshot = () => {
  const now = readTheme();
  if (!snapshot || snapshot.theme !== now.theme || snapshot.mode !== now.mode) snapshot = now;
  return snapshot;
};

/** React hook: the current { theme, mode }, re-rendering when it changes. */
export function useTheme() {
  return useSyncExternalStore(onThemeChange, getSnapshot, () => ({ theme: DEFAULT_THEME, mode: 'light' }));
}

/** Reads a color token from themes.css as an [r, g, b] array (for canvas drawing). */
export function tokenRgb(name) {
  const probe = document.createElement('span');
  probe.style.cssText = `position:absolute;visibility:hidden;color:var(${name})`;
  document.body.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  const channels = value.match(/[\d.]+/g)?.map(Number) || [0, 0, 0];
  // "color(srgb r g b)" comes back as 0–1 fractions, "rgb(r, g, b)" as 0–255
  return value.startsWith('color(') ? channels.slice(0, 3).map((c) => Math.round(c * 255)) : channels.slice(0, 3);
}

/** Reads a color token from themes.css as a CSS color string GSAP can animate to. */
export function tokenColor(name, alpha = 1) {
  const [r, g, b] = tokenRgb(name);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
