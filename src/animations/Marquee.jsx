/**
 * Infinite marquee strip. It drifts left at rest, follows the scroll direction, speeds up with
 * scroll velocity and skews slightly while the page moves fast, then settles.
 * Decorative (it repeats text already on the page), so it is hidden from screen readers.
 * With reduced motion it stays still.
 */
import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from './gsapSetup';
import { MEDIA } from './tokens';

const SPEED = 70; // px per second at rest
const MAX_BOOST = 6; // extra speed multiplier from fast scrolling
const MAX_SKEW = 8; // degrees
const COPIES_PER_HALF = 2; // each half of the track repeats the items so it is wider than the screen

export default function Marquee({ items }) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MEDIA.motionOK, () => {
        const track = trackRef.current;
        const setX = gsap.quickSetter(track, 'x', 'px');
        const setSkew = gsap.quickSetter(track, 'skewX', 'deg');
        const speed = { v: SPEED }; // signed: positive drifts left
        const skew = { deg: 0 };
        let halfWidth = track.scrollWidth / 2;
        let x = 0;

        const tick = (_time, deltaTime) => {
          x = gsap.utils.wrap(-halfWidth, 0, x - (speed.v * deltaTime) / 1000);
          setX(x);
        };

        const resize = new ResizeObserver(() => {
          halfWidth = track.scrollWidth / 2;
        });
        resize.observe(track);

        ScrollTrigger.create({
          trigger: rootRef.current,
          start: 'top bottom',
          end: 'bottom top',
          // only spend frames while the strip is on screen
          onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
          onUpdate: (self) => {
            const velocity = self.getVelocity();
            const direction = self.direction;
            const boost = Math.min(Math.abs(velocity) / 300, MAX_BOOST);
            gsap.to(speed, {
              v: direction * SPEED * (1 + boost),
              duration: 0.2,
              overwrite: true,
              onComplete: () => gsap.to(speed, { v: direction * SPEED, duration: 1.2, ease: 'power2.out' }),
            });

            const targetSkew = gsap.utils.clamp(-MAX_SKEW, MAX_SKEW, velocity / -250);
            if (Math.abs(targetSkew) > Math.abs(skew.deg)) {
              skew.deg = targetSkew;
              gsap.to(skew, { deg: 0, duration: 0.8, ease: 'power3.out', overwrite: true, onUpdate: () => setSkew(skew.deg) });
            }
          },
        });

        return () => {
          gsap.ticker.remove(tick);
          resize.disconnect();
          gsap.killTweensOf([speed, skew]);
        };
      });
    },
    { scope: rootRef },
  );

  const half = Array.from({ length: COPIES_PER_HALF }, () => items).flat();

  return (
    <div ref={rootRef} className="marquee" aria-hidden="true">
      <div ref={trackRef} className="marquee__track">
        {[0, 1].map((halfIndex) => (
          <div className="marquee__half" key={halfIndex}>
            {half.map((item, i) => (
              <span className="marquee__item" key={`${halfIndex}-${i}`}>
                <span className="marquee__text">{item}</span>
                <span className="marquee__sep" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
