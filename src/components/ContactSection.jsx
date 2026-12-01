import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, CheckCircle2, Clock, Mail, MessageSquareQuote, Send, ShieldCheck, X } from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import { useScrollLock } from '../animations/smoothScroll';
import RollText from '../animations/RollText';
import { MEDIA, prefersReducedMotion } from '../animations/tokens';
import { useFocusTrap } from '../animations/useFocusTrap';
import { useContactAnimations, useModalMotion, useSubmitMorph, useSuccessCelebration } from '../animations/sections/useContactAnimations';
import { BRAND_EMAIL } from '../constants/branding';

const SENDING_MS = 900; // spinner time before the check shows
const SENT_MS = 750; // check time before the success panel appears

const TOPICS = ['Web & app development', 'Security testing', 'Career services', 'Contractor partnership', 'General enquiry'];

const CHANNELS = [
  { icon: Mail, title: 'Email', text: BRAND_EMAIL, href: `mailto:${BRAND_EMAIL}` },
  { icon: Clock, title: 'Response time', text: 'Within 24 hours' },
  { icon: ShieldCheck, title: 'Confidential', text: 'NDA available on request' },
];

/** Submit button contents for each stage of the send animation. */
function SubmitLabel({ status, children }) {
  if (status === 'sending') {
    return (
      <>
        <span className="contact-spinner" aria-hidden="true" />
        <span className="visually-hidden">Sending</span>
      </>
    );
  }
  if (status === 'sent') {
    return (
      <>
        <Check size={20} strokeWidth={3} aria-hidden="true" />
        <span className="visually-hidden">Sent</span>
      </>
    );
  }
  return children;
}

