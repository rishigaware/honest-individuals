import React, { useRef } from 'react';
import { Mail, MapPin } from 'lucide-react';
import { BRAND_LOGO, BRAND_ALT, BRAND_UDYAM, BRAND_EMAIL, BRAND_LINKEDIN } from '../constants/branding';
import { useFooterAnimations } from '../animations/sections/useFooterAnimations';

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

  const handleNav = (tabId) => {
    if (onSelectTab) onSelectTab(tabId);
  };

  return (
    <footer ref={footerRef} className="site-footer">
      <div className="container site-footer__inner">
        <div className="footer-grid">
          <div className="footer-col footer-col--brand">
            <a
              className="brand-logo-group"
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNav('home');
              }}
              aria-label="Honest Individuals — back to top"
            >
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
                    <button type="button" className="footer-link" onClick={() => handleNav(link.target)}>
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="footer-col">
            <h4>Follow</h4>
            <div className="footer-social">
              <a className="btn-secondary btn-sm" href={BRAND_LINKEDIN} target="_blank" rel="noopener noreferrer" data-magnetic>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28" />
                </svg>
                LinkedIn
              </a>
              <a className="btn-secondary btn-sm" href={`mailto:${BRAND_EMAIL}`} data-magnetic>
                <Mail size={16} aria-hidden="true" /> Email
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Honest Individuals (HI Group). All rights reserved.</span>
          <span className="mono">MSME {BRAND_UDYAM}</span>
        </div>
      </div>
    </footer>
  );
}
