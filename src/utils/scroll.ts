export const OVERVIEW_SCROLL_EXIT_TOP_PX = 88;
export const SUBPAGE_BACK_TO_TOP_SCROLL_Y = 320;
export const FALLBACK_HOME_BACK_TO_TOP_SCROLL_Y = 520;

export function shouldShowBackToTop(
  overviewBottomPx: number | null,
  scrollY: number,
  isHomePage: boolean
): boolean {
  if (!Number.isFinite(scrollY) || scrollY < 0) {
    return false;
  }

  if (!isHomePage) {
    return scrollY > SUBPAGE_BACK_TO_TOP_SCROLL_Y;
  }

  if (overviewBottomPx !== null && Number.isFinite(overviewBottomPx)) {
    return overviewBottomPx <= OVERVIEW_SCROLL_EXIT_TOP_PX;
  }

  return scrollY > FALLBACK_HOME_BACK_TO_TOP_SCROLL_Y;
}

export function computeScrollProgress(
  scrollY: number,
  docHeight: number,
  viewportHeight: number
): number {
  const scrollable = docHeight - viewportHeight;
  if (!Number.isFinite(scrollable) || scrollable <= 0) {
    return 0;
  }
  if (!Number.isFinite(scrollY) || scrollY <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, scrollY / scrollable));
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
