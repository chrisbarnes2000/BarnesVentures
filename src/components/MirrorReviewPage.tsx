import React, { useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Download,
  Briefcase,
  CheckCircle2,
  Clock,
  Globe,
  Layers
} from 'lucide-react';
import { FoundingVenture, MirrorReviewDocument } from '../types';
import { mirrorReviewFeature } from '../data/mirrorReviewData';
import { MirrorReviewTextArchive } from './MirrorReviewTextArchive';
import { trackAnalyticsEvent } from '../utils/analytics';

interface MirrorReviewPageProps {
  ventures: FoundingVenture[];
  onNavigate: (path: string) => void;
  onNavigateHomeSection: (sectionId: string) => void;
}

export const MirrorReviewPage: React.FC<MirrorReviewPageProps> = ({
  ventures,
  onNavigate,
  onNavigateHomeSection
}) => {
  const [selectedDocId, setSelectedDocId] = useState<MirrorReviewDocument['id']>('cover-page');

  const { b2bDeal, draftingStages, revisionNotes, documents } = mirrorReviewFeature;
  const activeDoc = documents.find((d) => d.id === selectedDocId) || documents[0];

  const scrollToAnchor = (id: string) => {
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
      {/* Top Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-2 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Return to BarnesVentures Portfolio</span>
        </button>

        <a
          href={mirrorReviewFeature.publicationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] text-xs font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded px-2 whitespace-nowrap shrink-0"
        >
          <span>Mirror Review Magazines</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Editorial Partnership Masthead */}
      <header className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-3 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-amber-400">
            <span>B2B Publication Hub</span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="text-slate-200">{b2bDeal.publisherEntity}</span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="text-emerald-400">Target Release: {b2bDeal.targetPublicationDate}</span>
          </div>

          <h1
            id="mirror-review-page-title"
            className="text-3xl sm:text-4xl font-bold text-slate-100 tracking-tight text-balance"
          >
            Mirror Review B2B Editorial Partnership &amp; Publication Pipeline
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Dedicated publication tracker for the upcoming special edition{' '}
            <strong className="text-slate-100">"{b2bDeal.editionTitle}"</strong> — documenting the
            B2B agreement scope, editorial drafting and writing-coach QA revisions, final cover
            and magazine proofs, and plain-text copy archive.
          </p>
        </div>

        {/* Chapter Jump Navigation */}
        <nav
          aria-label="Mirror Review partnership sections"
          className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-800/80"
        >
          <button
            type="button"
            onClick={() => scrollToAnchor('mr-b2b-deal')}
            className="min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            01. B2B Deal &amp; Scope
          </button>
          <button
            type="button"
            onClick={() => scrollToAnchor('mr-editorial-drafting')}
            className="min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            02. Editorial Drafting &amp; QA
          </button>
          <button
            type="button"
            onClick={() => scrollToAnchor('mr-editorial-pdfs')}
            className="min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            03. Final Product &amp; Proofs
          </button>
          <button
            type="button"
            onClick={() => scrollToAnchor('mr-text-only-archive')}
            className="min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            04. Text-Only Drafts &amp; Copy
          </button>
        </nav>
      </header>

      {/* 01. B2B Deal Scope, Commercial Protections & Distribution Reach */}
      <section
        id="mr-b2b-deal"
        aria-labelledby="heading-mr-b2b-deal"
        className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
            <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{b2bDeal.advertiserEntity}</span>
          </div>
          <h2 id="heading-mr-b2b-deal" className="text-xl sm:text-2xl font-bold text-slate-100">
            01. B2B Partnership Deal, Rights &amp; Distribution Scope
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Structured around performance-first delivery, full intellectual property retention, and
            permanent SEO visibility for BarnesVentures.
          </p>
        </div>

        {/* Commercial & Legal Governance Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
            <h3 className="text-sm font-bold text-slate-100">Pay-After-Publication Model</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{b2bDeal.commercialModel}</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
            <h3 className="text-sm font-bold text-slate-100">Copyright &amp; Reuse Retention</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{b2bDeal.copyrightAndReuse}</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
            <h3 className="text-sm font-bold text-slate-100">Permanent Do-Follow SEO Link</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{b2bDeal.seoBacklinkClause}</p>
          </div>
        </div>

        {/* Deliverables Matrix */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-200">Contracted Editorial Package Deliverables</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {b2bDeal.deliverables.map((item) => (
              <div
                key={item.title}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/90 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-emerald-400">{item.status}</div>
                  <div className="text-sm font-bold text-slate-100">{item.title}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Publication Reach & Executive Audience */}
        <div className="pt-4 border-t border-slate-800/80 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {b2bDeal.readershipReach.map((stat) => (
              <div
                key={stat.label}
                className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1"
              >
                <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-sky-300">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-300">{stat.label}</div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400">
            <strong className="text-slate-200">Target Distribution Audience:</strong>{' '}
            {b2bDeal.targetAudience.join(' · ')}
          </p>
        </div>
      </section>

      {/* 02. Editorial Drafting & Revision Lifecycle */}
      <section
        id="mr-editorial-drafting"
        aria-labelledby="heading-mr-drafting"
        className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="space-y-1.5 max-w-3xl">
          <h2 id="heading-mr-drafting" className="text-xl sm:text-2xl font-bold text-slate-100">
            02. Editorial Drafting &amp; Revision Lifecycle
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            End-to-end production timeline from initial B2B scoping and interview Q&amp;A through
            writing-coach proofreading, metric verification, and launch preparation.
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-label="Editorial production phases">
          {draftingStages.map((stage) => (
            <li
              key={stage.id}
              className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-sky-400 font-semibold">
                  {stage.phase} · {stage.dateRange}
                </span>
                <span
                  className={`font-semibold ${
                    stage.status === 'Complete'
                      ? 'text-emerald-400'
                      : stage.status === 'Active QA'
                        ? 'text-amber-400'
                        : 'text-slate-300'
                  }`}
                >
                  {stage.status}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-100">{stage.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{stage.summary}</p>
              <div className="text-[11px] text-slate-400 pt-1">
                <strong className="text-slate-300">Outputs:</strong> {stage.artifacts.join(' · ')}
              </div>
            </li>
          ))}
        </ol>

        {/* Key Copy & Layout QA Corrections */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <h3 className="text-sm font-bold text-slate-200">
            Writing-Coach &amp; Technical Accuracy QA Log (Nov 18–20 Review)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {revisionNotes.map((note) => (
              <div
                key={note.location}
                className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1"
              >
                <div className="text-xs font-mono text-amber-300">{note.location}</div>
                <div className="text-xs font-semibold text-slate-100">{note.changeSummary}</div>
                <p className="text-xs text-slate-400">{note.rationale}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03. Final Product, Launch Status & Proof Viewer (Focused Element) */}
      <section
        id="mr-editorial-pdfs"
        aria-labelledby="heading-mr-pdfs"
        className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 id="heading-mr-pdfs" className="text-xl sm:text-2xl font-bold text-slate-100">
              03. Final Product Release Tracker &amp; Editorial Proofs
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Inspect the front cover placement, updated Nov 20 magazine spread, reviewed editorial
              manuscripts, and original Q&amp;A source submission.
            </p>
          </div>

          <a
            href={mirrorReviewFeature.publicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] text-xs font-semibold text-sky-400 hover:text-sky-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-2"
          >
            <span>Mirror Review Magazines</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Live Publication Release Slot */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              {b2bDeal.liveArticleUrl ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              ) : (
                <Clock className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              )}
              <span>Release Status: {b2bDeal.launchStatus}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200">
              {b2bDeal.liveArticleUrl
                ? 'Published live on Mirror Review with permanent BarnesVentures.site backlink.'
                : `Live MirrorReview.com web feature URL, HD Digital PDF, and 5 print copies unlock upon final sign-off (Target: ${b2bDeal.targetPublicationDate}).`}
            </p>
          </div>

          {b2bDeal.liveArticleUrl ? (
            <a
              href={b2bDeal.liveArticleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open Live Magazine Article</span>
            </a>
          ) : (
            <a
              href={mirrorReviewFeature.publicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Globe className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>MirrorReview Editions Portal</span>
            </a>
          )}
        </div>

        {/* Proof & Draft Selector Tabs */}
        <div
          role="tablist"
          aria-label="Select editorial proof or draft PDF document"
          className="flex flex-wrap items-center gap-2"
        >
          {documents.map((doc) => {
            const isActive = doc.id === activeDoc.id;
            return (
              <button
                key={doc.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setSelectedDocId(doc.id);
                  trackAnalyticsEvent('mr_select_pdf_proof', { doc_id: doc.id });
                }}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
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

        {/* Active PDF Embed */}
        <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-sky-400">{activeDoc.stageTag}</div>
              <div className="text-sm font-bold text-slate-100 mt-0.5">{activeDoc.title}</div>
              <div className="text-xs text-slate-400">
                {activeDoc.subtitle} <span aria-hidden="true">·</span> {activeDoc.pageCountLabel}
              </div>
              <p className="text-xs text-slate-300 mt-1">{activeDoc.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={activeDoc.pdfPath}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('mr_open_pdf', { doc_id: activeDoc.id })}
                className="min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <FileText className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span>Open PDF</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={activeDoc.pdfPath}
                download
                onClick={() => trackAnalyticsEvent('mr_download_pdf', { doc_id: activeDoc.id })}
                className="min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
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

        {/* Linked Featured Ventures Directory Strip */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <Layers className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-slate-200">Featured Portfolio Routes:</span>
            {ventures.map((v, idx) => (
              <React.Fragment key={v.slug}>
                <button
                  type="button"
                  onClick={() => onNavigate(v.routePath)}
                  className="text-sky-400 hover:text-sky-300 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded"
                >
                  {v.project}
                </button>
                {idx < ventures.length - 1 && (
                  <span className="text-slate-600" aria-hidden="true">·</span>
                )}
              </React.Fragment>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigateHomeSection('consulting')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            Connect for Advisory &amp; Sponsorship
          </button>
        </div>
      </section>

      {/* 04. Text-Only Drafts & Final Output Copy (Bottom Archive) */}
      <MirrorReviewTextArchive />
    </article>
  );
};
