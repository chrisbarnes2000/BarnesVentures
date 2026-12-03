import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  Server,
  TrendingUp,
  Cpu,
  Layers,
  CheckCircle2
} from 'lucide-react';
import { CompetencyCategory } from '../types';
import { buildCompetencyRadarData } from '../utils/visualizations';
import { CompetenciesRadarViz } from './CompetenciesRadarViz';

interface CompetenciesMatrixProps {
  competencies: CompetencyCategory;
}

export const CompetenciesMatrix: React.FC<CompetenciesMatrixProps> = ({ competencies }) => {
  const [activeDomainIndex, setActiveDomainIndex] = useState<number | null>(null);
  const radarAxes = useMemo(() => buildCompetencyRadarData(competencies), [competencies]);

  const categories = [
    {
      title: 'Reliability & Production SRE',
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
      skills: competencies.reliability,
      badge: '99.98% Standard',
      tools: ['Prometheus', 'Grafana', 'Loki', 'Chaos Testing', 'MTTR Automation']
    },
    {
      title: 'DevOps & Cloud Infrastructure',
      icon: <Server className="w-5 h-5 text-sky-400" />,
      skills: competencies.devops,
      badge: 'IaC & Kubernetes',
      tools: ['Kubernetes', 'Docker', 'Terraform', 'Jenkins', 'GitHub Actions', 'AWS']
    },
    {
      title: 'FinTech & Financial Systems',
      icon: <TrendingUp className="w-5 h-5 text-amber-400" />,
      skills: competencies.fintech,
      badge: '$2.5M+/Day Flow',
      tools: ['FIX Protocol', 'Equity Derivatives', 'Pricing Engines', 'Python Validation']
    },
    {
      title: 'Distributed Architecture & UX',
      icon: <Cpu className="w-5 h-5 text-indigo-400" />,
      skills: competencies.architecture || [
        'Full-Stack TypeScript / Node.js Architectures',
        'Cloud Firestore Real-Time DB & Attribute-Based Security Rules',
        'Server-Side API Key Encapsulation & Reverse-Proxy Security',
        'Neurodivergent Accessibility (Dynamic Typography & Soft-Green Overlays)'
      ],
      badge: 'Full-Stack Security',
      tools: ['React', 'TypeScript', 'Node.js', 'Express', 'Firestore', 'Gemini API']
    }
  ];

  return (
    <section
      id="competencies-section"
      aria-labelledby="heading-competencies"
      className="relative overflow-hidden rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-[#0a1428] via-[#0d1730] to-[#081224] p-5 sm:p-7 shadow-xl"
    >
      {/* Technical Blueprint Radial Lattice Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 22%, rgba(56, 189, 248, 0.14), transparent 46%), radial-gradient(circle at 84% 78%, rgba(129, 140, 248, 0.14), transparent 48%), linear-gradient(to right, rgba(148, 163, 184, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.04) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 36px 36px, 36px 36px'
        }}
      />

      <div className="relative z-10 space-y-6">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400 shrink-0" aria-hidden="true" />
            <h2
              id="heading-competencies"
              className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight"
            >
              SRE &amp; Systems Architecture Competencies
            </h2>
          </div>
          <p className="text-sm text-slate-300 mt-1">
            Technical mastery honed across mission-critical financial desks and distributed
            production clusters.
          </p>
        </div>

        {/* Interactive D3 Radial Spider Calibration Matrix */}
        <CompetenciesRadarViz
          axes={radarAxes}
          activeDomainIndex={activeDomainIndex}
          onSelectDomain={setActiveDomainIndex}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((cat, idx) => {
            const isHighlighted = activeDomainIndex === idx;
            const isMuted = activeDomainIndex !== null && activeDomainIndex !== idx;
            return (
              <article
                key={cat.title}
                id={`competency-card-${idx}`}
                aria-labelledby={`competency-title-${idx}`}
                onMouseEnter={() => setActiveDomainIndex(idx)}
                onMouseLeave={() => setActiveDomainIndex(null)}
                className={`bg-[#0b152a]/80 backdrop-blur-md border rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 shadow-lg ${
                  isHighlighted
                    ? 'border-sky-400/70 ring-1 ring-sky-400/30'
                    : isMuted
                    ? 'border-slate-800/70 opacity-85'
                    : 'border-slate-700/70 hover:border-indigo-400/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                    <div className="flex items-center gap-2.5">
                      <span aria-hidden="true">{cat.icon}</span>
                      <h3 id={`competency-title-${idx}`} className="text-base font-bold text-slate-100">
                        {cat.title}
                      </h3>
                    </div>
                    <span
                      className="text-[11px] font-mono font-medium text-sky-300 tabular-nums whitespace-nowrap shrink-0"
                      aria-label={`Standard: ${cat.badge}`}
                    >
                      {cat.badge}
                    </span>
                  </div>

                  <ul
                    className="mt-4 space-y-2.5 text-xs sm:text-sm text-slate-300"
                    aria-label={`${cat.title} core capabilities`}
                  >
                    {cat.skills.map((skill, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-4 h-4 text-sky-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Clean Tabular Technology Row (Zero-Pill Discipline) */}
                <div
                  className="mt-5 pt-3 border-t border-slate-800/70 text-[11px] font-mono text-slate-400 leading-relaxed"
                  aria-label={`${cat.title} technology tools`}
                >
                  {cat.tools.join(' · ')}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
