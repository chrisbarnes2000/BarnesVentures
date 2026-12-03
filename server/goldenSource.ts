import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { STATIC_CONFIG } from '../src/config';
import { astroNightProfile, founderVentures } from '../src/data/mockData';
import type {
  GoldenSourceManifest,
  GoldenSourceVentureSpec,
  SyncScopeKey,
  SyncTargetRecord
} from '../src/types';
import { buildAidBaseEmbedSnippet, buildAidBaseHostedUrl, getPublicHubAidBaseConfig } from './aidbase';

const ALLOWED_DOC_RELATIVE_PATHS: readonly string[] = [
  'Docs/README.md',
  'Docs/INDEX_ROADMAP.md',
  'Docs/INDEX_AUDIT.md',
  'Docs/INDEX_MARKETING.md',
  'public/assets/aistudio/BARNESVENTURES_PORTFOLIO_COPY_6b8a570c.md'
] as const;

export const ALL_SYNC_SCOPES: readonly SyncScopeKey[] = [
  'branding',
  'copytext',
  'features',
  'gate-16-plus',
  'aidbase-feedback',
  'legal-careers'
] as const;

function readConstrainedRepoDocs(): Array<{ path: string; sha256Prefix: string; excerpt: string }> {
  const rootDir = path.resolve(process.cwd());
  const results: Array<{ path: string; sha256Prefix: string; excerpt: string }> = [];

  for (let i = 0; i < ALLOWED_DOC_RELATIVE_PATHS.length; i++) {
    const relPath = ALLOWED_DOC_RELATIVE_PATHS[i];
    const resolved = path.resolve(rootDir, relPath);
    if (!resolved.startsWith(rootDir + path.sep)) {
      continue;
    }
    if (!fs.existsSync(resolved)) {
      continue;
    }
    const content = fs.readFileSync(resolved, 'utf8');
    const sha256Prefix = crypto.createHash('sha256').update(content, 'utf8').digest('hex').slice(0, 12);
    results.push({
      path: relPath,
      sha256Prefix,
      excerpt: content.slice(0, STATIC_CONFIG.SYNC_HUB.MAX_DOC_EXCERPT_CHARS)
    });
  }
  return results;
}

