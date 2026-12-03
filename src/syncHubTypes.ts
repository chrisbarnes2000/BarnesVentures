export type SyncTargetStatus = 'active' | 'upcoming';

export type SyncScopeKey =
  | 'branding'
  | 'copytext'
  | 'features'
  | 'gate-16-plus'
  | 'aidbase-feedback'
  | 'legal-careers';

export type SyncRelayDirection =
  | 'downstream_question'
  | 'goldensource_reply'
  | 'broadcast_sync';

export type SyncRelayStatus = 'open' | 'answered' | 'applied';

export interface SyncTargetRecord {
  slug: string;
  projectName: string;
  status: SyncTargetStatus;
  branchLabel: string;
  routePath: string;
  liveUrl: string;
  aidbaseFormId: string;
  referencePrefix: string;
  syncVersion: string;
  lastSyncedIso: string;
  hasOpenQuestions: boolean;
  updatedByUid: string;
}

export interface SyncRelayRecord {
  relayId: string;
  ventureSlug: string;
  direction: SyncRelayDirection;
  questionSummary: string;
  rawReturnPacket: string;
  resolvedFollowUpPrompt: string;
  status: SyncRelayStatus;
  actorUid: string;
  timestampIso: string;
}

export interface AidBaseConnectionStatus {
  configured: boolean;
  apiBaseUrl: string;
  reachable: boolean;
  statusCode: number | null;
  hubFormId: string;
  webhookConfigured: boolean;
  checkedAtIso: string;
  message: string;
}

export interface AidBaseWebhookEventRecord {
  eventId: string;
  eventType: string;
  ventureSlug: string;
  ticketFormId: string;
  ticketStatus: string;
  maskedRef: string;
  receivedAtIso: string;
}

export interface GoldenSourceVentureSpec {
  slug: string;
  projectName: string;
  branchLabel: string;
  stage: string;
  routePath: string;
  liveUrl: string;
  secondaryUrl?: string;
  tagline: string;
  mission: string;
  attribution?: string;
  client?: string;
  aidbaseFormId: string;
  referencePrefix: string;
  hostedFeedbackUrl: string;
}

export interface GoldenSourceManifest {
  syncVersion: string;
  appVersion: string;
  generatedAtIso: string;
  hubOrigins: {
    canonical: string;
    dev: string;
    shared: string;
  };
  brandAssets: {
    crestLogoUrl: string;
    headerBannerUrl: string;
    founderPortraitUrl: string;
    discordBannerUrl: string;
    palette: {
      canvas: string;
      surface: string;
      accentSky: string;
      accentEmerald: string;
      pdfReadingBg: string;
      pdfReadingFont: string;
    };
  };
  copyPack: {
    founderName: string;
    handle: string;
    preferredTitle: string;
    heroTagline: string;
    heroSubtitle: string;
    elevatorPitch: string;
    citiMetricsSummary: string;
    odenAttributionSummary: string;
    northWestShedsSummary: string;
  };
  publicBacklinks: {
    privacyPolicyUrl: string;
    termsOfServiceUrl: string;
    careersUrl: string;
    portfolioUrl: string;
    mirrorReviewUrl: string;
  };
  gate16PlusContract: {
    endpointPath: string;
    minimumAge: number;
    authHeader: string;
    requiredPayloadField: string;
    expectedVerdictField: string;
  };
  aidbaseSpec: {
    apiBaseUrl: string;
    hostedBaseUrl: string;
    createTicketScriptUrl: string;
    ticketsTableScriptUrl: string;
    hubFormId: string;
    webhookEndpointPath: string;
  };
  docSources: Array<{
    path: string;
    sha256Prefix: string;
  }>;
  ventures: GoldenSourceVentureSpec[];
}
