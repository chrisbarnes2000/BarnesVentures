import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { STATIC_CONFIG } from '../src/config';
import { founderVentures } from '../src/data/mockData';
import type {
  GoldenSourceManifest,
  SyncRelayRecord,
  SyncRelayStatus,
  SyncScopeKey,
  SyncTargetRecord
} from '../src/types';
import {
  checkAidBaseApiStatus,
  getRecentAidBaseWebhookEvents,
  sanitizeAidBaseFormId
} from './aidbase';
import { verifyAdminFirebaseBearer } from './firebaseTokenVerify';
import {
  ALL_SYNC_SCOPES,
  buildMasterSyncPrompt,
  buildVentureSlugFromName,
  compileGoldenSourceManifest
} from './goldenSource';
import { authenticateVentureApiKey } from './ventureApi';

const targetStore = new Map<string, SyncTargetRecord>();
const relayStore: SyncRelayRecord[] = [];

function seedDefaultSyncTargets(): void {
  if (targetStore.size > 0) {
    return;
  }
  const hubFormId = sanitizeAidBaseFormId(process.env.AIDBASE_TICKET_FORM_ID);
  targetStore.set('barnesventures', {
    slug: 'barnesventures',
    projectName: 'BarnesVentures (GoldenSource Hub)',
    status: 'active',
    branchLabel: 'GoldenSource Core',
    routePath: '/',
    liveUrl: STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN,
    aidbaseFormId: hubFormId,
    referencePrefix: 'bv-barnesventures',
    syncVersion: STATIC_CONFIG.SYNC_HUB.SYNC_SCHEMA_VERSION,
    lastSyncedIso: new Date().toISOString(),
    hasOpenQuestions: false,
    updatedByUid: 'system-seed'
  });

  for (let i = 0; i < founderVentures.length; i++) {
    const v = founderVentures[i];
    const slug = buildVentureSlugFromName(v.project);
    targetStore.set(slug, {
      slug,
      projectName: v.project,
      status: 'active',
      branchLabel: v.branchLabel,
      routePath: v.routePath,
      liveUrl: v.liveUrl,
      aidbaseFormId: hubFormId,
      referencePrefix: `bv-${slug}`,
      syncVersion: STATIC_CONFIG.SYNC_HUB.SYNC_SCHEMA_VERSION,
      lastSyncedIso: '',
      hasOpenQuestions: false,
      updatedByUid: 'system-seed'
    });
  }
}

export function getAllSyncTargets(): SyncTargetRecord[] {
  seedDefaultSyncTargets();
  return Array.from(targetStore.values()).slice(0, STATIC_CONFIG.SYNC_HUB.MAX_SYNC_TARGETS);
}

export function getAllSyncRelays(): SyncRelayRecord[] {
  return [...relayStore];
}

export function upsertSyncTargetRecord(
  input: Partial<SyncTargetRecord> & { slug: string; projectName: string },
  actorUid: string
): SyncTargetRecord {
  seedDefaultSyncTargets();
  const safeSlug = buildVentureSlugFromName(input.slug || input.projectName);
  if (!safeSlug) {
    throw new Error('Valid venture slug is required.');
  }
  const existing = targetStore.get(safeSlug);
  if (!existing && targetStore.size >= STATIC_CONFIG.SYNC_HUB.MAX_SYNC_TARGETS) {
    throw new Error(`Maximum sync target ceiling (${STATIC_CONFIG.SYNC_HUB.MAX_SYNC_TARGETS}) reached.`);
  }

  const nextRecord: SyncTargetRecord = {
    slug: safeSlug,
    projectName: String(input.projectName || existing?.projectName || safeSlug).trim().slice(0, 80),
    status: input.status === 'upcoming' ? 'upcoming' : existing?.status || 'active',
    branchLabel: String(input.branchLabel || existing?.branchLabel || 'Upcoming Venture').trim().slice(0, 64),
    routePath: String(input.routePath || existing?.routePath || `/${safeSlug}`).trim().slice(0, 96),
    liveUrl: String(input.liveUrl || existing?.liveUrl || STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN).trim().slice(0, 256),
    aidbaseFormId: sanitizeAidBaseFormId(
      input.aidbaseFormId !== undefined ? input.aidbaseFormId : existing?.aidbaseFormId || ''
    ),
    referencePrefix: String(input.referencePrefix || existing?.referencePrefix || `bv-${safeSlug}`)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 48),
    syncVersion: String(input.syncVersion || existing?.syncVersion || STATIC_CONFIG.SYNC_HUB.SYNC_SCHEMA_VERSION).slice(0, 48),
    lastSyncedIso: input.lastSyncedIso !== undefined ? input.lastSyncedIso : existing?.lastSyncedIso || '',
    hasOpenQuestions: Boolean(input.hasOpenQuestions),
    updatedByUid: actorUid.slice(0, 128)
  };
  targetStore.set(safeSlug, nextRecord);
  return nextRecord;
}

