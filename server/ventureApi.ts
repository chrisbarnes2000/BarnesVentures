import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { STATIC_CONFIG } from '../src/config';
import type {
  VentureApiClientRecord,
  VentureApiLogEntry,
  VentureApiLogVerdict,
  VentureApiSlug
} from '../src/types';
import { verifyAdminFirebaseBearer } from './firebaseTokenVerify';
import { sanitizeEnvCredential, verifyVerificationAssertion } from './idmeCrypto';

export interface VentureKeyMetaSpec {
  ventureSlug: VentureApiSlug;
  projectName: string;
  tokenPrefix: string;
  envVarName: string;
}

export const VENTURE_API_SPECS: readonly VentureKeyMetaSpec[] = [
  {
    ventureSlug: 'rapportverse',
    projectName: 'RapportVerse',
    tokenPrefix: 'bv_rv',
    envVarName: 'VENTURE_API_KEY_RAPPORTVERSE'
  },
  {
    ventureSlug: 'ascend-ats',
    projectName: 'Ascend ATS',
    tokenPrefix: 'bv_ats',
    envVarName: 'VENTURE_API_KEY_ASCEND_ATS'
  },
  {
    ventureSlug: 'mentra-collective',
    projectName: 'Mentra Collective',
    tokenPrefix: 'bv_mc',
    envVarName: 'VENTURE_API_KEY_MENTRA_COLLECTIVE'
  },
  {
    ventureSlug: 'minibarnmaster',
    projectName: 'MiniBarnMaster',
    tokenPrefix: 'bv_mbm',
    envVarName: 'VENTURE_API_KEY_MINIBARNMASTER'
  },
  {
    ventureSlug: 'lifecreatesart',
    projectName: 'LifeCreatesArt',
    tokenPrefix: 'bv_lca',
    envVarName: 'VENTURE_API_KEY_LIFECREATESART'
  },
  {
    ventureSlug: 'oden-nexus',
    projectName: 'ODEN Nexus',
    tokenPrefix: 'bv_oden',
    envVarName: 'VENTURE_API_KEY_ODEN_NEXUS'
  }
] as const;

const clientStore = new Map<VentureApiSlug, VentureApiClientRecord>();
const auditLogs: VentureApiLogEntry[] = [];

export function findVentureSpec(slug: string): VentureKeyMetaSpec | undefined {
  return VENTURE_API_SPECS.find((item) => item.ventureSlug === slug);
}

export function sha256Hex(rawValue: string): string {
  return crypto.createHash('sha256').update(rawValue.trim(), 'utf8').digest('hex');
}

export function generateVentureSecret(spec: VentureKeyMetaSpec): {
  rawKey: string;
  keyPrefix: string;
  keyHash: string;
} {
  const randomSuffix = crypto.randomBytes(20).toString('base64url');
  const rawKey = `${spec.tokenPrefix}_${randomSuffix}`;
  const keyPrefix = rawKey.slice(0, 12);
  const keyHash = sha256Hex(rawKey);
  return { rawKey, keyPrefix, keyHash };
}

export function timingSafeHashMatch(candidateHash: string, targetHash: string): boolean {
  if (!candidateHash || !targetHash || candidateHash.length !== targetHash.length) {
    return false;
  }
  return crypto.timingSafeEqual(
    Buffer.from(candidateHash, 'utf8'),
    Buffer.from(targetHash, 'utf8')
  );
}

function createInitialClientRecord(spec: VentureKeyMetaSpec): VentureApiClientRecord {
  const envKey = sanitizeEnvCredential(process.env[spec.envVarName]);
  if (envKey) {
    return {
      ventureSlug: spec.ventureSlug,
      projectName: spec.projectName,
      keyPrefix: envKey.slice(0, 12),
      keyHash: sha256Hex(envKey),
      status: 'active',
      envConfigured: true,
      rotatedByUid: 'env-configured'
    };
  }
  return {
    ventureSlug: spec.ventureSlug,
    projectName: spec.projectName,
    keyPrefix: 'unissued',
    keyHash: '',
    status: 'unissued',
    envConfigured: false,
    rotatedByUid: 'none'
  };
}

export function getAllVentureClientRecords(): VentureApiClientRecord[] {
  const records: VentureApiClientRecord[] = [];
  for (let i = 0; i < VENTURE_API_SPECS.length; i++) {
    const spec = VENTURE_API_SPECS[i];
    const stored = clientStore.get(spec.ventureSlug);
    const envRaw = sanitizeEnvCredential(process.env[spec.envVarName]);
    if (stored) {
      records.push({ ...stored, envConfigured: Boolean(envRaw) });
    } else {
      records.push(createInitialClientRecord(spec));
    }
  }
  return records;
}

