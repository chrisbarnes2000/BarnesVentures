import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, BarChart3, X, Check } from 'lucide-react';
import { STATIC_CONFIG } from '../config';

interface PrivacyPreferencesModalProps {
  isOpen: boolean;
  initialAnalyticsEnabled: boolean;
  onSavePreferences: (analyticsEnabled: boolean) => void;
  onClose: () => void;
  onNavigate?: (path: string) => void;
}

export const PrivacyPreferencesModal: React.FC<PrivacyPreferencesModalProps> = ({
  isOpen,
  initialAnalyticsEnabled,
  onSavePreferences,
  onClose,
  onNavigate
}) => {
  const [analyticsEnabled, setAnalyticsEnabled] = useState<boolean>(initialAnalyticsEnabled);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAnalyticsEnabled(initialAnalyticsEnabled);
      window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
    }
  }, [isOpen, initialAnalyticsEnabled]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      id="privacy-preferences-backdrop"
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        id="privacy-preferences-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-modal-title"
        aria-describedby="privacy-modal-desc"
        className="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <h2 id="privacy-modal-title" className="text-lg font-bold text-slate-100">
              Privacy &amp; Cookie Preferences
            </h2>
            <p id="privacy-modal-desc" className="text-xs text-slate-300 leading-relaxed">
              Manage how BarnesVentures handles telemetry. Advertising and cross-site ad storage
              are permanently disabled across this site.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            id="btn-privacy-modal-close"
            type="button"
            onClick={onClose}
            aria-label="Close privacy preferences"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-800 flex items-center justify-center text-slate-300 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Tier 1: Strictly Essential */}
        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-100">Tier 1 · Strictly Essential</h3>
            </div>
            <span className="text-[11px] font-semibold text-emerald-400">Always Active</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Supports page navigation, accessibility text-size scaling, saving your privacy
            choice, and submitting Consulting inquiries to Cloud Firestore when you submit the
            form.
          </p>
        </div>

        {/* Tier 2: Analytics & Performance */}
        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
              <label
                htmlFor="switch-analytics-consent"
                className="text-sm font-bold text-slate-100 cursor-pointer"
              >
                Tier 2 · Analytics &amp; Performance
              </label>
            </div>
            <button
              id="switch-analytics-consent"
              type="button"
              role="switch"
              aria-checked={analyticsEnabled}
              onClick={() => setAnalyticsEnabled(!analyticsEnabled)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none ${
                analyticsEnabled
                  ? 'bg-sky-500/20 border-sky-500/50 text-sky-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-slate-100'
              }`}
            >
              {analyticsEnabled && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{analyticsEnabled ? 'Enabled' : 'Disabled'}</span>
            </button>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Enables Google Analytics / Firebase Analytics (<code>G-N0QKPX8G9P</code>) and
            Vemetric (<code>A04avu3zuNVrKvWs</code>) to measure page views and Mirror Review /
            portfolio engagement. Remains off unless you opt in.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <a
              href={STATIC_CONFIG.LEGAL.PRIVACY_PATH}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onClose();
                  onNavigate(STATIC_CONFIG.LEGAL.PRIVACY_PATH);
                }
              }}
              className="min-h-[44px] inline-flex items-center text-sky-300 hover:text-sky-200 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
            >
              Privacy Policy &amp; GDPR Controls
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={STATIC_CONFIG.LEGAL.TERMS_PATH}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onClose();
                  onNavigate(STATIC_CONFIG.LEGAL.TERMS_PATH);
                }
              }}
              className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-sky-300 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
            >
              Terms of Service
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              id="btn-modal-reject-optional"
              type="button"
              onClick={() => onSavePreferences(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              Essential Only
            </button>

            <button
              id="btn-modal-save-preferences"
              type="button"
              onClick={() => onSavePreferences(analyticsEnabled)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-sky-500/50 text-xs font-semibold text-sky-300 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              Save Preferences
            </button>

            <button
              id="btn-modal-accept-all"
              type="button"
              onClick={() => onSavePreferences(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold shadow transition-colors focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
            >
              Accept Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
