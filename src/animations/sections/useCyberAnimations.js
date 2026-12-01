/**
 * Cybersecurity choreography.
 * - On scroll: pill pops, the heading decodes word by word from random characters, the intro
 *   paragraph lights up with the scroll, attack-surface cards rise while their titles decode and
 *   their checklists slide in, and the assessment deck copy rises while its slide previews wipe
 *   open.
 * - Terminal: the window boots (rises, its traffic-light dots pop, the prompt decodes, the
 *   findings list slides in), then the selected finding types itself out: the panel slides in,
 *   the title decodes, and the exploit PoC is typed character by character behind a blinking
 *   caret before the remediation advice appears. Picking another finding replays this.
 * - CSS (motion.css) adds the scanline sweep, severity-badge pulses, the RGB-split glitch on
 *   heading hover and the rotating border light on the deck banner.
 * Reduced motion: everything is shown as-is.
 */
import { useRef } from 'react';
import { gsap, useGSAP } from '../gsapSetup';
import { EASE, MEDIA, REVEAL_START, STAGGER } from '../tokens';
import {
  SCRAMBLE_CHARS,
  decodeWords,
  pauseTransitions,
  riseIn,
  scrambleIn,
  scrubWords,
  splitText,
  wipeIn,
} from '../effects';

const TYPE_SPEED = 0.012; // seconds per typed character
const once = (trigger, start = REVEAL_START.section) => ({ trigger, start, once: true });

/**
 * Section reveals. Calls `onTerminalReady` once the terminal has booted, which lets the selected
 * finding start typing. (With reduced motion nothing animates, so it isn't needed.)
 */
export function useCyberAnimations(scope, { onTerminalReady }) {
  useGSAP(
    () => {
      const q = gsap.utils.selector(scope);
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOK, () => {
        const [header] = q('.cyber-header');
        gsap.from(q('.cyber-header .wf-float-pill'), { scale: 0.7, autoAlpha: 0, duration: 0.6, ease: EASE.pop, scrollTrigger: once(header) });
        decodeWords(q('.cyber-title')[0], { scrollTrigger: once(header) });
        scrubWords(q('.cyber-intro')[0]);

        // Attack-surface cards
        const [cardsRow] = q('.cyber-cards');
        riseIn(q('.cyber-card'), { y: 50, stagger: STAGGER.loose, clearProps: 'transform', scrollTrigger: once(cardsRow, REVEAL_START.item) });
        scrambleIn(q('.cyber-card__title'), { stagger: 0.15, scrollTrigger: once(cardsRow, REVEAL_START.item) });
        gsap.from(q('.cyber-card__icon'), { scale: 0, rotation: -30, duration: 0.6, stagger: 0.12, ease: EASE.pop, scrollTrigger: once(cardsRow, REVEAL_START.item) });
        gsap.from(q('.cyber-card__points > *'), { x: -12, autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: EASE.strong, delay: 0.3, scrollTrigger: once(cardsRow, REVEAL_START.item) });

        // Assessment deck banner
        const [deck] = q('.cyber-deck');
        riseIn(q('.cyber-deck__copy > *'), { stagger: 0.08, scrollTrigger: once(deck) });
        const tiles = gsap.timeline({ scrollTrigger: once(deck) });
        q('.cyber-deck__tile').forEach((tile, i) => wipeIn(tile, { timeline: tiles, at: 0.15 + i * 0.15, duration: 0.9 }));
        tiles.from(q('.cyber-deck__tile img'), { scale: 1.2, duration: 1.2, stagger: 0.15, ease: EASE.expo }, 0.15);

        // Terminal boot sequence, then the selected finding types out
        const [terminal] = q('.cyber-terminal');
        const vulns = q('.cyber-vuln');
        const resumeVulns = pauseTransitions(vulns);
        gsap
          .timeline({ scrollTrigger: once(terminal, 'top 80%') })
          .from(terminal, { y: 40, autoAlpha: 0, duration: 0.7, ease: EASE.strong })
          .from(q('.cyber-terminal__dot'), { scale: 0, duration: 0.35, stagger: 0.08, ease: EASE.pop }, 0.25)
          .to(q('.cyber-terminal__prompt'), { duration: 0.8, ease: EASE.none, scrambleText: { text: '{original}', chars: SCRAMBLE_CHARS, speed: 0.6 } }, 0.3)
          .from(vulns, { x: -18, autoAlpha: 0, duration: 0.45, stagger: 0.08, ease: EASE.strong, onComplete: resumeVulns }, 0.4)
          .call(onTerminalReady, null, 0.55);
      });
    },
    { scope },
  );
}

/**
 * The selected finding's entrance + typing. The finding component is keyed by finding id, so a
 * new selection mounts fresh markup and this plays again. Waits until `armed` (terminal booted).
 */
export function useTerminalTyping(panelRef, armed) {
  const timeline = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MEDIA.motionOK, () => {
        const panel = panelRef.current;
        const q = gsap.utils.selector(panel);
        const [pre] = q('.cyber-poc');
        const split = splitText(q('.cyber-poc__line'), { type: 'words,chars' });
        const caret = document.createElement('span');
        caret.className = 'terminal-caret';
        caret.setAttribute('aria-hidden', 'true');

        const tl = gsap
          .timeline({ paused: true })
          .from(panel, { x: 24, autoAlpha: 0, duration: 0.45, ease: EASE.strong })
          .from(q('.cyber-finding__meta'), { y: 8, autoAlpha: 0, duration: 0.35 }, 0.1)
          .to(
            q('.cyber-finding__title'),
            { duration: 0.8, ease: EASE.none, scrambleText: { text: '{original}', chars: SCRAMBLE_CHARS, revealDelay: 0.2, speed: 0.6 } },
            0.15,
          )
          .from(q('.cyber-finding__impact'), { y: 10, autoAlpha: 0, duration: 0.4 }, 0.3)
          .from(
            split.chars,
            {
              autoAlpha: 0,
              duration: 0.01,
              stagger: {
                each: TYPE_SPEED,
                onStart() {
                  this.targets()[0].after(caret); // the caret follows the typing
                },
              },
            },
            0.5,
          )
          // typing done: restore the original markup (exact spacing) and park the caret at the end
          .call(() => {
            split.revert();
            pre.appendChild(caret);
          })
          .from(q('.cyber-finding__fix, .cyber-finding__actions'), { y: 12, autoAlpha: 0, duration: 0.45, stagger: 0.1, ease: EASE.strong });

        timeline.current = tl;
        return () => {
          timeline.current = null;
          caret.remove();
        };
      });
    },
    { scope: panelRef },
  );

  useGSAP(
    () => {
      if (armed) timeline.current?.play();
    },
    { dependencies: [armed] },
  );
}
