export interface ConsentPreferences {
  version: number;
  essential: true;
  analytics: boolean;
  updatedAt: string;
}

export const CONSENT_STORAGE_KEY = 'bv_privacy_consent_v1';
export const CONSENT_VERSION = 1;

export function createConsentPreferences(analytics: boolean): ConsentPreferences {
  return {
    version: CONSENT_VERSION,
    essential: true,
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString()
  };
}

export function parseConsentPreferences(raw: string | null): ConsentPreferences | null {
  if (!raw || typeof raw !== 'string') {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    const candidate = parsed as Partial<ConsentPreferences>;
    if (
      candidate.version !== CONSENT_VERSION ||
      candidate.essential !== true ||
      typeof candidate.analytics !== 'boolean'
    ) {
      return null;
    }
    return {
      version: CONSENT_VERSION,
      essential: true,
      analytics: candidate.analytics,
      updatedAt:
        typeof candidate.updatedAt === 'string' && candidate.updatedAt.length > 0
          ? candidate.updatedAt.slice(0, 40)
          : new Date(0).toISOString()
    };
  } catch {
    return null;
  }
}

export function readStoredConsent(): ConsentPreferences | null {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }
  try {
    return parseConsentPreferences(window.localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveConsentPreferences(analytics: boolean): ConsentPreferences {
  const prefs = createConsentPreferences(analytics);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota / privacy mode restrictions cleanly
    }
  }
  return prefs;
}
