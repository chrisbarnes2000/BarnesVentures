import React, { useState } from 'react';
import { FileText, ExternalLink, Download, Maximize2 } from 'lucide-react';
import { MirrorReviewDocument } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';

export type PdfFitMode = 'FitV' | 'Fit' | 'FitH';
export type PdfHeightPreset = 'compact' | 'tall' | 'expanded';

const PDF_FIT_OPTIONS: ReadonlyArray<{ id: PdfFitMode; label: string }> = [
  { id: 'FitV', label: 'Fit Height' },
  { id: 'Fit', label: 'Fit Page' },
  { id: 'FitH', label: 'Fit Width' }
];

const PDF_HEIGHT_CLASSES: Record<PdfHeightPreset, string> = {
  compact: 'h-[520px]',
  tall: 'h-[76vh] min-h-[680px]',
  expanded: 'h-[92vh] min-h-[860px]'
};

const PDF_HEIGHT_LABELS: ReadonlyArray<{ id: PdfHeightPreset; label: string }> = [
  { id: 'compact', label: '520px' },
  { id: 'tall', label: '76vh' },
  { id: 'expanded', label: '92vh' }
];

interface MirrorReviewPdfViewerProps {
  activeDoc: MirrorReviewDocument;
}

export const MirrorReviewPdfViewer: React.FC<MirrorReviewPdfViewerProps> = ({ activeDoc }) => {
  const [pdfFitMode, setPdfFitMode] = useState<PdfFitMode>('FitV');
  const [previewHeight, setPreviewHeight] = useState<PdfHeightPreset>('tall');

  return (
    <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
      <div className="p-4 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-sky-400">{activeDoc.stageTag}</div>
          <div className="text-sm font-bold text-slate-100 mt-0.5">{activeDoc.title}</div>
          <div className="text-xs text-slate-400">
            {activeDoc.subtitle} <span aria-hidden="true">·</span> {activeDoc.pageCountLabel}
          </div>
          <p className="text-xs text-slate-300 mt-1">{activeDoc.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="PDF zoom fit mode"
            className="inline-flex items-center rounded-lg border border-slate-800 bg-slate-900/90 p-0.5"
          >
            {PDF_FIT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={pdfFitMode === opt.id}
                onClick={() => setPdfFitMode(opt.id)}
                className={`min-h-[38px] px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  pdfFitMode === opt.id
                    ? 'bg-sky-500 text-slate-950 font-bold'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Preview window height"
            className="inline-flex items-center rounded-lg border border-slate-800 bg-slate-900/90 p-0.5"
          >
            <Maximize2 className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1 shrink-0" aria-hidden="true" />
            {PDF_HEIGHT_LABELS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={previewHeight === opt.id}
                onClick={() => setPreviewHeight(opt.id)}
                className={`min-h-[38px] px-2.5 py-1.5 rounded-md text-xs font-mono font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  previewHeight === opt.id
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <a
            href={activeDoc.pdfPath}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackAnalyticsEvent('mr_open_pdf', { doc_id: activeDoc.id })}
            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <FileText className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>Open PDF</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>

          <a
            href={activeDoc.pdfPath}
            download
            onClick={() => trackAnalyticsEvent('mr_download_pdf', { doc_id: activeDoc.id })}
            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span>Download</span>
          </a>
        </div>
      </div>

      <iframe
        key={`${activeDoc.id}-${pdfFitMode}`}
        title={`${activeDoc.title} PDF Preview`}
        src={`${activeDoc.pdfPath}#page=1&view=${pdfFitMode}`}
        className={`w-full ${PDF_HEIGHT_CLASSES[previewHeight]} min-h-[420px] max-h-[1200px] resize-y bg-slate-950`}
      />
    </div>
  );
};