export function buildVentureSlugFromName(projectName: string): string {
  return projectName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function compileGoldenSourceManifest(params: {
  targets: SyncTargetRecord[];
  activeOrigin?: string;
}): GoldenSourceManifest {
  const canonicalOrigin = STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN;
  const activeBase = (params.activeOrigin || canonicalOrigin).replace(/\/+$/, '');
  const hubAidBase = getPublicHubAidBaseConfig();
  const docs = readConstrainedRepoDocs();

  const targetBySlug = new Map<string, SyncTargetRecord>();
  for (let i = 0; i < params.targets.length && i < STATIC_CONFIG.SYNC_HUB.MAX_SYNC_TARGETS; i++) {
    targetBySlug.set(params.targets[i].slug, params.targets[i]);
  }

  const ventures: GoldenSourceVentureSpec[] = [];
  for (let i = 0; i < founderVentures.length; i++) {
    const v = founderVentures[i];
    const slug = buildVentureSlugFromName(v.project);
    const synced = targetBySlug.get(slug);
    const aidbaseFormId = synced?.aidbaseFormId || hubAidBase.hubFormId;
    const referencePrefix = synced?.referencePrefix || `bv-${slug}`;

    ventures.push({
      slug,
      projectName: v.project,
      branchLabel: v.branchLabel,
      stage: v.stage,
      routePath: v.routePath,
      liveUrl: v.liveUrl,
      secondaryUrl: v.secondaryUrl,
      tagline: v.tagline,
      mission: v.mission,
      attribution: v.attribution,
      client: v.client,
      aidbaseFormId,
      referencePrefix,
      hostedFeedbackUrl: buildAidBaseHostedUrl(aidbaseFormId, referencePrefix)
    });
  }

  for (let i = 0; i < params.targets.length && ventures.length < STATIC_CONFIG.SYNC_HUB.MAX_SYNC_TARGETS; i++) {
    const t = params.targets[i];
    if (t.slug === 'barnesventures' || ventures.some((v) => v.slug === t.slug)) {
      continue;
    }
    ventures.push({
      slug: t.slug,
      projectName: t.projectName,
      branchLabel: t.branchLabel || 'Upcoming Venture',
      stage: 'Pre-launch · Registered in SYNC Hub',
      routePath: t.routePath || `/${t.slug}`,
      liveUrl: t.liveUrl || canonicalOrigin,
      tagline: 'Registered BarnesVentures ecosystem application pending full monograph sync.',
      mission: 'Operate under BarnesVentures GoldenSource reliability, accessibility, and 16+ trust standards.',
      aidbaseFormId: t.aidbaseFormId || hubAidBase.hubFormId,
      referencePrefix: t.referencePrefix || `bv-${t.slug}`,
      hostedFeedbackUrl: buildAidBaseHostedUrl(t.aidbaseFormId || hubAidBase.hubFormId, t.referencePrefix || `bv-${t.slug}`)
    });
  }

  return {
    syncVersion: STATIC_CONFIG.SYNC_HUB.SYNC_SCHEMA_VERSION,
    appVersion: STATIC_CONFIG.APP_VERSION,
    generatedAtIso: new Date().toISOString(),
    hubOrigins: {
      canonical: canonicalOrigin,
      dev: STATIC_CONFIG.MEMBER_VAULT.DEV_ORIGIN,
      shared: STATIC_CONFIG.MEMBER_VAULT.SHARED_ORIGIN
    },
    brandAssets: {
      crestLogoUrl: `${activeBase}/assets/aistudio/BarnesVenturesLogo1_crest_512.png`,
      headerBannerUrl: `${activeBase}/assets/aistudio/BarnesVenturesHeader_04b26142.jpeg`,
      founderPortraitUrl: `${activeBase}/assets/aistudio/Chris1_e544347d.png`,
      discordBannerUrl: `${activeBase}/assets/aistudio/substack_discord_logo_1200x800.png`,
      palette: {
        canvas: '#060E1E',
        surface: '#0B1528',
        accentSky: '#38BDF8',
        accentEmerald: '#10B981',
        pdfReadingBg: '#E2F0D9',
        pdfReadingFont: 'Georgia, serif'
      }
    },
    copyPack: {
      founderName: astroNightProfile.realName,
      handle: astroNightProfile.name,
      preferredTitle: astroNightProfile.preferredTitle || astroNightProfile.title,
      heroTagline: astroNightProfile.heroTagline || '',
      heroSubtitle: astroNightProfile.heroSubtitle || '',
      elevatorPitch: astroNightProfile.elevatorPitch || '',
      citiMetricsSummary:
        'Ex-Citi Equity Derivatives Pricing SME: 99.98% uptime supporting $2.5M+/day flow, -30% MTTR, -60% repeat incidents.',
      odenAttributionSummary:
        'ODEN Nexus (2026–Present) is an independent derivative built atop Kayla Glass (RedLotus) original ODEN system & "Present, don\'t conclude" methodology.',
      northWestShedsSummary:
        'MiniBarnMaster operates under Lake Tapps, WA parent brand NorthWestSheds (NWSheds.com) alongside builder Aaron Barnes.'
    },
    publicBacklinks: {
      privacyPolicyUrl: `${canonicalOrigin}${STATIC_CONFIG.LEGAL.PRIVACY_PATH}`,
      termsOfServiceUrl: `${canonicalOrigin}${STATIC_CONFIG.LEGAL.TERMS_PATH}`,
      careersUrl: `${canonicalOrigin}${STATIC_CONFIG.CAREERS.CAREERS_PATH}`,
      portfolioUrl: canonicalOrigin,
      mirrorReviewUrl: `${canonicalOrigin}/mirror-review`
    },
    gate16PlusContract: {
      endpointPath: STATIC_CONFIG.MEMBER_VAULT.VENTURE_CONFIRM_PATH,
      minimumAge: STATIC_CONFIG.MEMBER_VAULT.MIN_AGE_YEARS,
      authHeader: 'x-venture-api-key',
      requiredPayloadField: 'token',
      expectedVerdictField: 'confirmed'
    },
    aidbaseSpec: {
      apiBaseUrl: STATIC_CONFIG.AIDBASE.API_BASE_URL,
      hostedBaseUrl: STATIC_CONFIG.AIDBASE.HOSTED_TICKET_BASE_URL,
      createTicketScriptUrl: STATIC_CONFIG.AIDBASE.CREATE_TICKET_SCRIPT_URL,
      ticketsTableScriptUrl: STATIC_CONFIG.AIDBASE.TICKETS_TABLE_SCRIPT_URL,
      hubFormId: hubAidBase.hubFormId,
      webhookEndpointPath: '/api/aidbase/webhook'
    },
    docSources: docs.map((d) => ({ path: d.path, sha256Prefix: d.sha256Prefix })),
    ventures
  };
}

function buildTargetSpecBlock(
  manifest: GoldenSourceManifest,
  targetSlug: string
): { header: string; ventureListText: string; focusVenture: GoldenSourceVentureSpec | null } {
  if (targetSlug === 'all') {
    const listLines = manifest.ventures.map(
      (v) =>
        `- **${v.projectName}** (\`${v.slug}\` · ${v.branchLabel} · ${v.liveUrl}): ${v.tagline}${
          v.aidbaseFormId ? ` | AidBase Form: \`${v.aidbaseFormId}\`` : ''
        }`
    );
    return {
      header: 'ALL BARNES VENTURES ECOSYSTEM (7+ DEV ENVIRONMENTS)',
      ventureListText: listLines.join('\n'),
      focusVenture: null
    };
  }

  const found = manifest.ventures.find((v) => v.slug === targetSlug) || null;
  if (!found) {
    return {
      header: `VENTURE TARGET: ${targetSlug}`,
      ventureListText: `- Target slug \`${targetSlug}\` registered under BarnesVentures GoldenSource.`,
      focusVenture: null
    };
  }

  const lines = [
    `- **Project**: ${found.projectName} (\`${found.slug}\`)`,
    `- **Branch / Stage**: ${found.branchLabel} · ${found.stage}`,
    `- **Canonical Portfolio Route**: ${manifest.publicBacklinks.portfolioUrl}${found.routePath}`,
    `- **Live URL**: ${found.liveUrl}`,
    `- **Tagline**: ${found.tagline}`,
    `- **Mission**: ${found.mission}`
  ];
  if (found.attribution) lines.push(`- **Mandatory Attribution**: ${found.attribution}`);
  if (found.client) lines.push(`- **Client / Parent Brand**: ${found.client}`);

  return {
    header: `${found.projectName.toUpperCase()} (${found.slug})`,
    ventureListText: lines.join('\n'),
    focusVenture: found
  };
}

