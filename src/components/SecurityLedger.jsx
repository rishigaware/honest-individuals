import React, { useRef, useState } from 'react';
import { ArrowRight, Check, Lock, Maximize2, Shield, ShieldAlert, Smartphone, Terminal } from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import ImageLightbox from './ImageLightbox';
import RollText from '../animations/RollText';
import { useCyberAnimations, useTerminalTyping } from '../animations/sections/useCyberAnimations';
import { CYBER_SLIDES } from '../data/presentationAssets';
import { media } from '../data/media';

const SURFACES = [
  {
    icon: Lock,
    title: 'Web applications',
    desc: 'Authentication bypass and business-logic flaws in apps and admin portals.',
    points: ['OWASP Top 10, tested by hand', 'Session & role-based access flaws', 'Server-side request forgery'],
  },
  {
    icon: ShieldAlert,
    title: 'APIs',
    desc: 'REST and GraphQL endpoints probed for data exposure and tampering.',
    points: ['Object-level authorization (BOLA)', 'Mass-assignment exploits', 'JWT signature manipulation'],
  },
  {
    icon: Smartphone,
    title: 'Android apps',
    desc: 'APK reverse engineering and runtime analysis to find exposed secrets.',
    points: ['JADX decompilation', 'Insecure local storage', 'Hardcoded cloud & API keys'],
  },
];

const FINDINGS = [
  {
    id: 'VULN-001',
    title: 'Broken access control (IDOR)',
    severity: 'Critical',
    cve: 'OWASP A01:2021',
    surface: 'Web / REST API',
    impact: 'Low-privilege users can read other accounts and change user roles.',
    pocSnippet: 'GET /api/v1/user/account?id=1092 HTTP/1.1\nHost: api.target-client.com\nAuthorization: Bearer <Low_Privilege_Token>\n--> 200 OK (Exposes Admin PII Data & Roles)',
    recommendation: 'Enforce role-based access control and object-level authorization on the server.',
  },
  {
    id: 'VULN-002',
    title: 'SQL injection in search',
    severity: 'High',
    cve: 'OWASP A03:2021',
    surface: 'Web backend API',
    impact: 'Unsanitized input lets an attacker bypass login and dump table data.',
    pocSnippet: "POST /api/search HTTP/1.1\nContent-Type: application/json\n\n{\"query\": \"admin' UNION SELECT 1,username,password_hash FROM users--\"}",
    recommendation: 'Use parameterized queries and prepared statements for every database call.',
  },
  {
    id: 'VULN-003',
    title: 'Hardcoded API key in APK',
    severity: 'High',
    cve: 'OWASP M01:2024',
    surface: 'Android APK',
    impact: 'Decompiling the app exposes cloud secret keys and admin tokens.',
    pocSnippet: '// Extracted via jadx -d out app-release.apk\npublic class SecretConfig {\n   public static String AWS_SECRET = "AKIAIOSFODNN7EXAMPLE";\n}',
    recommendation: 'Keep secrets in a backend vault; never ship static keys inside the app.',
  },
  {
    id: 'VULN-004',
    title: 'Insecure JWT validation',
    severity: 'Medium',
    cve: 'OWASP A07:2021',
    surface: 'API auth service',
    impact: 'Tokens using the "none" algorithm are accepted, so tokens can be forged.',
    pocSnippet: 'Header: {"alg": "none", "typ": "JWT"}\nPayload: {"user": "admin", "role": "superadmin"}',
    recommendation: 'Require RS256 signatures and reject unsigned tokens.',
  },
];

/**
 * Right side of the terminal: one finding's PoC and fix. Keyed by finding id, so every
 * selection mounts fresh and types itself out again.
 */
