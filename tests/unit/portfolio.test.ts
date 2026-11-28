import { describe, it, expect } from 'vitest';
import { astroNightProfile, founderVentures } from '../../src/data/mockData';
import { mirrorReviewFeature } from '../../src/data/mirrorReviewData';
import { NAV_SECTIONS } from '../../src/App';
import { resolveRoute, getCanonicalPath, normalizePathname } from '../../src/utils/routing';

describe('Authoritative Persona & BarnesVentures Portfolio Invariants', () => {
  it('enforces Christopher Barnes ex-Citi SRE identity invariants', () => {
    expect(astroNightProfile.realName).toContain('Christopher');
    expect(astroNightProfile.pronouns).toBe('He/They');
    expect(astroNightProfile.heroTagline).toBe('I see systems where others see only code.');
    expect(astroNightProfile.sponsorshipStatement).toBeDefined();
    expect(astroNightProfile.cvDetails.workExperience[0].role).toContain('Equity Derivatives');
    expect(astroNightProfile.cvDetails.workExperience[0].bullets.some(b => b.includes('99.98%'))).toBe(true);
    expect(astroNightProfile.cvDetails.workExperience[0].bullets.some(b => b.includes('$2.5M+/day'))).toBe(true);
  });

  it('aligns ExperienceTimeline job-card-2..5 and all six BarnesVentures roles with MirrorReview coverage', () => {
    const work = astroNightProfile.cvDetails.workExperience;
    expect(work[1].role).toBe('Associate DevOps Engineer');
    expect(work[2].company).toContain('RapportVerse');
    expect(work[3].company).toContain('Ascend ATS');
    expect(work[4].company).toContain('Mentra Collective');
    expect(work[5].company).toContain('ODEN Nexus');
    expect(work[6].company).toContain('MiniBarnMaster');
    expect(work[7].company).toContain('LifeCreatesArt');

    const serializedWork = JSON.stringify(work).toLowerCase();
    expect(serializedWork).not.toContain('straystrom');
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

  it('validates MirrorReview editorial dataset, BarnesVentures branding, and privacy boundaries', () => {
    expect(mirrorReviewFeature.publicationName).toBe('Mirror Review');
    expect(mirrorReviewFeature.entityName).toBe('BarnesVentures');
    expect(mirrorReviewFeature.documents.length).toBe(4);
    expect(mirrorReviewFeature.essays.length).toBe(4);
    expect(mirrorReviewFeature.pillars.length).toBe(3);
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
    expect(NAV_SECTIONS.length).toBe(7);
    const sectionIds = NAV_SECTIONS.map(s => s.id);
    expect(sectionIds).toEqual([
      'overview',
      'mirror-review',
      'ventures',
      'experience',
      'competencies',
      'cognitive',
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
      'consulting-section'
    ]);
  });
});
