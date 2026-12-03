import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { STATIC_CONFIG } from '../src/config';
import type { AidBaseConnectionStatus, AidBaseWebhookEventRecord } from '../src/types';
import { verifyAdminFirebaseBearer } from './firebaseTokenVerify';
import { sanitizeEnvCredential } from './idmeCrypto';

const webhookRing: AidBaseWebhookEventRecord[] = [];
const SAFE_FORM_ID_REGEX = /^[a-zA-Z0-9_-]{3,96}$/;

export function sanitizeAidBaseFormId(rawValue: unknown): string {
  if (typeof rawValue !== 'string') {
    return '';
  }
  const cleaned = sanitizeEnvCredential(rawValue).trim();
  if (!cleaned || !SAFE_FORM_ID_REGEX.test(cleaned)) {
    return '';
  }
  return cleaned.slice(0, STATIC_CONFIG.AIDBASE.MAX_FORM_ID_CHARS);
}

export function isValidAidBaseApiUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && parsed.hostname === 'api.aidbase.ai';
  } catch {
    return false;
  }
}

export function buildAidBaseHostedUrl(formId: string, referencePrefix: string): string {
  const safeFormId = sanitizeAidBaseFormId(formId);
  if (!safeFormId) {
    return '';
  }
  const safePrefix = (referencePrefix || 'bv-hub').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48);
  const query = new URLSearchParams({ referenceID: safePrefix });
  return `${STATIC_CONFIG.AIDBASE.HOSTED_TICKET_BASE_URL}/${safeFormId}?${query.toString()}`;
}

export function buildAidBaseEmbedSnippet(params: {
  formId: string;
  ventureSlug: string;
  projectName: string;
  referencePrefix: string;
}): string {
  const safeId = sanitizeAidBaseFormId(params.formId) || '<YOUR_AIDBASE_TICKET_FORM_ID>';
  const safeRef = (params.referencePrefix || `bv-${params.ventureSlug}`).replace(/[^a-zA-Z0-9_-]/g, '-');
  const hosted = `${STATIC_CONFIG.AIDBASE.HOSTED_TICKET_BASE_URL}/${safeId}?referenceID=${safeRef}`;

  return [
    `<script async type="text/javascript" src="${STATIC_CONFIG.AIDBASE.CREATE_TICKET_SCRIPT_URL}"></script>`,
    `<ab-create-ticket`,
    `  ticketFormID="${safeId}"`,
    `  theme="dark"`,
    `  color="#38BDF8"`,
    `  headline="${params.projectName} · Feedback & Support"`,
    `  description="Submit feedback or report an issue. Routed via BarnesVentures AidBase Workspace."`,
    `  buttonText="Send Feedback"`,
    `  referenceID="${safeRef}"`,
    `>`,
    `  <button type="button">Send Feedback</button>`,
    `</ab-create-ticket>`,
    `<!-- Hosted Fallback: ${hosted} -->`
  ].join('\n');
}

export function getPublicHubAidBaseConfig(): {
  hubFormId: string;
  hostedFeedbackUrl: string;
  createTicketScriptUrl: string;
} {
  const hubFormId = sanitizeAidBaseFormId(process.env.AIDBASE_TICKET_FORM_ID);
  return {
    hubFormId,
    hostedFeedbackUrl: buildAidBaseHostedUrl(hubFormId, 'bv-barnesventures'),
    createTicketScriptUrl: STATIC_CONFIG.AIDBASE.CREATE_TICKET_SCRIPT_URL
  };
}

