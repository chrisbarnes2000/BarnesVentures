export type AppRoute =
  | { page: 'home' }
  | { page: 'mirror-review' }
  | { page: 'venture'; slug: string };

interface RouteEntry {
  normalizedPath: string;
  route: AppRoute;
  canonicalPath: string;
}

const ROUTE_TABLE: readonly RouteEntry[] = [
  { normalizedPath: '/', route: { page: 'home' }, canonicalPath: '/' },
  { normalizedPath: '/mirror-review', route: { page: 'mirror-review' }, canonicalPath: '/mirror-review' },
  { normalizedPath: '/mirrorreview', route: { page: 'mirror-review' }, canonicalPath: '/mirror-review' },
  { normalizedPath: '/rapportverse', route: { page: 'venture', slug: 'RapportVerse' }, canonicalPath: '/RapportVerse' },
  { normalizedPath: '/ascend-ats', route: { page: 'venture', slug: 'Ascend-ATS' }, canonicalPath: '/Ascend-ATS' },
  { normalizedPath: '/mentra-collective', route: { page: 'venture', slug: 'Mentra-Collective' }, canonicalPath: '/Mentra-Collective' },
  { normalizedPath: '/minibarnmaster', route: { page: 'venture', slug: 'MiniBarnMaster' }, canonicalPath: '/MiniBarnMaster' },
  { normalizedPath: '/lifecreatesart', route: { page: 'venture', slug: 'LifeCreatesArt' }, canonicalPath: '/LifeCreatesArt' },
  { normalizedPath: '/odennexus', route: { page: 'venture', slug: 'OdenNexus' }, canonicalPath: '/OdenNexus' },
  { normalizedPath: '/oden-nexus', route: { page: 'venture', slug: 'OdenNexus' }, canonicalPath: '/OdenNexus' }
] as const;

const MAX_ROUTE_SEARCH = 20;

export function normalizePathname(pathname: string): string {
  if (typeof pathname !== 'string' || pathname.trim() === '') {
    return '/';
  }
  const trimmed = pathname.trim().toLowerCase();
  if (trimmed === '/') {
    return '/';
  }
  return trimmed.replace(/\/+$/, '');
}

export function resolveRoute(pathname: string): AppRoute {
  const normalized = normalizePathname(pathname);
  for (let i = 0; i < ROUTE_TABLE.length && i < MAX_ROUTE_SEARCH; i++) {
    if (ROUTE_TABLE[i].normalizedPath === normalized) {
      return ROUTE_TABLE[i].route;
    }
  }
  return { page: 'home' };
}

export function getCanonicalPath(route: AppRoute): string {
  if (route.page === 'home') return '/';
  if (route.page === 'mirror-review') return '/mirror-review';
  for (let i = 0; i < ROUTE_TABLE.length && i < MAX_ROUTE_SEARCH; i++) {
    const entry = ROUTE_TABLE[i];
    if (entry.route.page === 'venture' && entry.route.slug === route.slug) {
      return entry.canonicalPath;
    }
  }
  return '/';
}
