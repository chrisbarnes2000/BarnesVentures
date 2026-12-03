import { describe, it, expect } from 'vitest';
import { astroNightProfile, founderVentures } from '../../src/data/mockData';
import { mirrorReviewFeature } from '../../src/data/mirrorReviewData';
import { mirrorReviewTextOutputs } from '../../src/data/mirrorReviewTexts';
import { PRIVACY_DOCUMENT, TERMS_DOCUMENT } from '../../src/data/legalData';
import {
  buildCareersVettedMessage,
  CAREERS_ENGAGEMENT_TRACKS,
  VENTURE_ROLE_PREVIEWS
} from '../../src/data/careersData';
import { NAV_SECTIONS } from '../../src/App';
import { resolveRoute, getCanonicalPath, normalizePathname } from '../../src/utils/routing';
import { shouldShowBackToTop, computeScrollProgress } from '../../src/utils/scroll';
import { getRouteSeoMetadata } from '../../src/utils/seo';
import {
  createConsentPreferences,
  parseConsentPreferences
} from '../../src/utils/consent';
import {
  GA_MEASUREMENT_ID,
  VEMETRIC_PROJECT_TOKEN,
  isAnalyticsConsentGranted,
  syncAnalyticsConsent
} from '../../src/utils/analytics';
import {
  PORTFOLIO_SECTION_FUNNELS,
  dispatchSectionImpression,
  extractCommunityAttribution
} from '../../src/utils/funnels';
import firebaseConfig from '../../firebase-applet-config.json';
import { db, FIREBASE_MEASUREMENT_ID } from '../../src/utils/firebase';