function summarizeQuestionPacket(rawPacket: string): string {
  const cleaned = rawPacket.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return 'General sync verification inquiry.';
  }
  return cleaned.slice(0, 180);
}

function matchTopicsInPacket(packetLower: string, manifest: GoldenSourceManifest, ventureSlug: string): string[] {
  const answers: string[] = [];
  const targetVenture = manifest.ventures.find((v) => v.slug === ventureSlug);

  if (/(16\+|age|id\.?me|confirm-member|token|gate)/i.test(packetLower)) {
    answers.push(
      `16+ API Gate: Send POST ${manifest.hubOrigins.dev}${manifest.gate16PlusContract.endpointPath} with header x-venture-api-key and JSON {"token":"<MEMBER_TOKEN>"}. Require HTTP 200 and confirmed === true && minimumAge >= 16.`
    );
  }
  if (/(aidbase|feedback|ticket|support|form)/i.test(packetLower)) {
    const formId = targetVenture?.aidbaseFormId || manifest.aidbaseSpec.hubFormId || '<SET_FORM_ID_IN_SYNC_HUB>';
    const ref = targetVenture?.referencePrefix || `bv-${ventureSlug}`;
    answers.push(
      `AidBase Feedback Connection: Use public ticketFormID="${formId}" with <ab-create-ticket> (${manifest.aidbaseSpec.createTicketScriptUrl}) and referenceID="${ref}", or Hosted URL ${manifest.aidbaseSpec.hostedBaseUrl}/${formId}?referenceID=${ref}. Keep AIDBASE_API_KEY strictly on the BarnesVentures hub server.`
    );
  }
  if (/(tos|terms|privacy|career|legal|link|backlink)/i.test(packetLower)) {
    answers.push(
      `Public Legal & Careers Backlinks: Point publicly readable links back to ${manifest.publicBacklinks.privacyPolicyUrl}, ${manifest.publicBacklinks.termsOfServiceUrl}, and ${manifest.publicBacklinks.careersUrl}.`
    );
  }
  if (/(brand|logo|color|font|palette|wcag|css|dark|green|georgia)/i.test(packetLower)) {
    answers.push(
      `Branding & Accessibility: Use Crest Logo ${manifest.brandAssets.crestLogoUrl}, canvas ${manifest.brandAssets.palette.canvas}, surface ${manifest.brandAssets.palette.surface}, sky accent ${manifest.brandAssets.palette.accentSky}, and keep ${manifest.brandAssets.palette.pdfReadingBg} + ${manifest.brandAssets.palette.pdfReadingFont} scoped to downloadable PDF/DOCX artifacts.`
    );
  }
  if (/(copy|oden|redlotus|kayla|northwestsheds|nwsheds|citi|bio|tagline)/i.test(packetLower)) {
    answers.push(
      `Canonical Copy & Attributions: ${manifest.copyPack.citiMetricsSummary} | ${manifest.copyPack.odenAttributionSummary} | ${manifest.copyPack.northWestShedsSummary}`
    );
  }
  if (answers.length === 0) {
    answers.push(
      `GoldenSource Alignment Confirmed (${manifest.syncVersion}): Align against ${manifest.publicBacklinks.portfolioUrl}, 16+ Gate (${manifest.gate16PlusContract.endpointPath}), and public links (${manifest.publicBacklinks.privacyPolicyUrl}, ${manifest.publicBacklinks.termsOfServiceUrl}, ${manifest.publicBacklinks.careersUrl}).`
    );
  }
  return answers;
}

