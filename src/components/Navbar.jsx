import { Menu, X, ArrowRight } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

import { BRAND_LOGO, BRAND_ALT } from "../constants/branding";
import { gsap, ScrollTrigger, useGSAP } from "../animations/gsapSetup";
import { EASE, MEDIA, prefersReducedMotion } from "../animations/tokens";
import { isNavigating, useScrollLock } from "../animations/smoothScroll";
import { useSlidingIndicator } from "../animations/useSlidingIndicator";
import { useFocusTrap } from "../animations/useFocusTrap";
import RollText from "../animations/RollText";
import ThemeSwitcher from "./ThemeSwitcher";
import { isPlainClick, pathOf } from "../routes";

const FROSTED_AFTER = 24; // px scrolled before the bar gets its solid, frosted background
const HIDE_AFTER = 140; // px scrolled before scrolling down may hide the bar
const DIRECTION_TOLERANCE = 6; // px of travel before a change of scroll direction counts
const DESKTOP_NAV = "(min-width: 1100px)"; // matches .desktop-links / .mobile-toggle in sections.css

const navLinks = [
  { id: "home", name: "Home", mobileOnly: true },
  { id: "services", name: "Services" },
  { id: "process", name: "Process" },
  { id: "cybersecurity", name: "Security" },
  { id: "career-hub", name: "Careers" },
  { id: "trust", name: "Trust" },
  { id: "portfolio", name: "Portfolio" },
  { id: "contact", name: "Contact" },
];

const getNavLink = (nav, id) => nav.querySelector(`[data-nav-id="${id}"]`);

