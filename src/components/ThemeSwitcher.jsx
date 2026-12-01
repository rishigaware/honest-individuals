import React, { useEffect, useRef, useState } from 'react';
import { Check, Moon, Palette, Sun } from 'lucide-react';
import { THEMES, setTheme, useTheme } from '../theme/theme';

/** Viewport center of the clicked control: the new colors grow out from there. */
const originOf = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

/**
 * Navbar controls: a light/dark toggle, and a palette button that opens the list of
 * color themes. Colors themselves are defined in src/theme/themes.css.
 */
export default function ThemeSwitcher() {
  const { theme, mode } = useTheme();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const paletteRef = useRef(null);
  const nextMode = mode === 'dark' ? 'light' : 'dark';

  // The panel closes on a click outside, on Escape, or when focus leaves it
  useEffect(() => {
    if (!open) return undefined;
    const wrap = wrapRef.current;
    wrap.querySelector('.theme-option[aria-pressed="true"]')?.focus({ preventScroll: true });

    const onPointerDown = (e) => {
      if (!wrap.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      paletteRef.current?.focus();
    };
    const onFocusOut = (e) => {
      if (e.relatedTarget && !wrap.contains(e.relatedTarget)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    wrap.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      wrap.removeEventListener('focusout', onFocusOut);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="theme-switcher">
      <button
        type="button"
        className="icon-btn"
        onClick={(e) => setTheme({ mode: nextMode }, originOf(e.currentTarget))}
        aria-label={`Switch to ${nextMode} mode`}
        title={`Switch to ${nextMode} mode`}
      >
        {mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <button
        ref={paletteRef}
        type="button"
        className="icon-btn"
        onClick={() => setOpen((value) => !value)}
        aria-label="Color theme"
        title="Color theme"
        aria-expanded={open}
        aria-controls="theme-panel"
      >
        <Palette size={18} />
      </button>

      {open && (
        <div id="theme-panel" className="theme-panel" role="group" aria-label="Color theme">
          <p className="theme-panel__title">Color theme</p>
          <div className="theme-panel__grid">
            {THEMES.map((option) => {
              const selected = theme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  className="theme-option"
                  aria-pressed={selected}
                  onClick={(e) => setTheme({ theme: option.id }, originOf(e.currentTarget))}
                >
                  <span className="theme-swatch" data-theme={option.id} aria-hidden="true">
                    {selected && <Check size={14} strokeWidth={3} />}
                  </span>
                  {option.label}
                </button>
              );
            })}
          </div>

          <p className="theme-panel__title">Mode</p>
          <div className="theme-panel__modes">
            {[
              { id: 'light', label: 'Light', icon: <Sun size={15} /> },
              { id: 'dark', label: 'Dark', icon: <Moon size={15} /> },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                className="theme-mode"
                aria-pressed={mode === option.id}
                onClick={(e) => setTheme({ mode: option.id }, originOf(e.currentTarget))}
              >
                {option.icon} {option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
