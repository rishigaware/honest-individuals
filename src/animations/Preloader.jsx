/**
 * First-visit preloader: logo and wordmark rise in while a 0→100 counter runs, then the panel
 * lifts away like a curtain (with a scarlet layer trailing it) and hands over to the hero intro.
 * Shown once per browser session; never shown to users who prefer reduced motion.
 */
import { useRef, useState } from 'react';
import { gsap, useGSAP } from './gsapSetup';
import { EASE, prefersReducedMotion } from './tokens';
import { markIntroDone, onNextTick } from './intro';
import { useScrollLock } from './smoothScroll';
import { BRAND_LOGO } from '../constants/branding';

const SEEN_KEY = 'hi:preloader-seen';

function shouldPlay() {
  if (typeof window === 'undefined' || prefersReducedMotion()) return false;
  try {
    return window.sessionStorage.getItem(SEEN_KEY) !== '1';
  } catch {
    return true; // storage blocked: show it, it's only two seconds
  }
}

function rememberSeen() {
  try {
    window.sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // storage blocked: the preloader will simply play again next time
  }
}

export default function Preloader() {
  const [active, setActive] = useState(shouldPlay);
  const rootRef = useRef(null);
  const countRef = useRef(null);

  useScrollLock(active);

  useGSAP(
    () => {
      if (!active) {
        markIntroDone();
        return;
      }

      const q = gsap.utils.selector(rootRef);
      const counter = { value: 0 };
      const renderCount = () => {
        countRef.current.textContent = String(Math.round(counter.value));
      };
      renderCount();

      // ~2.3s in all; the hero intro starts underneath at ~1.55s while the curtain lifts
      const tl = gsap
        .timeline({
          paused: true,
          onComplete: () => {
            rememberSeen();
            setActive(false);
          },
        })
        .from(q('.preloader__logo'), { scale: 0.5, autoAlpha: 0, duration: 0.8, ease: EASE.elastic })
        .from(q('.preloader__word'), { yPercent: 110, duration: 0.7, stagger: 0.1, ease: EASE.expo }, 0.1)
        .to(counter, { value: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: renderCount }, 0)
        .to(q('.preloader__bar-fill'), { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, 0)
        .to(q('.preloader__content, .preloader__count'), { yPercent: -15, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, '+=0.05')
        .addLabel('lift', '-=0.2')
        .to(q('.preloader__panel'), { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: EASE.curtain }, 'lift')
        .to(q('.preloader__accent'), { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: EASE.curtain }, 'lift+=0.1')
        .call(markIntroDone, null, 'lift+=0.2');

      // Built during the first render: start it on the next tick so the opening isn't skipped
      return onNextTick(() => tl.play());
    },
    { scope: rootRef },
  );

  if (!active) return null;

  return (
    <div ref={rootRef} className="preloader" aria-hidden="true">
      <div className="preloader__accent" />
      <div className="preloader__panel">
        <div className="preloader__content">
          <img className="preloader__logo" src={BRAND_LOGO} alt="" />
          <div className="preloader__wordmark">
            <span className="preloader__mask">
              <span className="preloader__word">HONEST</span>
            </span>
            <span className="preloader__mask">
              <span className="preloader__word preloader__word--accent">INDIVIDUALS</span>
            </span>
          </div>
          <div className="preloader__bar">
            <span className="preloader__bar-fill" />
          </div>
        </div>
        <div className="preloader__count">
          <span ref={countRef} />
          <span className="preloader__percent">%</span>
        </div>
      </div>
    </div>
  );
}
