import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, CheckCircle2, Compass, Cpu, FileCheck, Lock, Rocket } from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import RollText from '../animations/RollText';
import { MEDIA } from '../animations/tokens';
import { useMediaQuery } from '../animations/useMediaQuery';
import { useProcessAnimations } from '../animations/sections/useProcessAnimations';

const STEPS = [
  {
    num: '01',
    tag: 'Scope',
    icon: Compass,
    title: 'Scope it with the project lead',
    description: 'A direct call with our Project MD to agree goals, budget and a fixed, transparent scope.',
    highlights: ['Direct consultation with the MD', 'Milestone pricing, no hidden costs', 'NDA and written scope sign-off'],
    deliverable: 'Scope document & milestone plan',
  },
  {
    num: '02',
    tag: 'Build',
    icon: Cpu,
    title: 'Design and build in sprints',
    description: 'Proven stacks (React, Node.js, Python, PostgreSQL) delivered in short sprints you can review.',
    highlights: ['Reusable design system', 'Fast pages (under 2s load)', 'Automated tests & CI/CD'],
    deliverable: 'Production code & staging site',
  },
  {
    num: '03',
    tag: 'Secure',
    icon: Lock,
    title: 'Security-test before launch',
    description: 'Every delivery is penetration-tested against the OWASP Top 10 before it goes live.',
    highlights: ['Web & API vulnerability testing', 'Access-control & logic checks', 'Fixes verified with proof-of-concept'],
    deliverable: 'Security report & verified fixes',
  },
  {
    num: '04',
    tag: 'Contract',
    icon: FileCheck,
    title: 'Formal, compliant contracts',
    description: 'A registered MSME working under written agreements, warranties and NDAs.',
    highlights: ['Udyam MSME registration', 'Warranty & milestone SLAs', 'Proper invoices & tax receipts'],
    deliverable: 'Signed warranty & compliance pack',
  },
  {
    num: '05',
    tag: 'Launch',
    icon: Rocket,
    title: 'Launch and look after it',
    description: 'Zero-downtime releases with monitoring, backups and ongoing support.',
    highlights: ['CDN delivery & DDoS protection', 'Encrypted daily backups', 'Support SLA for fixes & updates'],
    deliverable: 'Live system & support plan',
  },
];

export default function ProcessPipeline({ onOpenContact }) {
  const [activeStep, setActiveStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [inView, setInView] = useState(false);
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const reduceMotion = useMediaQuery(MEDIA.reduceMotion);

  // Desktop: the stage pins and scrolling drives the phases. Elsewhere: click / autoplay.
  const { scrollDriven, goToStep } = useProcessAnimations(rootRef, stageRef, {
    stepCount: STEPS.length,
    activeStep,
    setActiveStep,
  });

  // Only auto-rotate while the section is on screen
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Auto-rotation until the user picks a step (not when scroll drives the phases, and never
  // for reduced-motion users, since content changing on its own is motion too)
  useEffect(() => {
    if (!autoPlay || scrollDriven || reduceMotion || !inView) return undefined;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [autoPlay, scrollDriven, reduceMotion, inView]);

  const handleStepClick = (idx) => {
    setAutoPlay(false);
    if (!goToStep(idx)) setActiveStep(idx);
  };

  return (
    <div ref={rootRef} className="section-padding section-alt process">
      <div className="container">
        <div className="section-head process-header">
          <span className="badge wf-float-pill">Process</span>
          <h2>How we work</h2>
          <p className="process-intro">Five clear phases, from the first call to ongoing support.</p>
        </div>

        {/* Stage: step selectors + detail card (pinned on desktop while scrolling through the phases) */}
        <div ref={stageRef} className="process-stage">
          <div className="process-steps">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <button
                  key={step.num}
                  type="button"
                  className={`process-step${idx === activeStep ? ' is-active' : ''}`}
                  aria-pressed={idx === activeStep}
                  onClick={() => handleStepClick(idx)}
                >
                  <span className="process-step__num">{step.num}</span>
                  <span className="process-step__label">
                    <Icon size={18} aria-hidden="true" />
                    {step.tag}
                  </span>
                </button>
              );
            })}

            {/* Progress line: follows the scroll on desktop, steps along with the phase elsewhere */}
            <div className="process-progress" aria-hidden="true">
              <span className="process-progress__fill" />
            </div>
          </div>

          {/* All phases share one grid cell, so the card keeps the height of the tallest phase
              and nothing below jumps when the phase changes */}
          <SpotlightCard className="process-detail">
            <div className="process-panels">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div key={step.num} className={`process-panel${idx === activeStep ? ' is-active' : ''}`} aria-hidden={idx !== activeStep}>
                    <div className="process-panel__copy">
                      <span className="chip chip-accent process-phase">
                        Phase {step.num} / {String(STEPS.length).padStart(2, '0')}
                      </span>
                      <h3 className="process-title">{step.title}</h3>
                      <p className="process-desc">{step.description}</p>

                      <ul className="check-list process-points">
                        {step.highlights.map((point) => (
                          <li key={point} className="process-point">
                            <CheckCircle2 size={18} aria-hidden="true" />
                            {point}
                          </li>
                        ))}
                      </ul>

                      <div className="process-actions">
                        <button
                          type="button"
                          className="btn-primary"
                          tabIndex={idx === activeStep ? undefined : -1}
                          onClick={() => onOpenContact && onOpenContact(`New project (${step.tag.toLowerCase()} phase)`)}
                        >
                          <RollText>Start a project</RollText> <ArrowRight size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="process-deliverable">
                      <span className="icon-tile">
                        <Icon size={24} aria-hidden="true" />
                      </span>
                      <span className="process-deliverable__label">You receive</span>
                      <span className="process-deliverable__value">{step.deliverable}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}
