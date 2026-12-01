/**
 * Magnetic buttons: primary/secondary CTAs (and anything marked [data-magnetic]) lean toward the
 * mouse while hovered and spring back when it leaves. One delegated listener covers buttons that
 * mount later (modals, tab content). Mouse/trackpad users who allow motion only.
 */
import { useEffect } from 'react';
import { gsap } from './gsapSetup';
import { EASE, MEDIA } from './tokens';

const MAGNETIC = '.btn-primary, .btn-secondary, [data-magnetic]';
const PULL = { x: 10, y: 7 }; // max offset in px when the pointer is at the button's edge
const LIFT = -2; // the original 2px hover lift, folded into the magnetic offset
const ACTIVE_CLASS = 'has-magnetic';

/** True while magnetic buttons own CTA transforms (inline hover handlers should stand down). */
export const isMagneticActive = () => document.documentElement.classList.contains(ACTIVE_CLASS);

export function useMagneticButtons() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(MEDIA.pointerFx, () => {
      const html = document.documentElement;
      html.classList.add(ACTIVE_CLASS);

      let active = null;
      let moveX = null;
      let moveY = null;

      const release = (immediate = false) => {
        if (!active) return;
        const el = active;
        active = null;
        gsap.killTweensOf(el, 'x,y');
        if (immediate) gsap.set(el, { x: 0, y: 0 });
        else gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: EASE.spring });
      };

      const onOver = (e) => {
        if (e.pointerType !== 'mouse') return;
        const el = e.target.closest?.(MAGNETIC);
        if (el === active) return;
        release();
        // Skip disabled buttons and ones still playing their scroll reveal
        if (!el || el.disabled || el.classList.contains('is-gsap-revealing')) return;
        active = el;
        gsap.killTweensOf(el, 'x,y');
        moveX = gsap.quickTo(el, 'x', { duration: 0.45, ease: EASE.strong });
        moveY = gsap.quickTo(el, 'y', { duration: 0.45, ease: EASE.strong });
      };

      const onMove = (e) => {
        if (!active) return;
        // Measure the button's resting box (without its current magnetic offset)
        const rect = active.getBoundingClientRect();
        const restX = rect.left - gsap.getProperty(active, 'x');
        const restY = rect.top - gsap.getProperty(active, 'y');
        const nx = (e.clientX - (restX + rect.width / 2)) / (rect.width / 2);
        const ny = (e.clientY - (restY + rect.height / 2)) / (rect.height / 2);
        moveX(gsap.utils.clamp(-1, 1, nx) * PULL.x);
        moveY(gsap.utils.clamp(-1, 1, ny) * PULL.y + LIFT);
      };

      const onOut = (e) => {
        if (!active || (e.relatedTarget && active.contains(e.relatedTarget))) return;
        release();
      };

      document.addEventListener('pointerover', onOver);
      document.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerout', onOut);

      return () => {
        document.removeEventListener('pointerover', onOver);
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerout', onOut);
        release(true);
        html.classList.remove(ACTIVE_CLASS);
      };
    });

    return () => mm.revert();
  }, []);
}
