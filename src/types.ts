export interface ExternalResourceLink {
  label: string;
  url: string;
  kind: 'profile' | 'pdf';
}

export interface WorkExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
  profileUrl?: string;
  resources?: ExternalResourceLink[];
}

export interface EducationItem {
  degree: string;
  school: string;
  period: string;
}

export interface VolunteerLeadershipItem {
  role: string;
  organization: string;
  period: string;
  details: string;
  profileUrl?: string;
  resources?: ExternalResourceLink[];
}

export interface CompetencyCategory {
  reliability: string[];
  devops: string[];
  fintech: string[];
  architecture?: string[];
}

export interface GamingFocusItem {
  id: string;
  name: string;
  genre: string;
  tagline: string;
  focus: string;
  highlights: string[];
  icon: string;
  status: string;
}

export interface GamingProfile {
  tag: string;
  title: string;
  bio: string;
  platforms: {
    youtube?: string;
    discord?: string;
    twitch?: string;
  };
  games: GamingFocusItem[];
}

export interface FounderProfile {
  name: string;
  realName: string;
  title: string;
  preferredTitle?: string;
  pronouns?: string;
  heroTagline?: string;
  heroSubtitle?: string;
  elevatorPitch?: string;
  sponsorshipStatement?: string;
  avatar: string;
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  location: string;
  bio: string;
  experience: string[];
  gamingProfile?: GamingProfile;
  cvDetails: {
    professionalProfile: string;
    cognitiveApproach: string;
    competencies: CompetencyCategory;
    workExperience: WorkExperienceItem[];
    education: EducationItem[];
    volunteerLeadership: VolunteerLeadershipItem[];
    accommodations: string[];
  };
}

export type VentureBranch =
  | 'neurodiverse-support'
  | 'family-ventures'
  | 'legal-educational';

export interface VentureArchitecturalContribution {
  feature: string;
  description: string;
}

export interface VentureLineageEcosystemLink {
  label: string;
  url: string;
  description: string;
}

export interface VentureOriginLineage {
  foundationTitle: string;
  creatorCredit: string;
  originsTimeline: string;
  foundationSummary: string;
  foundationCapabilities: string[];
  derivativeTitle: string;
  derivativeTimeline: string;
  derivativeEnhancements: string[];
  governanceNote: string;
  ecosystemLinks: VentureLineageEcosystemLink[];
}

export interface FoundingVenture {
  project: string;
  slug: string;
  founder: string;
  client?: string;
  attribution?: string;
  branch: VentureBranch;
  branchLabel: string;
  category?: 'flagship' | 'investigative' | 'climate' | 'fine-art';
  pillar: string;
  dates?: string;
  stage: string;
  routePath: string;
  liveUrl: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  tagline: string;
  role: string;
  mission: string;
  problemSummary: string;
  devopsRoleSummary: string;
  systemsLesson: string;
  technologies: {
    frontend: string[];
    backend: string[];
    database: string[];
    intelligence_engine?: string[];
    media_processing?: string[];
  };
  status: string;
  key_architectural_contributions: Array<string | VentureArchitecturalContribution>;
  architecture_compliance?: {
    module_separation: string;
    state_persistence: string;
  };
  originLineage?: VentureOriginLineage;
  demoUrl?: string;
  repoUrl?: string;
}

export type MirrorReviewDocumentGroup =
  | 'final-cover-draft'
  | 'collaborator-review'
  | 'draft-archive';

export interface MirrorReviewDocument {
  id:
    | 'cover-page'
    | 'cover-story-rev1'
    | 'cxo-article-rev1'
    | 'cover-story-spread'
    | 'cover-story-rev2'
    | 'cxo-article-rev2'
    | 'cover-story'
    | 'cxo-article'
    | 'portfolio-feature'
    | 'interview-qa';
  documentGroup: MirrorReviewDocumentGroup;
  stageTag: string;
  title: string;
  subtitle: string;
  pdfPath: string;
  pageCountLabel: string;
  description: string;
}

export interface MirrorReviewDealDeliverable {
  title: string;
  detail: string;
  status: 'Completed' | 'In Review' | 'Scheduled on Launch';
}

export interface MirrorReviewAudienceMetric {
  value: string;
  label: string;
}

