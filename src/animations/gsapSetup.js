/**
 * The one place GSAP plugins are registered and global defaults are set.
 * Always import gsap, its plugins and useGSAP from this file so registration runs first.
 * Register further plugins here in the phase that starts using them, so unused plugins
 * stay out of the bundle.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { Flip } from 'gsap/Flip';
import { useGSAP } from '@gsap/react';
import { DURATION, EASE } from './tokens';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin, Flip);

gsap.defaults({ ease: EASE.out, duration: DURATION.base });

// Showing/hiding the mobile address bar resizes the viewport; don't recalculate every trigger for it.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP };
