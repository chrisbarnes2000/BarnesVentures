import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { astroNightProfile, founderVentures } from './data/mockData';
import { ProfileHeroCard } from './components/ProfileHeroCard';
import { MirrorReviewLandingSection } from './components/MirrorReviewLandingSection';
import { VenturesSection } from './components/VenturesSection';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { CompetenciesMatrix } from './components/CompetenciesMatrix';
import { NeurodiversitySection } from './components/NeurodiversitySection';
import { CommunitySection } from './components/CommunitySection';
import { ConsultingSection } from './components/ConsultingSection';
import { VentureDetailPage } from './components/VentureDetailPage';
import { MirrorReviewPage } from './components/MirrorReviewPage';
import { LegalDocumentsPage } from './components/LegalDocumentsPage';
import { CareersDemoPage } from './components/CareersDemoPage';
import { SiteHeader, NAV_SECTIONS } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { PageBackgroundFlow } from './components/PageBackgroundFlow';
import { BackToTopButton } from './components/BackToTopButton';
import { ConsentBanner } from './components/ConsentBanner';
import { MemberControlModal } from './components/MemberControlModal';
import { PrivacyPreferencesModal } from './components/PrivacyPreferencesModal';
import { AppRoute, resolveRoute, getCanonicalPath } from './utils/routing';
import { shouldShowBackToTop, prefersReducedMotion } from './utils/scroll';
import {
  setAnalyticsAttribution,
  syncAnalyticsConsent,
  trackAnalyticsEvent,
  trackPageView
} from './utils/analytics';
import {
  extractCommunityAttribution,
  useHomeSectionFunnels
} from './utils/funnels';
import { applyRouteSeoMetadata } from './utils/seo';
import {
  ConsentPreferences,
  readStoredConsent,
  saveConsentPreferences
} from './utils/consent';

export { NAV_SECTIONS };
export type { NavSection } from './components/SiteHeader';