export default function Navbar({ activeTab = "home", onSelectTab, onOpenContact }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerRef = useRef(null);
  const progressRef = useRef(null);
  const navRef = useRef(null);
  const pillRef = useRef(null);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);
  const menuOpenRef = useRef(false);
  const menuHasOpened = useRef(false);

  // The full-screen mobile menu freezes the page behind it
  useScrollLock(mobileMenuOpen);
  // ...and keeps keyboard focus inside it (menu button + links), then hands it back to the button
  useFocusTrap([toggleRef, menuRef], mobileMenuOpen, {
    initialFocus: () => menuRef.current?.querySelector(".mobile-menu__item"),
    returnFocus: toggleRef,
  });

  // Sliding active pill behind the desktop links
  useSlidingIndicator(navRef, pillRef, activeTab, getNavLink);

  useEffect(() => {
    menuOpenRef.current = mobileMenuOpen;
  }, [mobileMenuOpen]);

  // Solid, frosted bar once the page has scrolled a little (re-renders only when crossing the line)
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > FROSTED_AFTER);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Scroll progress bar, and hide on scroll down / reveal on scroll up
  useGSAP(
    () => {
      gsap.fromTo(
        progressRef.current,
        { scaleX: 0 },
        // refreshPriority -1: measure "max" after pinned sections have added their scroll length
        { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true, refreshPriority: -1 } },
      );

      const mm = gsap.matchMedia();
      mm.add(MEDIA.motionOK, () => {
        const header = headerRef.current;
        let hidden = false;
        let anchorY = window.scrollY; // where the current scroll direction started

        const setHidden = (next) => {
          if (next === hidden) return;
          hidden = next;
          gsap.to(header, {
            yPercent: next ? -100 : 0,
            duration: next ? 0.35 : 0.5,
            ease: next ? "power2.in" : EASE.strong,
            overwrite: true,
          });
        };

        ScrollTrigger.create({
          start: 0,
          end: "max",
          refreshPriority: -1,
          onUpdate: (self) => {
            const y = self.scroll();
            const keepVisible =
              y < HIDE_AFTER ||
              menuOpenRef.current ||
              isNavigating() ||
              header.querySelector(":focus-visible, .theme-panel") !== null;
            if (keepVisible) {
              anchorY = y;
              setHidden(false);
              return;
            }
            if (Math.abs(y - anchorY) < DIRECTION_TOLERANCE) return;
            setHidden(y > anchorY);
            anchorY = y;
          },
        });

        // Keyboard users tabbing into the bar always get it back
        const reveal = () => setHidden(false);
        header.addEventListener("focusin", reveal);
        return () => header.removeEventListener("focusin", reveal);
      });
    },
    { scope: headerRef },
  );

  // Close the mobile menu with Escape, or when the window grows into the desktop layout
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const desktop = window.matchMedia(DESKTOP_NAV);
    const close = () => setMobileMenuOpen(false);
    const handleKeyDown = (e) => {
      if (e.key === "Escape") close();
    };
    const handleBreakpoint = () => {
      if (desktop.matches) close();
    };
    window.addEventListener("keydown", handleKeyDown);
    desktop.addEventListener("change", handleBreakpoint);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      desktop.removeEventListener("change", handleBreakpoint);
    };
  }, [mobileMenuOpen]);

  // Mobile menu opens as a circle growing out of the menu button; links stagger in
  useGSAP(
    () => {
      const menu = menuRef.current;
      if (!menu || (!mobileMenuOpen && !menuHasOpened.current)) return;
      menuHasOpened.current = true;

      const items = menu.querySelectorAll(".mobile-menu__item");
      const origin = toggleRef.current.getBoundingClientRect();
      const cx = origin.left + origin.width / 2;
      const cy = origin.top + origin.height / 2;
      const radius = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
      const closed = `circle(0px at ${cx}px ${cy}px)`;
      const open = `circle(${radius}px at ${cx}px ${cy}px)`;

      if (prefersReducedMotion()) {
        gsap.set(menu, { autoAlpha: mobileMenuOpen ? 1 : 0, clipPath: mobileMenuOpen ? open : closed });
        return;
      }

      if (mobileMenuOpen) {
        gsap.set(menu, { autoAlpha: 1 });
        gsap.fromTo(menu, { clipPath: closed }, { clipPath: open, duration: 0.75, ease: EASE.inOutStrong, overwrite: true });
        gsap.fromTo(
          items,
          { y: 28, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.05, delay: 0.2, ease: EASE.strong, overwrite: true },
        );
      } else {
        gsap.to(items, { y: -12, autoAlpha: 0, duration: 0.25, stagger: 0.02, ease: "power2.in", overwrite: true });
        gsap.to(menu, {
          clipPath: closed,
          duration: 0.55,
          delay: 0.1,
          ease: EASE.inOutStrong,
          overwrite: true,
          onComplete: () => gsap.set(menu, { autoAlpha: 0 }),
        });
      }
    },
    { dependencies: [mobileMenuOpen] },
  );

  const handleNavClick = (tabId) => {
    if (onSelectTab) onSelectTab(tabId);
    setMobileMenuOpen(false);
  };

  // Page links are real links (ctrl/cmd-click opens a new tab); a normal click switches page in place
  const linkTo = (tabId) => ({
    href: pathOf(tabId),
    onClick: (e) => {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      handleNavClick(tabId);
    },
  });

  return (
    <>
      <header ref={headerRef} className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        {/* Scroll progress (scaled by GSAP with the scroll) */}
        <div ref={progressRef} className="site-header__progress" aria-hidden="true" />

        <div className="container site-header__bar">
          <a id="navbar-brand-logo" className="brand-logo-group" {...linkTo("home")} aria-label="Honest Individuals — home">
            <span className="brand-emblem-wrapper">
              <img src={BRAND_LOGO} alt={BRAND_ALT} className="brand-logo-img" width="44" height="44" />
            </span>
            <span className="brand-wordmark-title">
              <span className="brand-text-honest">HONEST</span>
              <span className="brand-text-individuals">INDIVIDUALS</span>
            </span>
          </a>

          {/* Desktop links with a sliding active pill */}
          <nav ref={navRef} className="desktop-links" aria-label="Main navigation">
            <span ref={pillRef} className="nav-pill" aria-hidden="true" />
            {navLinks
              .filter((link) => !link.mobileOnly)
              .map((link) => (
                <a
                  key={link.id}
                  data-nav-id={link.id}
                  className="nav-link"
                  aria-current={activeTab === link.id ? "page" : undefined}
                  {...linkTo(link.id)}
                >
                  {link.name}
                </a>
              ))}
          </nav>

          <div className="site-header__actions">
            <ThemeSwitcher />
            <button type="button" onClick={() => onOpenContact("General enquiry")} className="btn-primary btn-sm nav-cta">
              <RollText>Get a quote</RollText>
            </button>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="icon-btn mobile-toggle"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen mobile menu (kept outside the header: its backdrop blur would trap position: fixed) */}
      <div ref={menuRef} id="mobile-menu" className="mobile-menu" aria-hidden={!mobileMenuOpen} data-lenis-prevent>
        <nav className="mobile-menu__inner" aria-label="Mobile navigation">
          {navLinks.map((link) => (
            <a
              key={link.id}
              className="mobile-menu__item"
              aria-current={activeTab === link.id ? "page" : undefined}
              {...linkTo(link.id)}
            >
              {link.name}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          ))}

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenContact("General enquiry");
            }}
            className="btn-primary btn-block mobile-menu__item mobile-menu__cta"
          >
            <RollText>Get a quote</RollText>
          </button>
        </nav>
      </div>
    </>
  );
}
