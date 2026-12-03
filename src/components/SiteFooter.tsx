import React from 'react';
import { STATIC_CONFIG } from '../config';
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

      {/* Separated Identity, Company & Legal, and Socials Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {/* Identity */}
        <div className="space-y-2">
          <h2 className="text-[11px] font-mono font-semibold text-slate-300 pb-2 border-b border-slate-800/70">
            BarnesVentures
          </h2>
          <p className="text-slate-300 font-medium">Christopher Barnes (AstroNight)</p>
          <p className="text-slate-400">BarnesVentures.site · Bonney Lake, WA</p>
        </div>

        {/* Company & Legal */}
        <nav aria-label="Company and legal" className="space-y-1.5">
          <h2 className="text-[11px] font-mono font-semibold text-slate-300 pb-2 border-b border-slate-800/70">
            Company &amp; Legal
          </h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              id="link-footer-careers"
              href={STATIC_CONFIG.CAREERS.CAREERS_PATH}
              onClick={(e) => {
                e.preventDefault();
                trackAnalyticsEvent('footer_route_click', { target: 'careers-demo' });
                onNavigate(STATIC_CONFIG.CAREERS.CAREERS_PATH);
              }}
              className="min-h-[44px] inline-flex items-center text-emerald-300 hover:text-emerald-200 font-medium underline underline-offset-4 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-400 rounded outline-none whitespace-nowrap"
            >
              Careers &amp; Affiliates (Demo)
            </a>
            <a
              id="link-footer-privacy-policy"
              href={STATIC_CONFIG.LEGAL.PRIVACY_PATH}
              onClick={(e) => {
                e.preventDefault();
                trackAnalyticsEvent('footer_route_click', { target: 'privacy-policy' });
                onNavigate(STATIC_CONFIG.LEGAL.PRIVACY_PATH);
              }}
              className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-sky-300 font-medium underline underline-offset-4 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none whitespace-nowrap"
            >
              Privacy Policy
            </a>
            <a
              id="link-footer-terms-service"
              href={STATIC_CONFIG.LEGAL.TERMS_PATH}
              onClick={(e) => {
                e.preventDefault();
                trackAnalyticsEvent('footer_route_click', { target: 'terms-of-service' });
                onNavigate(STATIC_CONFIG.LEGAL.TERMS_PATH);
              }}
              className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-sky-300 font-medium underline underline-offset-4 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none whitespace-nowrap"
            >
              Terms of Service
            </a>
            {onOpenPrivacyPreferences && (
              <button
                id="btn-footer-privacy-preferences"
                type="button"
                onClick={onOpenPrivacyPreferences}
                className="min-h-[44px] inline-flex items-center text-sky-300 hover:text-sky-200 font-medium underline underline-offset-4 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
              >
                Cookie Preferences ({analyticsConsentEnabled ? 'Analytics On' : 'Essential Only'})
              </button>
            )}
          </div>
        </nav>

        {/* Socials & Direct Contact */}
        <nav aria-label="Socials and direct contact" className="space-y-1.5">
          <h2 className="text-[11px] font-mono font-semibold text-slate-300 pb-2 border-b border-slate-800/70">
            Socials &amp; Contact
          </h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href="https://github.com/ChrisBarnes2000"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-sky-300 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none whitespace-nowrap"
            >
              GitHub
            </a>
            <a
              href="https://linkedin.com/in/ChrisBarnes2000"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-sky-300 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none whitespace-nowrap"
            >
              LinkedIn
            </a>
            <a
              href="https://app.revature.com/profile/ChrisBarnes"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-sky-300 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none whitespace-nowrap"
            >
              Revature
            </a>
            <a
              href={`mailto:${STATIC_CONFIG.LEGAL.CONTROLLER_EMAIL}`}
              className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-sky-300 font-mono transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
            >
              {STATIC_CONFIG.LEGAL.CONTROLLER_EMAIL}
            </a>
          </div>
        </nav>
      </div>
    </footer>
  );
};