export function buildMasterSyncPrompt(params: {
  manifest: GoldenSourceManifest;
  targetSlug: string;
  scopes?: SyncScopeKey[];
  customNotes?: string;
}): string {
  const scopes = new Set<SyncScopeKey>(
    params.scopes && params.scopes.length > 0 ? params.scopes : ALL_SYNC_SCOPES
  );
  const { manifest, targetSlug } = params;
  const targetInfo = buildTargetSpecBlock(manifest, targetSlug);
  const sections: string[] = [
    `# BarnesVentures GoldenSource SYNC Protocol (${manifest.syncVersion})`,
    `**Target Environment**: ${targetInfo.header}`,
    `**GoldenSource Hub**: ${manifest.hubOrigins.canonical} (Dev: ${manifest.hubOrigins.dev})`,
    `**App Release**: v${manifest.appVersion} · Generated ${manifest.generatedAtIso}`,
    '',
    'You are syncing a downstream BarnesVentures application with the **BarnesVentures GoldenSource**.',
    '**MCP & Skillset Integration Directive**: Before executing sync tasks, instruct your AI agent or IDE to load the BarnesVentures Skill (`SKILL.md` from `https://barnesventures.site/skills/barnesventures-golden-source-sync/SKILL.md` or local `/public/skills/barnesventures-golden-source-sync/SKILL.md`) and configure the Model Context Protocol server (`/public/mcp.json`) so the agent can query `GET /api/ventures/sync-manifest` and submit Q&A packets automatically.',
    'Do not overwrite domain-specific product features; align shared branding, copy, attributions, 16+ verification, AidBase feedback forms, and public legal/careers backlinks below.',
    '',
    '## Target Portfolio Specification',
    targetInfo.ventureListText
  ];

  if (scopes.has('branding')) {
    sections.push(
      '',
      '## 1. Branding, Assets & Accessibility Baseline',
      `- Crest Logo URL: \`${manifest.brandAssets.crestLogoUrl}\``,
      `- Header Banner URL: \`${manifest.brandAssets.headerBannerUrl}\``,
      `- Founder Portrait URL: \`${manifest.brandAssets.founderPortraitUrl}\``,
      `- Dark Bento Palette: Canvas \`${manifest.brandAssets.palette.canvas}\`, Surface \`${manifest.brandAssets.palette.surface}\`, Primary Sky \`${manifest.brandAssets.palette.accentSky}\`, Verified Emerald \`${manifest.brandAssets.palette.accentEmerald}\`.`,
      `- Accessibility (WCAG 2.1/2.2 AA): Minimum 4.5:1 text contrast, 44x44px touch targets, visible focus rings, and soft-green \`${manifest.brandAssets.palette.pdfReadingBg}\` + \`${manifest.brandAssets.palette.pdfReadingFont}\` reserved for downloadable PDF/DOCX documents.`
    );
  }

  if (scopes.has('copytext')) {
    sections.push(
      '',
      '## 2. Canonical CopyText & Mandatory Attributions',
      `- Founder Credit: **${manifest.copyPack.founderName}** (${manifest.copyPack.handle}) — *${manifest.copyPack.preferredTitle}*`,
      `- Core Tagline: "${manifest.copyPack.heroTagline}" · "${manifest.copyPack.heroSubtitle}"`,
      `- Verified Metrics: ${manifest.copyPack.citiMetricsSummary}`,
      `- ODEN / RedLotus Guardrail: ${manifest.copyPack.odenAttributionSummary}`,
      `- NorthWestSheds Guardrail: ${manifest.copyPack.northWestShedsSummary}`
    );
  }

  if (scopes.has('features')) {
    sections.push(
      '',
      '## 3. Shared Engineering & Security Standards',
      '- Enforce server-side API key boundaries (never prefix private keys with `VITE_` or `NEXT_PUBLIC_`).',
      '- Maintain NASA JPL Power of 10 bounded loops (<500 lines/file, <60 lines/function) and Vitest unit coverage.',
      '- Sync live manifest automatically if desired via `GET ' + manifest.hubOrigins.dev + '/api/ventures/sync-manifest` with header `x-venture-api-key`.'
    );
  }

  if (scopes.has('gate-16-plus')) {
    sections.push(
      '',
      '## 4. 16+ Member Gate API Check (Mandatory Gate)',
      `- Endpoint: \`POST ${manifest.hubOrigins.dev}${manifest.gate16PlusContract.endpointPath}\` (Production: \`${manifest.hubOrigins.canonical}${manifest.gate16PlusContract.endpointPath}\`)`,
      `- Headers: \`Content-Type: application/json\`, \`${manifest.gate16PlusContract.authHeader}: <YOUR_VENTURE_API_KEY>\``,
      `- Body: \`{"${manifest.gate16PlusContract.requiredPayloadField}": "<MEMBER_PORTABLE_16_PLUS_TOKEN>"}\``,
      `- Gate Rule: Grant 16+ access ONLY when HTTP \`200\` AND \`response.${manifest.gate16PlusContract.expectedVerdictField} === true && response.minimumAge >= ${manifest.gate16PlusContract.minimumAge}\`. Never store raw ID.me DOB or government IDs.`
    );
  }

  if (scopes.has('aidbase-feedback')) {
    const formId = targetInfo.focusVenture?.aidbaseFormId || manifest.aidbaseSpec.hubFormId;
    const prefix = targetInfo.focusVenture?.referencePrefix || `bv-${targetSlug}`;
    const snippet = buildAidBaseEmbedSnippet({
      formId,
      ventureSlug: targetSlug,
      projectName: targetInfo.focusVenture?.projectName || 'BarnesVentures',
      referencePrefix: prefix
    });
    sections.push(
      '',
      '## 5. AidBase Unified Feedback & Ticket Form Connection',
      '- Keep `AIDBASE_API_KEY` strictly on the BarnesVentures GoldenSource server. Downstream frontends use only the public `ticketFormID` embed or Hosted URL.',
      '```html',
      snippet,
      '```'
    );
  }

  if (scopes.has('legal-careers')) {
    sections.push(
      '',
      '## 6. Public Readable TOS, Privacy Policy & Careers Backlinks',
      'Ensure your Terms of Service, Privacy Policy, and Careers/Collaborations pages match BarnesVentures governance and display **public readable links** back to:',
      `- Privacy Policy: ${manifest.publicBacklinks.privacyPolicyUrl}`,
      `- Terms of Service: ${manifest.publicBacklinks.termsOfServiceUrl}`,
      `- Careers & Affiliates: ${manifest.publicBacklinks.careersUrl}`,
      `- BarnesVentures Hub: ${manifest.publicBacklinks.portfolioUrl}`
    );
  }

  if (params.customNotes && params.customNotes.trim()) {
    sections.push('', '## Operator Notes', params.customNotes.trim().slice(0, 1000));
  }

  sections.push(
    '',
    '## 7. Mandatory Return Packet & Follow-Up Prompt (Send Back to BarnesVentures)',
    'After reviewing or applying these updates in this dev environment, reply with this exact block so Chris can paste it back into the BarnesVentures GoldenSource Q&A Relay:',
    '```markdown',
    `### SYNC RETURN PACKET — ${targetInfo.focusVenture?.projectName || targetSlug}`,
    '- **Sync Version Applied**: ' + manifest.syncVersion,
    '- **Completed Alignments**: [Branding / CopyText / 16+ Gate / AidBase Form / TOS-Privacy-Careers]',
    '- **Drift or Blockers Found**: [Describe any conflicts or missing env vars]',
    '- **Questions for BarnesVentures GoldenSource**: [List numbered questions about copy, API, AidBase Form ID, or legal links]',
    '- **Requested Follow-Up Prompt**: [Draft a short prompt if you need an updated asset, API spec, or approval from GoldenSource]',
    '```'
  );

  return sections.join('\n').slice(0, STATIC_CONFIG.SYNC_HUB.MAX_PROMPT_CHARS);
}
