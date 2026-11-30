import { STATIC_CONFIG } from '../src/config';
import type { LumaEvent, SubstackPost } from '../src/types';

export const ALLOWED_LUMA_HOSTS = ['lu.ma', 'luma.com', 'api.lu.ma', 'calendar.lu.ma'] as const;
const MAX_RSS_CANDIDATES = 16;

function isPrivateOrLocalHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === '::1' ||
    host.startsWith('fe80:') ||
    host.startsWith('fc') ||
    host.startsWith('fd')
  ) {
    return true;
  }
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host)) {
    return true;
  }
  const octets = host.split('.');
  if (octets.length === 4 && octets[0] === '172') {
    const second = Number(octets[1]);
    return Number.isFinite(second) && second >= 16 && second <= 31;
  }
  return /^\d+$/.test(host);
}

export function isSafePublicHttpsUrl(
  rawUrl: string | undefined,
  allowedSuffixes?: readonly string[]
): boolean {
  if (!rawUrl || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' || !parsed.hostname) return false;
    if (isPrivateOrLocalHost(parsed.hostname)) return false;
    if (!allowedSuffixes || allowedSuffixes.length === 0) return true;
    const host = parsed.hostname.toLowerCase();
    return allowedSuffixes.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
  } catch {
    return false;
  }
}

export function sanitizeSubstackHandle(rawValue: string | undefined): string {
  if (!rawValue) return '';
  let candidate = rawValue.trim().toLowerCase();
  candidate = candidate.replace(/^https?:\/\//, '').replace(/^@/, '');
  candidate = candidate.split('/')[0].split('.')[0];
  return /^[a-z0-9][a-z0-9-]{0,62}$/.test(candidate) ? candidate : '';
}

export function sanitizeLumaCalendarId(rawValue: string | undefined): string {
  if (!rawValue) return '';
  let candidate = rawValue.trim();
  if (candidate.startsWith('https://')) {
    try {
      const url = new URL(candidate);
      if (!isSafePublicHttpsUrl(candidate, ALLOWED_LUMA_HOSTS)) return '';
      candidate = url.pathname.replace(/^\/+/, '').split('/')[0] || '';
    } catch {
      return '';
    }
  }
  return /^[a-zA-Z0-9_-]{2,80}$/.test(candidate) ? candidate : '';
}

function unwrapCdata(raw: string): string {
  return raw.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, '$1').trim();
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_match, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code >= 32 && code <= 126 ? String.fromCharCode(code) : ' ';
    });
}

export function stripHtmlToPlainText(raw: string, maxLength = 220): string {
  if (!raw) return '';
  const withoutBlocks = unwrapCdata(raw)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  const normalized = decodeHtmlEntities(withoutBlocks)
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

function extractXmlTag(block: string, tagName: string): string {
  const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'i');
  const match = pattern.exec(block);
  return match ? unwrapCdata(match[1]) : '';
}

function estimateReadingMinutes(rawHtml: string): number {
  const plain = stripHtmlToPlainText(rawHtml, 25_000);
  if (!plain) return 1;
  const wordCount = plain.split(' ').filter(Boolean).length;
  return Math.max(1, Math.min(45, Math.round(wordCount / STATIC_CONFIG.COMMUNITY.WORDS_PER_MINUTE)));
}

export function parseSubstackRssXml(xmlText: string): SubstackPost[] {
  if (!xmlText || xmlText.length > STATIC_CONFIG.COMMUNITY.MAX_XML_CHARS) {
    return [];
  }
  const items: SubstackPost[] = [];
  const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match = itemRegex.exec(xmlText);
  let iterations = 0;

  while (match && iterations < MAX_RSS_CANDIDATES) {
    iterations += 1;
    const block = match[1];
    const title = stripHtmlToPlainText(extractXmlTag(block, 'title'), 160);
    const link = extractXmlTag(block, 'link').trim();
    const guid = stripHtmlToPlainText(extractXmlTag(block, 'guid'), 160) || link;
    const pubDateRaw = extractXmlTag(block, 'pubDate') || extractXmlTag(block, 'dc:date');
    const description = extractXmlTag(block, 'description');
    const encodedContent = extractXmlTag(block, 'content:encoded') || description;
    const parsedDate = Date.parse(pubDateRaw);

    if (title && isSafePublicHttpsUrl(link)) {
      items.push({
        id: guid || `post-${iterations}`,
        title,
        url: link,
        publishedAt: Number.isFinite(parsedDate) ? new Date(parsedDate).toISOString() : '',
        excerpt: stripHtmlToPlainText(description || encodedContent, 185),
        readingMinutes: estimateReadingMinutes(encodedContent)
      });
    }
    match = itemRegex.exec(xmlText);
  }

  return items
    .sort((a, b) => Date.parse(b.publishedAt || '0') - Date.parse(a.publishedAt || '0'))
    .slice(0, STATIC_CONFIG.COMMUNITY.MAX_RSS_ITEMS);
}

