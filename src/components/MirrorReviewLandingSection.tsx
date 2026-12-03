import React, { useState } from 'react';
import { BookOpen, ArrowRight, ExternalLink, FileText, ShieldCheck, Layers } from 'lucide-react';
import { mirrorReviewFeature } from '../data/mirrorReviewData';
import { trackAnalyticsEvent } from '../utils/analytics';
import { SectionDynamicCanvas } from './SectionDynamicCanvas';

interface MirrorReviewLandingSectionProps {
  onNavigate: (path: string) => void;
}

export const MirrorReviewLandingSection: React.FC<MirrorReviewLandingSectionProps> = ({
  onNavigate
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const coverPdf = mirrorReviewFeature.documents[0];
  const storyPdf = mirrorReviewFeature.documents[1];

  return (
    <section
      id="mirror-review-section"
      aria-labelledby="heading-mirror-review"
      className="relative overflow-hidden rounded-2xl border border-amber-500/25 bg-gradient-to-br from-[#0c162b] via-[#101c34] to-[#191627] p-6 sm:p-8 shadow-2xl"
    >
      <SectionDynamicCanvas variant="editorial-wave" activeIndex={hoveredIndex} />

      <div className="relative z-10 space-y-6">
        {/* Top Kicker & Masthead Row */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-amber-400">
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Cover Story Feature</span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="text-slate-200">{mirrorReviewFeature.publicationName}</span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="text-slate-300">{mirrorReviewFeature.targetRelease}</span>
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
                onClick={() =>
                  trackAnalyticsEvent('mr_landing_pdf_click', { target: 'publication_site' })
                }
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
              onClick={() => {
                trackAnalyticsEvent('mr_landing_hub_click', { source: 'landing_spotlight' });
                onNavigate('/mirror-review');
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 shadow-md whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
            >
              <span>Read Editorial Hub</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2">
              <a
                href={coverPdf.pdfPath}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent('mr_landing_pdf_click', { doc_id: coverPdf.id })
                }
                className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-[#081020]/85 hover:bg-slate-800/90 text-slate-200 border border-slate-700/80 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap backdrop-blur-sm focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
              >
                <FileText className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Cover PDF</span>
                <ExternalLink className="w-3 h-3 text-slate-400" aria-hidden="true" />
              </a>

              <a
                href={storyPdf.pdfPath}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent('mr_landing_pdf_click', { doc_id: storyPdf.id })
                }
                className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-[#081020]/85 hover:bg-slate-800/90 text-slate-200 border border-slate-700/80 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap backdrop-blur-sm focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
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
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-4 border-t border-slate-700/60"
          aria-label="Mirror Review featured resilience metrics"
        >
          {mirrorReviewFeature.metrics.slice(0, 5).map((metric, idx) => (
            <div
              key={metric.label || idx}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="p-3.5 rounded-xl bg-[#081020]/75 backdrop-blur-sm border border-slate-700/70 hover:border-amber-400/55 transition-colors duration-200 space-y-1"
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
          <blockquote className="lg:col-span-5 py-4 px-5 rounded-xl bg-[#081020]/75 backdrop-blur-sm border border-amber-500/25 flex flex-col justify-between gap-3">
            <p className="text-base sm:text-lg font-serif italic text-slate-100 leading-relaxed">
              "{mirrorReviewFeature.pullQuotes[0].quote}"
            </p>
            <footer className="text-xs text-slate-400 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <span>Christopher Barnes · Cover Story Pull Quote</span>
            </footer>
          </blockquote>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {mirrorReviewFeature.pillars.map((pillar, idx) => (
              <div
                key={pillar.id}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="p-4 rounded-xl bg-[#081020]/75 backdrop-blur-sm border border-slate-700/70 hover:border-sky-400/50 transition-colors duration-200 flex flex-col justify-between gap-2"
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
      </div>
    </section>
  );
};
