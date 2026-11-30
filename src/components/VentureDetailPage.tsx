import React from 'react';
import {
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  ShieldCheck,
  BookOpen,
  Layers,
  GitBranch,
  User,
  ArrowRight
} from 'lucide-react';
import { FoundingVenture } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';
import { VentureLineagePanel } from './VentureLineagePanel';

interface VentureDetailPageProps {
  venture: FoundingVenture;
  allVentures: FoundingVenture[];
  onNavigate: (path: string) => void;
}

export const VentureDetailPage: React.FC<VentureDetailPageProps> = ({
  venture,
  allVentures,
  onNavigate
}) => {
  const siblingVentures = allVentures.filter((v) => v.slug !== venture.slug);

  const techGroups = [
    { label: 'Frontend & UI', items: venture.technologies.frontend },
    { label: 'Backend & Governance', items: venture.technologies.backend },
    { label: 'Data & Persistence', items: venture.technologies.database },
    ...(venture.technologies.intelligence_engine
      ? [{ label: 'Intelligence & Models', items: venture.technologies.intelligence_engine }]
      : []),
    ...(venture.technologies.media_processing
      ? [{ label: 'Media Processing', items: venture.technologies.media_processing }]
      : [])
  ];

  return (
    <article
      id={`venture-page-${venture.slug.toLowerCase()}`}
      aria-labelledby="venture-page-title"
      className="space-y-8"
    >
      {/* Breadcrumb & Top Navigation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <nav aria-label="Venture breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-semibold focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </button>
          <span aria-hidden="true">/</span>
          <span>Barnes Ventures</span>
          <span aria-hidden="true">/</span>
          <span>{venture.branchLabel}</span>
          <span aria-hidden="true">/</span>
          <span className="text-slate-200 font-semibold">{venture.project}</span>
        </nav>

        <button
          type="button"
          onClick={() => {
            trackAnalyticsEvent('venture_to_mr_click', { venture: venture.slug });
            onNavigate('/mirror-review');
          }}
          className="text-xs font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-amber-400 rounded outline-none"
        >
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Featured in Mirror Review 2026</span>
        </button>
      </div>

      {/* Hero Monograph Card */}
      <header className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
              <span className="text-sky-400 font-semibold">{venture.branchLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{venture.pillar}</span>
              <span aria-hidden="true">·</span>
              <span>{venture.stage}</span>
              {venture.dates && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{venture.dates}</span>
                </>
              )}
            </div>

            <h1
              id="venture-page-title"
              className="text-3xl sm:text-4xl font-bold text-slate-100 tracking-tight text-balance"
            >
              {venture.project}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {venture.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
              <span>
                Role: <strong className="text-slate-200">{venture.role}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Route: <code className="font-mono text-sky-300">{venture.routePath}</code>
              </span>
            </div>

            {venture.client && (
              <div className="text-xs text-slate-300 flex items-center gap-2 pt-1">
                <User className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Collaborator / Beneficiary: {venture.client}</span>
              </div>
            )}

            {venture.attribution && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 flex items-start gap-2">
                <GitBranch className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{venture.attribution}</span>
              </div>
            )}
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col gap-2.5 shrink-0 min-w-[220px]">
            <a
              href={venture.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackAnalyticsEvent('venture_external_click', {
                  venture: venture.slug,
                  placement: 'venture_hero'
                })
              }
              className="px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-colors flex items-center justify-center gap-2 shadow-md whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
            >
              <span>Launch {venture.project}</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>

            {venture.secondaryUrl && (
              <a
                href={venture.secondaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent('venture_external_click', {
                    venture: venture.slug,
                    placement: 'venture_hero_secondary'
                  })
                }
                className="px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-300 border border-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-amber-400 outline-none"
              >
                <span>{venture.secondaryLabel || venture.secondaryUrl}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}

          </div>
        </div>
      </header>

      {/* Narrative & Architecture Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Problem, SRE Role & Systems Lesson */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-100">
              01. Problem Space &amp; Platform Architecture
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{venture.problemSummary}</p>
            <div className="pt-3 border-t border-slate-800/80 space-y-2">
              <h3 className="text-sm font-bold text-sky-400">
                Christopher Barnes&apos;s DevOps &amp; Systems Role
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">{venture.devopsRoleSummary}</p>
            </div>
            <div className="pt-3 border-t border-slate-800/80 space-y-2">
              <h3 className="text-sm font-bold text-emerald-400">
                Core Resilience &amp; Systems Lesson
              </h3>
              <p className="text-sm text-slate-200 leading-relaxed">{venture.systemsLesson}</p>
            </div>
          </section>

          <section className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-100">
              02. Key Architectural Contributions
            </h2>
            <ul className="space-y-3">
              {venture.key_architectural_contributions.map((item, idx) => {
                const feature = typeof item === 'string' ? item : item.feature;
                const description = typeof item === 'string' ? '' : item.description;
                return (
                  <li
                    key={feature || idx}
                    className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                      <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
                      <span>{feature}</span>
                    </div>
                    {description && (
                      <p className="text-xs sm:text-sm text-slate-300 pl-6 leading-relaxed">
                        {description}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {/* Right Column: Mission, Safety Compliance & Full Tech Stack */}
        <aside className="lg:col-span-5 space-y-6">
          <section className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
              <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <h2>Mission &amp; Governance Invariants</h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{venture.mission}</p>

            {venture.architecture_compliance && (
              <div className="pt-3 border-t border-slate-800/80 space-y-3 text-xs">
                <div>
                  <span className="font-semibold text-slate-200 block mb-0.5">
                    Module Separation
                  </span>
                  <p className="text-slate-400 leading-relaxed">
                    {venture.architecture_compliance.module_separation}
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-slate-200 block mb-0.5">
                    State &amp; Security Persistence
                  </span>
                  <p className="text-slate-400 leading-relaxed">
                    {venture.architecture_compliance.state_persistence}
                  </p>
                </div>
              </div>
            )}
          </section>

          <section className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
              <Layers className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <h2>Technology Stack</h2>
            </div>
            <div className="space-y-3">
              {techGroups.map((group) => (
                <div
                  key={group.label}
                  className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1"
                >
                  <div className="text-[11px] font-semibold text-slate-400">{group.label}</div>
                  <div className="text-xs font-mono text-slate-200 leading-relaxed">
                    {group.items.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {/* Dedicated Origin & Derivative Attribution Comparison (when present) */}
      {venture.originLineage && <VentureLineagePanel lineage={venture.originLineage} />}

      {/* Sibling Ventures Switcher */}
      <section
        aria-labelledby="heading-other-ventures"
        className="pt-4 border-t border-slate-800 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="heading-other-ventures" className="text-base font-bold text-slate-100">
            Explore Other Barnes Ventures
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="text-xs font-semibold text-sky-400 hover:text-sky-300 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            View All on Portfolio
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {siblingVentures.map((sibling) => (
            <button
              key={sibling.slug}
              type="button"
              onClick={() => {
                trackAnalyticsEvent('venture_sibling_click', {
                  from_venture: venture.slug,
                  to_venture: sibling.slug
                });
                onNavigate(sibling.routePath);
              }}
              className="p-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-left transition-colors flex flex-col justify-between gap-2 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              <div>
                <div className="text-[11px] text-slate-400">{sibling.branchLabel}</div>
                <div className="text-sm font-bold text-slate-100 mt-0.5">{sibling.project}</div>
              </div>
              <div className="text-[11px] text-sky-400 inline-flex items-center gap-1 font-semibold">
                <span>Open Page</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </article>
  );
};
