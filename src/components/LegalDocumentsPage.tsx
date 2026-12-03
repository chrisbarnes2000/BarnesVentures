import React from 'react';
import { ArrowLeft, FileText, Lock, ShieldCheck } from 'lucide-react';
import { STATIC_CONFIG } from '../config';
import {
  CANONICAL_ECOSYSTEM_BACKLINKS,
  PRIVACY_COMPLIANCE_MATRIX,
  PRIVACY_DOCUMENT,
  TERMS_DOCUMENT
} from '../data/legalData';
import type { ConsentPreferences } from '../utils/consent';
import { LegalPrivacyControls } from './LegalPrivacyControls';

interface LegalDocumentsPageProps {
  mode: 'privacy-policy' | 'terms-of-service';
  consentPreferences: ConsentPreferences | null;
  onNavigate: (path: string) => void;
  onOpenPrivacyPreferences: () => void;
}

export const LegalDocumentsPage: React.FC<LegalDocumentsPageProps> = ({
  mode,
  consentPreferences,
  onNavigate,
  onOpenPrivacyPreferences
}) => {
  const docSpec = mode === 'privacy-policy' ? PRIVACY_DOCUMENT : TERMS_DOCUMENT;
  const isPrivacy = mode === 'privacy-policy';

  const scrollToChapter = (chapterId: string) => {
    const el = document.getElementById(`legal-chapter-${chapterId}`);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.pageYOffset - 88;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <article
      id={`legal-page-${docSpec.id}`}
      aria-labelledby="legal-document-title"
      className="space-y-8"
    >
      {/* Top Breadcrumb & Document Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <nav aria-label="Legal navigation" className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-semibold focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-slate-200 font-semibold">{docSpec.title}</span>
          <span aria-hidden="true">·</span>
          <code className="font-mono text-sky-300">{docSpec.canonicalPath}</code>
        </nav>

        <div className="flex flex-wrap items-center gap-2" role="navigation" aria-label="Switch legal document">
          <button
            id="btn-switch-privacy-policy"
            type="button"
            onClick={() => onNavigate(STATIC_CONFIG.LEGAL.PRIVACY_PATH)}
            aria-current={isPrivacy ? 'page' : undefined}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 outline-none ${
              isPrivacy
                ? 'bg-sky-500/20 border-sky-500/50 text-sky-300'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-slate-100'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Privacy Policy</span>
          </button>
          <button
            id="btn-switch-terms-service"
            type="button"
            onClick={() => onNavigate(STATIC_CONFIG.LEGAL.TERMS_PATH)}
            aria-current={!isPrivacy ? 'page' : undefined}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 outline-none ${
              !isPrivacy
                ? 'bg-sky-500/20 border-sky-500/50 text-sky-300'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-slate-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Terms of Service</span>
          </button>
        </div>
      </div>

      {/* Editorial Asymmetric Split */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
        <aside className="lg:sticky lg:top-24 rounded-2xl border border-slate-800 bg-[#0b1528] p-5 space-y-5">
          <div className="space-y-2 border-b border-slate-800/80 pb-4 text-xs">
            <div className="font-mono font-semibold text-sky-400">
              Governance Metadata
            </div>
            <dl className="space-y-1.5 text-slate-300">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">Effective</dt>
                <dd className="font-mono tabular-nums text-slate-200">{docSpec.effectiveDate}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">Version</dt>
                <dd className="font-mono tabular-nums text-slate-200">v{STATIC_CONFIG.APP_VERSION}</dd>
              </div>
              <div className="pt-1">
                <dt className="text-slate-400">Covered Scope</dt>
                <dd className="text-slate-200 font-medium mt-0.5">{docSpec.scopeSummary}</dd>
              </div>
            </dl>
          </div>

          <nav aria-label="Document chapters" className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 pb-1">
              Chapters ({docSpec.chapters.length})
            </div>
            {docSpec.chapters.slice(0, STATIC_CONFIG.LEGAL.MAX_LEGAL_CHAPTERS).map((chapter) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => scrollToChapter(chapter.id)}
                className="w-full min-h-[44px] text-left px-2.5 py-2 rounded-lg text-xs text-slate-300 hover:text-sky-300 hover:bg-slate-900/80 transition-colors flex items-baseline gap-2 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
              >
                <span className="font-mono text-sky-400 tabular-nums shrink-0">{chapter.number}.</span>
                <span>{chapter.title}</span>
              </button>
            ))}
            {isPrivacy && (
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('gdpr-privacy-controls');
                  if (el) {
                    const y = el.getBoundingClientRect().top + window.pageYOffset - 88;
                    window.scrollTo({ top: y, behavior: 'smooth' });
                  }
                }}
                className="w-full min-h-[44px] text-left px-2.5 py-2 rounded-lg text-xs font-semibold text-emerald-300 hover:bg-slate-900/80 transition-colors flex items-baseline gap-2 focus-visible:ring-2 focus-visible:ring-emerald-400 outline-none"
              >
                <span className="font-mono tabular-nums shrink-0">08.</span>
                <span>GDPR Self-Service Controls</span>
              </button>
            )}
          </nav>
        </aside>

        <div className="space-y-8 max-w-3xl">
          <header className="rounded-2xl border border-slate-800 bg-[#0b1528] p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-sky-400 font-semibold">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>BarnesVentures.site Compliance</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>Google OAuth, GDPR &amp; SOC 2 Aligned</span>
            </div>

            <h1
              id="legal-document-title"
              className="text-3xl sm:text-4xl font-bold text-slate-100 tracking-tight"
            >
              {docSpec.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {docSpec.subtitle}
            </p>
          </header>

          {isPrivacy && (
            <section
              aria-labelledby="compliance-matrix-heading"
              className="rounded-2xl border border-slate-800 bg-[#0b1528] p-6 space-y-4 overflow-x-auto"
            >
              <h2 id="compliance-matrix-heading" className="text-base font-bold text-slate-100">
                Data Surface, GDPR Basis &amp; SOC 2 Control Matrix
              </h2>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono">
                    <th className="py-2.5 pr-3 font-semibold">Surface</th>
                    <th className="py-2.5 pr-3 font-semibold">GDPR Basis</th>
                    <th className="py-2.5 pr-3 font-semibold">SOC 2 Security Control</th>
                    <th className="py-2.5 font-semibold">Retention / Erasure</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300">
                  {PRIVACY_COMPLIANCE_MATRIX.map((row) => (
                    <tr key={row.surface}>
                      <td className="py-3 pr-3 font-semibold text-slate-100 align-top">{row.surface}</td>
                      <td className="py-3 pr-3 align-top">{row.lawfulBasis}</td>
                      <td className="py-3 pr-3 align-top">{row.soc2Control}</td>
                      <td className="py-3 align-top tabular-nums">{row.retention}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          <div className="rounded-2xl border border-slate-800 bg-[#0b1528] p-6 sm:p-8 space-y-8">
            {docSpec.chapters.slice(0, STATIC_CONFIG.LEGAL.MAX_LEGAL_CHAPTERS).map((chapter, index) => (
              <section
                key={chapter.id}
                id={`legal-chapter-${chapter.id}`}
                aria-labelledby={`heading-${chapter.id}`}
                className={index > 0 ? 'pt-7 border-t border-slate-800/80 space-y-3' : 'space-y-3'}
              >
                <div className="text-xs font-mono font-semibold text-sky-400 tabular-nums">
                  {chapter.number} · {chapter.summary}
                </div>
                <h2 id={`heading-${chapter.id}`} className="text-xl font-bold text-slate-100">
                  {chapter.number}. {chapter.title}
                </h2>
                {chapter.paragraphs.map((paragraph, pIdx) => (
                  <p key={`${chapter.id}-p-${pIdx}`} className="text-sm text-slate-300 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
                {chapter.bullets && chapter.bullets.length > 0 && (
                  <ul className="space-y-2 pt-1 text-sm text-slate-300 list-disc pl-5">
                    {chapter.bullets.map((bullet, bIdx) => (
                      <li key={`${chapter.id}-b-${bIdx}`} className="leading-relaxed">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {isPrivacy && (
            <LegalPrivacyControls
              consentPreferences={consentPreferences}
              onOpenPrivacyPreferences={onOpenPrivacyPreferences}
            />
          )}

          <section
            aria-labelledby="ecosystem-backlinks-heading"
            className="rounded-2xl border border-slate-800 bg-[#0b1528] p-6 space-y-3"
          >
            <h2 id="ecosystem-backlinks-heading" className="text-base font-bold text-slate-100">
              Public Ecosystem Governance Links (BarnesVentures GoldenSource)
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              All participating Barnes Ventures platforms (RapportVerse, Ascend ATS, Mentra Collective,
              MiniBarnMaster, LifeCreatesArt, ODEN Nexus, and upcoming ventures) maintain public
              readable links pointing back to these canonical BarnesVentures pages:
            </p>
            <ul className="divide-y divide-slate-800/80 text-xs">
              {CANONICAL_ECOSYSTEM_BACKLINKS.map((linkItem) => (
                <li
                  key={linkItem.id}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                >
                  <div>
                    <a
                      href={linkItem.path}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(linkItem.path);
                      }}
                      className="font-semibold text-sky-400 hover:text-sky-300 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
                    >
                      {linkItem.label}
                    </a>
                    <div className="text-slate-400">{linkItem.purpose}</div>
                  </div>
                  <code className="font-mono text-[11px] text-emerald-300 shrink-0">
                    {linkItem.canonicalUrl}
                  </code>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </article>
  );
};