const MAX_SCROLLSPY_ITERATIONS = 12;

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>(() =>
    resolveRoute(typeof window !== 'undefined' ? window.location.pathname : '/')
  );
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [sensoryMenuOpen, setSensoryMenuOpen] = useState<boolean>(false);
  const [largeText, setLargeText] = useState<boolean>(false);
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);
  const [consentPreferences, setConsentPreferences] = useState<ConsentPreferences | null>(() => {
    const stored = readStoredConsent();
    if (stored) {
      syncAnalyticsConsent(stored.analytics);
    }
    return stored;
  });
  const [privacyModalOpen, setPrivacyModalOpen] = useState<boolean>(false);
  const [memberModalOpen, setMemberModalOpen] = useState<boolean>(false);
  const communityLandingSentRef = useRef<boolean>(false);

  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const attribution = extractCommunityAttribution(
      window.location.search,
      document.referrer || ''
    );
    setAnalyticsAttribution({ ...attribution });
  }, []);

  useHomeSectionFunnels(
    activeRoute.page === 'home',
    Boolean(consentPreferences?.analytics)
  );

  const scrollToElement = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (!el) return;
    const headerOffset = 76;
    const elementPosition = el.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  };

  const navigateTo = (path: string) => {
    const resolved = resolveRoute(path);
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setActiveRoute(resolved);
    setSensoryMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.requestAnimationFrame(() => {
      mainRef.current?.focus({ preventScroll: true });
    });
  };

  const handleSelectSection = (targetIdOrKey: string) => {
    const navSection = NAV_SECTIONS.find(
      (s) => s.id === targetIdOrKey || s.elementId === targetIdOrKey
    );
    const elementId = navSection ? navSection.elementId : targetIdOrKey;

    if (navSection) {
      setActiveSection(navSection.id);
    }

    if (activeRoute.page !== 'home') {
      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', '/');
      }
      setActiveRoute({ page: 'home' });
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => scrollToElement(elementId));
      });
      return;
    }

    scrollToElement(elementId);
  };

  // Sync browser back/forward history
  useEffect(() => {
    const handlePopState = () => {
      setActiveRoute(resolveRoute(window.location.pathname));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Sync route SEO tags and report SPA route/funnel views when analytics consent is active
  useEffect(() => {
    const canonical = getCanonicalPath(activeRoute);
    const routeVenture =
      activeRoute.page === 'venture'
        ? founderVentures.find((v) => v.slug === activeRoute.slug) || founderVentures[0]
        : null;
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://barnesventures.site';
    const seoMeta = applyRouteSeoMetadata(activeRoute, origin, routeVenture);
    trackPageView(canonical, seoMeta.title);

    if (consentPreferences?.analytics) {
      if (!communityLandingSentRef.current) {
        communityLandingSentRef.current = true;
        trackAnalyticsEvent('community_landing', { landing_path: canonical });
      }
      if (activeRoute.page === 'venture' && routeVenture) {
        trackAnalyticsEvent('venture_page_viewed', {
          venture: routeVenture.slug,
          venture_name: routeVenture.project,
          branch: routeVenture.branch
        });
      } else if (activeRoute.page === 'mirror-review') {
        trackAnalyticsEvent('mr_hub_viewed', { landing_path: canonical });
      } else if (
        activeRoute.page === 'privacy-policy' ||
        activeRoute.page === 'terms-of-service'
      ) {
        trackAnalyticsEvent('legal_page_viewed', { document: activeRoute.page });
      } else if (activeRoute.page === 'careers') {
        trackAnalyticsEvent('careers_demo_viewed', { landing_path: canonical });
      }
    }
  }, [activeRoute, consentPreferences?.analytics]);

  const handleSaveConsent = (analyticsEnabled: boolean) => {
    const saved = saveConsentPreferences(analyticsEnabled);
    syncAnalyticsConsent(saved.analytics);
    setConsentPreferences(saved);
    setPrivacyModalOpen(false);
    if (saved.analytics) {
      const canonical = getCanonicalPath(activeRoute);
      trackPageView(canonical, document.title);
    }
  };

  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth'
    });
    if (activeRoute.page === 'home') {
      setActiveSection('overview');
    }
    window.requestAnimationFrame(() => {
      mainRef.current?.focus({ preventScroll: true });
    });
  };

  // Scrollspy & Back-to-top visibility past Overview
  useEffect(() => {
    let ticking = false;

    const updateScrollState = () => {
      const scrollY = window.scrollY;
      const isHome = activeRoute.page === 'home';
      const overviewEl = isHome ? document.getElementById('astronight-profile-card') : null;
      const overviewBottom = overviewEl ? overviewEl.getBoundingClientRect().bottom : null;

      setShowBackToTop(shouldShowBackToTop(overviewBottom, scrollY, isHome));

      if (!isHome) {
        return;
      }

      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (scrollY < 100) {
        setActiveSection('overview');
        return;
      }

      if (windowHeight + scrollY >= docHeight - 80) {
        setActiveSection('consulting');
        return;
      }

      const headerOffset = 110;
      let currentActive = NAV_SECTIONS[0].id;
      let minDistance = Infinity;

      for (let i = 0; i < NAV_SECTIONS.length && i < MAX_SCROLLSPY_ITERATIONS; i++) {
        const section = NAV_SECTIONS[i];
        const el = document.getElementById(section.elementId);
        if (!el) continue;

        const rect = el.getBoundingClientRect();
        if (rect.top <= headerOffset && rect.bottom > headerOffset) {
          currentActive = section.id;
          break;
        }

        const distance = Math.abs(rect.top - headerOffset);
        if (distance < minDistance) {
          minDistance = distance;
          currentActive = section.id;
        }
      }

      setActiveSection(currentActive);
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateScrollState();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateScrollState();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [activeRoute.page]);

  const activeVenture =
    activeRoute.page === 'venture'
      ? founderVentures.find((v) => v.slug === activeRoute.slug) || founderVentures[0]
      : null;

  return (
    <div
      className={`min-h-screen transition-colors duration-200 portfolio-page-canvas text-slate-100 ${
        largeText ? 'text-size-large' : ''
      }`}
    >
      <a
        id="skip-to-content-link"
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-sky-500 focus:text-slate-950 focus:font-bold focus:rounded-lg focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to main content
      </a>

      <SiteHeader
        activeSection={activeSection}
        activeRoute={activeRoute}
        largeText={largeText}
        sensoryMenuOpen={sensoryMenuOpen}
        onSelectSection={handleSelectSection}
        onNavigateHome={() => navigateTo('/')}
        onToggleLargeText={() => setLargeText(!largeText)}
        onToggleSensoryMenu={() => setSensoryMenuOpen(!sensoryMenuOpen)}
        onCloseSensoryMenu={() => setSensoryMenuOpen(false)}
        onOpenMemberModal={() => {
          setSensoryMenuOpen(false);
          trackAnalyticsEvent('member_gate_opened', { source: 'header_nav' });
          setMemberModalOpen(true);
        }}
      />

      <div className="relative">
        <PageBackgroundFlow />

        <main
          ref={mainRef}
          id="main-content"
          role="main"
          tabIndex={-1}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 outline-none"
        >
          {activeRoute.page === 'mirror-review' && (
            <MirrorReviewPage
              ventures={founderVentures}
              onNavigate={navigateTo}
              onNavigateHomeSection={handleSelectSection}
            />
          )}

          {activeRoute.page === 'venture' && activeVenture && (
            <VentureDetailPage
              venture={activeVenture}
              allVentures={founderVentures}
              onNavigate={navigateTo}
            />
          )}

          {(activeRoute.page === 'privacy-policy' ||
            activeRoute.page === 'terms-of-service') && (
            <LegalDocumentsPage
              mode={activeRoute.page}
              consentPreferences={consentPreferences}
              onNavigate={navigateTo}
              onOpenPrivacyPreferences={() => setPrivacyModalOpen(true)}
            />
          )}

          {activeRoute.page === 'careers' && (
            <CareersDemoPage
              ventures={founderVentures}
              onNavigate={navigateTo}
            />
          )}

          {activeRoute.page === 'home' && (
            <div className="space-y-12">
              <div className="space-y-4">
                <ProfileHeroCard
                  profile={astroNightProfile}
                  onNavigateToSection={handleSelectSection}
                />

                <div className="flex flex-col items-center pt-1" aria-label="Continue exploring portfolio">
                  <button
                    id="btn-scroll-past-overview"
                    type="button"
                    onClick={() => handleSelectSection('mirror-review')}
                    className="group min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-sky-300 hover:text-sky-200 shadow-lg transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
                  >
                    <span>Continue down to MirrorReview &amp; Ventures</span>
                    <ChevronDown
                      className="w-4 h-4 text-sky-400 transition-transform duration-200 group-hover:translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    aria-hidden="true"
                    className="w-px h-6 bg-gradient-to-b from-sky-400/60 to-transparent mt-1"
                  />
                </div>
              </div>

              <MirrorReviewLandingSection onNavigate={navigateTo} />

              <VenturesSection
                ventures={founderVentures}
                onNavigate={navigateTo}
              />

              <ExperienceTimeline
                workExperience={astroNightProfile.cvDetails.workExperience}
                education={astroNightProfile.cvDetails.education}
                volunteerLeadership={astroNightProfile.cvDetails.volunteerLeadership}
              />

              <CompetenciesMatrix competencies={astroNightProfile.cvDetails.competencies} />

              <NeurodiversitySection accommodations={astroNightProfile.cvDetails.accommodations} />

              <CommunitySection />

              <ConsultingSection onNavigate={navigateTo} />
            </div>
          )}
        </main>

        <SiteFooter
          ventures={founderVentures}
          onNavigate={navigateTo}
          analyticsConsentEnabled={Boolean(consentPreferences?.analytics)}
          onOpenPrivacyPreferences={() => setPrivacyModalOpen(true)}
        />
      </div>

      <BackToTopButton visible={showBackToTop} onClick={handleBackToTop} />

      <ConsentBanner
        visible={consentPreferences === null && !privacyModalOpen}
        onAcceptAnalytics={() => handleSaveConsent(true)}
        onEssentialOnly={() => handleSaveConsent(false)}
        onOpenPreferences={() => setPrivacyModalOpen(true)}
        onNavigate={navigateTo}
      />

      <PrivacyPreferencesModal
        isOpen={privacyModalOpen}
        initialAnalyticsEnabled={Boolean(consentPreferences?.analytics)}
        onSavePreferences={handleSaveConsent}
        onClose={() => setPrivacyModalOpen(false)}
        onNavigate={navigateTo}
      />

      <MemberControlModal
        isOpen={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        onNavigate={(path) => {
          setMemberModalOpen(false);
          navigateTo(path);
        }}
      />
    </div>
  );
}
