import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY
} from 'd3';
import { FoundingVenture, VentureBranch } from '../types';
import {
  ConstellationLink,
  ConstellationNode,
  VISUALIZATION_LIMITS,
  buildVentureConstellationData
} from '../utils/visualizations';
import { prefersReducedMotion } from '../utils/scroll';

interface VenturesConstellationBgProps {
  ventures: FoundingVenture[];
  activeBranch: 'all' | VentureBranch;
  highlightedSlug: string | null;
}

interface LayoutSnapshot {
  width: number;
  height: number;
  nodes: ConstellationNode[];
  links: Array<{
    id: string;
    source: ConstellationNode;
    target: ConstellationNode;
    branch: VentureBranch;
  }>;
}

function computeConstellationLayout(
  ventures: FoundingVenture[],
  width: number,
  height: number
): LayoutSnapshot {
  const safeW = Math.max(320, Math.round(width));
  const safeH = Math.max(360, Math.round(height));
  const { nodes, links } = buildVentureConstellationData(ventures, safeW, safeH);

  const simulation = forceSimulation<ConstellationNode>(nodes)
    .force(
      'link',
      forceLink<ConstellationNode, ConstellationLink>(links)
        .id((d) => d.id)
        .distance((l) => (l.strength > 0.7 ? Math.min(safeW * 0.19, 185) : Math.min(safeW * 0.16, 150)))
        .strength((l) => l.strength)
    )
    .force('charge', forceManyBody<ConstellationNode>().strength(-220))
    .force('collide', forceCollide<ConstellationNode>((d) => d.radius + 24))
    .force('x', forceX<ConstellationNode>(safeW * 0.5).strength(0.06))
    .force('y', forceY<ConstellationNode>(safeH * 0.45).strength(0.06))
    .stop();

  for (let i = 0; i < VISUALIZATION_LIMITS.MAX_D3_SIMULATION_TICKS; i++) {
    simulation.tick();
  }
  simulation.stop();

  const nodeMap = new Map<string, ConstellationNode>();
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    n.x = Math.min(safeW - 32, Math.max(32, n.x));
    n.y = Math.min(safeH - 32, Math.max(32, n.y));
    nodeMap.set(n.id, n);
  }

  const resolvedLinks: LayoutSnapshot['links'] = [];
  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    const srcId = typeof link.source === 'string' ? link.source : link.source.id;
    const tgtId = typeof link.target === 'string' ? link.target : link.target.id;
    const src = nodeMap.get(srcId);
    const tgt = nodeMap.get(tgtId);
    if (src && tgt) {
      resolvedLinks.push({
        id: `${src.id}->${tgt.id}`,
        source: src,
        target: tgt,
        branch: link.branch
      });
    }
  }

  return { width: safeW, height: safeH, nodes, links: resolvedLinks };
}

export const VenturesConstellationBg: React.FC<VenturesConstellationBgProps> = ({
  ventures,
  activeBranch,
  highlightedSlug
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 1120,
    height: 760
  });
  const reducedMotion = prefersReducedMotion();

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof ResizeObserver === 'undefined') {
      return;
    }

    let rafId: number | null = null;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(320, Math.round(entry.contentRect.width));
      const nextH = Math.max(360, Math.round(entry.contentRect.height));
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        setSize((prev) =>
          Math.abs(prev.width - nextW) > 16 || Math.abs(prev.height - nextH) > 16
            ? { width: nextW, height: nextH }
            : prev
        );
      });
    });

    observer.observe(el, { box: 'border-box' });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const layout = useMemo(
    () => computeConstellationLayout(ventures, size.width, size.height),
    [ventures, size.width, size.height]
  );

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full opacity-90"
      >
        <defs>
          <radialGradient id="constellation-halo-sky" cx="50%" cy="35%" r="55%">
            <stop offset="0%" stopColor="rgba(56, 189, 248, 0.16)" />
            <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
          </radialGradient>
          <radialGradient id="constellation-halo-emerald" cx="78%" cy="72%" r="48%">
            <stop offset="0%" stopColor="rgba(16, 185, 129, 0.14)" />
            <stop offset="100%" stopColor="rgba(16, 185, 129, 0)" />
          </radialGradient>
          <radialGradient id="constellation-halo-amber" cx="20%" cy="76%" r="45%">
            <stop offset="0%" stopColor="rgba(245, 158, 11, 0.11)" />
            <stop offset="100%" stopColor="rgba(245, 158, 11, 0)" />
          </radialGradient>
        </defs>

        <rect width={layout.width} height={layout.height} fill="url(#constellation-halo-sky)" />
        <rect width={layout.width} height={layout.height} fill="url(#constellation-halo-emerald)" />
        <rect width={layout.width} height={layout.height} fill="url(#constellation-halo-amber)" />

        {/* Orbital Topology Rings */}
        <circle
          cx={layout.width * 0.5}
          cy={layout.height * 0.44}
          r={Math.min(layout.width * 0.21, 180)}
          fill="none"
          stroke="rgba(56, 189, 248, 0.08)"
          strokeDasharray="4 6"
        />
        <circle
          cx={layout.width * 0.5}
          cy={layout.height * 0.44}
          r={Math.min(layout.width * 0.35, 315)}
          fill="none"
          stroke="rgba(148, 163, 184, 0.06)"
          strokeDasharray="2 8"
        />

        {/* D3 Branch & Venture Constellation Edges */}
        {layout.links.map((link) => {
          const branchActive = activeBranch === 'all' || link.branch === activeBranch;
          const ventureMatched =
            Boolean(highlightedSlug) && link.target.slug === highlightedSlug;
          const strokeOpacity = ventureMatched ? 0.72 : branchActive ? 0.28 : 0.08;
          const strokeWidth = ventureMatched ? 2.2 : branchActive ? 1.25 : 0.8;

          return (
            <line
              key={link.id}
              x1={link.source.x}
              y1={link.source.y}
              x2={link.target.x}
              y2={link.target.y}
              stroke={link.target.color}
              strokeOpacity={strokeOpacity}
              strokeWidth={strokeWidth}
              strokeDasharray={ventureMatched && !reducedMotion ? '6 4' : undefined}
              className="transition-all duration-200"
            />
          );
        })}

        {/* D3 Hub, Branch, and Venture Constellation Nodes */}
        {layout.nodes.map((node) => {
          const isHub = node.kind === 'hub';
          const isBranchMatched =
            isHub || activeBranch === 'all' || node.branch === activeBranch;
          const isHovered = Boolean(highlightedSlug) && node.slug === highlightedSlug;
          const opacity = isHovered ? 0.95 : isBranchMatched ? 0.55 : 0.16;

          return (
            <g
              key={node.id}
              transform={`translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})`}
              style={{ opacity }}
              className="transition-opacity duration-200"
            >
              {(isHovered || isHub) && (
                <circle
                  r={node.radius * 2.35}
                  fill={node.color}
                  fillOpacity={isHovered ? 0.22 : 0.09}
                />
              )}
              <circle
                r={isHovered ? node.radius * 1.3 : node.radius}
                fill="#091322"
                stroke={node.color}
                strokeWidth={isHub ? 2 : 1.5}
              />
              {node.kind !== 'hub' && (
                <text
                  y={node.radius + 13}
                  textAnchor="middle"
                  fill={isHovered ? '#F8FAFC' : '#94A3B8'}
                  fontSize={node.kind === 'branch' ? '10' : '9'}
                  fontFamily="JetBrains Mono, monospace"
                  opacity={isHovered ? 0.9 : 0.45}
                >
                  {node.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
