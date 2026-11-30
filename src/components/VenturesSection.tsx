import React, { useState } from 'react';
import {
  Rocket,
  ExternalLink,
  CheckCircle2,
  User,
  ArrowRight,
  GitBranch
} from 'lucide-react';
import { FoundingVenture, VentureBranch } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';

interface VenturesSectionProps {
  ventures: FoundingVenture[];
  onNavigate: (path: string) => void;
}

type BranchFilter = 'all' | VentureBranch;

interface BranchTab {
  id: BranchFilter;
  label: string;
  count: number;
}

const MAX_CARD_CONTRIBUTIONS = 3;

export const VenturesSection: React.FC<VenturesSectionProps> = ({
  ventures,
  onNavigate
}) => {
  const [activeBranch, setActiveBranch] = useState<BranchFilter>('all');

  const countByBranch = (branch: VentureBranch): number => {
    let total = 0;
    for (let i = 0; i < ventures.length && i < 20; i++) {
      if (ventures[i].branch === branch) total += 1;
    }
    return total;
  };

  const tabs: BranchTab[] = [
    { id: 'all', label: 'All Branches', count: ventures.length },
    {
      id: 'neurodiverse-support',
      label: 'NeuroDiverse Support',
      count: countByBranch('neurodiverse-support')
    },
    {
      id: 'family-ventures',
      label: 'Family Ventures',
      count: countByBranch('family-ventures')
    },
    {
      id: 'legal-educational',
      label: 'Legal / Educational',
      count: countByBranch('legal-educational')
    }
  ];

  const filteredVentures = ventures.filter((v) => {
    if (activeBranch === 'all') return true;
    return v.branch === activeBranch;
  });

  const getBranchAccentClass = (branch: VentureBranch): string => {
    switch (branch) {
      case 'neurodiverse-support':
        return 'text-sky-400';
      case 'family-ventures':
        return 'text-emerald-400';
      case 'legal-educational':
        return 'text-amber-400';
      default:
        return 'text-slate-400';
    }
  };

  return (
    <section id="ventures-section" aria-labelledby="heading-ventures" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <Rocket className="w-5 h-5 text-sky-400 shrink-0" aria-hidden="true" />
            <h2
              id="heading-ventures"
              className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight"
            >
              Barnes Ventures · Founder Portfolio
            </h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Founded under the Barnes Ventures portfolio umbrella (2025–Present) across three
            functional branches—NeuroDiverse Support, Family Ventures, and Legal / Educational—out
            of Bonney Lake, Washington (working title pending Pierce County registration). All six
            platforms are publicly hosted in pre-client, pre-revenue beta or pre-commercial
            open-source edition.
          </p>
        </div>

      </div>

      {/* Three-Branch Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter Barnes Ventures by branch"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none"
      >
        {tabs.map((tab) => {
          const isSelected = activeBranch === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-branch-${tab.id}`}
              aria-selected={isSelected}
              onClick={() => {
                setActiveBranch(tab.id);
                trackAnalyticsEvent('venture_branch_filtered', { branch: tab.id });
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 outline-none ${
                isSelected
                  ? 'bg-sky-500 text-slate-950 font-bold shadow'
                  : 'bg-slate-900 text-slate-300 hover:text-slate-100 border border-slate-800'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* Grid of Ventures */}
      <div
        role="tabpanel"
        id="panel-ventures-list"
        aria-label="Barnes Ventures portfolio grid"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {filteredVentures.map((venture, idx) => {
          const slugId = venture.slug.toLowerCase().replace(/[^a-z0-9]/g, '-');
          const visibleContributions = venture.key_architectural_contributions.slice(
            0,
            MAX_CARD_CONTRIBUTIONS
          );

          return (
            <article
              key={venture.slug || idx}
              id={`venture-card-${slugId}`}
              aria-labelledby={`venture-title-${slugId}`}
              className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700 transition-colors duration-200 group"
            >
              <div className="space-y-4">
                {/* Unboxed Metadata Header (Zero-Pill Discipline) */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <span className={`font-semibold ${getBranchAccentClass(venture.branch)}`}>
                      {venture.branchLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{venture.stage}</span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3
                        id={`venture-title-${slugId}`}
                        className="text-lg font-bold text-slate-100 group-hover:text-sky-300 transition-colors"
                      >
                        {venture.project}
                      </h3>
                      <div className="text-xs font-medium text-slate-400 mt-0.5">
                        {venture.role}
                        {venture.dates ? ` · ${venture.dates}` : ''}
                      </div>
                    </div>
                  </div>

                  {venture.client && (
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-0.5">
                      <User className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>Built with / for {venture.client}</span>
                    </div>
                  )}

                  {venture.attribution && (
                    <div className="text-[11px] text-amber-300/90 flex items-start gap-1.5 pt-0.5">
                      <GitBranch className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{venture.attribution}</span>
                    </div>
                  )}
                </div>

                {/* Tagline & Core Systems Lesson */}
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {venture.tagline}
                </p>

                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-300 leading-relaxed">
                  <span className="font-semibold text-slate-200 block mb-1">
                    Systems-Thinking Posture:
                  </span>
                  {venture.systemsLesson}
                </div>

                {/* Key Architectural Highlights */}
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-slate-400 block">
                    Key Architectural Invariants
                  </span>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {visibleContributions.map((item, i) => {
                      const featureText = typeof item === 'string' ? item : item.feature;
                      const descText = typeof item === 'string' ? '' : item.description;
                      return (
                        <li
                          key={featureText || i}
                          className="flex flex-col gap-0.5 bg-slate-950/40 p-2 rounded-lg border border-slate-800/60"
                        >
                          <div className="flex items-center gap-1.5 font-medium text-slate-200">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-sky-400 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{featureText}</span>
                          </div>
                          {descText && (
                            <span className="text-[11px] text-slate-400 pl-5 leading-snug">
                              {descText}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Action Footer: Dedicated Route + External Live Product Link */}
              <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-3">
                <div className="text-[11px] font-mono text-slate-400 truncate">
                  {[
                    ...venture.technologies.frontend.slice(0, 2),
                    ...venture.technologies.backend.slice(0, 1),
                    ...venture.technologies.database.slice(0, 1)
                  ].join(' · ')}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id={`btn-venture-detail-${slugId}`}
                    type="button"
                    onClick={() => {
                      trackAnalyticsEvent('venture_detail_click', {
                        venture: venture.slug,
                        branch: venture.branch,
                        placement: 'ventures_grid'
                      });
                      onNavigate(venture.routePath);
                    }}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
                  >
                    <span>Dedicated Page</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <a
                    id={`link-venture-live-${slugId}`}
                    href={venture.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackAnalyticsEvent('venture_external_click', { venture: venture.slug })}
                    className="flex-1 px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
                  >
                    <span>Live App</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>

                {venture.secondaryUrl && (
                  <a
                    href={venture.secondaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackAnalyticsEvent('venture_external_click', {
                        venture: venture.slug,
                        placement: 'secondary_link'
                      })
                    }
                    className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-950/70 hover:bg-slate-800 text-amber-300 border border-slate-800 text-[11px] font-medium transition-colors flex items-center justify-center gap-1.5 focus-visible:ring-2 focus-visible:ring-amber-400 outline-none"
                  >
                    <span>{venture.secondaryLabel || venture.secondaryUrl}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}

                {venture.originLineage && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-0.5">
                    <a
                      href="https://unverifiableonline.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackAnalyticsEvent('oden_ecosystem_click', {
                          target_label: 'Unverifiable Online',
                          placement: 'ventures_grid'
                        })
                      }
                      className="text-amber-300/90 hover:text-amber-200 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-amber-400 rounded outline-none"
                    >
                      Unverifiable Online
                    </a>
                    <span aria-hidden="true">·</span>
                    <a
                      href="https://oden-ai.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackAnalyticsEvent('oden_ecosystem_click', {
                          target_label: 'ODEN-AI (Separate)',
                          placement: 'ventures_grid'
                        })
                      }
                      className="text-amber-300/90 hover:text-amber-200 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-amber-400 rounded outline-none"
                    >
                      ODEN-AI (Separate)
                    </a>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
