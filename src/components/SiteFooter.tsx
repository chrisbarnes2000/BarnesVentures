import React from 'react';
import { FoundingVenture } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';

interface SiteFooterProps {
  ventures: FoundingVenture[];
  onNavigate: (path: string) => void;
  analyticsConsentEnabled?: boolean;
  onOpenPrivacyPreferences?: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  ventures,
  onNavigate,
  analyticsConsentEnabled = false,
  onOpenPrivacyPreferences
}) => {
  return (
    <footer
      role="contentinfo"
      className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 border-t border-slate-800/80 text-xs text-slate-400 space-y-6"
    >
      {/* Venture Route Directory & MirrorReview Link */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/60">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="font-semibold text-slate-300">Barnes Ventures Routes:</span>
          {ventures.map((v) => (
            <button
              key={v.slug}
              type="button"
              onClick={() => {
                trackAnalyticsEvent('footer_route_click', { target: v.slug });
                onNavigate(v.routePath);
              }}
              className="text-slate-400 hover:text-sky-300 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
            >
              {v.project}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            trackAnalyticsEvent('footer_route_click', { target: 'mirror-review' });
            onNavigate('/mirror-review');
          }}
          className="font-semibold text-amber-400 hover:text-amber-300 transition-colors focus-visible:ring-2 focus-visible:ring-amber-400 rounded outline-none"
        >
          Mirror Review 2026 Feature (/mirror-review)
        </button>
      </div>

      {/* Bottom Legal / Contact Strip */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-300">BarnesVentures</span>
          <span aria-hidden="true">·</span>
          <span>BarnesVentures.site (Bonney Lake, WA)</span>
          <span aria-hidden="true">·</span>
          <span>Christopher Barnes (AstroNight)</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-slate-400">
          {onOpenPrivacyPreferences && (
            <>
              <button
                id="btn-footer-privacy-preferences"
                type="button"
                onClick={onOpenPrivacyPreferences}
                className="min-h-[44px] inline-flex items-center text-sky-300 hover:text-sky-200 font-medium underline underline-offset-4 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
              >
                Privacy &amp; Cookie Preferences ({analyticsConsentEnabled ? 'Analytics On' : 'Essential Only'})
              </button>
              <span aria-hidden="true">·</span>
            </>
          )}
          <a
            href="mailto:Chris.Barnes.2000@me.com"
            className="hover:text-slate-200 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            Chris.Barnes.2000@me.com
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://github.com/ChrisBarnes2000"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-200 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            GitHub
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://linkedin.com/in/ChrisBarnes2000"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-200 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
};