export async function checkAidBaseApiStatus(): Promise<AidBaseConnectionStatus> {
  const apiKey = sanitizeEnvCredential(process.env.AIDBASE_API_KEY);
  const hubFormId = sanitizeAidBaseFormId(process.env.AIDBASE_TICKET_FORM_ID);
  const webhookConfigured = Boolean(sanitizeEnvCredential(process.env.AIDBASE_WEBHOOK_SECRET));
  const checkedAtIso = new Date().toISOString();

  if (!apiKey) {
    return {
      configured: false,
      apiBaseUrl: STATIC_CONFIG.AIDBASE.API_BASE_URL,
      reachable: false,
      statusCode: null,
      hubFormId,
      webhookConfigured,
      checkedAtIso,
      message: 'AIDBASE_API_KEY is unset or placeholder. Set it in environment secrets to enable live API status checks.'
    };
  }

  const statusUrl = `${STATIC_CONFIG.AIDBASE.API_BASE_URL}/status`;
  if (!isValidAidBaseApiUrl(statusUrl)) {
    throw new Error('Invalid AidBase API host configuration.');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), STATIC_CONFIG.AIDBASE.FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(statusUrl, {
      method: 'GET',
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      signal: controller.signal
    });
    return {
      configured: true,
      apiBaseUrl: STATIC_CONFIG.AIDBASE.API_BASE_URL,
      reachable: response.ok,
      statusCode: response.status,
      hubFormId,
      webhookConfigured,
      checkedAtIso,
      message: response.ok
        ? 'Connected to AidBase REST API v1.'
        : `AidBase API responded with HTTP ${response.status}.`
    };
  } catch (err: unknown) {
    return {
      configured: true,
      apiBaseUrl: STATIC_CONFIG.AIDBASE.API_BASE_URL,
      reachable: false,
      statusCode: null,
      hubFormId,
      webhookConfigured,
      checkedAtIso,
      message: err instanceof Error ? `AidBase reachability check failed: ${err.message}` : 'AidBase API request failed.'
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export function verifyAidBaseWebhookSecret(presentedSecret: string): boolean {
  const expected = sanitizeEnvCredential(process.env.AIDBASE_WEBHOOK_SECRET);
  if (!expected) {
    return false;
  }
  const cleanPresented = sanitizeEnvCredential(presentedSecret);
  if (!cleanPresented) {
    return false;
  }
  const expectedHash = crypto.createHash('sha256').update(expected, 'utf8').digest();
  const presentedHash = crypto.createHash('sha256').update(cleanPresented, 'utf8').digest();
  return crypto.timingSafeEqual(expectedHash, presentedHash);
}

function inferVentureFromRef(referenceId: string): string {
  const clean = referenceId.trim().toLowerCase();
  if (!clean) {
    return 'barnesventures';
  }
  if (clean.startsWith('bv-')) {
    return clean.slice(3, 67) || 'barnesventures';
  }
  return clean.slice(0, 64);
}

export function ingestAidBaseWebhookPayload(rawBody: Record<string, unknown>): AidBaseWebhookEventRecord {
  const eventType = String(rawBody.event || rawBody.type || 'ticket.updated').slice(0, 64);
  const ticketObj =
    rawBody.data && typeof rawBody.data === 'object'
      ? (rawBody.data as Record<string, unknown>)
      : rawBody;
  const sessionObj =
    ticketObj.session_data && typeof ticketObj.session_data === 'object'
      ? (ticketObj.session_data as Record<string, unknown>)
      : null;
  const ticketFormId =
    sanitizeAidBaseFormId(
      ticketObj.ticket_form_id || ticketObj.ticketFormID || ticketObj.ticketFormId || ticketObj.formId
    ) || 'unmapped';
  const referenceId = String(
    sessionObj?.reference_id ||
      ticketObj.reference_id ||
      ticketObj.referenceID ||
      ticketObj.referenceId ||
      ''
  ).slice(0, 64);
  const rawTicketId = String(ticketObj.id || ticketObj.ticketId || Date.now());
  const maskedHash = crypto.createHash('sha256').update(rawTicketId, 'utf8').digest('hex').slice(0, 10).toUpperCase();

  const record: AidBaseWebhookEventRecord = {
    eventId: `ab_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    eventType,
    ventureSlug: inferVentureFromRef(referenceId),
    ticketFormId,
    ticketStatus: String(ticketObj.status || 'OPEN').toUpperCase().slice(0, 32),
    maskedRef: `TKT-${maskedHash}`,
    receivedAtIso: new Date().toISOString()
  };

  webhookRing.unshift(record);
  if (webhookRing.length > STATIC_CONFIG.AIDBASE.MAX_WEBHOOK_EVENTS) {
    webhookRing.length = STATIC_CONFIG.AIDBASE.MAX_WEBHOOK_EVENTS;
  }
  return record;
}

export function getRecentAidBaseWebhookEvents(): AidBaseWebhookEventRecord[] {
  return [...webhookRing];
}

export function clearAidBaseTestState(): void {
  webhookRing.length = 0;
}

export async function handleAdminGetAidBaseStatus(req: Request, res: Response): Promise<void> {
  const auth = await verifyAdminFirebaseBearer(req.headers.authorization);
  if (!auth.valid) {
    res.status(403).json({ error: auth.reason || 'Admin authorization required.' });
    return;
  }
  const status = await checkAidBaseApiStatus();
  res.json({
    status,
    webhookEvents: getRecentAidBaseWebhookEvents()
  });
}

export function handlePostAidBaseWebhook(req: Request, res: Response): void {
  const configuredSecret = sanitizeEnvCredential(process.env.AIDBASE_WEBHOOK_SECRET);
  if (!configuredSecret) {
    res.status(503).json({ error: 'AidBase webhook secret is not configured on this server.' });
    return;
  }
  const headerSecret =
    req.header('x-aidbase-webhook-secret') ||
    req.header('x-webhook-secret') ||
    (req.header('authorization') || '').replace(/^Bearer\s+/i, '') ||
    (typeof req.query?.secret === 'string' ? req.query.secret : '');
  if (!verifyAidBaseWebhookSecret(headerSecret)) {
    res.status(401).json({ error: 'Invalid AidBase webhook secret.' });
    return;
  }
  const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
  const record = ingestAidBaseWebhookPayload(body);
  res.status(202).json({ accepted: true, event: record });
}
