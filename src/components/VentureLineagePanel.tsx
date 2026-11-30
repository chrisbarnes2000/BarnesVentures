import React from 'react';
import { GitBranch, ExternalLink, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { VentureOriginLineage } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';

interface VentureLineagePanelProps {
  lineage: VentureOriginLineage;
}

export const VentureLineagePanel: React.FC<VentureLineagePanelProps> = ({ lineage }) => {
  return (
    <section
      id="venture-origin-lineage"
      aria-labelledby="heading-origin-lineage"
      className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-2 max-w-4xl">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
          <GitBranch className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Authorship, Methodology Boundaries &amp; Derivative Lineage</span>
        </div>
        <h2 id="heading-origin-lineage" className="text-xl sm:text-2xl font-bold text-slate-100">
          03. Original ODEN Foundation vs. ODEN Nexus Enhancements
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {lineage.creatorCredit}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Original ODEN Foundation (Kayla Glass / RedLotus) */}
        <div className="p-5 rounded-xl bg-slate-950/75 border border-amber-500/25 space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-mono font-semibold text-amber-400">
              {lineage.originsTimeline}
            </div>
            <h3 className="text-base font-bold text-slate-100">{lineage.foundationTitle}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{lineage.foundationSummary}</p>
          </div>

          <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
            {lineage.foundationCapabilities.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Independent Engineering Enhancements — ODEN Nexus */}
        <div className="p-5 rounded-xl bg-slate-950/75 border border-sky-500/25 space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-mono font-semibold text-sky-400">
              {lineage.derivativeTimeline}
            </div>
            <h3 className="text-base font-bold text-slate-100">{lineage.derivativeTitle}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Independent structural integrity, judicial mapping, client-side encryption, and
              neurodivergent accessibility wrapper built atop the original ODEN foundation.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
            {lineage.derivativeEnhancements.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Commercial & IP Boundary Notice */}
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
        <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p>{lineage.governanceNote}</p>
      </div>

      {/* Explore Both Ecosystems */}
      <div className="pt-2 space-y-3">
        <h3 className="text-sm font-bold text-slate-200">Explore Original ODEN &amp; Research Ecosystem</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {lineage.ecosystemLinks.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackAnalyticsEvent('oden_ecosystem_click', {
                  target_label: link.label,
                  placement: 'lineage_panel'
                })
              }
              className="min-h-[44px] p-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 transition-colors flex flex-col justify-between gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-amber-300">
                <span>{link.label}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">{link.description}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