export interface MirrorReviewB2bDeal {
  publisherEntity: string;
  advertiserEntity: string;
  editionTitle: string;
  targetPublicationDate: string;
  launchStatus: string;
  liveArticleUrl: string | null;
  commercialModel: string;
  copyrightAndReuse: string;
  seoBacklinkClause: string;
  deliverables: MirrorReviewDealDeliverable[];
  readershipReach: MirrorReviewAudienceMetric[];
  targetAudience: string[];
}

export interface MirrorReviewDraftStage {
  id: string;
  phase: string;
  dateRange: string;
  title: string;
  summary: string;
  artifacts: string[];
  status: 'Complete' | 'Active QA' | 'Pending Launch';
}

export interface MirrorReviewRevisionNote {
  location: string;
  changeSummary: string;
  rationale: string;
}

export interface MirrorReviewTextOutput {
  id: string;
  label: string;
  stageLabel: string;
  filename: string;
  title: string;
  wordCountNote: string;
  content: string;
}

export interface MirrorReviewMetric {
  value: string;
  label: string;
  context: string;
}

export interface MirrorReviewPillar {
  id: 'fintech' | 'climate-tech' | 'legal-tech';
  title: string;
  failureDefinition: string;
  resilienceStrategy: string;
  ventures: string[];
}

export interface ThoughtLeadershipEssay {
  id: string;
  indexLabel: string;
  title: string;
  leadQuote: string;
  paragraphs: string[];
}

export interface MirrorReviewFeatureData {
  publicationName: string;
  publicationUrl: string;
  editionTitle: string;
  coverHeadline: string;
  coverSubheadline: string;
  entityName: string;
  entityNote: string;
  location: string;
  targetRelease: string;
  commonThreadQuote: string;
  commonThreadParagraphs: string[];
  closingAdviceQuote: string;
  pullQuotes: Array<{ quote: string; context: string }>;
  metrics: MirrorReviewMetric[];
  pillars: MirrorReviewPillar[];
  essays: ThoughtLeadershipEssay[];
  documents: MirrorReviewDocument[];
  b2bDeal: MirrorReviewB2bDeal;
  draftingStages: MirrorReviewDraftStage[];
  revisionNotes: MirrorReviewRevisionNote[];
}

export interface ConsultingInquiry {
  id?: string;
  email: string;
  fullName: string;
  affiliation: string;
  topic?: string;
  message: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  linkSent: boolean;
  createdAt?: any;
  updatedAt?: any;
}

export type CommunityFeedStatus = 'unconfigured' | 'loading' | 'ready' | 'empty' | 'error';

export interface SubstackPost {
  id: string;
  title: string;
  url: string;
  publishedAt: string;
  excerpt: string;
  readingMinutes?: number;
}

export interface SubstackFeedState {
  status: CommunityFeedStatus;
  configured: boolean;
  handle: string;
  publicationUrl: string | null;
  subscribeEmbedUrl: string | null;
  posts: SubstackPost[];
  errorMessage?: string;
}

export interface LumaEvent {
  id: string;
  eventApiId?: string;
  title: string;
  startAt: string;
  endAt?: string;
  locationLabel: string;
  summary: string;
  url: string;
  status: 'upcoming' | 'past';
}

export interface LumaFeedState {
  status: CommunityFeedStatus;
  configured: boolean;
  calendarUrl: string | null;
  events: LumaEvent[];
  errorMessage?: string;
}

export interface CommunityFeedPayload {
  substack: SubstackFeedState;
  luma: LumaFeedState;
  fetchedAt: string;
}


// Retain minimal types if referenced elsewhere
export interface Holding {
  ticker: string;
  name: string;
  allocation: number;
  value: number;
  costBasis: number;
  currentPrice: number;
  peRatio: number;
  dividendYield: number;
  rationale: string;
  category: string;
  deiScore: number;
  controversyFree: boolean;
}

export interface InvestmentPod {
  id: string;
  name: string;
  description: string;
  focus: string;
  membersCount: number;
  simulatedBalance: number;
  portfolio: { ticker: string; shares: number; avgCost: number; currentPrice: number }[];
  proposals: any[];
  pnlPercentage: number;
  isUserMember: boolean;
}

export interface Proposal {
  id: string;
  ticker: string;
  action: 'BUY' | 'SELL';
  price: number;
  shares: number;
  proposedBy: string;
  thesis: string;
  riskFactor: string;
  upvotes: number;
  downvotes: number;
  votedUsers: string[];
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  timestamp: string;
}

