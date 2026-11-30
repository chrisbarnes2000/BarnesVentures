/**
 * Centralized static runtime constants (NASA JPL Power of 10 Rule 8).
 */
export const STATIC_CONFIG = {
  APP_VERSION: '2.4.8',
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
  }
} as const;
