import React, { useState, useEffect, useRef } from 'react';
import { astroNightProfile, founderVentures } from './data/mockData';
import { ProfileHeroCard } from './components/ProfileHeroCard';
import { MirrorReviewLandingSection } from './components/MirrorReviewLandingSection';
import { VenturesSection } from './components/VenturesSection';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { CompetenciesMatrix } from './components/CompetenciesMatrix';
import { NeurodiversitySection } from './components/NeurodiversitySection';
import { ConsultingSection } from './components/ConsultingSection';
import { AskSreAiModal } from './components/AskSreAiModal';
import { VentureDetailPage } from './components/VentureDetailPage';
import { MirrorReviewPage } from './components/MirrorReviewPage';
import { SiteHeader, NAV_SECTIONS } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { AppRoute, resolveRoute } from './utils/routing';

export { NAV_SECTIONS };
export type { NavSection } from './components/SiteHeader';

const MAX_SCROLLSPY_ITERATIONS = 12;

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>(() =>
    resolveRoute(typeof window !== 'undefined' ? window.location.pathname : '/')
  );
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [chrisReadingMode, setChrisReadingMode] = useState<boolean>(false);
  const [sensoryMenuOpen, setSensoryMenuOpen] = useState<boolean>(false);
  const [largeText, setLargeText] = useState<boolean>(false);
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string | undefined>(undefined);

  const mainRef = useRef<HTMLElement | null>(null);

  const handleOpenAiConsult = (prompt?: string) => {
    setAiInitialPrompt(prompt);
    setAiModalOpen(true);
  };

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

  // Scrollspy active only on the home portfolio view
  useEffect(() => {
    if (activeRoute.page !== 'home') {
      return undefined;
    }

    let ticking = false;

    const updateActiveSectionOnScroll = () => {
      const scrollY = window.scrollY;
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
          updateActiveSectionOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateActiveSectionOnScroll();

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
      className={`min-h-screen transition-colors duration-200 ${
        chrisReadingMode ? 'chris-reading-mode' : 'bg-slate-950 text-slate-100'
      } ${largeText ? 'text-size-large' : ''}`}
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
        chrisReadingMode={chrisReadingMode}
        largeText={largeText}
        sensoryMenuOpen={sensoryMenuOpen}
        onSelectSection={handleSelectSection}
        onNavigateHome={() => navigateTo('/')}
        onToggleReadingMode={() => setChrisReadingMode(!chrisReadingMode)}
        onToggleLargeText={() => setLargeText(!largeText)}
        onToggleSensoryMenu={() => setSensoryMenuOpen(!sensoryMenuOpen)}
        onCloseSensoryMenu={() => setSensoryMenuOpen(false)}
        onOpenAiConsult={() => handleOpenAiConsult()}
      />

      <main
        ref={mainRef}
        id="main-content"
        role="main"
        tabIndex={-1}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 outline-none"
      >
        {activeRoute.page === 'mirror-review' && (
          <MirrorReviewPage
            ventures={founderVentures}
            chrisReadingMode={chrisReadingMode}
            onToggleReadingMode={() => setChrisReadingMode(!chrisReadingMode)}
            onNavigate={navigateTo}
            onNavigateHomeSection={handleSelectSection}
            onOpenAiConsult={handleOpenAiConsult}
          />
        )}

        {activeRoute.page === 'venture' && activeVenture && (
          <VentureDetailPage
            venture={activeVenture}
            allVentures={founderVentures}
            onNavigate={navigateTo}
            onOpenAiConsult={handleOpenAiConsult}
          />
        )}

        {activeRoute.page === 'home' && (
          <div className="space-y-12">
            <div>
              <ProfileHeroCard
                profile={astroNightProfile}
                chrisReadingMode={chrisReadingMode}
                onToggleReadingMode={() => setChrisReadingMode(!chrisReadingMode)}
                onOpenAiConsult={handleOpenAiConsult}
                onNavigateToSection={handleSelectSection}
              />
            </div>

            <MirrorReviewLandingSection
              onNavigate={navigateTo}
              onOpenAiConsult={handleOpenAiConsult}
            />

            <VenturesSection
              ventures={founderVentures}
              onNavigate={navigateTo}
              onOpenAiConsult={handleOpenAiConsult}
            />

            <ExperienceTimeline
              workExperience={astroNightProfile.cvDetails.workExperience}
              education={astroNightProfile.cvDetails.education}
              volunteerLeadership={astroNightProfile.cvDetails.volunteerLeadership}
            />

            <CompetenciesMatrix competencies={astroNightProfile.cvDetails.competencies} />

            <NeurodiversitySection
              accommodations={astroNightProfile.cvDetails.accommodations}
              chrisReadingMode={chrisReadingMode}
              onToggleReadingMode={() => setChrisReadingMode(!chrisReadingMode)}
            />

            <ConsultingSection />
          </div>
        )}
      </main>

      <SiteFooter ventures={founderVentures} onNavigate={navigateTo} />

      <AskSreAiModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        initialPrompt={aiInitialPrompt}
      />
    </div>
  );
}
