import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  FileText,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Download
} from 'lucide-react';
import { FoundingVenture, MirrorReviewDocument } from '../types';
import { mirrorReviewFeature } from '../data/mirrorReviewData';

interface MirrorReviewPageProps {
  ventures: FoundingVenture[];
  chrisReadingMode: boolean;
  onToggleReadingMode: () => void;
  onNavigate: (path: string) => void;
  onNavigateHomeSection: (sectionId: string) => void;
  onOpenAiConsult?: (initialPrompt?: string) => void;
}

export const MirrorReviewPage: React.FC<MirrorReviewPageProps> = ({
  ventures,
  chrisReadingMode,
  onToggleReadingMode,
  onNavigate,
  onNavigateHomeSection,
  onOpenAiConsult
}) => {
  const [selectedDocId, setSelectedDocId] = useState<MirrorReviewDocument['id']>('cover-page');

  const activeDoc =
    mirrorReviewFeature.documents.find((d) => d.id === selectedDocId) ||
    mirrorReviewFeature.documents[0];

  const scrollToEditorialAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <article
      id="mirror-review-editorial-hub"
      aria-labelledby="mirror-review-page-title"
      className="space-y-10"
    >
      {/* Top Breadcrumb & Reading Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Return to BarnesVentures Portfolio</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleReadingMode}
            aria-pressed={chrisReadingMode}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-emerald-400 outline-none"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{chrisReadingMode ? 'Reading Mode Active' : 'Enable Reading Mode'}</span>
          </button>

          {onOpenAiConsult && (
            <button
              type="button"
              onClick={() =>
                onOpenAiConsult(
                  'Explain the key themes from the Mirror Review 2026 Cover Story and Thought Leadership feature.'
                )
              }
              className="px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ask SRE AI</span>
            </button>
          )}
        </div>
      </div>

      {/* Editorial Masthead */}
      <header className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-3 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-amber-400">
            <span>{mirrorReviewFeature.publicationName}</span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="text-slate-300">{mirrorReviewFeature.targetRelease}</span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="text-slate-400">{mirrorReviewFeature.location}</span>
          </div>

          <h1
            id="mirror-review-page-title"
            className="text-3xl sm:text-4xl font-bold text-slate-100 tracking-tight text-balance"
          >
            {mirrorReviewFeature.coverHeadline}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Special Edition: <strong className="text-slate-100">{mirrorReviewFeature.editionTitle}</strong>.{' '}
            {mirrorReviewFeature.entityNote}
          </p>
        </div>

        {/* Chapter Quick Links */}
        <nav
          aria-label="Mirror Review editorial sections"
          className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-800/80"
        >
          <button
            type="button"
            onClick={() => scrollToEditorialAnchor('mr-editorial-pdfs')}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
          >
            01. Cover &amp; Print Spreads
          </button>
          <button
            type="button"
            onClick={() => scrollToEditorialAnchor('mr-portfolio-branches')}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
          >
            02. Barnes Ventures Portfolio
          </button>
          <button
            type="button"
            onClick={() => scrollToEditorialAnchor('mr-common-thread')}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
          >
            03. The Common Thread
          </button>
          <button
            type="button"
            onClick={() => scrollToEditorialAnchor('mr-thought-leadership')}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
          >
            04. Executive Thought Leadership
          </button>
        </nav>
      </header>

      {/* 01. Editorial PDF Previewer (Public Editorial Deliverables Only) */}
      <section
        id="mr-editorial-pdfs"
        aria-labelledby="heading-mr-pdfs"
        className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 id="heading-mr-pdfs" className="text-xl font-bold text-slate-100">
              01. Editorial Cover &amp; Feature Proofs
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Inspect the front cover placement, reviewed 7-page Cover Story, reviewed CXO Article,
              and expanded BarnesVentures portfolio manuscript.
            </p>
          </div>

          <a
            href={mirrorReviewFeature.publicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-sky-400 hover:text-sky-300 inline-flex items-center gap-1.5 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            <span>Mirror Review Magazines</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div
          role="tablist"
          aria-label="Select editorial PDF document"
          className="flex flex-wrap items-center gap-2"
        >
          {mirrorReviewFeature.documents.map((doc) => {
            const isActive = doc.id === activeDoc.id;
            return (
              <button
                key={doc.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedDocId(doc.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 outline-none ${
                  isActive
                    ? 'bg-sky-500 text-slate-950 font-bold'
                    : 'bg-slate-950 text-slate-300 hover:text-slate-100 border border-slate-800'
                }`}
              >
                {doc.title}
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-slate-100">{activeDoc.title}</div>
              <div className="text-xs text-slate-400">
                {activeDoc.subtitle} · {activeDoc.pageCountLabel}
              </div>
              <p className="text-xs text-slate-300 mt-1">{activeDoc.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={activeDoc.pdfPath}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
              >
                <FileText className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span>Open PDF</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={activeDoc.pdfPath}
                download
                className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Download</span>
              </a>
            </div>
          </div>

          <iframe
            title={`${activeDoc.title} PDF Preview`}
            src={activeDoc.pdfPath}
            className="w-full h-[520px] bg-slate-950"
          />
        </div>
      </section>

      {/* 02. Barnes Ventures Directory */}
      <section
        id="mr-portfolio-branches"
        aria-labelledby="heading-mr-portfolio"
        className="space-y-4"
      >
        <div>
          <h2 id="heading-mr-portfolio" className="text-xl sm:text-2xl font-bold text-slate-100">
            02. Part 1 — The Barnes Ventures Portfolio
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            All six platforms carry dedicated routes on BarnesVentures.site alongside their live
            hosted deployments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ventures.map((venture) => (
            <div
              key={venture.slug}
              className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-[11px] text-slate-400">
                  <span className="text-sky-400 font-semibold">{venture.branchLabel}</span> ·{' '}
                  <span>{venture.stage}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-100">{venture.project}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{venture.problemSummary}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{venture.systemsLesson}</p>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => onNavigate(venture.routePath)}
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
                >
                  <span>Dedicated Page</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <a
                  href={venture.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
                >
                  <span>Live App</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 03. The Common Thread */}
      <section
        id="mr-common-thread"
        aria-labelledby="heading-mr-common-thread"
        className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="space-y-3 max-w-3xl">
          <h2 id="heading-mr-common-thread" className="text-xl sm:text-2xl font-bold text-slate-100">
            03. Part 2 — The Common Thread
          </h2>
          <blockquote className="py-3 border-y border-slate-800 text-lg sm:text-xl font-serif italic text-sky-300">
            "{mirrorReviewFeature.commonThreadQuote}"
          </blockquote>
          <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
            {mirrorReviewFeature.commonThreadParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {mirrorReviewFeature.pillars.map((pillar) => (
            <div
              key={pillar.id}
              className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
            >
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>{pillar.title}</span>
              </div>
              <div className="text-xs text-slate-400">
                <strong className="text-slate-300">Failure mode:</strong> {pillar.failureDefinition}
              </div>
              <div className="text-xs text-slate-300">
                <strong className="text-sky-300">Strategy:</strong> {pillar.resilienceStrategy}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 04. Executive Thought Leadership */}
      <section
        id="mr-thought-leadership"
        aria-labelledby="heading-mr-leadership"
        className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-8"
      >
        <div className="max-w-3xl space-y-2">
          <h2 id="heading-mr-leadership" className="text-xl sm:text-2xl font-bold text-slate-100">
            04. Part 3 — Executive Thought Leadership
          </h2>
          <p className="text-sm text-slate-400">
            Perspectives on neurodivergent systems engineering, AI boundaries, and day-one
            reliability governance.
          </p>
        </div>

        <div className="space-y-8 max-w-3xl">
          {mirrorReviewFeature.essays.map((essay) => (
            <section
              key={essay.id}
              aria-labelledby={`essay-heading-${essay.id}`}
              className="pt-6 border-t border-slate-800 space-y-3"
            >
              <h3
                id={`essay-heading-${essay.id}`}
                className="text-lg sm:text-xl font-bold text-slate-100"
              >
                {essay.indexLabel}. {essay.title}
              </h3>

              <blockquote className="py-2.5 border-y border-slate-800/80 text-sm sm:text-base font-serif italic text-emerald-300">
                "{essay.leadQuote}"
              </blockquote>

              <div className="space-y-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                {essay.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Closing Call to Action */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            <strong className="text-slate-100">Closing Advice:</strong> "
            {mirrorReviewFeature.closingAdviceQuote}"
          </p>
          <button
            type="button"
            onClick={() => onNavigateHomeSection('consulting')}
            className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
          >
            Connect for Advisory &amp; Sponsorship
          </button>
        </div>
      </section>
    </article>
  );
};
