import React from 'react';
import { ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { STATIC_CONFIG } from '../config';

interface ConsentBannerProps {
  visible: boolean;
  onAcceptAnalytics: () => void;
  onEssentialOnly: () => void;
  onOpenPreferences: () => void;
  onNavigate?: (path: string) => void;
}

export const ConsentBanner: React.FC<ConsentBannerProps> = ({
  visible,
  onAcceptAnalytics,
  onEssentialOnly,
  onOpenPreferences,
  onNavigate
}) => {
  if (!visible) {
    return null;
  }

  return (
    <aside
      id="privacy-consent-banner"
      role="region"
      aria-label="Privacy and cookie preferences"
      className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-lg z-40 rounded-2xl bg-slate-900/95 border border-slate-700/90 shadow-2xl backdrop-blur-md p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-sky-400" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-slate-100">
            Privacy &amp; Telemetry Preferences
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            This portfolio uses <strong>Essential</strong> functionality (navigation &amp;
            consulting requests) and optional <strong>Analytics</strong> (Google/Firebase &amp;
            Vemetric) to understand traffic. No ad tracking or data selling.{' '}
            <a
              href={STATIC_CONFIG.LEGAL.PRIVACY_PATH}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(STATIC_CONFIG.LEGAL.PRIVACY_PATH);
                }
              }}
              className="text-sky-300 hover:text-sky-200 underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
            >
              Privacy Policy
            </a>{' '}
            ·{' '}
            <a
              href={STATIC_CONFIG.LEGAL.TERMS_PATH}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(STATIC_CONFIG.LEGAL.TERMS_PATH);
                }
              }}
              className="text-sky-300 hover:text-sky-200 underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
            >
              Terms of Service
            </a>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        <button
          id="btn-consent-manage"
          type="button"
          onClick={onOpenPreferences}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-slate-100 transition-colors inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Manage Tiers</span>
        </button>

        <button
          id="btn-consent-essential"
          type="button"
          onClick={onEssentialOnly}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-slate-100 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
        >
          Essential Only
        </button>

        <button
          id="btn-consent-accept"
          type="button"
          onClick={onAcceptAnalytics}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold shadow transition-colors focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
        >
          Accept Analytics
        </button>
      </div>
    </aside>
  );
};
