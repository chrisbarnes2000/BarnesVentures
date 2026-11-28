import { logEvent } from 'firebase/analytics';
import { getFirebaseAnalytics } from './firebase';

export const GA_MEASUREMENT_ID = 'G-N0QKPX8G9P';
export const VEMETRIC_PROJECT_TOKEN = 'A04avu3zuNVrKvWs';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    vmtrcq?: unknown[];
    vmtrc?: (command: string, ...args: unknown[]) => void;
  }
}

export function trackPageView(pathname: string, pageTitle?: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  const safePath = (pathname || '/').slice(0, 200);
  const safeTitle = (pageTitle || document.title || 'BarnesVentures').slice(0, 160);

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: safePath,
      page_title: safeTitle,
      send_to: GA_MEASUREMENT_ID
    });
  }

  void getFirebaseAnalytics().then((analytics) => {
    if (analytics) {
      logEvent(analytics, 'page_view', {
        page_path: safePath,
        page_title: safeTitle
      });
    }
  });
}

export function trackAnalyticsEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || !eventName.trim()) {
    return;
  }
  const safeName = eventName.trim().slice(0, 64);

  if (typeof window.gtag === 'function') {
    window.gtag('event', safeName, params || {});
  }

  if (typeof window.vmtrc === 'function') {
    window.vmtrc('trackEvent', safeName, params || {});
  }

  void getFirebaseAnalytics().then((analytics) => {
    if (analytics) {
      logEvent(analytics, safeName, params || {});
    }
  });
}
