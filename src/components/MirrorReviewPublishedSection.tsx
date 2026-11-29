import React from 'react';
import { BookOpen, Clock, CheckCircle2, Globe, ExternalLink, Lock } from 'lucide-react';
import { MirrorReviewB2bDeal } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';

interface MirrorReviewPublishedSectionProps {
  b2bDeal: MirrorReviewB2bDeal;
  publicationUrl: string;
}

export const MirrorReviewPublishedSection: React.FC<MirrorReviewPublishedSectionProps> = ({
  b2bDeal,
  publicationUrl
}) => {
  const isPublished = Boolean(b2bDeal.liveArticleUrl);

  return (
    <section
      id="mr-published-copy"
      aria-labelledby="heading-mr-published-copy"
      className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
            {isPublished ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            ) : (
              <Clock className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            )}
            <span>
              {isPublished
                ? 'Official Release Live · MirrorReview.com'
                : `Coming Soon · Scheduled Publication ${b2bDeal.targetPublicationDate}`}
            </span>
          </div>

          <h2 id="heading-mr-published-copy" className="text-xl sm:text-2xl font-bold text-slate-100">
            05. Final Published Magazine Copy {isPublished ? '' : '(Coming Soon)'}
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {isPublished
              ? 'The official Mirror Review digital edition, HD shareable PDF, and permanent do-follow BarnesVentures.site feature are now live.'
              : 'Once Kayla Glass (RedLotus) and Mirror Review representative David Jones complete review of the Revision 1 manuscripts alongside the Final Draft Front Cover Placement, the live published web edition, shareable HD magazine PDF, and 5 print issues will unlock here.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          {isPublished && b2bDeal.liveArticleUrl ? (
            <a
              id="btn-mr-published-copy"
              href={b2bDeal.liveArticleUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent('mr_open_published_copy', { target: 'live_url' })}
              className="min-h-[44px] px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Read Published Copy</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          ) : (
            <button
              id="btn-mr-published-copy"
              type="button"
              aria-disabled="true"
              onClick={() => trackAnalyticsEvent('mr_coming_soon_click', { target: 'published_copy' })}
              className="min-h-[44px] px-5 py-3 rounded-xl bg-slate-950 text-amber-300 border border-amber-500/35 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-not-allowed opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>Published Copy · Coming Soon ({b2bDeal.targetPublicationDate})</span>
            </button>
          )}

          <a
            href={publicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Globe className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>Mirror Review Magazines</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};