export function resolveDownstreamQuestionToFollowUp(params: {
  ventureSlug: string;
  rawReturnPacket: string;
  manifest: GoldenSourceManifest;
  actorUid: string;
}): SyncRelayRecord {
  const safeSlug = buildVentureSlugFromName(params.ventureSlug) || 'barnesventures';
  const cleanPacket = params.rawReturnPacket.trim().slice(0, STATIC_CONFIG.SYNC_HUB.MAX_QUESTION_CHARS);
  const answers = matchTopicsInPacket(cleanPacket.toLowerCase(), params.manifest, safeSlug);
  const ventureName =
    params.manifest.ventures.find((v) => v.slug === safeSlug)?.projectName || safeSlug;

  const followUpPrompt = [
    `# BarnesVentures GoldenSource Follow-Up Reply -> ${ventureName}`,
    `**Sync Version**: ${params.manifest.syncVersion} · **Target**: \`${safeSlug}\``,
    '',
    '## Authoritative GoldenSource Answers',
    ...answers.map((ans, idx) => `${idx + 1}. ${ans}`),
    '',
    '## Next Action for This Dev Environment',
    '- Apply the specifications above without overriding your domain-specific UI.',
    '- Confirm public links resolve to `/Privacy-Policy`, `/Terms-of-Service`, and `/Careers` on `https://barnesventures.site`.',
    '- Reply with an updated `SYNC RETURN PACKET` if any additional cross-venture questions arise.'
  ].join('\n');

  const record: SyncRelayRecord = {
    relayId: `relay_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
    ventureSlug: safeSlug,
    direction: 'goldensource_reply',
    questionSummary: summarizeQuestionPacket(cleanPacket),
    rawReturnPacket: cleanPacket,
    resolvedFollowUpPrompt: followUpPrompt,
    status: 'answered',
    actorUid: params.actorUid.slice(0, 128),
    timestampIso: new Date().toISOString()
  };

  relayStore.unshift(record);
  if (relayStore.length > STATIC_CONFIG.SYNC_HUB.MAX_RELAY_ENTRIES) {
    relayStore.length = STATIC_CONFIG.SYNC_HUB.MAX_RELAY_ENTRIES;
  }

  const target = targetStore.get(safeSlug);
  if (target) {
    targetStore.set(safeSlug, {
      ...target,
      lastSyncedIso: record.timestampIso,
      hasOpenQuestions: false
    });
  }
  return record;
}

export function updateRelayStatusInMemory(relayId: string, status: SyncRelayStatus): SyncRelayRecord | null {
  const idx = relayStore.findIndex((r) => r.relayId === relayId);
  if (idx === -1) {
    return null;
  }
  const updated: SyncRelayRecord = { ...relayStore[idx], status };
  relayStore[idx] = updated;
  return updated;
}

export function clearSyncHubTestState(): void {
  targetStore.clear();
  relayStore.length = 0;
}

export async function handleAdminGetSyncHubState(req: Request, res: Response): Promise<void> {
  const auth = await verifyAdminFirebaseBearer(req.headers.authorization);
  if (!auth.valid) {
    res.status(403).json({ error: auth.reason || 'Admin authorization required.' });
    return;
  }
  const targets = getAllSyncTargets();
  const manifest = compileGoldenSourceManifest({ targets });
  const aidbaseStatus = await checkAidBaseApiStatus();
  res.json({
    manifest,
    targets,
    relays: getAllSyncRelays(),
    aidbaseStatus,
    webhookEvents: getRecentAidBaseWebhookEvents()
  });
}

export async function handleAdminHydrateSyncHub(req: Request, res: Response): Promise<void> {
  const auth = await verifyAdminFirebaseBearer(req.headers.authorization);
  if (!auth.valid || !auth.uid) {
    res.status(403).json({ error: auth.reason || 'Admin authorization required.' });
    return;
  }
  seedDefaultSyncTargets();
  const incomingTargets = Array.isArray(req.body?.targets) ? req.body.targets : [];
  for (let i = 0; i < incomingTargets.length && i < STATIC_CONFIG.SYNC_HUB.MAX_SYNC_TARGETS; i++) {
    const t = incomingTargets[i] as Partial<SyncTargetRecord>;
    if (t && typeof t.slug === 'string' && typeof t.projectName === 'string') {
      upsertSyncTargetRecord({ ...t, slug: t.slug, projectName: t.projectName }, auth.uid);
    }
  }
  const incomingRelays = Array.isArray(req.body?.relays) ? req.body.relays : [];
  const seen = new Set(relayStore.map((r) => r.relayId));
  for (let i = 0; i < incomingRelays.length && relayStore.length < STATIC_CONFIG.SYNC_HUB.MAX_RELAY_ENTRIES; i++) {
    const r = incomingRelays[i] as Partial<SyncRelayRecord>;
    if (r && typeof r.relayId === 'string' && !seen.has(r.relayId)) {
      seen.add(r.relayId);
      relayStore.push({
        relayId: r.relayId,
        ventureSlug: String(r.ventureSlug || 'barnesventures'),
        direction: r.direction || 'goldensource_reply',
        questionSummary: String(r.questionSummary || ''),
        rawReturnPacket: String(r.rawReturnPacket || ''),
        resolvedFollowUpPrompt: String(r.resolvedFollowUpPrompt || ''),
        status: r.status || 'answered',
        actorUid: String(r.actorUid || auth.uid),
        timestampIso: String(r.timestampIso || new Date().toISOString())
      });
    }
  }
  const targets = getAllSyncTargets();
  res.json({
    manifest: compileGoldenSourceManifest({ targets }),
    targets,
    relays: getAllSyncRelays(),
    aidbaseStatus: await checkAidBaseApiStatus(),
    webhookEvents: getRecentAidBaseWebhookEvents()
  });
}

export async function handleAdminUpsertSyncTarget(req: Request, res: Response): Promise<void> {
  const auth = await verifyAdminFirebaseBearer(req.headers.authorization);
  if (!auth.valid || !auth.uid) {
    res.status(403).json({ error: auth.reason || 'Admin authorization required.' });
    return;
  }
  const body = (req.body || {}) as Partial<SyncTargetRecord>;
  if (typeof body.projectName !== 'string' || !body.projectName.trim()) {
    res.status(400).json({ error: 'projectName is required.' });
    return;
  }
  const slug = typeof body.slug === 'string' && body.slug.trim() ? body.slug : body.projectName;
  const record = upsertSyncTargetRecord({ ...body, slug, projectName: body.projectName }, auth.uid);
  const targets = getAllSyncTargets();
  res.json({ record, targets, manifest: compileGoldenSourceManifest({ targets }) });
}

export async function handleAdminGenerateMasterPrompt(req: Request, res: Response): Promise<void> {
  const auth = await verifyAdminFirebaseBearer(req.headers.authorization);
  if (!auth.valid) {
    res.status(403).json({ error: auth.reason || 'Admin authorization required.' });
    return;
  }
  const targetSlug = typeof req.body?.targetSlug === 'string' ? req.body.targetSlug.trim() : 'all';
  const rawScopes = Array.isArray(req.body?.scopes) ? req.body.scopes : ALL_SYNC_SCOPES;
  const scopes = rawScopes.filter((s: unknown): s is SyncScopeKey =>
    typeof s === 'string' && ALL_SYNC_SCOPES.includes(s as SyncScopeKey)
  );
  const customNotes = typeof req.body?.customNotes === 'string' ? req.body.customNotes : '';
  const manifest = compileGoldenSourceManifest({ targets: getAllSyncTargets() });
  const prompt = buildMasterSyncPrompt({ manifest, targetSlug, scopes, customNotes });
  res.json({ prompt, syncVersion: manifest.syncVersion, targetSlug });
}

export async function handleAdminResolveRelay(req: Request, res: Response): Promise<void> {
  const auth = await verifyAdminFirebaseBearer(req.headers.authorization);
  if (!auth.valid || !auth.uid) {
    res.status(403).json({ error: auth.reason || 'Admin authorization required.' });
    return;
  }
  const ventureSlug = typeof req.body?.ventureSlug === 'string' ? req.body.ventureSlug : 'barnesventures';
  const rawReturnPacket = typeof req.body?.rawReturnPacket === 'string' ? req.body.rawReturnPacket : '';
  if (!rawReturnPacket.trim()) {
    res.status(400).json({ error: 'Paste a downstream return packet or question first.' });
    return;
  }
  const manifest = compileGoldenSourceManifest({ targets: getAllSyncTargets() });
  const relay = resolveDownstreamQuestionToFollowUp({
    ventureSlug,
    rawReturnPacket,
    manifest,
    actorUid: auth.uid
  });
  res.json({ relay, targets: getAllSyncTargets() });
}

export async function handleAdminUpdateRelayStatus(req: Request, res: Response): Promise<void> {
  const auth = await verifyAdminFirebaseBearer(req.headers.authorization);
  if (!auth.valid) {
    res.status(403).json({ error: auth.reason || 'Admin authorization required.' });
    return;
  }
  const relayId = typeof req.body?.relayId === 'string' ? req.body.relayId : '';
  const status = req.body?.status;
  if (!relayId || (status !== 'open' && status !== 'answered' && status !== 'applied')) {
    res.status(400).json({ error: 'Valid relayId and status (open | answered | applied) required.' });
    return;
  }
  const updated = updateRelayStatusInMemory(relayId, status);
  if (!updated) {
    res.status(404).json({ error: 'Relay entry not found.' });
    return;
  }
  res.json({ relay: updated });
}

export function handleVentureGetSyncManifest(req: Request, res: Response): void {
  const rawKey = req.header('x-venture-api-key') || '';
  const matched = authenticateVentureApiKey(rawKey);
  if (!matched) {
    res.status(401).json({ error: 'Valid x-venture-api-key header required.' });
    return;
  }
  const manifest = compileGoldenSourceManifest({ targets: getAllSyncTargets() });
  res.json({
    authenticatedVenture: matched.ventureSlug,
    manifest
  });
}

export function handleVentureGetSyncRelays(req: Request, res: Response): void {
  const rawKey = req.header('x-venture-api-key') || '';
  const matched = authenticateVentureApiKey(rawKey);
  if (!matched) {
    res.status(401).json({ error: 'Valid x-venture-api-key header required.' });
    return;
  }
  const items = getAllSyncRelays().filter(
    (r) => r.ventureSlug === matched.ventureSlug || r.direction === 'broadcast_sync'
  );
  res.json({ ventureSlug: matched.ventureSlug, relays: items.slice(0, 20) });
}

export function handleVenturePostSyncRelay(req: Request, res: Response): void {
  const rawKey = req.header('x-venture-api-key') || '';
  const matched = authenticateVentureApiKey(rawKey);
  if (!matched) {
    res.status(401).json({ error: 'Valid x-venture-api-key header required.' });
    return;
  }
  const rawPacket =
    typeof req.body?.question === 'string'
      ? req.body.question
      : typeof req.body?.rawReturnPacket === 'string'
      ? req.body.rawReturnPacket
      : '';
  if (!rawPacket.trim()) {
    res.status(400).json({ error: 'Provide question or rawReturnPacket string in JSON body.' });
    return;
  }
  const manifest = compileGoldenSourceManifest({ targets: getAllSyncTargets() });
  const relay = resolveDownstreamQuestionToFollowUp({
    ventureSlug: matched.ventureSlug,
    rawReturnPacket: rawPacket,
    manifest,
    actorUid: matched.ventureSlug
  });
  res.status(201).json({ relay });
}