describe('Authoritative Persona & BarnesVentures Portfolio Invariants', () => {
  it('enforces Christopher Barnes ex-Citi SRE identity invariants', () => {
    expect(astroNightProfile.realName).toContain('Christopher');
    expect(astroNightProfile.avatar).toBe('/assets/aistudio/Chris1_e544347d.png');
    expect(astroNightProfile.pronouns).toBe('He/They');
    expect(astroNightProfile.heroTagline).toBe('I see systems where others see only code.');
    expect(astroNightProfile.sponsorshipStatement).toBeDefined();
    expect(astroNightProfile.cvDetails.workExperience[0].role).toContain('Equity Derivatives');
    expect(astroNightProfile.cvDetails.workExperience[0].bullets.some(b => b.includes('99.98%'))).toBe(true);
    expect(astroNightProfile.cvDetails.workExperience[0].bullets.some(b => b.includes('$2.5M+/day'))).toBe(true);
  });

  it('keeps ExperienceTimeline focused on industry roles without duplicating BarnesVentures founder ventures', () => {
    const work = astroNightProfile.cvDetails.workExperience;
    expect(work.length).toBe(3);
    expect(work[0].company).toContain('Citi');
    expect(work[1].role).toBe('Associate DevOps Engineer');
    expect(work[2].company).toBe('New Harmony Cafe');

    const serializedWork = JSON.stringify(work).toLowerCase();
    expect(serializedWork).not.toContain('straystrom');
    expect(serializedWork).not.toContain('barnesventures');
  });

  it('verifies all 6 ventures exist with three-branch taxonomy, pre-revenue posture, routes, and external links', () => {
    expect(founderVentures.length).toBe(6);

    const expectedVentures: Record<string, { branch: string; routePath: string; liveUrl: string }> = {
      RapportVerse: {
        branch: 'neurodiverse-support',
        routePath: '/RapportVerse',
        liveUrl: 'https://Rapprt.space/'
      },
      'Ascend ATS': {
        branch: 'neurodiverse-support',
        routePath: '/Ascend-ATS',
        liveUrl: 'https://ascend-ats.ai.studio/'
      },
      'Mentra Collective': {
        branch: 'neurodiverse-support',
        routePath: '/Mentra-Collective',
        liveUrl: 'https://mentra-collective.ai.studio/'
      },
      MiniBarnMaster: {
        branch: 'family-ventures',
        routePath: '/MiniBarnMaster',
        liveUrl: 'https://minibarnmaster.ai.studio/'
      },
      LifeCreatesArt: {
        branch: 'family-ventures',
        routePath: '/LifeCreatesArt',
        liveUrl: 'https://lifecreatesart.ai.studio/'
      },
      'ODEN Nexus': {
        branch: 'legal-educational',
        routePath: '/OdenNexus',
        liveUrl: 'https://oden-nexus.ai.studio/'
      }
    };

    for (const venture of founderVentures) {
      const spec = expectedVentures[venture.project];
      expect(spec).toBeDefined();
      expect(venture.branch).toBe(spec.branch);
      expect(venture.routePath).toBe(spec.routePath);
      expect(venture.liveUrl).toBe(spec.liveUrl);
      expect(venture.stage.length).toBeGreaterThan(5);
      expect(venture.problemSummary.length).toBeGreaterThan(20);
      expect(venture.devopsRoleSummary.length).toBeGreaterThan(20);
      expect(venture.systemsLesson.length).toBeGreaterThan(20);
    }

    const miniBarn = founderVentures.find(v => v.project === 'MiniBarnMaster');
    expect(miniBarn?.secondaryUrl).toBe('https://nwsheds.com/');
    expect(miniBarn?.client).toContain('NorthWestSheds');

    const oden = founderVentures.find(v => v.project === 'ODEN Nexus');
    expect(oden?.secondaryUrl).toBe('https://odensystem.com/');
    expect(oden?.attribution).toContain('RedLotus');
  });

  it('validates deterministic SPA route resolution and slug normalization', () => {
    expect(resolveRoute('/')).toEqual({ page: 'home' });
    expect(resolveRoute('/mirror-review')).toEqual({ page: 'mirror-review' });
    expect(resolveRoute('/MIRRORREVIEW/')).toEqual({ page: 'mirror-review' });
    expect(resolveRoute('/RapportVerse')).toEqual({ page: 'venture', slug: 'RapportVerse' });
    expect(resolveRoute('/rapportverse')).toEqual({ page: 'venture', slug: 'RapportVerse' });
    expect(resolveRoute('/Ascend-ATS')).toEqual({ page: 'venture', slug: 'Ascend-ATS' });
    expect(resolveRoute('/Mentra-Collective')).toEqual({ page: 'venture', slug: 'Mentra-Collective' });
    expect(resolveRoute('/MiniBarnMaster')).toEqual({ page: 'venture', slug: 'MiniBarnMaster' });
    expect(resolveRoute('/LifeCreatesArt')).toEqual({ page: 'venture', slug: 'LifeCreatesArt' });
    expect(resolveRoute('/OdenNexus')).toEqual({ page: 'venture', slug: 'OdenNexus' });
    expect(resolveRoute('/oden-nexus/')).toEqual({ page: 'venture', slug: 'OdenNexus' });
    expect(resolveRoute('/non-existent-route')).toEqual({ page: 'home' });

    expect(normalizePathname('  /OdenNexus/ ')).toBe('/odennexus');
    expect(getCanonicalPath({ page: 'venture', slug: 'OdenNexus' })).toBe('/OdenNexus');
    expect(getCanonicalPath({ page: 'mirror-review' })).toBe('/mirror-review');
  });

  it('validates MirrorReview B2B deal, drafting lifecycle, separated draft groups, and privacy boundaries', () => {
    expect(mirrorReviewFeature.publicationName).toBe('Mirror Review');
    expect(mirrorReviewFeature.entityName).toBe('BarnesVentures');
    expect(mirrorReviewFeature.documents.length).toBe(10);
    expect(mirrorReviewFeature.documents.filter(d => d.documentGroup === 'final-cover-draft').length).toBe(1);
    expect(mirrorReviewFeature.documents.filter(d => d.documentGroup === 'collaborator-review').length).toBe(2);
    expect(mirrorReviewFeature.documents.filter(d => d.documentGroup === 'draft-archive').length).toBe(7);
    expect(mirrorReviewFeature.b2bDeal.deliverables.length).toBe(6);
    expect(mirrorReviewFeature.draftingStages.length).toBe(6);
    expect(mirrorReviewFeature.revisionNotes.length).toBeGreaterThanOrEqual(4);
    expect(mirrorReviewFeature.commonThreadQuote).toContain('overlooked by existing systems');
    expect(mirrorReviewFeature.closingAdviceQuote).toContain('Invest in observability');
    expect(JSON.stringify(mirrorReviewFeature).toLowerCase()).not.toContain('straystrom');

    for (const doc of mirrorReviewFeature.documents) {
      const lowerPath = doc.pdfPath.toLowerCase();
      expect(lowerPath).toContain('/assets/aistudio/');
      expect(lowerPath).not.toContain('contract');
      expect(lowerPath).not.toContain('invoice');
      expect(lowerPath).not.toContain('confirmation');
      expect(lowerPath).not.toContain('print_-_');
    }
  });

  it('validates AstroNight gaming profile mapping', () => {
    expect(astroNightProfile.gamingProfile).toBeDefined();
    expect(astroNightProfile.gamingProfile?.games.length).toBe(3);
    const gameIds = astroNightProfile.gamingProfile?.games.map(g => g.id);
    expect(gameIds).toContain('hytale');
    expect(gameIds).toContain('minecraft');
    expect(gameIds).toContain('chess');
  });

  it('validates dynamic navigation header sections and DOM element target invariants', () => {
    expect(NAV_SECTIONS.length).toBe(8);
    const sectionIds = NAV_SECTIONS.map(s => s.id);
    expect(sectionIds).toEqual([
      'overview',
      'mirror-review',
      'ventures',
      'experience',
      'competencies',
      'cognitive',
      'community',
      'consulting'
    ]);

    const targetElements = NAV_SECTIONS.map(s => s.elementId);
    expect(targetElements).toEqual([
      'astronight-profile-card',
      'mirror-review-section',
      'ventures-section',
      'experience-section',
      'competencies-section',
      'neurodiversity-section',
      'community-section',
      'consulting-section'
    ]);
  });

  it('keeps dyslexia soft-green and Georgia serif scoped to PDF & DOCX document preferences', () => {
    const firstAccommodation = astroNightProfile.cvDetails.accommodations[0];
    expect(firstAccommodation).toContain('PDF & DOCX');
    expect(firstAccommodation).toContain('#E2F0D9');
    expect(firstAccommodation).toContain('Georgia');
    expect(firstAccommodation.toLowerCase()).not.toContain('one-click toggle');
  });

  it('binds Firestore SDK to the provisioned firestoreDatabaseId in firebase-applet-config.json', () => {
    expect(firebaseConfig.projectId).toBe('straystromstudios');
    expect(firebaseConfig.firestoreDatabaseId).toBe(
      'ai-studio-straystromstudio-e30c3a2b-ed40-479f-8b7c-5a91eeb844a9'
    );
    expect(db.app.options.projectId).toBe(firebaseConfig.projectId);
    expect(JSON.stringify(db.toJSON())).toContain(firebaseConfig.firestoreDatabaseId);
  });

  it('shows Back-to-Top button only after scrolling past Overview on home or down subpages', () => {
    expect(shouldShowBackToTop(420, 0, true)).toBe(false);
    expect(shouldShowBackToTop(89, 500, true)).toBe(false);
    expect(shouldShowBackToTop(88, 520, true)).toBe(true);
    expect(shouldShowBackToTop(-120, 900, true)).toBe(true);
    expect(shouldShowBackToTop(null, 300, true)).toBe(false);
    expect(shouldShowBackToTop(null, 600, true)).toBe(true);
    expect(shouldShowBackToTop(null, 200, false)).toBe(false);
    expect(shouldShowBackToTop(null, 400, false)).toBe(true);
    expect(shouldShowBackToTop(null, -10, false)).toBe(false);

    expect(computeScrollProgress(0, 2000, 800)).toBe(0);
    expect(computeScrollProgress(600, 2000, 800)).toBe(0.5);
    expect(computeScrollProgress(2000, 2000, 800)).toBe(1);
    expect(computeScrollProgress(100, 800, 800)).toBe(0);
  });

  it('links Revature sections to ChrisBarnes profile URL and all 4 Revature PDF resources', () => {
    const revatureProfileUrl = 'https://app.revature.com/profile/ChrisBarnes';
    const citiRole = astroNightProfile.cvDetails.workExperience[0];
    const revatureRole = astroNightProfile.cvDetails.workExperience[1];
    const revatureAmbassador = astroNightProfile.cvDetails.volunteerLeadership[1];

    expect(citiRole.profileUrl).toBe(revatureProfileUrl);
    expect(citiRole.resources?.some(r => r.url === revatureProfileUrl)).toBe(true);

    expect(revatureRole.company).toBe('Revature');
    expect(revatureRole.profileUrl).toBe(revatureProfileUrl);
    expect(revatureRole.resources?.map(r => r.url)).toEqual([
      revatureProfileUrl,
      '/assets/aistudio/RevaturePro_-_Portfolio_8da1b603.pdf'
    ]);

    expect(revatureAmbassador.organization).toBe('Revature');
    expect(revatureAmbassador.role).toBe('Client & Alumni Ambassador');
    expect(revatureAmbassador.profileUrl).toBe(revatureProfileUrl);
    expect(revatureAmbassador.resources?.map(r => r.url)).toEqual([
      revatureProfileUrl,
      '/assets/aistudio/_AmbassadorAbout-ChrisBarnes_2762c2f5.pdf',
      '/assets/aistudio/Revature_Software_Engineer_Client_Ambassador_Program_Briefing_e9b803b3.pdf',
      '/assets/aistudio/RevatureWinterGathering_NY_NJ_20241219_1700-1900_9e63c501.pdf'
    ]);
  });

  it('validates text-only MirrorReview archive and Firebase/GCP + Vemetric analytics IDs', () => {
    expect(mirrorReviewTextOutputs.length).toBe(4);
    for (const doc of mirrorReviewTextOutputs) {
      expect(doc.content.length).toBeGreaterThan(200);
      expect(doc.filename.endsWith('.txt')).toBe(true);
    }
    expect(GA_MEASUREMENT_ID).toBe('G-N0QKPX8G9P');
    expect(FIREBASE_MEASUREMENT_ID).toBe('G-N0QKPX8G9P');
    expect(firebaseConfig.measurementId).toBe('G-N0QKPX8G9P');
    expect(VEMETRIC_PROJECT_TOKEN).toBe('A04avu3zuNVrKvWs');
  });

  it('enforces Kayla Glass (RedLotus) formal ODEN attribution, 2026 Nexus timeline, and MirrorReview revisions', () => {
    const oden = founderVentures.find(v => v.project === 'ODEN Nexus');
    expect(oden?.dates).toBe('2026 – Present');
    expect(oden?.attribution).toContain('Kayla Glass (RedLotus)');
    expect(oden?.attribution).toContain('ODEN investigative methodology and computational framework');
    expect(oden?.originLineage).toBeDefined();
    expect(oden?.originLineage?.ecosystemLinks.map(l => l.url)).toEqual([
      'https://unverifiableonline.com',
      'https://odensystem.com',
      'https://oden-ai.com',
      'https://github.com/redlotus5832'
    ]);

    const serializedOdenAndMr = JSON.stringify({ oden, mirrorReviewFeature, mirrorReviewTextOutputs });
    expect(serializedOdenAndMr).toContain('Kayla Glass (RedLotus)');
    expect(serializedOdenAndMr).toContain("Present, don't conclude");
    expect(serializedOdenAndMr.toLowerCase()).not.toContain('traceability matrix methodology');
  });

  it('resolves route-specific SEO titles, descriptions, and canonical paths cleanly', () => {
    const homeMeta = getRouteSeoMetadata({ page: 'home' });
    expect(homeMeta.title).toContain('BarnesVentures');
    expect(homeMeta.description.length).toBeGreaterThanOrEqual(120);
    expect(homeMeta.description.length).toBeLessThanOrEqual(160);
    expect(homeMeta.canonicalPath).toBe('/');

    const mrMeta = getRouteSeoMetadata({ page: 'mirror-review' });
    expect(mrMeta.title).toContain('Mirror Review 2026');
    expect(mrMeta.canonicalPath).toBe('/mirror-review');

    const oden = founderVentures.find((v) => v.slug === 'OdenNexus');
    const odenMeta = getRouteSeoMetadata({ page: 'venture', slug: 'OdenNexus' }, oden);
    expect(odenMeta.title).toContain('ODEN Nexus');
    expect(odenMeta.canonicalPath).toBe('/OdenNexus');
  });

  it('enforces default-denied 2-tier consent parsing and analytics consent toggling', () => {
    expect(isAnalyticsConsentGranted()).toBe(false);

    const accepted = createConsentPreferences(true);
    expect(accepted.essential).toBe(true);
    expect(accepted.analytics).toBe(true);
    expect(parseConsentPreferences(JSON.stringify(accepted))?.analytics).toBe(true);

    expect(parseConsentPreferences(null)).toBeNull();
    expect(parseConsentPreferences('{invalid-json')).toBeNull();
    expect(
      parseConsentPreferences(JSON.stringify({ version: 1, essential: false, analytics: true }))
    ).toBeNull();

    syncAnalyticsConsent(true);
    expect(isAnalyticsConsentGranted()).toBe(true);
    syncAnalyticsConsent(false);
    expect(isAnalyticsConsentGranted()).toBe(false);
  });

  it('extracts community UTM attribution safely and fires section funnels once per session', () => {
    const linkedIn = extractCommunityAttribution(
      '?utm_source=LinkedIn&utm_medium=social&utm_campaign=V2_4_Release',
      ''
    );
    expect(linkedIn).toEqual({
      traffic_source: 'linkedin',
      traffic_medium: 'social',
      traffic_campaign: 'v2_4_release',
      traffic_ref: 'none'
    });

    const referrerOnly = extractCommunityAttribution('', 'https://app.revature.com/profile/ChrisBarnes');
    expect(referrerOnly.traffic_source).toBe('app.revature.com');
    expect(referrerOnly.traffic_medium).toBe('referral');

    expect(PORTFOLIO_SECTION_FUNNELS.length).toBe(8);
    const fired = new Set<string>();
    const venturesSpec = PORTFOLIO_SECTION_FUNNELS[2];
    expect(dispatchSectionImpression(venturesSpec, 3, fired)).toBe(true);
    expect(dispatchSectionImpression(venturesSpec, 3, fired)).toBe(false);
    expect(PORTFOLIO_SECTION_FUNNELS[6].funnelEvent).toBe('funnel_community_viewed');
  });

  it('resolves Google OAuth legal routes, canonical casing, SEO metadata & portfolio-only legal scope', () => {
    expect(resolveRoute('/Privacy-Policy')).toEqual({ page: 'privacy-policy' });
    expect(resolveRoute('/privacy-policy/')).toEqual({ page: 'privacy-policy' });
    expect(resolveRoute('/privacy')).toEqual({ page: 'privacy-policy' });
    expect(resolveRoute('/Terms-of-Service')).toEqual({ page: 'terms-of-service' });
    expect(resolveRoute('/terms-of-service/')).toEqual({ page: 'terms-of-service' });
    expect(resolveRoute('/terms')).toEqual({ page: 'terms-of-service' });
    expect(resolveRoute('/tos')).toEqual({ page: 'terms-of-service' });

    expect(getCanonicalPath({ page: 'privacy-policy' })).toBe('/Privacy-Policy');
    expect(getCanonicalPath({ page: 'terms-of-service' })).toBe('/Terms-of-Service');

    const privacyMeta = getRouteSeoMetadata({ page: 'privacy-policy' });
    expect(privacyMeta.title).toContain('Privacy Policy');
    expect(privacyMeta.canonicalPath).toBe('/Privacy-Policy');
    expect(privacyMeta.description).toContain('GDPR');

    const termsMeta = getRouteSeoMetadata({ page: 'terms-of-service' });
    expect(termsMeta.title).toContain('Terms of Service');
    expect(termsMeta.canonicalPath).toBe('/Terms-of-Service');

    expect(PRIVACY_DOCUMENT.chapters.length).toBe(7);
    expect(TERMS_DOCUMENT.chapters.length).toBe(7);
    expect(PRIVACY_DOCUMENT.scopeSummary).toContain('BarnesVentures.site Portfolio & 16+ Member Gate only');
  });

  it('resolves Demo /Careers routes, 6-venture role previews & bounded collaboration/affiliate intake message', () => {
    expect(resolveRoute('/Careers')).toEqual({ page: 'careers' });
    expect(resolveRoute('/careers/')).toEqual({ page: 'careers' });
    expect(resolveRoute('/collaborate')).toEqual({ page: 'careers' });
    expect(resolveRoute('/affiliates')).toEqual({ page: 'careers' });
    expect(resolveRoute('/jobs')).toEqual({ page: 'careers' });
    expect(getCanonicalPath({ page: 'careers' })).toBe('/Careers');

    const careersMeta = getRouteSeoMetadata({ page: 'careers' });
    expect(careersMeta.title).toContain('Careers');
    expect(careersMeta.canonicalPath).toBe('/Careers');

    expect(CAREERS_ENGAGEMENT_TRACKS.map((t) => t.id)).toEqual([
      'collaboration',
      'affiliate',
      'venture-sub-position'
    ]);
    expect(VENTURE_ROLE_PREVIEWS).toHaveLength(6);

    const formatted = buildCareersVettedMessage({
      track: 'affiliate',
      ventureTarget: 'Ascend ATS',
      portfolioUrl: 'https://github.com/ChrisBarnes2000',
      proposal: 'Interested in neurodivergent-friendly career coaching affiliate referrals.'
    });
    expect(formatted).toContain('[Careers Demo Intake]');
    expect(formatted).toContain('Affiliate & Community Partner');
    expect(formatted).toContain('Venture Target: Ascend ATS');
    expect(formatted.length).toBeLessThanOrEqual(2400);
  });
});
