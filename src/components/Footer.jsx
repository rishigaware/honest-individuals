import React, { useRef, useState } from 'react';
import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { BRAND_LOGO, BRAND_ALT, BRAND_UDYAM, BRAND_EMAIL, BRAND_LINKEDIN, DEVELOPER } from '../constants/branding';
import { useFooterAnimations } from '../animations/sections/useFooterAnimations';
import { isPlainClick, pathOf } from '../routes';

const LinkedInIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28" />
  </svg>
);

const GitHubIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

/** Who built the site (details in src/constants/branding.js) */
const DEV_INITIALS = DEVELOPER.name
  .split(/\s+/)
  .map((part) => part[0])
  .join('')
  .slice(0, 2)
  .toUpperCase();

const DEV_ICON_LINKS = [
  { label: 'GitHub', aria: `${DEVELOPER.name} on GitHub`, href: DEVELOPER.github, icon: <GitHubIcon size={17} /> },
  { label: 'LinkedIn', aria: `${DEVELOPER.name} on LinkedIn`, href: DEVELOPER.linkedin, icon: <LinkedInIcon size={17} /> },
];

const external = { target: '_blank', rel: 'noopener noreferrer' };

/** Signature card: photo, name (to the portfolio), email, GitHub / LinkedIn and a portfolio button */
function DeveloperCredit() {
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <div className="dev-credit glow-border">
      <div className="dev-credit__who">
        {/* photo with a gradient ring; the initials underneath show if it can't load */}
        <span className="dev-credit__avatar" aria-hidden="true">
          {DEV_INITIALS}
          {DEVELOPER.photo && !photoFailed && (
            <img src={DEVELOPER.photo} alt="" width="80" height="80" loading="lazy" decoding="async" onError={() => setPhotoFailed(true)} />
          )}
        </span>
        <span className="dev-credit__text">
          <span className="dev-credit__label">Developed by</span>
          <a className="dev-credit__name" href={DEVELOPER.portfolio} {...external} aria-label={`${DEVELOPER.name}, open portfolio`}>
            {DEVELOPER.name}
          </a>
          {DEVELOPER.email && (
            <a className="dev-credit__email" href={`mailto:${DEVELOPER.email}`} title={`Email ${DEVELOPER.name}`}>
              <Mail size={13} aria-hidden="true" />
              {DEVELOPER.email}
            </a>
          )}
        </span>
      </div>

      <span className="dev-credit__links">
        {DEV_ICON_LINKS.map((link) => (
          <a key={link.label} className="dev-credit__icon" href={link.href} {...external} aria-label={link.aria} title={link.label}>
            {link.icon}
          </a>
        ))}
        <a className="dev-credit__cta" href={DEVELOPER.portfolio} {...external} aria-label={`${DEVELOPER.name}'s portfolio`}>
          Portfolio <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </span>
    </div>
  );
}

const COLUMNS = [
  {
    title: 'Services',
    links: [
      { label: 'Web & app development', target: 'services' },
      { label: 'Security testing', target: 'cybersecurity' },
      { label: 'Career services', target: 'career-hub' },
      { label: 'Portfolio', target: 'portfolio' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'How we work', target: 'process' },
      { label: 'Trust & compliance', target: 'trust' },
      { label: 'Contact', target: 'contact' },
    ],
  },
];

export default function Footer({ onSelectTab }) {
  const footerRef = useRef(null);

  // Curtain reveal on desktop, wordmark letters + columns as it comes into view
  useFooterAnimations(footerRef);

  // Page links are real links (ctrl/cmd-click opens a new tab); a normal click switches page in place
  const linkTo = (tabId) => ({
    href: pathOf(tabId),
    onClick: (e) => {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      if (onSelectTab) onSelectTab(tabId);
    },
  });

  return (
    <footer ref={footerRef} className="site-footer">
      <div className="container site-footer__inner">
        <div className="footer-grid">
          <div className="footer-col footer-col--brand">
            <a className="brand-logo-group" {...linkTo('home')} aria-label="Honest Individuals — home">
              <span className="brand-emblem-wrapper">
                <img src={BRAND_LOGO} alt={BRAND_ALT} className="brand-logo-img" width="40" height="40" loading="lazy" />
              </span>
              <span className="footer-brand">
                <span className="brand-text-honest">HONEST</span> <span className="brand-text-individuals">INDIVIDUALS</span>
              </span>
            </a>
            <p className="footer-tagline">Web, security and career services, built on trust.</p>
            <ul className="footer-contact">
              <li>
                <Mail size={16} aria-hidden="true" />
                <a className="footer-link" href={`mailto:${BRAND_EMAIL}`}>
                  {BRAND_EMAIL}
                </a>
              </li>
              <li>
                <MapPin size={16} aria-hidden="true" />
                Bharat
              </li>
            </ul>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title} className="footer-col">
              <h4>{column.title}</h4>
              <ul className="footer-links">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a className="footer-link" {...linkTo(link.target)}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="footer-col">
            <h4>Follow</h4>
            <div className="footer-social">
              <a className="btn-secondary btn-sm" href={BRAND_LINKEDIN} target="_blank" rel="noopener noreferrer" data-magnetic>
                <LinkedInIcon />
                LinkedIn
              </a>
              <a className="btn-secondary btn-sm" href={`mailto:${BRAND_EMAIL}`} data-magnetic>
                <Mail size={16} aria-hidden="true" /> Email
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span className="footer-bottom__legal">
            <span>© {new Date().getFullYear()} Honest Individuals (HI Group). All rights reserved.</span>
            <span className="mono">MSME {BRAND_UDYAM}</span>
          </span>

          <DeveloperCredit />
        </div>
      </div>
    </footer>
  );
}
