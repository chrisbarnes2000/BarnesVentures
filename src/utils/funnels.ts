import { useEffect, useRef } from 'react';
import { trackAnalyticsEvent } from './analytics';

export const MAX_OBSERVED_SECTIONS = 10;

export interface CommunityAttribution {
  traffic_source: string;
  traffic_medium: string;
  traffic_campaign: string;
  traffic_ref: string;
}

export interface SectionFunnelSpec {
  elementId: string;
  sectionKey: string;
  funnelEvent: string;
}

export const PORTFOLIO_SECTION_FUNNELS: readonly SectionFunnelSpec[] = [
  {
    elementId: 'astronight-profile-card',
    sectionKey: 'overview',
    funnelEvent: 'funnel_overview_viewed'
  },
  {
    elementId: 'mirror-review-section',
    sectionKey: 'mirror_review',
    funnelEvent: 'funnel_mirror_review_viewed'
  },
  {
    elementId: 'ventures-section',
    sectionKey: 'ventures',
    funnelEvent: 'funnel_ventures_viewed'
  },
  {
    elementId: 'experience-section',
    sectionKey: 'experience',
    funnelEvent: 'funnel_experience_viewed'
  },
  {
    elementId: 'competencies-section',
    sectionKey: 'competencies',
    funnelEvent: 'funnel_competencies_viewed'
  },
  {
    elementId: 'neurodiversity-section',
    sectionKey: 'neurodiversity',
    funnelEvent: 'funnel_neurodiversity_viewed'
  },
  {
    elementId: 'community-section',
    sectionKey: 'community',
    funnelEvent: 'funnel_community_viewed'
  },
  {
    elementId: 'consulting-section',
    sectionKey: 'consulting',
    funnelEvent: 'funnel_consulting_viewed'
  }
] as const;

function sanitizeParam(value: string | null, fallback: string): string {
  if (!value || !value.trim()) {
    return fallback;
  }
  return value.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '_').slice(0, 64);
}

function extractReferrerHost(referrer: string): string {
  if (!referrer || !referrer.trim()) {
    return '';
  }
  try {
    return new URL(referrer).hostname.replace(/^www\./, '').slice(0, 64);
  } catch {
    return '';
  }
}

export function extractCommunityAttribution(
  search: string,
  referrer: string
): CommunityAttribution {
  const params = new URLSearchParams(search || '');
  const refHost = extractReferrerHost(referrer);

  const source = sanitizeParam(
    params.get('utm_source') || params.get('ref'),
    refHost || 'direct'
  );
  const medium = sanitizeParam(
    params.get('utm_medium'),
    refHost ? 'referral' : 'none'
  );
  const campaign = sanitizeParam(params.get('utm_campaign'), 'organic');
  const refTag = sanitizeParam(params.get('ref') || params.get('utm_content'), 'none');

  return {
    traffic_source: source,
    traffic_medium: medium,
    traffic_campaign: campaign,
    traffic_ref: refTag
  };
}

export function dispatchSectionImpression(
  spec: SectionFunnelSpec,
  sectionIndex: number,
  firedSections: Set<string>
): boolean {
  if (firedSections.has(spec.sectionKey)) {
    return false;
  }
  firedSections.add(spec.sectionKey);

  trackAnalyticsEvent('portfolio_section_viewed', {
    section_id: spec.sectionKey,
    section_index: sectionIndex
  });
  trackAnalyticsEvent(spec.funnelEvent, {
    section_id: spec.sectionKey
  });
  return true;
}

export function useHomeSectionFunnels(
  isHome: boolean,
  analyticsEnabled: boolean
): void {
  const firedSectionsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!isHome || !analyticsEnabled || typeof window === 'undefined') {
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const elementToIndex = new Map<string, { spec: SectionFunnelSpec; index: number }>();
    for (
      let i = 0;
      i < PORTFOLIO_SECTION_FUNNELS.length && i < MAX_OBSERVED_SECTIONS;
      i++
    ) {
      const spec = PORTFOLIO_SECTION_FUNNELS[i];
      elementToIndex.set(spec.elementId, { spec, index: i + 1 });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length && i < MAX_OBSERVED_SECTIONS; i++) {
          const entry = entries[i];
          if (!entry.isIntersecting) {
            continue;
          }
          const matched = elementToIndex.get(entry.target.id);
          if (matched) {
            dispatchSectionImpression(matched.spec, matched.index, firedSectionsRef.current);
          }
        }
      },
      { threshold: 0.25 }
    );

    for (
      let i = 0;
      i < PORTFOLIO_SECTION_FUNNELS.length && i < MAX_OBSERVED_SECTIONS;
      i++
    ) {
      const el = document.getElementById(PORTFOLIO_SECTION_FUNNELS[i].elementId);
      if (el) {
        observer.observe(el);
      }
    }

    return () => {
      observer.disconnect();
    };
  }, [isHome, analyticsEnabled]);
}
