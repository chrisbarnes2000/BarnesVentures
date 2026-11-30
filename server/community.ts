import { STATIC_CONFIG } from '../src/config';
import type {
  CommunityFeedPayload,
  LumaEvent,
  LumaFeedState,
  SubstackFeedState
} from '../src/types';
import {
  ALLOWED_LUMA_HOSTS,
  extractLumaEventId,
  isSafePublicHttpsUrl,
  parseLumaIcsFeed,
  parseSubstackRssXml,
  sanitizeLumaCalendarId,
  sanitizeSubstackHandle,
  stripHtmlToPlainText
} from './communityParsers';

export {
  extractLumaEventId,
  isSafePublicHttpsUrl,
  parseLumaIcsFeed,
  parseSubstackRssXml,
  sanitizeLumaCalendarId,
  sanitizeSubstackHandle,
  stripHtmlToPlainText
};

interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

const feedCache = new Map<string, CacheEntry<unknown>>();

export function clearCommunityFeedCache(): void {
  feedCache.clear();
}

function getCachedValue<T>(key: string): T | null {
  const entry = feedCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    feedCache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCachedValue<T>(key: string, value: T): void {
  if (feedCache.size >= STATIC_CONFIG.COMMUNITY.MAX_CACHE_ENTRIES) {
    const oldestKey = feedCache.keys().next().value;
    if (oldestKey) feedCache.delete(oldestKey);
  }
  feedCache.set(key, {
    expiresAt: Date.now() + STATIC_CONFIG.COMMUNITY.CACHE_TTL_MS,
    value
  });
}

function buildSubstackUrls(): {
  configured: boolean;
  handle: string;
  publicationUrl: string | null;
  feedUrl: string | null;
  subscribeEmbedUrl: string | null;
} {
  const handle = sanitizeSubstackHandle(process.env.SUBSTACK_HANDLE);
  const customDomain = (process.env.SUBSTACK_CUSTOM_DOMAIN || '')
    .trim()
    .replace(/^https?:\/\//, '')
    .split('/')[0];
  const customHttpsUrl = customDomain ? `https://${customDomain}` : '';

  if (customDomain && isSafePublicHttpsUrl(customHttpsUrl)) {
    return {
      configured: true,
      handle: handle || customDomain,
      publicationUrl: customHttpsUrl,
      feedUrl: `${customHttpsUrl}/feed`,
      subscribeEmbedUrl: handle ? `https://${handle}.substack.com/embed` : null
    };
  }
  if (!handle) {
    return {
      configured: false,
      handle: '',
      publicationUrl: null,
      feedUrl: null,
      subscribeEmbedUrl: null
    };
  }
  const publicationUrl = `https://${handle}.substack.com`;
  return {
    configured: true,
    handle,
    publicationUrl,
    feedUrl: `${publicationUrl}/feed`,
    subscribeEmbedUrl: `${publicationUrl}/embed`
  };
}

export async function fetchSubstackFeed(): Promise<SubstackFeedState> {
  const meta = buildSubstackUrls();
  if (!meta.configured || !meta.feedUrl) {
    return {
      status: 'unconfigured',
      configured: false,
      handle: '',
      publicationUrl: null,
      subscribeEmbedUrl: null,
      posts: []
    };
  }

  const cacheKey = `substack:${meta.feedUrl}`;
  const cached = getCachedValue<SubstackFeedState>(cacheKey);
  if (cached) return cached;

  try {
    const response = await fetch(meta.feedUrl, {
      headers: { Accept: 'application/rss+xml, application/xml, text/xml' },
      signal: AbortSignal.timeout(STATIC_CONFIG.COMMUNITY.FETCH_TIMEOUT_MS)
    });
    if (!response.ok) {
      return {
        status: 'error',
        configured: true,
        handle: meta.handle,
        publicationUrl: meta.publicationUrl,
        subscribeEmbedUrl: meta.subscribeEmbedUrl,
        posts: [],
        errorMessage: `Feed returned HTTP ${response.status}`
      };
    }
    const xml = await response.text();
    const posts = parseSubstackRssXml(xml);
    const result: SubstackFeedState = {
      status: posts.length > 0 ? 'ready' : 'empty',
      configured: true,
      handle: meta.handle,
      publicationUrl: meta.publicationUrl,
      subscribeEmbedUrl: meta.subscribeEmbedUrl,
      posts
    };
    setCachedValue(cacheKey, result);
    return result;
  } catch {
    return {
      status: 'error',
      configured: true,
      handle: meta.handle,
      publicationUrl: meta.publicationUrl,
      subscribeEmbedUrl: meta.subscribeEmbedUrl,
      posts: [],
      errorMessage: 'Unable to reach Substack RSS feed right now.'
    };
  }
}

function buildManualLumaEvents(rawIds: string | undefined): LumaEvent[] {
  if (!rawIds || !rawIds.trim()) return [];
  const entries = rawIds.split(',').slice(0, STATIC_CONFIG.COMMUNITY.MAX_LUMA_EVENTS);
  const events: LumaEvent[] = [];

  for (let i = 0; i < entries.length; i++) {
    const token = entries[i].trim();
    const eventApiId = extractLumaEventId(token);
    if (!eventApiId) continue;
    events.push({
      id: eventApiId,
      eventApiId,
      title: `Featured Luma Session (${eventApiId})`,
      startAt: '',
      locationLabel: 'Luma RSVP Overlay',
      summary:
        'Open the inline Luma registration sheet to view full schedule details and reserve a spot.',
      url: isSafePublicHttpsUrl(token, ALLOWED_LUMA_HOSTS)
        ? token
        : `https://lu.ma/event/${eventApiId}`,
      status: 'upcoming'
    });
  }
  return events;
}

async function fetchLumaViaApiKey(apiKey: string, calendarId: string): Promise<LumaEvent[] | null> {
  if (!apiKey || !calendarId) return null;
  const endpoint = new URL('https://api.lu.ma/public/v1/calendar/list-events');
  endpoint.searchParams.set('pagination_limit', String(STATIC_CONFIG.COMMUNITY.MAX_LUMA_EVENTS));
  const response = await fetch(endpoint.toString(), {
    headers: { 'x-luma-api-key': apiKey, Accept: 'application/json' },
    signal: AbortSignal.timeout(STATIC_CONFIG.COMMUNITY.FETCH_TIMEOUT_MS)
  });
  if (!response.ok) return null;
  const payload = (await response.json()) as {
    entries?: Array<{
      event?: {
        api_id?: string;
        name?: string;
        start_at?: string;
        end_at?: string;
        url?: string;
        geo_address_json?: { city?: string };
      };
    }>;
  };
  const list = payload.entries || [];
  const events: LumaEvent[] = [];
  const nowMs = Date.now();
  for (let i = 0; i < list.length && i < STATIC_CONFIG.COMMUNITY.MAX_LUMA_EVENTS; i++) {
    const ev = list[i]?.event;
    if (!ev?.name || !ev.start_at) continue;
    const url = isSafePublicHttpsUrl(ev.url, ALLOWED_LUMA_HOSTS) ? ev.url! : '';
    const city = ev.geo_address_json?.city;
    events.push({
      id: ev.api_id || `luma-api-${i}`,
      eventApiId: ev.api_id,
      title: stripHtmlToPlainText(ev.name, 160),
      startAt: ev.start_at,
      endAt: ev.end_at,
      locationLabel: city ? `${city} · Luma` : 'Virtual · Luma',
      summary: 'Live session hosted via Luma. Open the inline RSVP sheet to reserve a seat.',
      url: url || (ev.api_id ? `https://lu.ma/event/${ev.api_id}` : ''),
      status: Date.parse(ev.start_at) >= nowMs ? 'upcoming' : 'past'
    });
  }
  return events;
}

export async function fetchLumaFeed(): Promise<LumaFeedState> {
  const calendarId = sanitizeLumaCalendarId(process.env.LUMA_CALENDAR_ID);
  const icsUrlRaw = (process.env.LUMA_ICS_URL || '').trim();
  const safeIcsUrl = isSafePublicHttpsUrl(icsUrlRaw, ALLOWED_LUMA_HOSTS) ? icsUrlRaw : '';
  const manualEvents = buildManualLumaEvents(process.env.LUMA_EVENT_IDS);
  const apiKey = (process.env.LUMA_API_KEY || '').trim();

  const calendarUrl = calendarId ? `https://lu.ma/${calendarId}` : null;
  if (!calendarId && !safeIcsUrl && manualEvents.length === 0) {
    return { status: 'unconfigured', configured: false, calendarUrl: null, events: [] };
  }

  const cacheKey = `luma:${calendarId}:${safeIcsUrl}:${manualEvents.map((e) => e.id).join(',')}`;
  const cached = getCachedValue<LumaFeedState>(cacheKey);
  if (cached) return cached;

  try {
    if (apiKey && calendarId) {
      const apiEvents = await fetchLumaViaApiKey(apiKey, calendarId);
      if (apiEvents) {
        const res: LumaFeedState = {
          status: apiEvents.length > 0 ? 'ready' : 'empty',
          configured: true,
          calendarUrl,
          events: apiEvents
        };
        setCachedValue(cacheKey, res);
        return res;
      }
    }

    if (safeIcsUrl) {
      const response = await fetch(safeIcsUrl, {
        headers: { Accept: 'text/calendar, text/plain' },
        signal: AbortSignal.timeout(STATIC_CONFIG.COMMUNITY.FETCH_TIMEOUT_MS)
      });
      if (!response.ok) {
        return {
          status: manualEvents.length > 0 ? 'ready' : 'error',
          configured: true,
          calendarUrl,
          events: manualEvents,
          errorMessage:
            manualEvents.length > 0 ? undefined : `Calendar feed returned HTTP ${response.status}`
        };
      }
      const icsText = await response.text();
      const parsed = parseLumaIcsFeed(icsText);
      const events = parsed.length > 0 ? parsed : manualEvents;
      const res: LumaFeedState = {
        status: events.length > 0 ? 'ready' : 'empty',
        configured: true,
        calendarUrl,
        events
      };
      setCachedValue(cacheKey, res);
      return res;
    }

    const res: LumaFeedState = {
      status: manualEvents.length > 0 ? 'ready' : 'empty',
      configured: true,
      calendarUrl,
      events: manualEvents
    };
    setCachedValue(cacheKey, res);
    return res;
  } catch {
    return {
      status: manualEvents.length > 0 ? 'ready' : 'error',
      configured: true,
      calendarUrl,
      events: manualEvents,
      errorMessage: manualEvents.length > 0 ? undefined : 'Unable to reach Luma calendar feed right now.'
    };
  }
}

export async function fetchCombinedCommunityFeed(): Promise<CommunityFeedPayload> {
  const [substack, luma] = await Promise.all([fetchSubstackFeed(), fetchLumaFeed()]);
  return { substack, luma, fetchedAt: new Date().toISOString() };
}
