import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { AlertCircle, ArrowLeft, Briefcase, CheckCircle2, Send } from 'lucide-react';
import { STATIC_CONFIG } from '../config';
import {
  buildCareersVettedMessage,
  CANONICAL_CAREERS_BACKLINK,
  CAREERS_ENGAGEMENT_TRACKS,
  type CareersEngagementTrack,
  VENTURE_ROLE_PREVIEWS
} from '../data/careersData';
import type { FoundingVenture } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';
import { db, handleFirestoreError, OperationType } from '../utils/firebase';

interface CareersDemoPageProps {
  ventures: FoundingVenture[];
  onNavigate: (path: string) => void;
}

export const CareersDemoPage: React.FC<CareersDemoPageProps> = ({ ventures, onNavigate }) => {
  const [selectedTrack, setSelectedTrack] = useState<CareersEngagementTrack>('collaboration');
  const [targetVenture, setTargetVenture] = useState<string>('Portfolio-Wide (All 6 Ventures)');
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [affiliation, setAffiliation] = useState<string>('');
  const [portfolioUrl, setPortfolioUrl] = useState<string>('');
  const [proposal, setProposal] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectPreviewTrack = (ventureName: string, track: CareersEngagementTrack) => {
    setTargetVenture(ventureName);
    setSelectedTrack(track);
    setSubmitted(false);
    trackAnalyticsEvent('careers_demo_preview_selected', { venture: ventureName, track });
    const formEl = document.getElementById('careers-demo-form');
    formEl?.scrollIntoView({ behavior: 'smooth' });
    window.requestAnimationFrame(() => {
      document.getElementById('careers-full-name')?.focus();
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || !email.trim() || !proposal.trim()) {
      setErrorMessage('Please enter your name, email address, and collaboration or role interest.');
      return;
    }

    setIsSubmitting(true);
    try {
      const formattedMessage = buildCareersVettedMessage({
        track: selectedTrack,
        ventureTarget: targetVenture,
        portfolioUrl,
        proposal
      });

      await addDoc(collection(db, 'vetted_requests'), {
        fullName: fullName.trim().slice(0, 128),
        email: email.trim().toLowerCase().slice(0, 128),
        affiliation: affiliation.trim().slice(0, 128),
        message: formattedMessage,
        status: 'PENDING',
        linkSent: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      trackAnalyticsEvent('careers_demo_submitted', {
        track: selectedTrack,
        venture: targetVenture
      });
      setSubmitted(true);
    } catch (err: unknown) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'vetted_requests');
      } catch {
        setErrorMessage(
          `Unable to queue submission right now. Please email Chris directly at ${STATIC_CONFIG.LEGAL.CONTROLLER_EMAIL}.`
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <article id="careers-demo-page" aria-labelledby="careers-page-title" className="space-y-8">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <nav aria-label="Careers navigation" className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-semibold focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-slate-200 font-semibold">Careers &amp; Affiliates (Demo)</span>
          <span aria-hidden="true">·</span>
          <code className="font-mono text-emerald-300">{STATIC_CONFIG.CAREERS.CAREERS_PATH}</code>
        </nav>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <a
            href={STATIC_CONFIG.LEGAL.PRIVACY_PATH}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(STATIC_CONFIG.LEGAL.PRIVACY_PATH);
            }}
            className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-sky-300 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            Privacy Policy
          </a>
          <span aria-hidden="true">·</span>
          <a
            href={STATIC_CONFIG.LEGAL.TERMS_PATH}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(STATIC_CONFIG.LEGAL.TERMS_PATH);
            }}
            className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-sky-300 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            Terms of Service
          </a>
        </div>
      </div>

      {/* Editorial Hero */}
      <header className="rounded-2xl border border-slate-800 bg-[#0b1528] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-emerald-400">
          <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Demo Portal · Pre-Revenue Ecosystem &amp; Future Venture Sub-Positions</span>
        </div>

        <h1
          id="careers-page-title"
          className="text-3xl sm:text-4xl font-bold text-slate-100 tracking-tight text-balance max-w-3xl"
        >
          Collaborations, Affiliates &amp; Venture Roles
        </h1>

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          All six Barnes Ventures platforms are currently founder-operated and pre-revenue. Use this
          demo portal if you want to collaborate on a build, become a community affiliate, or join
          the early interest list for future sub-positions inside an individual venture.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-800/80">
          {CAREERS_ENGAGEMENT_TRACKS.map((track) => (
            <div key={track.id} className="space-y-1.5">
              <div className="text-xs font-mono font-semibold text-sky-400 tabular-nums">
                {track.number}. {track.label}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{track.summary}</p>
              <p className="text-[11px] font-mono text-slate-400">{track.audience}</p>
            </div>
          ))}
        </div>
      </header>

      {/* 6-Venture Demo Sub-Position & Affiliate Pipeline */}
      <section aria-labelledby="venture-pipeline-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="venture-pipeline-heading" className="text-xl font-bold text-slate-100">
            Venture Collaboration &amp; Sub-Position Previews (Demo)
          </h2>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {VENTURE_ROLE_PREVIEWS.length} Active Ventures Indexed
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {VENTURE_ROLE_PREVIEWS.slice(0, STATIC_CONFIG.CAREERS.MAX_PREVIEW_ROLES).map((preview) => (
            <article
              key={preview.id}
              className="rounded-2xl border border-slate-800 bg-[#0b1528] p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="text-xs font-mono text-slate-400">
                  <span className="text-sky-400 font-semibold">{preview.ventureName}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{preview.demoStatus}</span>
                </div>
                <h3 className="text-base font-bold text-slate-100">{preview.roleTitle}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{preview.focusSummary}</p>
                <div className="text-[11px] font-mono text-slate-400">{preview.commitment}</div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => selectPreviewTrack(preview.ventureName, preview.defaultTrack)}
                  className="min-h-[44px] inline-flex items-center justify-between w-full text-xs font-semibold text-emerald-300 hover:text-emerald-200 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-400 rounded outline-none"
                >
                  <span>Pre-fill Interest Form</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Additional Intake Form */}
      <section
        id="careers-demo-form"
        aria-labelledby="careers-form-title"
        className="rounded-2xl border border-slate-800 bg-[#0b1528] p-6 sm:p-8 space-y-6 max-w-4xl"
      >
        <div className="space-y-1.5 border-b border-slate-800/80 pb-5">
          <div className="text-xs font-mono font-semibold text-emerald-400">
            Venture Collaboration, Affiliate &amp; Sub-Position Waitlist Form
          </div>
          <h2 id="careers-form-title" className="text-2xl font-bold text-slate-100">
            Submit Collaboration or Affiliate Interest
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Entries route directly to Christopher Barnes alongside portfolio vetted requests for review.
          </p>
        </div>

        {submitted ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-6 text-center space-y-3"
          >
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" aria-hidden="true" />
            <h3 className="text-lg font-bold text-slate-100">Demo Interest Recorded</h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto">
              Thank you for registering interest for <strong className="text-slate-100">{targetVenture}</strong>.
              Chris will follow up at <span className="font-mono text-emerald-300">{email}</span> if an
              alignment or venture sub-position opens.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setProposal('');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              Submit Another Interest Entry
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
            <div aria-live="polite">
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-amber-500/40 bg-amber-950/25 p-3.5 text-xs text-amber-200 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}
            </div>

            {/* Engagement Track Segmented Buttons */}
            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold text-slate-200">
                Engagement Track <span aria-hidden="true">*</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {CAREERS_ENGAGEMENT_TRACKS.map((track) => {
                  const active = selectedTrack === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedTrack(track.id)}
                      className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 outline-none ${
                        active
                          ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                          : 'bg-[#081222] border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {track.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="careers-full-name" className="block text-xs font-semibold text-slate-200 mb-1">
                  Your Full Name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="careers-full-name"
                  type="text"
                  required
                  maxLength={128}
                  aria-required="true"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Jordan Taylor"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e1e] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400"
                />
              </div>

              <div>
                <label htmlFor="careers-email" className="block text-xs font-semibold text-slate-200 mb-1">
                  Email Address <span aria-hidden="true">*</span>
                </label>
                <input
                  id="careers-email"
                  type="email"
                  required
                  maxLength={128}
                  aria-required="true"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g., jordan@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e1e] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="careers-target-venture" className="block text-xs font-semibold text-slate-200 mb-1">
                  Target Venture
                </label>
                <select
                  id="careers-target-venture"
                  value={targetVenture}
                  onChange={(e) => setTargetVenture(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#060e1e] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <option value="Portfolio-Wide (All 6 Ventures)">Portfolio-Wide (All 6 Ventures)</option>
                  {ventures.map((v) => (
                    <option key={v.slug} value={v.project}>
                      {v.project} ({v.branchLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="careers-affiliation" className="block text-xs font-semibold text-slate-200 mb-1">
                  Organization / Community Handle <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="careers-affiliation"
                  type="text"
                  maxLength={128}
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  placeholder="e.g., @handle, Collective, or Studio"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e1e] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="careers-portfolio-url" className="block text-xs font-semibold text-slate-200 mb-1">
                GitHub, LinkedIn, or Creator Channel URL <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <input
                id="careers-portfolio-url"
                type="url"
                maxLength={STATIC_CONFIG.CAREERS.MAX_PORTFOLIO_URL_CHARS}
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e1e] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400"
              />
            </div>

            <div>
              <label htmlFor="careers-proposal" className="block text-xs font-semibold text-slate-200 mb-1">
                How You Would Like to Collaborate, Affiliate, or Contribute <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="careers-proposal"
                required
                aria-required="true"
                rows={4}
                maxLength={STATIC_CONFIG.CAREERS.MAX_MESSAGE_CHARS}
                value={proposal}
                onChange={(e) => setProposal(e.target.value)}
                placeholder="Share your skills, audience focus, accessibility background, or which venture sub-position interests you..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060e1e] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
              <p className="text-xs text-slate-400">
                Pre-revenue demo intake · Governed by{' '}
                <a
                  href={STATIC_CONFIG.LEGAL.PRIVACY_PATH}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(STATIC_CONFIG.LEGAL.PRIVACY_PATH);
                  }}
                  className="text-sky-300 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
                >
                  Privacy Policy
                </a>
                .
              </p>

              <button
                id="btn-submit-careers-demo"
                type="submit"
                disabled={isSubmitting}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-300 outline-none"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Submitting...' : 'Submit Demo Interest'}</span>
              </button>
            </div>
          </form>
        )}
      </section>

      <section
        aria-label="Canonical Careers Backlink Reference"
        className="rounded-2xl border border-slate-800 bg-[#0b1528] p-5 text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="space-y-1">
          <div className="font-bold text-slate-100">{CANONICAL_CAREERS_BACKLINK.label}</div>
          <p className="text-slate-400">
            Downstream Barnes Ventures Careers &amp; Affiliates pages link publicly back to this
            canonical hub alongside{' '}
            <a
              href={STATIC_CONFIG.LEGAL.PRIVACY_PATH}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(STATIC_CONFIG.LEGAL.PRIVACY_PATH);
              }}
              className="text-sky-400 underline underline-offset-4"
            >
              Privacy Policy
            </a>{' '}
            and{' '}
            <a
              href={STATIC_CONFIG.LEGAL.TERMS_PATH}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(STATIC_CONFIG.LEGAL.TERMS_PATH);
              }}
              className="text-sky-400 underline underline-offset-4"
            >
              Terms of Service
            </a>
            .
          </p>
        </div>
        <code className="font-mono text-[11px] text-emerald-300 shrink-0">
          {CANONICAL_CAREERS_BACKLINK.canonicalUrl}
        </code>
      </section>
    </article>
  );
};
