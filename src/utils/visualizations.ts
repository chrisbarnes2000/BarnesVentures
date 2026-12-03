import { CompetencyCategory, FoundingVenture, VentureBranch } from '../types';

export const VISUALIZATION_LIMITS = {
  MAX_PARTICLES: 44,
  MAX_WAVE_SAMPLES: 80,
  MAX_CONSTELLATION_NODES: 16,
  MAX_CONSTELLATION_LINKS: 24,
  MAX_D3_SIMULATION_TICKS: 140,
  MAX_PULSE_LANES: 8,
  MAX_RADAR_AXES: 6,
  MAX_DPR: 2
} as const;

export interface ConstellationNode {
  id: string;
  label: string;
  kind: 'hub' | 'branch' | 'venture';
  branch: VentureBranch | 'root';
  slug?: string;
  x: number;
  y: number;
  fx?: number;
  fy?: number;
  radius: number;
  color: string;
}

export interface ConstellationLink {
  source: string | ConstellationNode;
  target: string | ConstellationNode;
  branch: VentureBranch;
  strength: number;
}

export interface CompetencyAxisDatum {
  id: string;
  index: number;
  shortLabel: string;
  title: string;
  badge: string;
  capabilityCount: number;
  toolCount: number;
  normalizedDepth: number;
  color: string;
  tools: string[];
}

export const BRANCH_PALETTE: Record<VentureBranch | 'root', string> = {
  root: '#E2E8F0',
  'neurodiverse-support': '#38BDF8',
  'family-ventures': '#10B981',
  'legal-educational': '#F59E0B'
};

export const BRANCH_SHORT_LABELS: Record<VentureBranch, string> = {
  'neurodiverse-support': 'NeuroDiverse Support',
  'family-ventures': 'Family Ventures',
  'legal-educational': 'Legal / Educational'
};

export function computeCanvasFrameDpr(rawDpr: number): number {
  if (!Number.isFinite(rawDpr) || rawDpr <= 0) {
    return 1;
  }
  return Math.min(VISUALIZATION_LIMITS.MAX_DPR, Math.max(1, rawDpr));
}

export function clampPointerNorm(
  x: number,
  y: number,
  width: number,
  height: number
): { nx: number; ny: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { nx: 0.5, ny: 0.5 };
  }
  const safeX = Number.isFinite(x) ? x / width : 0.5;
  const safeY = Number.isFinite(y) ? y / height : 0.5;
  return {
    nx: Math.min(1, Math.max(0, safeX)),
    ny: Math.min(1, Math.max(0, safeY))
  };
}

export function buildVentureConstellationData(
  ventures: FoundingVenture[],
  width: number,
  height: number
): { nodes: ConstellationNode[]; links: ConstellationLink[] } {
  const safeW = Number.isFinite(width) && width > 120 ? width : 960;
  const safeH = Number.isFinite(height) && height > 120 ? height : 560;
  const cx = safeW * 0.5;
  const cy = safeH * 0.44;

  const nodes: ConstellationNode[] = [
    {
      id: 'hub-barnesventures',
      label: 'BarnesVentures',
      kind: 'hub',
      branch: 'root',
      x: cx,
      y: cy,
      fx: cx,
      fy: cy,
      radius: 13,
      color: BRANCH_PALETTE.root
    }
  ];

  const links: ConstellationLink[] = [];
  const branches: VentureBranch[] = [
    'neurodiverse-support',
    'family-ventures',
    'legal-educational'
  ];

  for (let i = 0; i < branches.length; i++) {
    const branch = branches[i];
    const angle = -Math.PI / 2 + (i * (Math.PI * 2)) / branches.length;
    const bx = cx + Math.cos(angle) * Math.min(safeW * 0.22, 190);
    const by = cy + Math.sin(angle) * Math.min(safeH * 0.22, 130);
    const branchId = `branch-${branch}`;

    nodes.push({
      id: branchId,
      label: BRANCH_SHORT_LABELS[branch],
      kind: 'branch',
      branch,
      x: bx,
      y: by,
      radius: 9,
      color: BRANCH_PALETTE[branch]
    });

    links.push({
      source: 'hub-barnesventures',
      target: branchId,
      branch,
      strength: 0.9
    });
  }

  const maxVentures = Math.min(
    Array.isArray(ventures) ? ventures.length : 0,
    VISUALIZATION_LIMITS.MAX_CONSTELLATION_NODES - nodes.length
  );

  for (let i = 0; i < maxVentures; i++) {
    const v = ventures[i];
    const branchIdx = Math.max(0, branches.indexOf(v.branch));
    const baseAngle = -Math.PI / 2 + (branchIdx * (Math.PI * 2)) / branches.length;
    const offset = ((i % 3) - 1) * 0.42;
    const vx = cx + Math.cos(baseAngle + offset) * Math.min(safeW * 0.36, 320);
    const vy = cy + Math.sin(baseAngle + offset) * Math.min(safeH * 0.34, 210);
    const nodeId = `venture-${v.slug}`;

    nodes.push({
      id: nodeId,
      label: v.project,
      kind: 'venture',
      branch: v.branch,
      slug: v.slug,
      x: vx,
      y: vy,
      radius: 6.5,
      color: BRANCH_PALETTE[v.branch]
    });

    if (links.length < VISUALIZATION_LIMITS.MAX_CONSTELLATION_LINKS) {
      links.push({
        source: `branch-${v.branch}`,
        target: nodeId,
        branch: v.branch,
        strength: 0.55
      });
    }
  }

  return { nodes, links };
}

