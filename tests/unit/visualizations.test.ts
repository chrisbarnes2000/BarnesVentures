import { describe, expect, it } from 'vitest';
import { forceLink, forceSimulation, lineRadial, scaleLinear, curveLinearClosed } from 'd3';
import { astroNightProfile, founderVentures } from '../../src/data/mockData';
import {
  CompetencyAxisDatum,
  ConstellationLink,
  ConstellationNode,
  VISUALIZATION_LIMITS,
  buildCompetencyRadarData,
  buildVentureConstellationData,
  clampPointerNorm,
  computeCanvasFrameDpr
} from '../../src/utils/visualizations';

describe('Interactive Canvas & D3 Visualization Invariants', () => {
  it('bounds canvas DPR and pointer coordinates cleanly against invalid inputs', () => {
    expect(computeCanvasFrameDpr(1)).toBe(1);
    expect(computeCanvasFrameDpr(3.5)).toBe(VISUALIZATION_LIMITS.MAX_DPR);
    expect(computeCanvasFrameDpr(Number.NaN)).toBe(1);
    expect(computeCanvasFrameDpr(-2)).toBe(1);

    expect(clampPointerNorm(50, 25, 200, 100)).toEqual({ nx: 0.25, ny: 0.25 });
    expect(clampPointerNorm(-40, 500, 200, 100)).toEqual({ nx: 0, ny: 1 });
    expect(clampPointerNorm(10, 10, 0, 0)).toEqual({ nx: 0.5, ny: 0.5 });
    expect(clampPointerNorm(Number.NaN, 10, 100, 100)).toEqual({ nx: 0.5, ny: 0.1 });
  });

  it('builds a bounded D3 constellation graph connecting BarnesVentures branches and 6 ventures', () => {
    const { nodes, links } = buildVentureConstellationData(founderVentures, 1080, 680);

    expect(nodes.length).toBe(10); // 1 hub + 3 branches + 6 ventures
    expect(nodes.length).toBeLessThanOrEqual(VISUALIZATION_LIMITS.MAX_CONSTELLATION_NODES);
    expect(links.length).toBe(9);
    expect(links.length).toBeLessThanOrEqual(VISUALIZATION_LIMITS.MAX_CONSTELLATION_LINKS);

    const sim = forceSimulation<ConstellationNode>(nodes)
      .force('link', forceLink<ConstellationNode, ConstellationLink>(links).id((d) => d.id))
      .stop();

    for (let i = 0; i < VISUALIZATION_LIMITS.MAX_D3_SIMULATION_TICKS; i++) {
      sim.tick();
    }
    sim.stop();

    for (const node of nodes) {
      expect(Number.isFinite(node.x)).toBe(true);
      expect(Number.isFinite(node.y)).toBe(true);
    }
  });

  it('computes empirically grounded D3 radial calibration axes from competencies', () => {
    const axes = buildCompetencyRadarData(astroNightProfile.cvDetails.competencies);
    expect(axes).toHaveLength(4);

    for (const axis of axes) {
      expect(axis.capabilityCount).toBeGreaterThan(0);
      expect(axis.toolCount).toBeGreaterThan(0);
      expect(axis.normalizedDepth).toBeGreaterThanOrEqual(0.35);
      expect(axis.normalizedDepth).toBeLessThanOrEqual(1);
    }

    const rScale = scaleLinear().domain([0, 1]).range([0, 92]);
    const path = lineRadial<CompetencyAxisDatum>()
      .radius((d) => rScale(d.normalizedDepth))
      .angle((_, i) => (i * Math.PI * 2) / axes.length)
      .curve(curveLinearClosed)(axes);

    expect(path).toBeTruthy();
    expect(path?.startsWith('M')).toBe(true);
    expect(path?.endsWith('Z')).toBe(true);
  });
});
