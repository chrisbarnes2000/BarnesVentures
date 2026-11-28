import React from 'react';
import { BookOpen, ArrowRight, ExternalLink, FileText, ShieldCheck, Layers } from 'lucide-react';
import { mirrorReviewFeature } from '../data/mirrorReviewData';

interface MirrorReviewLandingSectionProps {
  onNavigate: (path: string) => void;
  onOpenAiConsult?: (initialPrompt?: string) => void;
}

export const MirrorReviewLandingSection: React.FC<MirrorReviewLandingSectionProps> = ({
  onNavigate,
  onOpenAiConsult
}) => {
  const coverPdf = mirrorReviewFeature.documents[0];
  const storyPdf = mirrorReviewFeature.documents[1];

  return (
    <section
      id="mirror-review-section"
      aria-labelledby="heading-mirror-review"
      className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      {/* Top Kicker & Masthead Row */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-amber-400">
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Cover Story Feature</span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="text-slate-300">{mirrorReviewFeature.publicationName}</span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="text-slate-400">{mirrorReviewFeature.targetRelease}</span>
          </div>

          <h2
            id="heading-mirror-review"
            className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight text-balance"
          >
            {mirrorReviewFeature.coverHeadline}
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            Featured on the front cover of{' '}
            <a
              href={mirrorReviewFeature.publicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:text-sky-300 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
            >
              Mirror Review
            </a>{' '}
            under the special edition{' '}
            <span className="text-slate-100 font-medium">
              "{mirrorReviewFeature.editionTitle}"
            </span>
            —profiling Christopher Barnes and the three-branch{' '}
            <span className="text-slate-100 font-medium">{mirrorReviewFeature.entityName}</span>{' '}
            portfolio in {mirrorReviewFeature.location}.
          </p>
        </div>

        {/* Action Cluster */}
        <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
          <button
            id="btn-open-mirror-review-hub"
            type="button"
            onClick={() => onNavigate('/mirror-review')}
            className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 shadow-md whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
          >
            <span>Read Editorial Hub</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2">
            <a
              href={coverPdf.pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>Cover PDF</span>
              <ExternalLink className="w-3 h-3 text-slate-400" aria-hidden="true" />
            </a>

            <a
              href={storyPdf.pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              <FileText className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>Story PDF</span>
              <ExternalLink className="w-3 h-3 text-slate-400" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Quantified Proof Strip (Tabular Numerals) */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-4 border-t border-slate-800/80"
        aria-label="Mirror Review featured resilience metrics"
      >
        {mirrorReviewFeature.metrics.slice(0, 5).map((metric, idx) => (
          <div
            key={metric.label || idx}
            className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1"
          >
            <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-emerald-400">
              {metric.value}
            </div>
            <div className="text-xs font-semibold text-slate-200">{metric.label}</div>
            <div className="text-[11px] text-slate-400 leading-snug">{metric.context}</div>
          </div>
        ))}
      </div>

      {/* Editorial Pull Quote & Three Industry Pillars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 items-stretch">
        <blockquote className="lg:col-span-5 py-4 px-5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between gap-3">
          <p className="text-base sm:text-lg font-serif italic text-slate-100 leading-relaxed">
            "{mirrorReviewFeature.pullQuotes[0].quote}"
          </p>
          <footer className="text-xs text-slate-400 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
            <span>Christopher Barnes · Cover Story Pull Quote</span>
            {onOpenAiConsult && (
              <button
                type="button"
                onClick={() =>
                  onOpenAiConsult(
                    'Summarize the Mirror Review 2026 Cover Story and how Barnes Ventures connects fintech, climate-tech, and legal-tech.'
                  )
                }
                className="text-sky-400 hover:text-sky-300 font-semibold whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
              >
                Ask AI Summary
              </button>
            )}
          </footer>
        </blockquote>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {mirrorReviewFeature.pillars.map((pillar) => (
            <div
              key={pillar.id}
              className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between gap-2"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-400">
                  {pillar.id === 'fintech' ? (
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{pillar.title}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {pillar.resilienceStrategy}
                </p>
              </div>
              <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/70">
                {pillar.ventures.join(' · ')}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