export default function ContactSection({ isOpen, initialService, onClose }) {
  const [formData, setFormData] = useState({ name: '', contact: '', topic: TOPICS[0], message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState('idle'); // idle → sending → sent
  const timers = useRef([]);
  const sectionRef = useRef(null);
  const submitRef = useRef(null);
  const successRef = useRef(null);
  const successIconRef = useRef(null);
  const backdropRef = useRef(null);
  const panelRef = useRef(null);
  const id = useId();

  // Pause smooth scrolling behind the popup modal
  useScrollLock(isOpen);

  // Motion: section reveals, submit morph, success celebration, modal open/close
  useContactAnimations(sectionRef);
  useSubmitMorph(submitRef, status);
  useSuccessCelebration(successRef, successIconRef, submitted);
  const requestClose = useModalMotion({ isOpen, backdropRef, panelRef, onClose });

  // Popup: keyboard focus moves into it and stays there. With a mouse the first field is ready
  // to type in; on touch screens the panel itself takes focus so no keyboard pops up.
  useFocusTrap([panelRef], isOpen, {
    initialFocus: () => (window.matchMedia(MEDIA.finePointer).matches ? panelRef.current?.querySelector('input') : panelRef.current),
  });

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const update = (field) => (e) => setFormData((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (status !== 'idle') return;
    if (prefersReducedMotion()) {
      setSubmitted(true);
      return;
    }
    setStatus('sending');
    timers.current.push(
      setTimeout(() => setStatus('sent'), SENDING_MS),
      setTimeout(() => {
        setSubmitted(true);
        setStatus('idle');
      }, SENDING_MS + SENT_MS),
    );
  };

  const nameField = (
    <div className="contact-field">
      <label className="field-label" htmlFor={`${id}-name`}>
        Name
      </label>
      <input id={`${id}-name`} className="input" type="text" required autoComplete="name" placeholder="Your name" value={formData.name} onChange={update('name')} />
    </div>
  );

  const contactField = (
    <div className="contact-field">
      <label className="field-label" htmlFor={`${id}-contact`}>
        Phone or email
      </label>
      <input
        id={`${id}-contact`}
        className="input"
        type="text"
        required
        autoComplete="email"
        placeholder="Phone number or email"
        value={formData.contact}
        onChange={update('contact')}
      />
    </div>
  );

  const messageField = (rows) => (
    <div className="contact-field">
      <label className="field-label" htmlFor={`${id}-message`}>
        Message
      </label>
      <textarea
        id={`${id}-message`}
        className="input"
        rows={rows}
        placeholder="What do you need, and by when?"
        value={formData.message}
        onChange={update('message')}
      />
    </div>
  );

  const submitButton = (label) => (
    <button ref={submitRef} type="submit" className="btn-primary btn-block contact-submit" disabled={status !== 'idle'}>
      <SubmitLabel status={status}>
        <RollText>{label}</RollText> <Send size={16} />
      </SubmitLabel>
    </button>
  );

  return (
    <>
      {/* Contact section on the page (the popup instance renders only the modal) */}
      {!isOpen && (
        <section ref={sectionRef} id="contact" className="section-padding contact">
          <div className="container">
            <div className="section-head contact-header">
              <span className="badge">
                <MessageSquareQuote size={14} aria-hidden="true" /> Contact
              </span>
              <h2>Let's talk about your project</h2>
              <p className="contact-intro">Tell us what you need. We reply within 24 hours.</p>
            </div>

            <div className="contact-layout">
              <div className="contact-channels">
                {CHANNELS.map((channel) => {
                  const Icon = channel.icon;
                  const content = (
                    <>
                      <span className="icon-tile">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <span className="contact-channel__text">
                        <span className="contact-channel__title">{channel.title}</span>
                        <span className="contact-channel__value">{channel.text}</span>
                      </span>
                    </>
                  );
                  return channel.href ? (
                    <a key={channel.title} className="card contact-channel is-link" href={channel.href}>
                      {content}
                    </a>
                  ) : (
                    <div key={channel.title} className="card contact-channel">
                      {content}
                    </div>
                  );
                })}
              </div>

              <SpotlightCard className="panel-padding contact-form-card">
                {submitted ? (
                  <div ref={successRef} className="contact-success">
                    <span ref={successIconRef} className="contact-success__icon">
                      <CheckCircle2 size={34} />
                    </span>
                    <h3>Thanks, {formData.name || 'we got it'}!</h3>
                    <p>We'll get back to you within 24 hours.</p>
                    <button type="button" onClick={() => setSubmitted(false)} className="btn-secondary">
                      <RollText>Send another</RollText>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="contact-form">
                    <div className="contact-form__row">
                      {nameField}
                      {contactField}
                    </div>
                    <div className="contact-field">
                      <label className="field-label" htmlFor={`${id}-topic`}>
                        Topic
                      </label>
                      <select id={`${id}-topic`} className="input" value={formData.topic} onChange={update('topic')}>
                        {TOPICS.map((topic) => (
                          <option key={topic} value={topic}>
                            {topic}
                          </option>
                        ))}
                      </select>
                    </div>
                    {messageField(4)}
                    {submitButton('Send message')}
                  </form>
                )}
              </SpotlightCard>
            </div>
          </div>
        </section>
      )}

      {/* Popup form (opened by the quote / enquiry buttons) */}
      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={backdropRef}
            className="modal-backdrop"
            onClick={(e) => {
              if (e.target === e.currentTarget) requestClose();
            }}
          >
            <div ref={panelRef} className="modal-panel" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} tabIndex={-1}>
              <button type="button" className="icon-btn modal-close" onClick={requestClose} aria-label="Close">
                <X size={18} />
              </button>

              <h3 id={`${id}-title`} className="modal-title">
                Get a quote
              </h3>
              <span className="chip chip-accent modal-topic">{initialService || 'General enquiry'}</span>

              {submitted ? (
                <div ref={successRef} className="contact-success">
                  <span ref={successIconRef} className="contact-success__icon">
                    <CheckCircle2 size={34} />
                  </span>
                  <h4>Message sent</h4>
                  <p>We'll get back to you within 24 hours.</p>
                  <button type="button" onClick={requestClose} className="btn-primary btn-block">
                    <RollText>Done</RollText>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="contact-form">
                  {nameField}
                  {contactField}
                  {messageField(3)}
                  {submitButton('Send')}
                </form>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