function parseIcsTimestamp(rawValue: string): string {
  const cleaned = rawValue.trim().replace(/^TZID=[^:]+:/i, '');
  const fullMatch = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/i.exec(cleaned);
  if (fullMatch) {
    const [, y, m, d, hh, mm, ss, z] = fullMatch;
    const iso = `${y}-${m}-${d}T${hh}:${mm}:${ss}${z || 'Z'}`;
    const ts = Date.parse(iso);
    return Number.isFinite(ts) ? new Date(ts).toISOString() : '';
  }
  const dateOnlyMatch = /^(\d{4})(\d{2})(\d{2})$/.exec(cleaned);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    const ts = Date.parse(`${y}-${m}-${d}T17:00:00Z`);
    return Number.isFinite(ts) ? new Date(ts).toISOString() : '';
  }
  return '';
}

function unescapeIcsText(rawValue: string): string {
  return rawValue
    .replace(/\\n/gi, ' ')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractLumaEventId(rawText: string | undefined): string {
  if (!rawText) return '';
  const match = /(evt-[a-zA-Z0-9]{6,40})/i.exec(rawText);
  return match ? match[1] : '';
}

function buildLumaEventFromFields(
  fields: Record<string, string>,
  fallbackIndex: number,
  nowMs: number
): LumaEvent | null {
  const title = unescapeIcsText(fields.SUMMARY || '').slice(0, 160);
  const startAt = parseIcsTimestamp(fields.DTSTART || '');
  if (!title || !startAt) return null;

  const endAt = parseIcsTimestamp(fields.DTEND || '');
  const rawUrl = (fields.URL || '').trim();
  const safeUrl = isSafePublicHttpsUrl(rawUrl, ALLOWED_LUMA_HOSTS) ? rawUrl : '';
  const eventApiId =
    extractLumaEventId(fields.UID) ||
    extractLumaEventId(rawUrl) ||
    extractLumaEventId(fields.DESCRIPTION);

  const locationRaw = unescapeIcsText(fields.LOCATION || '');
  const locationLabel =
    isSafePublicHttpsUrl(locationRaw) || !locationRaw
      ? 'Virtual · Luma'
      : locationRaw.slice(0, 64);

  const eventMs = Date.parse(startAt);
  const status: 'upcoming' | 'past' = eventMs >= nowMs ? 'upcoming' : 'past';
  const summary = stripHtmlToPlainText(unescapeIcsText(fields.DESCRIPTION || ''), 170);

  return {
    id: (fields.UID || `luma-${fallbackIndex}`).slice(0, 120),
    eventApiId: eventApiId || undefined,
    title,
    startAt,
    endAt: endAt || undefined,
    locationLabel,
    summary,
    url: safeUrl || (eventApiId ? `https://lu.ma/event/${eventApiId}` : ''),
    status
  };
}

export function parseLumaIcsFeed(icsText: string, nowMs = Date.now()): LumaEvent[] {
  if (!icsText) return [];
  const unfolded = icsText.replace(/\r?\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);
  const events: LumaEvent[] = [];
  let inEvent = false;
  let fields: Record<string, string> = {};

  for (let i = 0; i < lines.length && i < STATIC_CONFIG.COMMUNITY.MAX_ICS_LINES; i++) {
    const line = lines[i].trim();
    if (line === 'BEGIN:VEVENT') {
      inEvent = true;
      fields = {};
      continue;
    }
    if (line === 'END:VEVENT') {
      if (inEvent) {
        const parsed = buildLumaEventFromFields(fields, events.length + 1, nowMs);
        if (parsed) events.push(parsed);
      }
      inEvent = false;
      fields = {};
      continue;
    }
    if (!inEvent) continue;
    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;
    const keyPart = line.slice(0, colonIdx).split(';')[0].toUpperCase();
    const valPart = line.slice(colonIdx + 1);
    if (!fields[keyPart]) {
      fields[keyPart] = valPart;
    }
  }

  const upcoming = events
    .filter((ev) => ev.status === 'upcoming')
    .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
  const recentPast = events
    .filter((ev) => ev.status === 'past')
    .sort((a, b) => Date.parse(b.startAt) - Date.parse(a.startAt));

  return (upcoming.length > 0 ? upcoming : recentPast).slice(
    0,
    STATIC_CONFIG.COMMUNITY.MAX_LUMA_EVENTS
  );
}
