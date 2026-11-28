import React from 'react';
import { ArrowUp } from 'lucide-react';

interface BackToTopButtonProps {
  visible: boolean;
  onClick: () => void;
}

export const BackToTopButton: React.FC<BackToTopButtonProps> = ({ visible, onClick }) => {
  return (
    <button
      id="btn-back-to-top"
      type="button"
      onClick={onClick}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed bottom-5 right-5 sm:bottom-7 sm:right-8 z-40 min-h-[44px] px-4 py-2 rounded-xl bg-slate-900/95 hover:bg-sky-500 text-sky-300 hover:text-slate-950 border border-sky-500/40 shadow-2xl backdrop-blur-md text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 outline-none ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <ArrowUp className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Back to top</span>
    </button>
  );
};
