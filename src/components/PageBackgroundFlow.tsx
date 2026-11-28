import React from 'react';

const FLOW_MARKER_TOP_CLASSES = [
  'top-[12%]',
  'top-[24%]',
  'top-[37%]',
  'top-[50%]',
  'top-[63%]',
  'top-[76%]',
  'top-[88%]'
] as const;

export const PageBackgroundFlow: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Subtle architectural grid & vertical downward channel */}
      <div className="portfolio-blueprint-grid absolute inset-0" />
      <div className="portfolio-downward-channel absolute inset-0" />

      {/* Staggered downward atmospheric pools guiding eye progression */}
      <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[920px] h-[520px] rounded-full bg-sky-500/[0.12] blur-[120px]" />
      <div className="absolute top-[22%] -left-40 w-[540px] h-[540px] rounded-full bg-sky-500/[0.065] blur-[130px]" />
      <div className="absolute top-[46%] -right-40 w-[560px] h-[560px] rounded-full bg-emerald-500/[0.06] blur-[130px]" />
      <div className="absolute top-[72%] left-1/3 w-[640px] h-[480px] rounded-full bg-sky-500/[0.065] blur-[130px]" />
      <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[840px] h-[420px] rounded-full bg-emerald-500/[0.065] blur-[120px]" />

      {/* Side architectural guide rails */}
      <div className="hidden xl:block absolute inset-y-0 left-[max(2rem,calc(50%-42rem))] w-px portfolio-side-rail" />
      <div className="hidden xl:block absolute inset-y-0 right-[max(2rem,calc(50%-42rem))] w-px portfolio-side-rail" />

      {/* Central downward flow spine visible in section gaps */}
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px portfolio-center-spine">
        <div className="portfolio-flow-streak w-[3px] -ml-[1px] h-48 rounded-full" />
      </div>

      {/* Directional downward chevron cues spaced down the central spine */}
      {FLOW_MARKER_TOP_CLASSES.map((topClass) => (
        <div
          key={topClass}
          className={`absolute left-1/2 -translate-x-1/2 ${topClass} flex flex-col items-center opacity-50`}
        >
          <svg
            width="20"
            height="12"
            viewBox="0 0 20 12"
            fill="none"
            className="text-sky-400/75"
          >
            <path
              d="M2 2L10 9.5L18 2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ))}
    </div>
  );
};
