import React, { useMemo } from 'react';
import { lineRadial, scaleLinear, curveLinearClosed } from 'd3';
import { CompetencyAxisDatum } from '../utils/visualizations';
import { prefersReducedMotion } from '../utils/scroll';

interface CompetenciesRadarVizProps {
  axes: CompetencyAxisDatum[];
  activeDomainIndex: number | null;
  onSelectDomain: (index: number | null) => void;
}

const CHART_SIZE = 280;
const CENTER = CHART_SIZE / 2;
const MAX_RADIUS = 92;
const GRID_LEVELS = [0.35, 0.65, 1.0];

export const CompetenciesRadarViz: React.FC<CompetenciesRadarVizProps> = ({
  axes,
  activeDomainIndex,
  onSelectDomain
}) => {
  const reducedMotion = prefersReducedMotion();
  const radiusScale = useMemo(
    () => scaleLinear().domain([0, 1]).range([0, MAX_RADIUS]),
    []
  );

  const angleSlice = axes.length > 0 ? (Math.PI * 2) / axes.length : Math.PI / 2;

  const radarPath = useMemo(() => {
    if (axes.length === 0) return '';
    const generator = lineRadial<CompetencyAxisDatum>()
      .radius((d) => radiusScale(d.normalizedDepth))
      .angle((_, i) => i * angleSlice)
      .curve(curveLinearClosed);
    return generator(axes) || '';
  }, [axes, angleSlice, radiusScale]);

  const activeDatum =
    activeDomainIndex !== null && axes[activeDomainIndex] ? axes[activeDomainIndex] : axes[0];

  const getVertexCoords = (index: number, normalizedValue: number) => {
    const angle = index * angleSlice - Math.PI / 2;
    const r = radiusScale(normalizedValue);
    return {
      x: CENTER + Math.cos(angle) * r,
      y: CENTER + Math.sin(angle) * r
    };
  };

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-5 rounded-xl bg-[#071020]/75 border border-slate-700/70 backdrop-blur-md items-center"
      aria-label="Interactive competency topology radar visualization"
    >
      {/* D3 Radial SVG Calibration Matrix */}
      <div className="lg:col-span-5 flex flex-col items-center justify-center">
        <svg
          width={CHART_SIZE}
          height={CHART_SIZE}
          viewBox={`0 0 ${CHART_SIZE} ${CHART_SIZE}`}
          role="img"
          aria-label="D3 radial chart comparing capability and tool depth across four SRE domains"
          className="max-w-full h-auto overflow-visible"
        >
          <defs>
            <radialGradient id="radar-area-glow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="rgba(56, 189, 248, 0.34)" />
              <stop offset="100%" stopColor="rgba(16, 185, 129, 0.14)" />
            </radialGradient>
          </defs>

          <g transform={`translate(${CENTER}, ${CENTER})`}>
            {/* Concentric Polygonal Calibration Rings */}
            {GRID_LEVELS.map((level) => {
              const points = axes
                .map((_, i) => {
                  const angle = i * angleSlice - Math.PI / 2;
                  const r = radiusScale(level);
                  return `${(Math.cos(angle) * r).toFixed(1)},${(Math.sin(angle) * r).toFixed(1)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={level}
                  points={points}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.2)"
                  strokeWidth={level === 1 ? 1.25 : 0.9}
                  strokeDasharray={level < 1 ? '3 4' : undefined}
                />
              );
            })}

            {/* Axis Spokes */}
            {axes.map((axis, i) => {
              const end = getVertexCoords(i, 1.04);
              const isSelected = activeDomainIndex === i;
              return (
                <line
                  key={`spoke-${axis.id}`}
                  x1={0}
                  y1={0}
                  x2={end.x - CENTER}
                  y2={end.y - CENTER}
                  stroke={isSelected ? axis.color : 'rgba(148, 163, 184, 0.24)'}
                  strokeWidth={isSelected ? 1.75 : 1}
                />
              );
            })}

            {/* D3 Generated Closed Area Path */}
            {radarPath && (
              <path
                d={radarPath}
                fill="url(#radar-area-glow)"
                stroke={activeDatum ? activeDatum.color : '#38BDF8'}
                strokeWidth={2}
                className={reducedMotion ? '' : 'transition-colors duration-200'}
              />
            )}
          </g>

          {/* Vertex Nodes & Interactive Labels */}
          {axes.map((axis, i) => {
            const dot = getVertexCoords(i, axis.normalizedDepth);
            const labelPos = getVertexCoords(i, 1.26);
            const isSelected = activeDomainIndex === i;
            return (
              <g key={`vertex-${axis.id}`}>
                <circle
                  cx={dot.x}
                  cy={dot.y}
                  r={isSelected ? 6.5 : 4.5}
                  fill="#071020"
                  stroke={axis.color}
                  strokeWidth={2.2}
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={isSelected ? '#F8FAFC' : '#CBD5E1'}
                  fontSize="10"
                  fontWeight={isSelected ? '700' : '600'}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {axis.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Domain Inspector & Keyboard Selector */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-sky-400 block">
              Interactive Capability Calibration
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-100 mt-0.5">
              {activeDatum?.title || 'Core SRE Domains'}
            </h3>
          </div>
          {activeDatum && (
            <span className="text-xs font-mono tabular-nums text-emerald-300 font-semibold">
              {activeDatum.capabilityCount} capabilities · {activeDatum.toolCount} core tools
            </span>
          )}
        </div>

        {/* Interactive Filter / Focus Selector Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-label="Highlight competency domain">
          {axes.map((axis, idx) => {
            const isSelected = activeDomainIndex === idx;
            return (
              <button
                key={axis.id}
                type="button"
                id={`btn-radar-domain-${axis.id}`}
                aria-pressed={isSelected}
                onClick={() => onSelectDomain(isSelected ? null : idx)}
                className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold text-left border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  isSelected
                    ? 'bg-sky-500/20 border-sky-400 text-slate-100'
                    : 'bg-[#0B1528]/80 border-slate-800 text-slate-300 hover:border-slate-600 hover:text-slate-100'
                }`}
              >
                <span className="block truncate">{axis.shortLabel}</span>
                <span className="block text-[10px] font-mono tabular-nums text-slate-400 mt-0.5">
                  {axis.capabilityCount} inv · {axis.toolCount} stack
                </span>
              </button>
            );
          })}
        </div>

        {activeDatum && (
          <div className="p-3.5 rounded-lg bg-[#091224]/90 border border-slate-800/80 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-200">
                Benchmark: <span className="font-mono text-sky-300">{activeDatum.badge}</span>
              </span>
              <span className="text-slate-400 font-mono text-[11px] tabular-nums">
                {activeDomainIndex === null
                  ? 'Select any pillar to focus its matrix card'
                  : 'Click active tab again to view all pillars'}
              </span>
            </div>
            <div className="text-xs font-mono text-slate-300 leading-relaxed">
              {activeDatum.tools.join(' · ')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
