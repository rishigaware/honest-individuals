import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from './gsapSetup';
import { EASE, prefersReducedMotion } from './tokens';

/**
 * A single highlight element (pill) that slides between the items of a tab bar / nav.
 * Items are found inside `containerRef` with `getItem(container, activeKey)`. The container
 * must be positioned; the pill is absolutely positioned at its top-left corner and moved with
 * x/y/width/height. Re-measures without animating when the container or any item changes size
 * (fonts loading, resize, a label's text changing).
 */
export function useSlidingIndicator(containerRef, indicatorRef, activeKey, getItem) {
  const activeKeyRef = useRef(activeKey);
  const getItemRef = useRef(getItem);

  useLayoutEffect(() => {
    getItemRef.current = getItem;
  });

  const place = useCallback(
    (animate) => {
      const container = containerRef.current;
      const indicator = indicatorRef.current;
      if (!container || !indicator) return;
      const item = getItemRef.current(container, activeKeyRef.current);
      if (!item || !item.offsetWidth) {
        gsap.set(indicator, { autoAlpha: 0, overwrite: true });
        return;
      }
      const box = {
        x: item.offsetLeft,
        y: item.offsetTop,
        width: item.offsetWidth,
        height: item.offsetHeight,
        autoAlpha: 1,
      };
      const wasVisible = Number(gsap.getProperty(indicator, 'opacity')) > 0;
      if (animate && wasVisible && !prefersReducedMotion()) {
        gsap.to(indicator, { ...box, duration: 0.55, ease: EASE.strong, overwrite: true });
      } else {
        gsap.set(indicator, { ...box, overwrite: true });
      }
    },
    [containerRef, indicatorRef],
  );

  useLayoutEffect(() => {
    activeKeyRef.current = activeKey;
    place(true);
  }, [activeKey, place]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const observer = new ResizeObserver(() => {
      if (!gsap.isTweening(indicatorRef.current)) place(false);
    });
    observer.observe(container);
    [...container.children].forEach((child) => {
      if (child !== indicatorRef.current) observer.observe(child);
    });
    return () => observer.disconnect();
  }, [containerRef, indicatorRef, place]);
}
