import { STATIC_CONFIG } from '../config';

export type CareersEngagementTrack =
  | 'collaboration'
  | 'affiliate'
  | 'venture-sub-position';

export interface CareersTrackOption {
  id: CareersEngagementTrack;
  number: string;
  label: string;
  summary: string;
  audience: string;
}

export interface VentureRolePreview {
  id: string;
  ventureSlug: string;
  ventureName: string;
  defaultTrack: CareersEngagementTrack;
  roleTitle: string;
  commitment: string;
  demoStatus: string;
  focusSummary: string;
}

export const CAREERS_ENGAGEMENT_TRACKS: readonly CareersTrackOption[] = [
  {
    id: 'collaboration',
    number: '01',
    label: 'Co-Builder & Technical Collaboration',
    summary:
      'Partner directly with Christopher Barnes on open research, accessibility testing, UI refinement, or reliability engineering across active prototypes.',
    audience: 'Engineers, designers, researchers, & neurodivergent advocates'
  },
  {
    id: 'affiliate',
    number: '02',
    label: 'Affiliate & Community Partner',
    summary:
      'Introduce neurodiversity-friendly tools, STEM educators, or technical communities to BarnesVentures products once referral tiers activate.',
    audience: 'Creators, educators, community leads, & reviewers'
  },
  {
    id: 'venture-sub-position',
    number: '03',
    label: 'Venture Sub-Position Waitlist (Demo)',
    summary:
      'Register early interest for future scoped contractor or part-time positions inside individual Barnes Ventures portals as revenue scales.',
    audience: 'Prospective venture contributors & specialists'
  }
] as const;

export const VENTURE_ROLE_PREVIEWS: readonly VentureRolePreview[] = [
  {
    id: 'rv-collab',
    ventureSlug: 'RapportVerse',
    ventureName: 'RapportVerse',
    defaultTrack: 'collaboration',
    roleTitle: 'Conversational UX & Accessibility Tester',
    commitment: 'Pre-launch Demo · Part-Time / Research',
    demoStatus: 'Demo Preview · Interest Open',
    focusSummary:
      'Validate sensory-friendly typography, speech-to-text cadence, and low-friction social rapport exercises for neurodivergent learners.'
  },
  {
    id: 'ascend-affiliate',
    ventureSlug: 'Ascend-ATS',
    ventureName: 'Ascend ATS',
    defaultTrack: 'affiliate',
    roleTitle: 'Career Coach & Neurodiversity Affiliate Partner',
    commitment: 'Pre-launch Demo · Referral Cohort',
    demoStatus: 'Demo Preview · Interest Open',
    focusSummary:
      'Co-host portfolio reviews and introduce early-career technologists to calm, structured application-tracking workflows.'
  },
  {
    id: 'mentra-sub',
    ventureSlug: 'Mentra-Collective',
    ventureName: 'Mentra Collective',
    defaultTrack: 'venture-sub-position',
    roleTitle: 'Quantitative Telemetry & Risk Documentation Contributor',
    commitment: 'Future Venture Sub-Position · Contract',
    demoStatus: 'Demo Preview · Waitlist',
    focusSummary:
      'Author clear ELI5 explanations and educational backtesting scenarios around deterministic financial resilience frameworks.'
  },
  {
    id: 'mbm-sub',
    ventureSlug: 'MiniBarnMaster',
    ventureName: 'MiniBarnMaster',
    defaultTrack: 'venture-sub-position',
    roleTitle: 'CAD / Parametric Geometry Systems Contributor',
    commitment: 'Future Venture Sub-Position · Contract',
    demoStatus: 'Demo Preview · Waitlist',
    focusSummary:
      'Refine automated framing bills of materials and interactive 3D structural previews for Northwest family shed builds.'
  },
  {
    id: 'lca-affiliate',
    ventureSlug: 'LifeCreatesArt',
    ventureName: 'LifeCreatesArt',
    defaultTrack: 'affiliate',
    roleTitle: 'Fine Art Gallery & Creative Showcase Curator',
    commitment: 'Pre-launch Demo · Community Partner',
    demoStatus: 'Demo Preview · Interest Open',
    focusSummary:
      'Expand family studio curation, artist commissions outreach, and accessible digital gallery walkthroughs.'
  },
  {
    id: 'oden-collab',
    ventureSlug: 'OdenNexus',
    ventureName: 'ODEN Nexus',
    defaultTrack: 'collaboration',
    roleTitle: 'Public-Record Graph & Civic Transparency Researcher',
    commitment: 'Pre-launch Demo · Research Collaboration',
    demoStatus: 'Demo Preview · Interest Open',
    focusSummary:
      'Explore "Present, don\'t conclude" civic visualization patterns honoring Kayla Glass (RedLotus) open investigative lineage.'
  }
] as const;

export function buildCareersVettedMessage(params: {
  track: CareersEngagementTrack;
  ventureTarget: string;
  portfolioUrl: string;
  proposal: string;
}): string {
  const trackObj =
    CAREERS_ENGAGEMENT_TRACKS.find((t) => t.id === params.track) || CAREERS_ENGAGEMENT_TRACKS[0];
  const cleanVenture = params.ventureTarget.trim().slice(0, 80) || 'Portfolio-Wide (All 6 Ventures)';
  const cleanUrl =
    params.portfolioUrl.trim().slice(0, STATIC_CONFIG.CAREERS.MAX_PORTFOLIO_URL_CHARS) ||
    'Not provided';
  const cleanProposal = params.proposal
    .trim()
    .slice(0, STATIC_CONFIG.CAREERS.MAX_MESSAGE_CHARS);

  return [
    `[Careers Demo Intake]`,
    `Track: ${trackObj.label}`,
    `Venture Target: ${cleanVenture}`,
    `Portfolio / Social Link: ${cleanUrl}`,
    '',
    cleanProposal
  ]
    .join('\n')
    .slice(0, 2400);
}

export const CANONICAL_CAREERS_BACKLINK = {
  label: 'BarnesVentures Ecosystem Careers & Affiliates Hub',
  canonicalUrl: `${STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN}${STATIC_CONFIG.CAREERS.CAREERS_PATH}`,
  privacyUrl: `${STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN}${STATIC_CONFIG.LEGAL.PRIVACY_PATH}`,
  termsUrl: `${STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN}${STATIC_CONFIG.LEGAL.TERMS_PATH}`
} as const;