function TerminalFinding({ vuln, armed, onOpenContact }) {
  const panelRef = useRef(null);
  useTerminalTyping(panelRef, armed);
  const pocLines = vuln.pocSnippet.split('\n');

  return (
    <div ref={panelRef} className="cyber-finding">
      <div className="cyber-finding__meta">
        <span>
          Surface: <strong>{vuln.surface}</strong>
        </span>
        <span className="cyber-finding__cve">{vuln.cve}</span>
      </div>

      <h4 className="cyber-finding__title">{vuln.title}</h4>
      <p className="cyber-finding__impact">{vuln.impact}</p>

      <p className="cyber-finding__label">Proof of concept</p>
      <pre className="cyber-poc">
        {pocLines.map((line, i) => (
          <span className="cyber-poc__line" key={i}>
            {line}
            {i < pocLines.length - 1 ? '\n' : ''}
          </span>
        ))}
      </pre>

      <div className="cyber-finding__fix">
        <p className="cyber-finding__label">Fix</p>
        <p>{vuln.recommendation}</p>
      </div>

      <div className="cyber-finding__actions">
        <button type="button" className="btn-primary btn-sm" data-magnetic onClick={() => onOpenContact('Security audit')}>
          <RollText>Request an audit</RollText>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default function SecurityLedger({ onOpenContact }) {
  const [selectedVuln, setSelectedVuln] = useState(0);
  const [terminalReady, setTerminalReady] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const sectionRef = useRef(null);

  // Scroll reveals; the terminal "boots" before the first finding types out
  useCyberAnimations(sectionRef, { onTerminalReady: () => setTerminalReady(true) });

  const openCyberSlide = (idx) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  const activeVuln = FINDINGS[selectedVuln];

  return (
    <section ref={sectionRef} id="cybersecurity" className="section-padding cyber">
      <div className="container">
        <div className="section-head cyber-header">
          <span className="badge wf-float-pill">
            <Shield size={14} aria-hidden="true" /> Cybersecurity
          </span>
          {/* Decodes like a terminal on scroll; color-split glitch on hover (motion.css) */}
          <h2 className="cyber-title cyber-glitch">Find the weak spots before attackers do</h2>
          <p className="cyber-intro">OSCP and CEH-certified testers covering web apps, APIs and Android.</p>
        </div>

        {/* Attack surfaces */}
        <div className="cyber-cards">
          {SURFACES.map((item) => {
            const Icon = item.icon;
            return (
              <SpotlightCard key={item.title} className="panel-padding cyber-card">
                <span className="icon-tile cyber-card__icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="cyber-card__title">{item.title}</h3>
                <p>{item.desc}</p>
                <ul className="check-list cyber-card__points">
                  {item.points.map((point) => (
                    <li key={point}>
                      <Check size={16} aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </SpotlightCard>
            );
          })}
        </div>

        {/* Assessment deck */}
        <div className="card cyber-deck glow-border">
          <div className="cyber-deck__copy">
            <h3>Reports your auditors accept</h3>
            <p>Every test ends with a clear, industry-standard report you can share with clients and auditors.</p>
            <div className="cyber-deck__actions">
              <button type="button" className="btn-primary" data-magnetic onClick={() => onOpenContact('Security testing')}>
                <RollText>Request a test</RollText>
                <ArrowRight size={18} />
              </button>
              <button type="button" className="btn-secondary" onClick={() => openCyberSlide(0)}>
                <Maximize2 size={16} /> View deck
              </button>
            </div>
          </div>

          <div className="cyber-deck__tiles">
            {[
              { index: 0, src: CYBER_SLIDES[0].src, caption: 'Assessment cover' },
              { index: 2, src: CYBER_SLIDES[2].src, caption: 'Attack surfaces' },
            ].map((tile) => (
              <figure key={tile.index} className="deck-figure">
                <div className="cyber-deck__tile" data-cursor="view" onClick={() => openCyberSlide(tile.index)}>
                  <img src={media(tile.src)} alt={`Security deck: ${tile.caption}`} width="800" height="450" loading="lazy" decoding="async" />
                  <div className="media-hint" aria-hidden="true">
                    <Maximize2 size={18} />
                  </div>
                </div>
                <figcaption>{tile.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Sample findings terminal (scanline + severity pulses in motion.css) */}
        <div className="cyber-terminal">
          <div className="cyber-terminal__bar">
            <div className="cyber-terminal__dots">
              <span className="cyber-terminal__dot" />
              <span className="cyber-terminal__dot" />
              <span className="cyber-terminal__dot" />
              <span className="cyber-terminal__prompt">hi-security@audit:~</span>
            </div>
            <span className="cyber-live">
              <Terminal size={14} aria-hidden="true" /> SAMPLE FINDINGS
            </span>
          </div>

          <div className="cyber-terminal__body">
            <div className="cyber-list">
              <p className="cyber-list__title">Findings ({FINDINGS.length})</p>
              {FINDINGS.map((vuln, idx) => (
                <button
                  key={vuln.id}
                  type="button"
                  className="cyber-vuln"
                  aria-pressed={selectedVuln === idx}
                  onClick={() => setSelectedVuln(idx)}
                >
                  <span className="cyber-vuln__top">
                    <span className="cyber-vuln__id">{vuln.id}</span>
                    <span
                      className="cyber-severity"
                      data-severity={vuln.severity.toLowerCase()}
                      style={{ '--pulse': vuln.severity === 'Critical' ? '1.2s' : '2.4s' }}
                    >
                      {vuln.severity}
                    </span>
                  </span>
                  <span className="cyber-vuln__title">{vuln.title}</span>
                </button>
              ))}
            </div>

            {/* The selected finding types itself out */}
            <TerminalFinding key={activeVuln.id} vuln={activeVuln} armed={terminalReady} onOpenContact={onOpenContact} />
          </div>
        </div>
      </div>

      <ImageLightbox
        isOpen={lightboxOpen}
        images={CYBER_SLIDES}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(newIdx) => setLightboxIndex(newIdx)}
      />
    </section>
  );
}
