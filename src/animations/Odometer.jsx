import { useLayoutEffect, useRef } from 'react';
import { gsap } from './gsapSetup';
import { EASE, prefersReducedMotion } from './tokens';

const DIGITS = '0123456789'.split('');

/**
 * A number that rolls to each new value like an odometer: every digit is a vertical 0–9 strip
 * that slides to its new digit (rightmost first). Screen readers get the plain value.
 * Styles live in motion.css (.odometer).
 */
export default function Odometer({ value, prefix = '', className = '', style }) {
  const rootRef = useRef(null);
  const placed = useRef(false);
  const text = value.toLocaleString('en-IN');
  const chars = [...text];

  useLayoutEffect(() => {
    const strips = [...rootRef.current.querySelectorAll('.odometer__strip')];
    const animate = placed.current && !prefersReducedMotion();
    placed.current = true;
    strips.forEach((strip, i) => {
      const yPercent = -10 * Number(strip.dataset.digit);
      if (animate) {
        gsap.to(strip, { yPercent, duration: 0.9, delay: (strips.length - 1 - i) * 0.05, ease: EASE.strong, overwrite: true });
      } else {
        gsap.set(strip, { yPercent });
      }
    });
  }, [text]);

  return (
    <span ref={rootRef} className={`odometer ${className}`} style={style}>
      <span className="visually-hidden">
        {prefix}
        {text}
      </span>
      <span className="odometer__visual" aria-hidden="true">
        {prefix}
        {chars.map((char, i) => {
          // keyed from the right so the units digit keeps its strip when the length changes
          const slot = chars.length - i;
          return /\d/.test(char) ? (
            <span className="odometer__digit" key={`d${slot}`}>
              <span className="odometer__strip" data-digit={char}>
                {DIGITS.map((digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={`s${slot}`}>{char}</span>
          );
        })}
      </span>
    </span>
  );
}
