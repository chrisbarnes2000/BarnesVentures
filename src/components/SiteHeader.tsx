import React, { useState } from 'react';
import { ShieldCheck, Sliders } from 'lucide-react';
import { AppRoute } from '../utils/routing';
import { trackAnalyticsEvent } from '../utils/analytics';

export interface NavSection {
  id: string;
  label: string;
  elementId: string;
}

export const NAV_SECTIONS: readonly NavSection[] = [
  { id: 'overview', label: 'Overview', elementId: 'astronight-profile-card' },
  { id: 'mirror-review', label: 'MirrorReview', elementId: 'mirror-review-section' },
  { id: 'ventures', label: 'Ventures', elementId: 'ventures-section' },
  { id: 'experience', label: 'Experience', elementId: 'experience-section' },
  { id: 'competencies', label: 'Competencies', elementId: 'competencies-section' },
  { id: 'cognitive', label: 'Cognitive', elementId: 'neurodiversity-section' },
  { id: 'community', label: 'Community', elementId: 'community-section' },
  { id: 'consulting', label: 'Consulting', elementId: 'consulting-section' }
] as const;

interface SiteHeaderProps {
  activeSection: string;
  activeRoute: AppRoute;
  largeText: boolean;
  sensoryMenuOpen: boolean;
  onSelectSection: (sectionId: string) => void;
  onNavigateHome: () => void;
  onToggleLargeText: () => void;
  onToggleSensoryMenu: () => void;
  onCloseSensoryMenu: () => void;
  onOpenMemberModal: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  activeSection,
  activeRoute,
  largeText,
  sensoryMenuOpen,
  onSelectSection,
  onNavigateHome,
  onToggleLargeText,
  onToggleSensoryMenu,
  onCloseSensoryMenu,
  onOpenMemberModal
}) => {
  const [logoLoadFailed, setLogoLoadFailed] = useState<boolean>(false);

  const isNavItemActive = (sectionId: string): boolean => {
    if (activeRoute.page === 'mirror-review') return sectionId === 'mirror-review';
    if (activeRoute.page === 'venture') return sectionId === 'ventures';
    return activeSection === sectionId;
  };

  return (
    <header
      role="banner"
      className="border-b border-slate-800/80 bg-slate-900/90 backdrop-blur sticky top-0 z-40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Zone */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-center gap-2.5 text-left shrink-0 rounded-lg focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
          aria-label="Return to BarnesVentures home"
        >
          <div
            className={`w-10 h-10 rounded-lg border border-slate-700/80 flex items-center justify-center shadow-md shrink-0 overflow-hidden ${
              logoLoadFailed
                ? 'bg-gradient-to-tr from-sky-500 to-indigo-600 font-mono font-black text-slate-950 text-xs'
                : 'bg-white p-0.5'
            }`}
            aria-hidden="true"
          >
            {logoLoadFailed ? (
              'BV'
            ) : (
              <img
                src="/assets/aistudio/BarnesVenturesLogo1_crest_512.png"
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setLogoLoadFailed(true)}
                className="w-full h-full object-contain"
              />
            )}
          </div>
          <span className="font-bold text-sm sm:text-base tracking-tight text-slate-100 whitespace-nowrap shrink-0">
            BarnesVentures
          </span>
        </button>

        {/* Navigation Links */}
        <nav
          id="header-nav-bar"
          aria-label="Main Portfolio Navigation"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-xs font-semibold p-1 rounded-xl transition-colors duration-200 bg-slate-950/70 border border-slate-800/90 text-slate-300 shadow-inner backdrop-blur-sm"
        >
          {NAV_SECTIONS.map((section) => {
            const active = isNavItemActive(section.id);
            return (
              <button
                key={section.id}
                id={`nav-btn-${section.id}`}
                type="button"
                onClick={() => {
                  trackAnalyticsEvent('nav_section_click', { section: section.id });
                  onSelectSection(section.id);
                }}
                aria-current={active ? 'page' : undefined}
                className={`px-2 xl:px-2.5 py-1.5 rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 border focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1 focus-visible:ring-offset-slate-900 outline-none ${
                  active
                    ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 shadow-sm font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border-transparent'
                }`}
              >
                {section.label}
              </button>
            );
          })}
        </nav>

        {/* Quick Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            id="btn-open-member-modal"
            type="button"
            onClick={onOpenMemberModal}
            aria-label="Open 16+ Member Gate and 6-Venture API Control Center"
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border border-sky-500/40 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
          >
            <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
            <span>Member Gate</span>
          </button>

          <div className="relative">
            <button
              type="button"
              aria-expanded={sensoryMenuOpen}
              aria-haspopup="true"
              aria-label="Sensory and accessibility preferences menu"
              onClick={onToggleSensoryMenu}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
              title="Sensory & Accessibility Preferences"
            >
              <Sliders className="w-4 h-4" aria-hidden="true" />
            </button>

            {sensoryMenuOpen && (
              <div
                role="dialog"
                aria-label="Sensory and accessibility preferences"
                className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-4 z-50 text-xs space-y-3"
              >
                <div className="font-bold text-slate-200 pb-2 border-b border-slate-800 flex items-center justify-between">
                  <span>Accessibility &amp; Sensory</span>
                  <button
                    type="button"
                    aria-label="Close preferences menu"
                    onClick={onCloseSensoryMenu}
                    className="text-slate-400 hover:text-slate-200 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none rounded p-0.5"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Enlarge Text Size</span>
                  <button
                    type="button"
                    aria-pressed={largeText}
                    onClick={onToggleLargeText}
                    className={`px-2 py-1 rounded font-semibold text-[11px] focus-visible:ring-2 focus-visible:ring-sky-400 outline-none ${
                      largeText
                        ? 'bg-sky-500 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {largeText ? '+10%' : 'Standard'}
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 leading-normal">
                  Optimized for non-linear pattern recognition, eye strain reduction, and high
                  contrast legibility.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
