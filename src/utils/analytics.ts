import { setAnalyticsCollectionEnabled } from 'firebase/analytics';
import { getFirebaseAnalytics } from './firebase';

export const GA_MEASUREMENT_ID = 'G-N0QKPX8G9P';
export const VEMETRIC_PROJECT_TOKEN = 'A04avu3zuNVrKvWs';
const VEMETRIC_SCRIPT_ID = 'vmtrc-scr';
const VEMETRIC_SCRIPT_SRC = 'https://cdn.vemetric.com/main.js';

export type AnalyticsEventParams = Record<string, string | number | boolean>;

let analyticsConsentGranted = false;
let sharedAttribution: AnalyticsEventParams = {};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    vmtrcq?: unknown[];
    vmtrc?: (command: string, ...args: unknown[]) => void;
  }
}

function ensureVemetricLoaded(): void {
  if (typeof document === 'undefined' || document.getElementById(VEMETRIC_SCRIPT_ID)) {
    return;
  }
  const script = document.createElement('script');
  script.id = VEMETRIC_SCRIPT_ID;
  script.defer = true;
  script.src = VEMETRIC_SCRIPT_SRC;
  script.setAttribute('data-token', VEMETRIC_PROJECT_TOKEN);
  document.head.appendChild(script);
}

export function setAnalyticsAttribution(params: AnalyticsEventParams): void {
  sharedAttribution = { ...params };
}

export function isAnalyticsConsentGranted(): boolean {
  return analyticsConsentGranted;
}

export function syncAnalyticsConsent(granted: boolean): void {
  analyticsConsentGranted = Boolean(granted);
  if (typeof window === 'undefined') {
    return;
  }

  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: analyticsConsentGranted ? 'granted' : 'denied'
    });
  }

  if (analyticsConsentGranted) {
    ensureVemetricLoaded();
  }

  void getFirebaseAnalytics().then((analytics) => {
    if (analytics) {
      setAnalyticsCollectionEnabled(analytics, analyticsConsentGranted);
    }
  });
}

export function trackPageView(pathname: string, pageTitle?: string): void {
  if (typeof window === 'undefined' || !analyticsConsentGranted) {
    return;
  }
  const safePath = (pathname || '/').slice(0, 200);
  const safeTitle = (pageTitle || document.title || 'BarnesVentures').slice(0, 160);

  // Single GA4 dispatch via gtag (firebase/analytics shares G-N0QKPX8G9P)
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: safePath,
      page_title: safeTitle,
      ...sharedAttribution,
      send_to: GA_MEASUREMENT_ID
    });
  }
}

export function trackAnalyticsEvent(
  eventName: string,
  params?: AnalyticsEventParams
): void {
  if (typeof window === 'undefined' || !analyticsConsentGranted || !eventName.trim()) {
    return;
  }
  const safeName = eventName.trim().slice(0, 64);
  const mergedParams: AnalyticsEventParams = {
    ...sharedAttribution,
    ...(params || {})
  };

  if (typeof window.gtag === 'function') {
    window.gtag('event', safeName, {
      ...mergedParams,
      send_to: GA_MEASUREMENT_ID
    });
  }

  if (typeof window.vmtrc === 'function') {
    window.vmtrc('trackEvent', safeName, mergedParams);
  }
}
