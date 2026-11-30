import { FoundingVenture } from '../types';
import { AppRoute, getCanonicalPath } from './routing';

export interface RouteSeoMetadata {
  title: string;
  description: string;
  canonicalPath: string;
}

const DEFAULT_TITLE = 'BarnesVentures – Christopher Barnes | SRE & Architect';
const DEFAULT_DESCRIPTION =
  'Engineering portfolio and Barnes Ventures portal for Christopher Barnes (AstroNight): ex-Citi Equity Derivatives SRE, Mirror Review 2026 & DevOps advisory.';
const MIRROR_REVIEW_TITLE = 'Mirror Review 2026 Editorial Hub – BarnesVentures';
const MIRROR_REVIEW_DESCRIPTION =
  'Explore the Mirror Review 2026 cover story, B2B commercial scope, editorial drafting lifecycle, proof PDFs, and text archive for Christopher Barnes.';

function setMetaContent(selector: string, content: string): void {
  if (typeof document === 'undefined') {
    return;
  }
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) {
    el.setAttribute('content', content);
  }
}

export function getRouteSeoMetadata(
  route: AppRoute,
  venture?: FoundingVenture | null
): RouteSeoMetadata {
  const canonicalPath = getCanonicalPath(route);

  if (route.page === 'mirror-review') {
    return {
      title: MIRROR_REVIEW_TITLE,
      description: MIRROR_REVIEW_DESCRIPTION,
      canonicalPath
    };
  }

  if (route.page === 'venture' && venture) {
    const cleanSummary = (venture.problemSummary || venture.tagline || DEFAULT_DESCRIPTION)
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 155);
    return {
      title: `${venture.project} – BarnesVentures`,
      description: cleanSummary,
      canonicalPath
    };
  }

  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    canonicalPath
  };
}

export function applyRouteSeoMetadata(
  route: AppRoute,
  origin: string,
  venture?: FoundingVenture | null
): RouteSeoMetadata {
  const meta = getRouteSeoMetadata(route, venture);

  if (typeof document === 'undefined') {
    return meta;
  }

  const safeOrigin = (origin || 'https://barnesventures.site').replace(/\/+$/, '');
  const fullUrl = `${safeOrigin}${meta.canonicalPath}`;

  document.title = meta.title;
  setMetaContent('meta[name="description"]', meta.description);
  setMetaContent('meta[property="og:title"]', meta.title);
  setMetaContent('meta[property="og:description"]', meta.description);
  setMetaContent('meta[property="og:url"]', fullUrl);
  setMetaContent('meta[name="twitter:title"]', meta.title);
  setMetaContent('meta[name="twitter:description"]', meta.description);

  const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonicalEl) {
    canonicalEl.setAttribute('href', fullUrl);
  }

  return meta;
}