export const COMPETENCY_TOOL_STACKS: string[][] = [
  ['Prometheus', 'Grafana', 'Loki', 'Chaos Testing', 'MTTR Automation'],
  ['Kubernetes', 'Docker', 'Terraform', 'Jenkins', 'GitHub Actions', 'AWS'],
  ['FIX Protocol', 'Equity Derivatives', 'Pricing Engines', 'Python Validation'],
  ['React', 'TypeScript', 'Node.js', 'Express', 'Firestore', 'Gemini API']
];

export function buildCompetencyRadarData(
  competencies: CompetencyCategory
): CompetencyAxisDatum[] {
  const defaultArch = [
    'Full-Stack TypeScript / Node.js Architectures',
    'Cloud Firestore Real-Time DB & Attribute-Based Security Rules',
    'Server-Side API Key Encapsulation & Reverse-Proxy Security',
    'Neurodivergent Accessibility (Dynamic Typography & Soft-Green Overlays)'
  ];

  const entries = [
    {
      id: 'reliability',
      shortLabel: 'SRE & Uptime',
      title: 'Reliability & Production SRE',
      badge: '99.98% Standard',
      skills: competencies?.reliability || [],
      tools: COMPETENCY_TOOL_STACKS[0],
      color: '#10B981'
    },
    {
      id: 'devops',
      shortLabel: 'DevOps & IaC',
      title: 'DevOps & Cloud Infrastructure',
      badge: 'IaC & Kubernetes',
      skills: competencies?.devops || [],
      tools: COMPETENCY_TOOL_STACKS[1],
      color: '#38BDF8'
    },
    {
      id: 'fintech',
      shortLabel: 'FinTech & FIX',
      title: 'FinTech & Financial Systems',
      badge: '$2.5M+/Day Flow',
      skills: competencies?.fintech || [],
      tools: COMPETENCY_TOOL_STACKS[2],
      color: '#F59E0B'
    },
    {
      id: 'architecture',
      shortLabel: 'Systems & UX',
      title: 'Distributed Architecture & UX',
      badge: 'Full-Stack Security',
      skills: competencies?.architecture?.length ? competencies.architecture : defaultArch,
      tools: COMPETENCY_TOOL_STACKS[3],
      color: '#818CF8'
    }
  ];

  return entries.slice(0, VISUALIZATION_LIMITS.MAX_RADAR_AXES).map((entry, index) => {
    const capCount = Array.isArray(entry.skills) ? entry.skills.length : 0;
    const toolCount = entry.tools.length;
    const rawScore = capCount + toolCount;
    const normalizedDepth = Math.min(1, Math.max(0.35, rawScore / 12));
    return {
      id: entry.id,
      index,
      shortLabel: entry.shortLabel,
      title: entry.title,
      badge: entry.badge,
      capabilityCount: capCount,
      toolCount,
      normalizedDepth,
      color: entry.color,
      tools: entry.tools
    };
  });
}
