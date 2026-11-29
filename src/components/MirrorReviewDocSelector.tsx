import React from 'react';
import { MirrorReviewDocument } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';

interface MirrorReviewDocSelectorProps {
  documents: MirrorReviewDocument[];
  activeDocId: MirrorReviewDocument['id'];
  onSelectDoc: (id: MirrorReviewDocument['id']) => void;
}

export const MirrorReviewDocSelector: React.FC<MirrorReviewDocSelectorProps> = ({
  documents,
  activeDocId,
  onSelectDoc
}) => {
  const finalCoverDocs = documents.filter((d) => d.documentGroup === 'final-cover-draft');
  const collaboratorDocs = documents.filter((d) => d.documentGroup === 'collaborator-review');
  const archiveDraftDocs = documents.filter((d) => d.documentGroup === 'draft-archive');

  const handleSelect = (id: MirrorReviewDocument['id']) => {
    onSelectDoc(id);
    trackAnalyticsEvent('mr_select_pdf_proof', { doc_id: id });
  };

  return (
    <div
      role="tablist"
      aria-label="Select final cover draft, Revision 1 review file, or earlier draft PDF"
      className="space-y-3"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Standalone Final Draft Cover Placement */}
        <div className="lg:col-span-5 p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/30 space-y-2">
          <div className="text-[11px] font-semibold text-amber-400">
            Final Cover Draft · Ready Layout
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {finalCoverDocs.map((doc) => {
              const isActive = doc.id === activeDocId;
              return (
                <button
                  key={doc.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelect(doc.id)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : 'bg-slate-950 text-amber-200 hover:bg-slate-800 border border-amber-500/35'
                  }`}
                >
                  {doc.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Revision 1 Files Sent to Kayla Glass & David Jones */}
        <div className="lg:col-span-7 p-3.5 rounded-xl bg-sky-500/5 border border-sky-500/25 space-y-2">
          <div className="text-[11px] font-semibold text-sky-400">
            Sent to Kayla Glass &amp; David Jones · Revision 1 Review
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {collaboratorDocs.map((doc) => {
              const isActive = doc.id === activeDocId;
              return (
                <button
                  key={doc.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelect(doc.id)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    isActive
                      ? 'bg-sky-500 text-slate-950 font-bold'
                      : 'bg-slate-950 text-slate-200 hover:bg-slate-800 border border-slate-700'
                  }`}
                >
                  {doc.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Earlier Drafts, Magazine Spread & Source Q&A */}
      <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
        <div className="text-[11px] font-semibold text-slate-400">
          Earlier Drafts, Magazine Spreads &amp; Source Questionnaire ({archiveDraftDocs.length})
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {archiveDraftDocs.map((doc) => {
            const isActive = doc.id === activeDocId;
            return (
              <button
                key={doc.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelect(doc.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  isActive
                    ? 'bg-slate-200 text-slate-950 font-bold'
                    : 'bg-slate-900 text-slate-300 hover:text-slate-100 border border-slate-800'
                }`}
              >
                {doc.title}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
