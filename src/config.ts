/**
 * Centralized static runtime constants (NASA JPL Power of 10 Rule 8).
 */
export const STATIC_CONFIG = {
  APP_VERSION: '2.5.4',
  LEGAL: {
    EFFECTIVE_DATE: 'December 2, 2026',
    CONTROLLER_NAME: 'Christopher (Chris) Barnes · BarnesVentures',
    CONTROLLER_EMAIL: 'Chris.Barnes.2000@me.com',
    JURISDICTION: 'Washington State, USA (Bonney Lake, WA)',
    PRIVACY_PATH: '/Privacy-Policy',
    TERMS_PATH: '/Terms-of-Service',
    MEMBER_RETENTION_DAYS: 30,
    MAX_LEGAL_CHAPTERS: 10
  },
  CAREERS: {
    CAREERS_PATH: '/Careers',
    MAX_PREVIEW_ROLES: 6,
    MAX_PORTFOLIO_URL_CHARS: 256,
    MAX_MESSAGE_CHARS: 1600
  },
  COMMUNITY: {
    MAX_RSS_ITEMS: 4,
    MAX_LUMA_EVENTS: 4,
    CACHE_TTL_MS: 5 * 60 * 1000,
    FETCH_TIMEOUT_MS: 6500,
    MAX_ICS_LINES: 4000,
    MAX_XML_CHARS: 512_000,
    MAX_CACHE_ENTRIES: 8,
    WORDS_PER_MINUTE: 220,
    LUMA_CHECKOUT_SCRIPT_URL: 'https://embed.lu.ma/checkout-button.js',
    LUMA_CHECKOUT_SCRIPT_ID: 'luma-checkout'
  },
  MEMBER_VAULT: {
    MIN_AGE_YEARS: 16,
    MAX_NAME_CHARS: 128,
    MAX_EMAIL_CHARS: 128,
    MAX_HASH_CHARS: 128,
    MAX_TOKEN_CHARS: 1024,
    MAX_VENTURES: 6,
    ADMIN_EMAIL: 'Chris.Barnes.2000@me.com',
    FIREBASE_PROJECT_ID: 'straystromstudios',
    ASSERTION_TTL_MS: 30 * 24 * 60 * 60 * 1000,
    OAUTH_POPUP_TIMEOUT_MS: 180_000,
    MAX_PENDING_OAUTH_STATES: 256,
    OAUTH_STATE_TTL_MS: 10 * 60 * 1000,
    MAX_AUDIT_LOG_ENTRIES: 100,
    DEV_ORIGIN: 'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app',
    SHARED_ORIGIN: 'https://ais-pre-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app',
    IDME_CALLBACK_PATH: '/auth/idme/callback',
    VENTURE_CONFIRM_PATH: '/api/ventures/confirm-member'
  },
  SYNC_HUB: {
    CANONICAL_ORIGIN: 'https://barnesventures.site',
    MAX_SYNC_TARGETS: 24,
    MAX_RELAY_ENTRIES: 100,
    MAX_QUESTION_CHARS: 4000,
    MAX_PROMPT_CHARS: 24_000,
    MAX_DOC_EXCERPT_CHARS: 1400,
    SYNC_SCHEMA_VERSION: '2026.12.sync-v1'
  },
  AIDBASE: {
    API_BASE_URL: 'https://api.aidbase.ai/v1',
    HOSTED_TICKET_BASE_URL: 'https://hosted.aidbase.ai/tickets',
    CREATE_TICKET_SCRIPT_URL: 'https://client.aidbase.ai/create-ticket.ab.js',
    TICKETS_TABLE_SCRIPT_URL: 'https://client.aidbase.ai/tickets-table.ab.js',
    FETCH_TIMEOUT_MS: 6500,
    MAX_FORM_ID_CHARS: 96,
    MAX_WEBHOOK_EVENTS: 50
  }
} as const;

