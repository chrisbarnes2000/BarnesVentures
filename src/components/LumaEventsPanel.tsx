import React, { useEffect } from 'react';
import { Calendar, ExternalLink, MapPin, RefreshCw, Ticket } from 'lucide-react';
import type { LumaEvent, LumaFeedState } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';
import {
  ensureLumaCheckoutScriptLoaded,
  formatCommunityDate,
  hasCheckoutWidgetEvents,
  isValidSafeExternalUrl
} from '../utils/community';

interface LumaEventsPanelProps {
  feed: LumaFeedState;
  onRetry: () => void;
}

export const LumaEventsPanel: React.FC<LumaEventsPanelProps> = ({ feed, onRetry }) => {
  const safeCalendarUrl = isValidSafeExternalUrl(feed.calendarUrl) ? feed.calendarUrl : null;
  const widgetReady = feed.status === 'ready' && hasCheckoutWidgetEvents(feed.events);

  useEffect(() => {
    if (widgetReady) {
      ensureLumaCheckoutScriptLoaded();
    }
  }, [widgetReady]);

  const handleRsvpClick = (ev: LumaEvent) => {
    trackAnalyticsEvent('community_luma_rsvp_open', {
      event_id: ev.eventApiId || ev.id,
      event_title: ev.title.slice(0, 80),
      event_status: ev.status
    });
  };

  return (
    <article
      aria-labelledby="community-luma-heading"
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-5 shadow-lg"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-800/90">
        <div className="space-y-1">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-emerald-400">
            Luma · Events &amp; Live Salons
          </div>
          <h3 id="community-luma-heading" className="text-lg font-bold text-slate-100">
            Upcoming Sessions &amp; Office Hours
          </h3>
        </div>

        {safeCalendarUrl && (
          <a
            href={safeCalendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackAnalyticsEvent('community_luma_rsvp_open', {
                action: 'open_calendar',
                calendar_url: safeCalendarUrl
              })
            }
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-emerald-300 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-400 outline-none shrink-0"
          >
            <span>View Luma Calendar</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Feed Body States */}
      <div aria-live="polite" className="space-y-3 flex-1">
        {feed.status === 'loading' && (
          <div className="space-y-3">
            {[1, 2].map((skeletonIdx) => (
              <div
                key={`luma-skel-${skeletonIdx}`}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2 animate-pulse"
              >
                <div className="h-3 w-2/5 bg-slate-800 rounded" />
                <div className="h-4 w-4/5 bg-slate-800 rounded" />
                <div className="h-9 w-32 bg-slate-800/80 rounded-lg" />
              </div>
            ))}
          </div>
        )}

        {feed.status === 'unconfigured' && (
          <div className="rounded-xl border border-dashed border-slate-700/90 bg-slate-950/50 p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Calendar className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Luma Calendar Not Connected Yet</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Live community sessions with inline Luma RSVP registration will appear here once{' '}
              <span className="font-mono text-slate-300">LUMA_CALENDAR_ID</span>,{' '}
              <span className="font-mono text-slate-300">LUMA_ICS_URL</span>, or{' '}
              <span className="font-mono text-slate-300">LUMA_EVENT_IDS</span> is configured.
            </p>
          </div>
        )}

        {feed.status === 'error' && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/20 p-5 space-y-3">
            <p className="text-xs text-rose-200 leading-relaxed">
              {feed.errorMessage || 'Unable to load Luma events right now.'}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-400 outline-none"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retry Calendar</span>
            </button>
          </div>
        )}

        {feed.status === 'empty' && (
          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-5 space-y-3">
            <p className="text-sm font-semibold text-slate-200">No upcoming events scheduled</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Follow the Luma calendar or subscribe to Substack to get notified when the next
              architecture salon or workshop opens for RSVP.
            </p>
            {safeCalendarUrl && (
              <a
                href={safeCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-semibold text-emerald-300 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-400 outline-none"
              >
                <span>Follow on Luma</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        )}

        {feed.status === 'ready' &&
          feed.events.map((ev) => {
            const safeEventUrl = isValidSafeExternalUrl(ev.url)
              ? ev.url
              : safeCalendarUrl || 'https://lu.ma';
            const statusLabel = ev.status === 'upcoming' ? 'Upcoming' : 'Recent Archive';
            const metaLine = [
              formatCommunityDate(ev.startAt, true),
              statusLabel
            ].join(' · ');

            return (
              <div
                key={ev.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3"
              >
                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {metaLine}
                  </div>
                  <h4 className="text-sm font-bold text-slate-100">{ev.title}</h4>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                    <span>{ev.locationLabel}</span>
                  </div>
                  {ev.summary && (
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 pt-0.5">
                      {ev.summary}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {ev.eventApiId ? (
                    <a
                      href={safeEventUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-luma-action="checkout"
                      data-luma-event-id={ev.eventApiId}
                      onClick={() => handleRsvpClick(ev)}
                      className="luma-checkout--button min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors focus-visible:ring-2 focus-visible:ring-emerald-300 outline-none"
                    >
                      <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{ev.status === 'upcoming' ? 'RSVP Inline' : 'View Event'}</span>
                    </a>
                  ) : (
                    <a
                      href={safeEventUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleRsvpClick(ev)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors focus-visible:ring-2 focus-visible:ring-emerald-300 outline-none"
                    >
                      <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>RSVP on Luma</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}

                  {ev.eventApiId && (
                    <a
                      href={safeEventUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleRsvpClick(ev)}
                      className="min-h-[44px] inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-xs font-semibold text-slate-300 hover:text-slate-100 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-400 outline-none"
                    >
                      <span>Event Page</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </article>
  );
};
