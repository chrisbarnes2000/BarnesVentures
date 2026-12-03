import type { Request, Response } from 'express';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildAidBaseEmbedSnippet,
  buildAidBaseHostedUrl,
  checkAidBaseApiStatus,
  clearAidBaseTestState,
  getPublicHubAidBaseConfig,
  getRecentAidBaseWebhookEvents,
  ingestAidBaseWebhookPayload,
  isValidAidBaseApiUrl,
  sanitizeAidBaseFormId,
  verifyAidBaseWebhookSecret
} from '../../server/aidbase';
import { buildMasterSyncPrompt, compileGoldenSourceManifest } from '../../server/goldenSource';
import {
  clearSyncHubTestState,
  getAllSyncTargets,
  handleVentureGetSyncManifest,
  handleVentureGetSyncRelays,
  handleVenturePostSyncRelay,
  resolveDownstreamQuestionToFollowUp,
  updateRelayStatusInMemory,
  upsertSyncTargetRecord
} from '../../server/syncRelay';
import { clearVentureApiTestState } from '../../server/ventureApi';
import { CANONICAL_CAREERS_BACKLINK } from '../../src/data/careersData';
import { CANONICAL_ECOSYSTEM_BACKLINKS, PRIVACY_COMPLIANCE_MATRIX } from '../../src/data/legalData';

function createMockExpressRes() {
  let statusCode = 200;
  let jsonBody: unknown = null;
  const res = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(payload: unknown) {
      jsonBody = payload;
      return this;
    }
  };
  return {
    res: res as unknown as Response,
    getStatus: () => statusCode,
    getJson: () => jsonBody as Record<string, unknown>
  };
}

function createMockExpressReq(params: { headers?: Record<string, string>; body?: Record<string, unknown> }): Request {
  const lowered = new Map<string, string>();
  for (const [k, v] of Object.entries(params.headers || {})) {
    lowered.set(k.toLowerCase(), v);
  }
  return {
    header: (name: string) => lowered.get(name.toLowerCase()),
    body: params.body || {}
  } as unknown as Request;
}