export function pushVentureAuditLog(entry: Omit<VentureApiLogEntry, 'logId' | 'timestampIso'>): VentureApiLogEntry {
  const created: VentureApiLogEntry = {
    ...entry,
    logId: `vlog_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
    timestampIso: new Date().toISOString()
  };
  auditLogs.unshift(created);
  if (auditLogs.length > STATIC_CONFIG.MEMBER_VAULT.MAX_AUDIT_LOG_ENTRIES) {
    auditLogs.length = STATIC_CONFIG.MEMBER_VAULT.MAX_AUDIT_LOG_ENTRIES;
  }
  return created;
}

export function getRecentVentureAuditLogs(): VentureApiLogEntry[] {
  return [...auditLogs];
}

export function authenticateVentureApiKey(rawKey: string): VentureKeyMetaSpec | null {
  const trimmed = sanitizeEnvCredential(rawKey);
  if (trimmed.length < 12) {
    return null;
  }
  const presentedHash = sha256Hex(trimmed);
  for (let i = 0; i < VENTURE_API_SPECS.length; i++) {
    const spec = VENTURE_API_SPECS[i];
    const envKey = sanitizeEnvCredential(process.env[spec.envVarName]);
    if (envKey && timingSafeHashMatch(presentedHash, sha256Hex(envKey))) {
      return spec;
    }
    const stored = clientStore.get(spec.ventureSlug);
    if (stored && stored.status === 'active' && timingSafeHashMatch(presentedHash, stored.keyHash)) {
      return spec;
    }
  }
  return null;
}

export function clearVentureApiTestState(): void {
  clientStore.clear();
  auditLogs.length = 0;
}

function extractVentureKeyFromRequest(req: Request): string {
  const headerKey = req.header('x-venture-api-key');
  if (headerKey && headerKey.trim()) {
    return headerKey.trim();
  }
  const authHeader = req.header('authorization') || '';
  const match = /^VentureKey\s+([^\s]+)$/i.exec(authHeader.trim());
  return match ? match[1] : '';
}

export function confirmMemberForVenture(params: {
  rawApiKey: string;
  memberToken: string;
  nowMs?: number;
}) {
  const startedAt = Date.now();
  const matchedSpec = authenticateVentureApiKey(params.rawApiKey);
  if (!matchedSpec) {
    const latencyMs = Math.max(1, Date.now() - startedAt);
    const log = pushVentureAuditLog({
      ventureSlug: 'unknown',
      verdict: 'DENIED_INVALID_KEY',
      httpStatus: 401,
      memberRef: 'none',
      latencyMs,
      actorUid: 'api-caller'
    });
    return {
      httpStatus: 401,
      body: {
        confirmed: false,
        minimumAge: STATIC_CONFIG.MEMBER_VAULT.MIN_AGE_YEARS,
        confirmedByVenture: 'unknown' as const,
        memberRef: 'none',
        latencyMs,
        reason: 'Missing or invalid x-venture-api-key credential.'
      },
      log
    };
  }

  const check = verifyVerificationAssertion(params.memberToken, params.nowMs);
  if (!check.valid || !check.payload) {
    const latencyMs = Math.max(1, Date.now() - startedAt);
    const log = pushVentureAuditLog({
      ventureSlug: matchedSpec.ventureSlug,
      verdict: 'UNVERIFIED_OR_EXPIRED',
      httpStatus: 422,
      memberRef: 'none',
      latencyMs,
      actorUid: matchedSpec.ventureSlug
    });
    return {
      httpStatus: 422,
      body: {
        confirmed: false,
        minimumAge: STATIC_CONFIG.MEMBER_VAULT.MIN_AGE_YEARS,
        confirmedByVenture: matchedSpec.ventureSlug,
        ventureName: matchedSpec.projectName,
        memberRef: 'none',
        latencyMs,
        reason: check.reason || 'Member token is unverified or expired.'
      },
      log
    };
  }

  const memberRef = `ID-${check.payload.subHash.slice(0, 10).toUpperCase()}`;
  const latencyMs = Math.max(1, Date.now() - startedAt);
  const log = pushVentureAuditLog({
    ventureSlug: matchedSpec.ventureSlug,
    verdict: 'CONFIRMED_16_PLUS',
    httpStatus: 200,
    memberRef,
    latencyMs,
    actorUid: matchedSpec.ventureSlug
  });

  return {
    httpStatus: 200,
    body: {
      confirmed: true,
      minimumAge: STATIC_CONFIG.MEMBER_VAULT.MIN_AGE_YEARS,
      confirmedByVenture: matchedSpec.ventureSlug,
      ventureName: matchedSpec.projectName,
      memberRef,
      environment: check.payload.environment,
      policyHandle: check.payload.policyHandle,
      issuedAt: check.payload.issuedAt,
      expiresAt: check.payload.expiresAt,
      latencyMs
    },
    log
  };
}

export function handlePostVentureConfirmMember(req: Request, res: Response): void {
  const rawApiKey = extractVentureKeyFromRequest(req);
  const memberToken = typeof req.body?.token === 'string' ? req.body.token : '';
  const result = confirmMemberForVenture({ rawApiKey, memberToken });
  res.status(result.httpStatus).json({ ...result.body, logEntry: result.log });
}

export async function handleAdminGetVentureState(req: Request, res: Response): Promise<void> {
  const auth = await verifyAdminFirebaseBearer(req.headers.authorization);
  if (!auth.valid) {
    res.status(403).json({ error: auth.reason || 'Admin authorization required.' });
    return;
  }
  res.json({
    clients: getAllVentureClientRecords(),
    logs: getRecentVentureAuditLogs()
  });
}

export async function handleAdminSyncVentureClients(req: Request, res: Response): Promise<void> {
  const auth = await verifyAdminFirebaseBearer(req.headers.authorization);
  if (!auth.valid) {
    res.status(403).json({ error: auth.reason || 'Admin authorization required.' });
    return;
  }

  const incoming = Array.isArray(req.body?.clients) ? req.body.clients : [];
  for (let i = 0; i < incoming.length && i < STATIC_CONFIG.MEMBER_VAULT.MAX_VENTURES; i++) {
    const item = incoming[i] as Partial<VentureApiClientRecord>;
    if (!item || typeof item.ventureSlug !== 'string') {
      continue;
    }
    const spec = findVentureSpec(item.ventureSlug);
    if (!spec) {
      continue;
    }
    const status = item.status === 'active' || item.status === 'revoked' ? item.status : 'unissued';
    const keyHash = typeof item.keyHash === 'string' ? item.keyHash.slice(0, 128) : '';
    const keyPrefix = typeof item.keyPrefix === 'string' ? item.keyPrefix.slice(0, 32) : 'unissued';
    clientStore.set(spec.ventureSlug, {
      ventureSlug: spec.ventureSlug,
      projectName: spec.projectName,
      keyPrefix,
      keyHash,
      status,
      rotatedByUid: typeof item.rotatedByUid === 'string' ? item.rotatedByUid : auth.uid || 'admin',
      updatedAtIso: item.updatedAtIso
    });
  }

  res.json({ clients: getAllVentureClientRecords(), logs: getRecentVentureAuditLogs() });
}

export async function handleAdminRotateVentureKey(req: Request, res: Response): Promise<void> {
  const auth = await verifyAdminFirebaseBearer(req.headers.authorization);
  if (!auth.valid || !auth.uid) {
    res.status(403).json({ error: auth.reason || 'Admin authorization required.' });
    return;
  }

  const slug = typeof req.body?.ventureSlug === 'string' ? req.body.ventureSlug : '';
  const spec = findVentureSpec(slug);
  if (!spec) {
    res.status(400).json({ error: 'Unknown ventureSlug.' });
    return;
  }

  const prev = clientStore.get(spec.ventureSlug);
  const verdict: VentureApiLogVerdict = prev && prev.status === 'active' ? 'KEY_ROTATED' : 'KEY_ISSUED';
  const generated = generateVentureSecret(spec);
  const record: VentureApiClientRecord = {
    ventureSlug: spec.ventureSlug,
    projectName: spec.projectName,
    keyPrefix: generated.keyPrefix,
    keyHash: generated.keyHash,
    status: 'active',
    rotatedByUid: auth.uid,
    updatedAtIso: new Date().toISOString()
  };

  clientStore.set(spec.ventureSlug, record);
  const log = pushVentureAuditLog({
    ventureSlug: spec.ventureSlug,
    verdict,
    httpStatus: 200,
    memberRef: 'admin',
    latencyMs: 1,
    actorUid: auth.uid
  });

  res.json({
    record,
    rawKey: generated.rawKey,
    log
  });
}

export async function handleAdminRevokeVentureKey(req: Request, res: Response): Promise<void> {
  const auth = await verifyAdminFirebaseBearer(req.headers.authorization);
  if (!auth.valid || !auth.uid) {
    res.status(403).json({ error: auth.reason || 'Admin authorization required.' });
    return;
  }

  const slug = typeof req.body?.ventureSlug === 'string' ? req.body.ventureSlug : '';
  const spec = findVentureSpec(slug);
  if (!spec) {
    res.status(400).json({ error: 'Unknown ventureSlug.' });
    return;
  }

  const record: VentureApiClientRecord = {
    ventureSlug: spec.ventureSlug,
    projectName: spec.projectName,
    keyPrefix: 'revoked',
    keyHash: '',
    status: 'revoked',
    rotatedByUid: auth.uid,
    updatedAtIso: new Date().toISOString()
  };

  clientStore.set(spec.ventureSlug, record);
  const log = pushVentureAuditLog({
    ventureSlug: spec.ventureSlug,
    verdict: 'KEY_REVOKED',
    httpStatus: 200,
    memberRef: 'admin',
    latencyMs: 1,
    actorUid: auth.uid
  });

  res.json({ record, log });
}
