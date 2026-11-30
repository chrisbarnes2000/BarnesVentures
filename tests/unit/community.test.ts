import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearCommunityFeedCache,
  extractLumaEventId,
  fetchLumaFeed,
  fetchSubstackFeed,
  isSafePublicHttpsUrl,
  parseLumaIcsFeed,
  parseSubstackRssXml,
  sanitizeLumaCalendarId,
  sanitizeSubstackHandle,
  stripHtmlToPlainText
} from '../../server/community';
import {
  createInitialCommunityPayload,
  formatCommunityDate,
  hasCheckoutWidgetEvents,
  isValidSafeExternalUrl
} from '../../src/utils/community';

describe('Substack & Luma Community Hub Integration', () => {
  beforeEach(() => {
    clearCommunityFeedCache();
    delete process.env.SUBSTACK_HANDLE;
    delete process.env.SUBSTACK_CUSTOM_DOMAIN;
    delete process.env.LUMA_CALENDAR_ID;
    delete process.env.LUMA_ICS_URL;
    delete process.env.LUMA_EVENT_IDS;
    delete process.env.LUMA_API_KEY;
  });

  it('sanitizes Substack and Luma handles cleanly and blocks unsafe/internal URLs', () => {
    expect(sanitizeSubstackHandle('@AstroNight')).toBe('astronight');
    expect(sanitizeSubstackHandle('https://barnes-ventures.substack.com/feed')).toBe(
      'barnes-ventures'
    );
    expect(sanitizeSubstackHandle('javascript:alert(1)')).toBe('');

    expect(sanitizeLumaCalendarId('barnesventures')).toBe('barnesventures');
    expect(sanitizeLumaCalendarId('https://lu.ma/barnes-sre')).toBe('barnes-sre');
    expect(sanitizeLumaCalendarId('https://evil.example.com/calendar')).toBe('');

    expect(isSafePublicHttpsUrl('https://astronight.substack.com/feed', ['substack.com'])).toBe(true);
    expect(isSafePublicHttpsUrl('http://astronight.substack.com/feed', ['substack.com'])).toBe(false);
    expect(isSafePublicHttpsUrl('https://localhost:3000/feed')).toBe(false);
    expect(isSafePublicHttpsUrl('https://127.0.0.1/ics')).toBe(false);
    expect(isSafePublicHttpsUrl('https://192.168.1.10/ics')).toBe(false);
    expect(isSafePublicHttpsUrl('https://172.16.0.5/ics')).toBe(false);
    expect(isSafePublicHttpsUrl('https://10.0.0.1/ics')).toBe(false);
  });

  it('strips HTML/script tags into plain text and bounds Substack RSS items to 4 sorted entries', () => {
    expect(
      stripHtmlToPlainText('<p>Hello <strong>World</strong><script>alert(1)</script> &amp; SRE!</p>')
    ).toBe('Hello World & SRE!');

    const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0"><channel>
        <item>
          <title><![CDATA[Older Dispatch]]></title>
          <link>https://astronight.substack.com/p/older</link>
          <pubDate>Mon, 01 Dec 2025 12:00:00 GMT</pubDate>
          <description><![CDATA[<p>Summary one</p>]]></description>
        </item>
        <item>
          <title><![CDATA[Unsafe Link Essay]]></title>
          <link>javascript:alert(1)</link>
          <pubDate>Thu, 04 Dec 2025 12:00:00 GMT</pubDate>
          <description><![CDATA[<p>Should be dropped</p>]]></description>
        </item>
        <item>
          <title><![CDATA[Newest Dispatch]]></title>
          <link>https://astronight.substack.com/p/newest</link>
          <pubDate>Fri, 05 Dec 2025 12:00:00 GMT</pubDate>
          <description><![CDATA[<p>Fault tolerant queues &amp; <em>observability</em>.</p>]]></description>
        </item>
      </channel></rss>`;

    const posts = parseSubstackRssXml(sampleXml);
    expect(posts.length).toBe(2);
    expect(posts[0].title).toBe('Newest Dispatch');
    expect(posts[0].excerpt).toContain('Fault tolerant queues & observability.');
    expect(posts[0].excerpt).not.toContain('<em>');
    expect(posts[1].title).toBe('Older Dispatch');
  });

  it('parses folded RFC 5545 Luma ICS feeds, extracts evt-* IDs, and prioritizes upcoming sessions', () => {
    const sampleIcs = [
      'BEGIN:VCALENDAR',
      'BEGIN:VEVENT',
      'UID:evt-Past99999@lu.ma',
      'DTSTART:20250110T180000Z',
      'SUMMARY:Past Workshop',
      'URL:https://lu.ma/past-workshop',
      'END:VEVENT',
      'BEGIN:VEVENT',
      'UID:evt-Next12345@lu.ma',
      'DTSTART:20261220T180000Z',
      'DTEND:20261220T190000Z',
      'SUMMARY:Neurodivergent Systems Architecture Salon',
      'LOCATION:Virtual\\, Zoom',
      'DESCRIPTION:Exploring deterministic failover patterns',
      ' and ODEN observability.',
      'URL:https://lu.ma/systems-salon',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const nowFixed = Date.parse('2026-12-01T00:00:00Z');
    const events = parseLumaIcsFeed(sampleIcs, nowFixed);

    expect(events.length).toBe(1);
    expect(events[0].eventApiId).toBe('evt-Next12345');
    expect(events[0].title).toBe('Neurodivergent Systems Architecture Salon');
    expect(events[0].locationLabel).toBe('Virtual, Zoom');
    expect(events[0].summary).toContain('and ODEN observability.');
    expect(events[0].status).toBe('upcoming');
    expect(extractLumaEventId('https://lu.ma/event/evt-Abc98765')).toBe('evt-Abc98765');
  });

  it('returns clean unconfigured empty states without fake entries when env handles are unset', async () => {
    const [substack, luma] = await Promise.all([fetchSubstackFeed(), fetchLumaFeed()]);
    expect(substack).toEqual({
      status: 'unconfigured',
      configured: false,
      handle: '',
      publicationUrl: null,
      subscribeEmbedUrl: null,
      posts: []
    });
    expect(luma).toEqual({
      status: 'unconfigured',
      configured: false,
      calendarUrl: null,
      events: []
    });
  });

  it('populates manual featured Luma RSVP events cleanly when LUMA_EVENT_IDS is configured', async () => {
    process.env.LUMA_CALENDAR_ID = 'barnesventures';
    process.env.LUMA_EVENT_IDS = 'evt-Alpha1234,evt-Beta5678';

    const luma = await fetchLumaFeed();
    expect(luma.status).toBe('ready');
    expect(luma.configured).toBe(true);
    expect(luma.calendarUrl).toBe('https://lu.ma/barnesventures');
    expect(luma.events.length).toBe(2);
    expect(luma.events[0].eventApiId).toBe('evt-Alpha1234');
    expect(hasCheckoutWidgetEvents(luma.events)).toBe(true);
  });

  it('validates client community date formatting, initial skeleton state, and safe HTTPS links', () => {
    const initial = createInitialCommunityPayload();
    expect(initial.substack.status).toBe('loading');
    expect(initial.luma.status).toBe('loading');

    expect(isValidSafeExternalUrl('https://lu.ma/barnesventures')).toBe(true);
    expect(isValidSafeExternalUrl('javascript:void(0)')).toBe(false);
    expect(formatCommunityDate('')).toBe('Schedule via Luma');
    expect(formatCommunityDate('2026-12-20T18:00:00Z', false)).toContain('2026');
  });
});
