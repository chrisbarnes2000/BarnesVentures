import React, { useState } from 'react';
import { Copy, Check, Download, FileText } from 'lucide-react';
import { mirrorReviewTextOutputs } from '../data/mirrorReviewTexts';
import { trackAnalyticsEvent } from '../utils/analytics';

export const MirrorReviewTextArchive: React.FC = () => {
  const [selectedTextId, setSelectedTextId] = useState<string>(mirrorReviewTextOutputs[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeText =
    mirrorReviewTextOutputs.find((item) => item.id === selectedTextId) ||
    mirrorReviewTextOutputs[0];

  const handleCopyText = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(activeText.content);
        setCopiedId(activeText.id);
        trackAnalyticsEvent('mr_copy_text_draft', { doc_id: activeText.id });
        window.setTimeout(() => setCopiedId((prev) => (prev === activeText.id ? null : prev)), 2500);
      }
    } catch (error) {
      console.error('Clipboard copy unavailable:', error);
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([`${activeText.title}\n\n${activeText.content}`], {
      type: 'text/plain;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeText.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    trackAnalyticsEvent('mr_download_text_draft', { doc_id: activeText.id });
  };

  const isCopied = copiedId === activeText.id;

  return (
    <section
      id="mr-text-only-archive"
      aria-labelledby="heading-mr-text-archive"
      className="bento-card bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Plain-Text &amp; Low-Stimulation Edition</span>
          </div>
          <h2 id="heading-mr-text-archive" className="text-xl sm:text-2xl font-bold text-slate-100">
            04. Text-Only Drafts &amp; Final Output Copy
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Clean, layout-free plain text of the editorial drafts, Q&amp;A source responses, and
            reviewed output for screen readers, coaching, or offline reference.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="btn-copy-mr-text"
            type="button"
            onClick={() => void handleCopyText()}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {isCopied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            )}
            <span>{isCopied ? 'Copied Text' : 'Copy Text'}</span>
          </button>

          <button
            id="btn-download-mr-txt"
            type="button"
            onClick={handleDownloadTxt}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download .txt</span>
          </button>
        </div>
      </div>

      {/* Text Document Selector */}
      <div
        role="tablist"
        aria-label="Select text-only editorial draft or final copy"
        className="flex flex-wrap items-center gap-2"
      >
        {mirrorReviewTextOutputs.map((item) => {
          const isActive = item.id === activeText.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setSelectedTextId(item.id);
                trackAnalyticsEvent('mr_select_text_draft', { doc_id: item.id });
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isActive
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-950 text-slate-300 hover:text-slate-100 border border-slate-800'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="sr-only">
        {isCopied ? `${activeText.title} copied to clipboard.` : ''}
      </div>

      {/* Plain-Text Reading Surface */}
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-100">{activeText.title}</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {activeText.stageLabel} <span aria-hidden="true">·</span> {activeText.wordCountNote}
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">{activeText.filename}</span>
        </div>

        <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-200 leading-relaxed max-h-[480px] overflow-y-auto pr-2">
          {activeText.content}
        </pre>
      </div>
    </section>
  );
};
