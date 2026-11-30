import React, { useState } from 'react';
import { BookOpen, ExternalLink, Mail, RefreshCw } from 'lucide-react';
import type { SubstackFeedState } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';
import { formatCommunityDate, isValidSafeExternalUrl } from '../utils/community';

interface SubstackPanelProps {
  feed: SubstackFeedState;
  onRetry: () => void;
}

export const SubstackPanel: React.FC<SubstackPanelProps> = ({ feed, onRetry }) => {
  const [showEmbedWidget, setShowEmbedWidget] = useState<boolean>(true);
  const safePubUrl = isValidSafeExternalUrl(feed.publicationUrl) ? feed.publicationUrl : null;
  const safeEmbedUrl = isValidSafeExternalUrl(feed.subscribeEmbedUrl)
    ? feed.subscribeEmbedUrl
    : null;

  return (
    <article
      aria-labelledby="community-substack-heading"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-5 shadow-lg"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-800/90">
        <div className="space-y-1">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-sky-400">
            Substack · Newsletter &amp; Essays
          </div>
          <h3 id="community-substack-heading" className="text-lg font-bold text-slate-100">
            Engineering &amp; Systems Dispatches
          </h3>
        </div>

        {safePubUrl && (
          <a
            href={safePubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackAnalyticsEvent('community_substack_subscribe', {
                action: 'open_publication',
                handle: feed.handle
              })
            }
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-sky-300 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 outline-none shrink-0"
          >
            <span>Open Substack</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Inline Substack Subscribe Widget when configured */}
      {feed.configured && (
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Mail className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
              <span>Subscribe to receive new dispatches via email</span>
            </div>
            {safeEmbedUrl && (
              <button
                type="button"
                onClick={() => setShowEmbedWidget((prev) => !prev)}
                aria-expanded={showEmbedWidget}
                className="min-h-[44px] px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-300 hover:text-sky-300 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
              >
                {showEmbedWidget ? 'Hide inline form' : 'Show inline form'}
              </button>
            )}
          </div>

          {safeEmbedUrl && showEmbedWidget && (
            <div className="rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
              <iframe
                title={`Subscribe to ${feed.handle || 'Substack'} newsletter`}
                src={safeEmbedUrl}
                className="w-full h-[152px] border-0"
                loading="lazy"
              />
            </div>
          )}

          {safePubUrl && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>Prefer subscribing directly on Substack?</span>
              <a
                href={`${safePubUrl}/subscribe`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent('community_substack_subscribe', {
                    action: 'direct_subscribe_cta',
                    handle: feed.handle
                  })
                }
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
              >
                <span>Subscribe Free</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      )}

      {/* Feed Body States */}
      <div aria-live="polite" className="space-y-3 flex-1">
        {feed.status === 'loading' && (
          <div className="space-y-3">
            {[1, 2].map((skeletonIdx) => (
              <div
                key={`substack-skel-${skeletonIdx}`}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2 animate-pulse"
              >
                <div className="h-3 w-1/3 bg-slate-800 rounded" />
                <div className="h-4 w-3/4 bg-slate-800 rounded" />
                <div className="h-3 w-full bg-slate-800/70 rounded" />
              </div>
            ))}
          </div>
        )}

        {feed.status === 'unconfigured' && (
          <div className="rounded-xl border border-dashed border-slate-700/90 bg-slate-950/50 p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <BookOpen className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
              <span>Substack Publication Not Connected Yet</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Live Substack RSS essays and the inline newsletter subscription form will appear here
              automatically once <span className="font-mono text-slate-300">SUBSTACK_HANDLE</span>{' '}
              or <span className="font-mono text-slate-300">SUBSTACK_CUSTOM_DOMAIN</span> is
              configured in the environment.
            </p>
          </div>
        )}

        {feed.status === 'error' && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/20 p-5 space-y-3">
            <p className="text-xs text-rose-200 leading-relaxed">
              {feed.errorMessage || 'Unable to load Substack RSS dispatches right now.'}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retry Feed</span>
            </button>
          </div>
        )}

        {feed.status === 'empty' && (
          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-5 space-y-2">
            <p className="text-sm font-semibold text-slate-200">No published essays yet</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              The Substack feed is connected, and newly published dispatches will appear here
              automatically as they go live.
            </p>
          </div>
        )}

        {feed.status === 'ready' &&
          feed.posts.map((post) => {
            const safeUrl = isValidSafeExternalUrl(post.url) ? post.url : safePubUrl || '#';
            const metaParts = [
              formatCommunityDate(post.publishedAt, false),
              post.readingMinutes ? `${post.readingMinutes} min read` : null,
              'Substack'
            ].filter(Boolean);

            return (
              <a
                key={post.id}
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent('community_substack_post_click', {
                    post_title: post.title.slice(0, 80),
                    post_url: safeUrl
                  })
                }
                className="group block rounded-xl border border-slate-800 hover:border-sky-500/60 bg-slate-950/60 hover:bg-slate-950/90 p-4 space-y-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
              >
                <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                  {metaParts.join(' · ')}
                </div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-100 group-hover:text-sky-300 transition-colors">
                    {post.title}
                  </h4>
                  <ExternalLink
                    className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                </div>
                {post.excerpt && (
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                )}
              </a>
            );
          })}
      </div>
    </article>
  );
};