describe('BarnesVentures GoldenSource SYNC Hub & AidBase API Integration', () => {
  beforeEach(() => {
    clearSyncHubTestState();
    clearAidBaseTestState();
    clearVentureApiTestState();
    delete process.env.AIDBASE_API_KEY;
    delete process.env.AIDBASE_TICKET_FORM_ID;
    delete process.env.AIDBASE_WEBHOOK_SECRET;
    delete process.env.VENTURE_API_KEY_RAPPORTVERSE;
  });

  it('sanitizes AidBase form IDs, enforces HTTPS API host allowlist & safely checks unconfigured API status', async () => {
    expect(sanitizeAidBaseFormId('form_bv_01')).toBe('form_bv_01');
    expect(sanitizeAidBaseFormId('n/a')).toBe('');
    expect(sanitizeAidBaseFormId('pending')).toBe('');
    expect(sanitizeAidBaseFormId('<script>alert(1)</script>')).toBe('');

    expect(isValidAidBaseApiUrl('https://api.aidbase.ai/v1/status')).toBe(true);
    expect(isValidAidBaseApiUrl('http://api.aidbase.ai/v1/status')).toBe(false);
    expect(isValidAidBaseApiUrl('https://evil.example.com/v1/status')).toBe(false);

    expect(buildAidBaseHostedUrl('ab_form_99', 'bv-rapportverse')).toBe(
      'https://hosted.aidbase.ai/tickets/ab_form_99?referenceID=bv-rapportverse'
    );

    const snippet = buildAidBaseEmbedSnippet({
      formId: 'ab_form_99',
      ventureSlug: 'rapportverse',
      projectName: 'RapportVerse',
      referencePrefix: 'bv-rapportverse'
    });
    expect(snippet).toContain('ticketFormID="ab_form_99"');
    expect(snippet).toContain('https://client.aidbase.ai/create-ticket.ab.js');
    expect(snippet).not.toContain('AIDBASE_API_KEY');

    process.env.AIDBASE_API_KEY = 'n/a';
    process.env.AIDBASE_TICKET_FORM_ID = 'hub_form_42';
    const status = await checkAidBaseApiStatus();
    expect(status.configured).toBe(false);
    expect(status.reachable).toBe(false);
    expect(status.hubFormId).toBe('hub_form_42');
    expect(getPublicHubAidBaseConfig().hostedFeedbackUrl).toContain('hub_form_42');
  });

  it('validates AidBase webhook secrets with constant-time matching & strips raw PII from telemetry ring', () => {
    process.env.AIDBASE_WEBHOOK_SECRET = 'whsec_test_barnes_secret_01';
    expect(verifyAidBaseWebhookSecret('whsec_test_barnes_secret_01')).toBe(true);
    expect(verifyAidBaseWebhookSecret('wrong_secret')).toBe(false);
    expect(verifyAidBaseWebhookSecret('n/a')).toBe(false);

    const event = ingestAidBaseWebhookPayload({
      event: 'ticket.created',
      data: {
        id: 'secret_ticket_9991',
        ticketFormID: 'ab_ascend_01',
        referenceID: 'bv-ascend-ats',
        status: 'open',
        email: 'sensitive-user@example.com'
      }
    });

    expect(event.ventureSlug).toBe('ascend-ats');
    expect(event.ticketFormId).toBe('ab_ascend_01');
    expect(event.maskedRef).toMatch(/^TKT-[A-F0-9]{10}$/);
    expect(JSON.stringify(event)).not.toContain('sensitive-user@example.com');

    const officialSnakeEvent = ingestAidBaseWebhookPayload({
      type: 'ticket.status.changed',
      data: {
        id: 'a36306fa-0cc4-4497-8c2a-c7798cfdc720',
        ticket_form_id: 'I2o6Ii_4U6m48bmKTTMoR',
        status: 'CLOSED',
        session_data: {
          email: 'hidden@example.com',
          reference_id: 'bv-oden-nexus'
        }
      }
    });
    expect(officialSnakeEvent.eventType).toBe('ticket.status.changed');
    expect(officialSnakeEvent.ventureSlug).toBe('oden-nexus');
    expect(officialSnakeEvent.ticketFormId).toBe('I2o6Ii_4U6m48bmKTTMoR');
    expect(officialSnakeEvent.ticketStatus).toBe('CLOSED');
    expect(JSON.stringify(officialSnakeEvent)).not.toContain('hidden@example.com');

    expect(getRecentAidBaseWebhookEvents()).toHaveLength(2);
  });

  it('compiles GoldenSource manifest across 7+ targets, repo Docs checksums & extensible upcoming ventures', () => {
    process.env.AIDBASE_TICKET_FORM_ID = 'hub_default_form';
    const initialTargets = getAllSyncTargets();
    expect(initialTargets.length).toBe(7); // BarnesVentures hub + 6 core ventures

    upsertSyncTargetRecord(
      {
        slug: 'stochastic-sage',
        projectName: 'Stochastic Sage',
        status: 'upcoming',
        branchLabel: 'Quantitative Research',
        routePath: '/Stochastic-Sage',
        liveUrl: 'https://stochastic-sage.ai.studio/',
        aidbaseFormId: 'ab_stochastic_01',
        referencePrefix: 'bv-stochastic-sage'
      },
      'chris-admin-uid'
    );

    const targets = getAllSyncTargets();
    expect(targets.length).toBe(8);

    const manifest = compileGoldenSourceManifest({ targets });
    expect(manifest.ventures.length).toBe(7); // 6 core + 1 upcoming venture
    expect(manifest.docSources.length).toBeGreaterThanOrEqual(4);
    expect(manifest.gate16PlusContract.endpointPath).toBe('/api/ventures/confirm-member');
    expect(manifest.gate16PlusContract.minimumAge).toBe(16);
    expect(manifest.publicBacklinks.privacyPolicyUrl).toBe('https://barnesventures.site/Privacy-Policy');
    expect(manifest.publicBacklinks.termsOfServiceUrl).toBe('https://barnesventures.site/Terms-of-Service');
    expect(manifest.publicBacklinks.careersUrl).toBe('https://barnesventures.site/Careers');

    const added = manifest.ventures.find((v) => v.slug === 'stochastic-sage');
    expect(added?.hostedFeedbackUrl).toContain('ab_stochastic_01');
  });

  it('builds scoped Master Sync Prompts with 16+ gate, AidBase form snippet, ODEN/NorthWestSheds attributions & Return Packet', () => {
    process.env.AIDBASE_TICKET_FORM_ID = 'ab_global_hub';
    const manifest = compileGoldenSourceManifest({ targets: getAllSyncTargets() });

    const allPrompt = buildMasterSyncPrompt({
      manifest,
      targetSlug: 'all',
      customNotes: 'Verify footer links match BarnesVentures.'
    });
    expect(allPrompt).toContain('ALL BARNES VENTURES ECOSYSTEM (7+ DEV ENVIRONMENTS)');
    expect(allPrompt).toContain('POST https://ais-dev-');
    expect(allPrompt).toContain('/api/ventures/confirm-member');
    expect(allPrompt).toContain('<ab-create-ticket');
    expect(allPrompt).toContain('Kayla Glass (RedLotus)');
    expect(allPrompt).toContain('NorthWestSheds');
    expect(allPrompt).toContain('### SYNC RETURN PACKET');
    expect(allPrompt).toContain('Verify footer links match BarnesVentures.');

    const scopedPrompt = buildMasterSyncPrompt({
      manifest,
      targetSlug: 'oden-nexus',
      scopes: ['gate-16-plus', 'legal-careers']
    });
    expect(scopedPrompt).toContain('ODEN NEXUS (oden-nexus)');
    expect(scopedPrompt).toContain('16+ Member Gate API Check');
    expect(scopedPrompt).toContain('Public Readable TOS, Privacy Policy & Careers Backlinks');
    expect(scopedPrompt).not.toContain('AidBase Unified Feedback & Ticket Form Connection');
  });

  it('resolves downstream Q&A packets into deterministic Follow-Up Prompts & enforces x-venture-api-key on sync APIs', () => {
    process.env.VENTURE_API_KEY_RAPPORTVERSE = 'bv_live_rapport_test_key_12345';
    process.env.AIDBASE_TICKET_FORM_ID = 'ab_hub_55';

    const unauthMock = createMockExpressRes();
    handleVentureGetSyncManifest(createMockExpressReq({}), unauthMock.res);
    expect(unauthMock.getStatus()).toBe(401);

    const authManifestMock = createMockExpressRes();
    handleVentureGetSyncManifest(
      createMockExpressReq({ headers: { 'x-venture-api-key': 'bv_live_rapport_test_key_12345' } }),
      authManifestMock.res
    );
    expect(authManifestMock.getStatus()).toBe(200);
    expect(authManifestMock.getJson().authenticatedVenture).toBe('rapportverse');

    const postRelayMock = createMockExpressRes();
    handleVenturePostSyncRelay(
      createMockExpressReq({
        headers: { 'x-venture-api-key': 'bv_live_rapport_test_key_12345' },
        body: {
          question: 'How do we verify 16+ members and wire our AidBase feedback form + Privacy backlinks?'
        }
      }),
      postRelayMock.res
    );
    expect(postRelayMock.getStatus()).toBe(201);
    const postedRelay = postRelayMock.getJson().relay as {
      relayId: string;
      resolvedFollowUpPrompt: string;
      status: string;
    };
    expect(postedRelay.resolvedFollowUpPrompt).toContain('/api/ventures/confirm-member');
    expect(postedRelay.resolvedFollowUpPrompt).toContain('ticketFormID="ab_hub_55"');
    expect(postedRelay.resolvedFollowUpPrompt).toContain('https://barnesventures.site/Privacy-Policy');

    const getRelaysMock = createMockExpressRes();
    handleVentureGetSyncRelays(
      createMockExpressReq({ headers: { 'x-venture-api-key': 'bv_live_rapport_test_key_12345' } }),
      getRelaysMock.res
    );
    expect(getRelaysMock.getStatus()).toBe(200);
    expect((getRelaysMock.getJson().relays as unknown[]).length).toBe(1);

    const manualRelay = resolveDownstreamQuestionToFollowUp({
      ventureSlug: 'minibarnmaster',
      rawReturnPacket: 'Check NorthWestSheds copytext and dark branding colors.',
      manifest: compileGoldenSourceManifest({ targets: getAllSyncTargets() }),
      actorUid: 'chris-admin'
    });
    expect(manualRelay.resolvedFollowUpPrompt).toContain('NorthWestSheds');
    expect(updateRelayStatusInMemory(manualRelay.relayId, 'applied')?.status).toBe('applied');
  });

  it('publishes canonical BarnesVentures Privacy, TOS, Careers backlinks & AidBase governance matrix rows', () => {
    expect(CANONICAL_ECOSYSTEM_BACKLINKS.map((l) => l.canonicalUrl)).toEqual([
      'https://barnesventures.site/Privacy-Policy',
      'https://barnesventures.site/Terms-of-Service',
      'https://barnesventures.site/Careers'
    ]);
    expect(CANONICAL_CAREERS_BACKLINK.canonicalUrl).toBe('https://barnesventures.site/Careers');
    expect(PRIVACY_COMPLIANCE_MATRIX.some((row) => row.surface.includes('AidBase'))).toBe(true);
  });
});
