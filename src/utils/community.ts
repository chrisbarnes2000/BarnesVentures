import { STATIC_CONFIG } from '../config';
import type { CommunityFeedPayload, LumaEvent } from '../types';

export function isValidSafeExternalUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function formatCommunityDate(isoString: string, includeTime = false): string {
  if (!isoString) return 'Schedule via Luma';
  const parsed = Date.parse(isoString);
  if (!Number.isFinite(parsed)) return 'Schedule via Luma';

  const date = new Date(parsed);
  if (includeTime) {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function ensureLumaCheckoutScriptLoaded(): boolean {
  if (typeof document === 'undefined') return false;
  const existing = document.getElementById(STATIC_CONFIG.COMMUNITY.LUMA_CHECKOUT_SCRIPT_ID);
  if (existing) return true;

  const script = document.createElement('script');
  script.id = STATIC_CONFIG.COMMUNITY.LUMA_CHECKOUT_SCRIPT_ID;
  script.src = STATIC_CONFIG.COMMUNITY.LUMA_CHECKOUT_SCRIPT_URL;
  script.async = true;
  document.body.appendChild(script);
  return true;
}

export function hasCheckoutWidgetEvents(events: readonly LumaEvent[]): boolean {
  for (let i = 0; i < events.length && i < STATIC_CONFIG.COMMUNITY.MAX_LUMA_EVENTS; i++) {
    if (events[i]?.eventApiId) return true;
  }
  return false;
}

export function createInitialCommunityPayload(): CommunityFeedPayload {
  return {
    substack: {
      status: 'loading',
      configured: false,
      handle: '',
      publicationUrl: null,
      subscribeEmbedUrl: null,
      posts: []
    },
    luma: {
      status: 'loading',
      configured: false,
      calendarUrl: null,
      events: []
    },
    fetchedAt: ''
  };
}

export async function loadCommunityFeed(): Promise<CommunityFeedPayload> {
  try {
    const response = await fetch('/api/community/feed', {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(STATIC_CONFIG.COMMUNITY.FETCH_TIMEOUT_MS + 1500)
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const payload = (await response.json()) as CommunityFeedPayload;
    if (!payload?.substack || !payload?.luma) {
      throw new Error('Malformed community payload');
    }
    return payload;
  } catch {
    return {
      substack: {
        status: 'error',
        configured: false,
        handle: '',
        publicationUrl: null,
        subscribeEmbedUrl: null,
        posts: [],
        errorMessage: 'Unable to load Substack feed right now.'
      },
      luma: {
        status: 'error',
        configured: false,
        calendarUrl: null,
        events: [],
        errorMessage: 'Unable to load Luma events right now.'
      },
      fetchedAt: new Date().toISOString()
    };
  }
}
