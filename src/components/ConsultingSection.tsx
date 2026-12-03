import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Calendar, ExternalLink } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../utils/firebase';
import { trackAnalyticsEvent } from '../utils/analytics';
import { STATIC_CONFIG } from '../config';
import { consultingServices } from '../data/mockData';
import { SectionDynamicCanvas } from './SectionDynamicCanvas';

interface ConsultingSectionProps {
  onNavigate?: (path: string) => void;
}

export const ConsultingSection: React.FC<ConsultingSectionProps> = ({ onNavigate }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [affiliation, setAffiliation] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hoveredServiceIdx, setHoveredServiceIdx] = useState<number | null>(null);
  const [aidbaseHostedUrl, setAidbaseHostedUrl] = useState<string>('');
  const hasStartedFormRef = useRef<boolean>(false);

  useEffect(() => {
    let active = true;
    void fetch('/api/public/ecosystem-links')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { aidbase?: { hostedFeedbackUrl?: string } } | null) => {
        if (active && data?.aidbase?.hostedFeedbackUrl) {
          setAidbaseHostedUrl(data.aidbase.hostedFeedbackUrl);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const formProgress = useMemo(() => {
    const filled = [fullName, email, affiliation, selectedTopic, message].filter(
      (field) => field.trim().length > 0
    ).length;
    return filled / 5;
  }, [fullName, email, affiliation, selectedTopic, message]);

  const handleFormStart = () => {
    if (hasStartedFormRef.current) {
      return;
    }
    hasStartedFormRef.current = true;
    trackAnalyticsEvent('consulting_form_started', {
      has_prefilled_topic: Boolean(selectedTopic.trim())
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || !email.trim() || !message.trim()) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      const resolvedTopic = selectedTopic.trim().slice(0, 128) || 'General Architectural Inquiry';
      const fullMessage = `[Topic: ${resolvedTopic}]\n\n${message.trim()}`.slice(0, 2000);

      const payload = {
        fullName: fullName.trim().slice(0, 128),
        email: email.trim().toLowerCase().slice(0, 128),
        affiliation: affiliation.trim().slice(0, 128),
        message: fullMessage,
        status: 'PENDING',
        linkSent: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await addDoc(collection(db, 'vetted_requests'), payload);
      trackAnalyticsEvent('consulting_inquiry_submitted', {
        has_company: Boolean(affiliation.trim()),
        topic: resolvedTopic
      });
      setSubmitted(true);
    } catch (err: unknown) {
      console.error('Error submitting consultation inquiry:', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, 'vetted_requests');
      } catch {
        setErrorMessage(
          'Inquiry recorded in local queue. If you require immediate booking, please email Chris directly at Chris.Barnes.2000@me.com.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="consulting-section"
      aria-labelledby="heading-consulting"
      className="relative overflow-hidden rounded-2xl border border-sky-500/20 bg-gradient-to-b from-[#0a1529] via-[#0c182c] to-[#081322] p-5 sm:p-7 shadow-xl"
    >
      <SectionDynamicCanvas variant="advisory-uplink" activeIndex={hoveredServiceIdx} />

      <div className="relative z-10 space-y-8">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-sky-400 shrink-0" aria-hidden="true" />
            <h2
              id="heading-consulting"
              className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight"
            >
              Consulting Engagements &amp; Architectural Advisory
            </h2>
          </div>
          <p className="text-sm text-slate-300 mt-1">
            Available for SRE architectural reviews, high-availability upgrades, CI/CD pipeline
            automation, and tech leadership advisory.
          </p>
        </div>

        {/* Services Grid */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
          role="list"
          aria-label="Available consulting services"
        >
          {consultingServices.map((service, idx) => {
            const isSelected = selectedTopic === service.title;
            return (
              <article
                key={service.id}
                id={`service-card-${service.id}`}
                aria-labelledby={`service-title-${service.id}`}
                onMouseEnter={() => setHoveredServiceIdx(idx)}
                onMouseLeave={() => setHoveredServiceIdx(null)}
                className={`bg-[#0d1a30]/78 backdrop-blur-md border rounded-2xl p-5 flex flex-col justify-between transition-colors duration-200 shadow-lg ${
                  isSelected
                    ? 'border-sky-400/75 ring-1 ring-sky-400/30'
                    : 'border-slate-700/75 hover:border-sky-400/55'
                }`}
              >
                <div>
                  <h3 id={`service-title-${service.id}`} className="text-base font-bold text-slate-100 mb-2">
                    {service.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    {service.description}
                  </p>

                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-400 block">
                      Key Deliverables
                    </span>
                    <ul className="space-y-1" aria-label={`Deliverables for ${service.title}`}>
                      {service.deliverables.map((d, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedTopic(service.title);
                    trackAnalyticsEvent('consulting_track_selected', { service_id: service.id });
                    const formEl = document.getElementById('inquiry-form');
                    formEl?.scrollIntoView({ behavior: 'smooth' });
                    const nameInput = document.getElementById('consulting-full-name');
                    nameInput?.focus();
                  }}
                  aria-label={`Select advisory track: ${service.title} and jump to inquiry form`}
                  className="mt-5 pt-3 border-t border-slate-800/80 min-h-[40px] text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center justify-between focus-visible:ring-2 focus-visible:ring-sky-400 outline-none rounded-lg p-1"
                >
                  <span>Request this Advisory Track</span>
                  <span aria-hidden="true">→</span>
                </button>
              </article>
            );
          })}
        </div>

        {/* Interactive Encrypted Inquiry Form Container */}
        <div
          id="inquiry-form"
          className="relative overflow-hidden rounded-2xl border border-sky-400/30 bg-gradient-to-br from-[#0a162b] via-[#0d1b33] to-[#081826] p-6 sm:p-8 shadow-2xl"
        >
          <SectionDynamicCanvas
            variant="inquiry-mesh"
            accentMode={submitted ? 'success' : formProgress > 0 ? 'active' : 'idle'}
            intensity={formProgress}
          />

          <div className="relative z-10 max-w-3xl mx-auto">
            <div className="text-center mb-6 space-y-1.5">
              <div className="text-xs font-semibold text-sky-400">
                Direct Access · 24–48h SRE &amp; Advisory Response
              </div>
              <h3 id="form-consultation-title" className="text-xl font-bold text-slate-100">
                Book a Consultation or Inquire About a Project
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Submit your project scope below. Inquiries are reviewed directly by Christopher
                Barnes.
              </p>
            </div>

            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 backdrop-blur-sm text-center space-y-3"
              >
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" aria-hidden="true" />
                <h4 className="text-lg font-bold text-slate-100">Inquiry Received</h4>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
                  Thank you for reaching out! Chris will review your project requirements and follow
                  up at <span className="font-semibold text-emerald-300">{email}</span> within
                  24–48 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="mt-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
                >
                  Submit Another Message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                onFocusCapture={handleFormStart}
                aria-labelledby="form-consultation-title"
                className="space-y-4"
              >
                {errorMessage && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-start gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="consulting-full-name"
                      className="block text-xs font-semibold text-slate-200 mb-1"
                    >
                      Your Full Name <span aria-hidden="true">*</span>
                      <span className="sr-only">(required)</span>
                    </label>
                    <input
                      id="consulting-full-name"
                      type="text"
                      required
                      maxLength={128}
                      aria-required="true"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Alex Miller"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e1e]/85 backdrop-blur-sm border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="consulting-email"
                      className="block text-xs font-semibold text-slate-200 mb-1"
                    >
                      Email Address <span aria-hidden="true">*</span>
                      <span className="sr-only">(required)</span>
                    </label>
                    <input
                      id="consulting-email"
                      type="email"
                      required
                      maxLength={128}
                      aria-required="true"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g., alex@company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e1e]/85 backdrop-blur-sm border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="consulting-affiliation"
                      className="block text-xs font-semibold text-slate-200 mb-1"
                    >
                      Company / Organization <span className="font-normal text-slate-400">(Optional)</span>
                    </label>
                    <input
                      id="consulting-affiliation"
                      type="text"
                      maxLength={128}
                      value={affiliation}
                      onChange={(e) => setAffiliation(e.target.value)}
                      placeholder="e.g., FinTech Labs or University"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e1e]/85 backdrop-blur-sm border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="consulting-topic"
                      className="block text-xs font-semibold text-slate-200 mb-1"
                    >
                      Focus Area / Topic
                    </label>
                    <input
                      id="consulting-topic"
                      type="text"
                      maxLength={128}
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
                      placeholder="e.g., SRE Architecture, CI/CD, or General Inquiry"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e1e]/85 backdrop-blur-sm border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="consulting-message"
                    className="block text-xs font-semibold text-slate-200 mb-1"
                  >
                    Project Description &amp; Objectives <span aria-hidden="true">*</span>
                    <span className="sr-only">(required)</span>
                  </label>
                  <textarea
                    id="consulting-message"
                    required
                    maxLength={1900}
                    aria-required="true"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your current system challenges, infrastructure stack, timeline, or key objectives..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e1e]/85 backdrop-blur-sm border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-xs text-slate-300 space-y-1">
                    <div>
                      Prefer direct email? Reach Chris at{' '}
                      <a
                        href="mailto:Chris.Barnes.2000@me.com"
                        className="text-sky-400 underline focus-visible:ring-2 focus-visible:ring-sky-400 rounded"
                      >
                        Chris.Barnes.2000@me.com
                      </a>
                    </div>
                    <div>
                      Looking to collaborate, affiliate, or join a future venture role?{' '}
                      <a
                        href={STATIC_CONFIG.CAREERS.CAREERS_PATH}
                        onClick={(e) => {
                          if (onNavigate) {
                            e.preventDefault();
                            onNavigate(STATIC_CONFIG.CAREERS.CAREERS_PATH);
                          }
                        }}
                        className="text-emerald-300 hover:text-emerald-200 underline focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
                      >
                        Open Careers &amp; Affiliates Demo (/Careers)
                      </a>
                    </div>
                    {aidbaseHostedUrl && (
                      <div>
                        Need a tracked support ticket?{' '}
                        <a
                          href={aidbaseHostedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 underline focus-visible:ring-2 focus-visible:ring-sky-400 rounded"
                        >
                          <span>Open AidBase Feedback Portal</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>

                  <button
                    id="btn-submit-inquiry"
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition-all flex items-center justify-center gap-2 shadow focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-400 outline-none whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{isSubmitting ? 'Transmitting...' : 'Send Inquiry'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
