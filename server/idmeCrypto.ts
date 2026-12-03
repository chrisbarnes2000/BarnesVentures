import crypto from 'node:crypto';
import { STATIC_CONFIG } from '../src/config';
import type { IdMeEnvironment, IdMeSignedAssertion } from '../src/types';

const FALLBACK_RUNTIME_HMAC_KEY = crypto.randomBytes(32).toString('hex');

const ALLOWED_IDME_HOSTS = new Set([
  'api.idmelabs.com',
  'api.id.me',
  'groups.id.me'
]);

const PLACEHOLDER_CREDENTIAL_VALUES = new Set([
  'n/a',
  'na',
  'none',
  'null',
  'undefined',
  'pending',
  'tbd',
  'placeholder',
  'example',
  'changeme',
  'todo'
]);

export function sanitizeEnvCredential(raw?: string | null): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return '';
  }
  const normalized = trimmed.toLowerCase();
  if (
    PLACEHOLDER_CREDENTIAL_VALUES.has(normalized) ||
    (trimmed.startsWith('<') && trimmed.endsWith('>')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    return '';
  }
  return trimmed;
}

export interface IdMeClaimsInput {
  sub?: unknown;
  id?: unknown;
  uuid?: unknown;
  birthdate?: unknown;
  birth_date?: unknown;
  dob?: unknown;
  age?: unknown;
  is_16_plus?: unknown;
  verified?: unknown;
  [key: string]: unknown;
}

export interface AgeEvaluationResult {
  verified16Plus: boolean;
  reason: string;
}

function getSigningSecret(): string {
  const envSecret =
    sanitizeEnvCredential(process.env.IDME_ATTESTATION_SECRET) ||
    sanitizeEnvCredential(process.env.SESSION_SECRET);
  return envSecret || FALLBACK_RUNTIME_HMAC_KEY;
}

export function resolveIdMeEnvironment(raw?: string | null): IdMeEnvironment {
  const clean = sanitizeEnvCredential(raw).toLowerCase();
  return clean === 'production' || clean === 'prod' ? 'production' : 'sandbox';
}

export function getIdMeBaseOrigin(env: IdMeEnvironment): string {
  return env === 'production' ? 'https://api.id.me' : 'https://api.idmelabs.com';
}

export function resolveAppOrigin(appUrlEnv?: string | null): string {
  const candidate = (appUrlEnv || '').trim().replace(/\/+$/, '');
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return `${parsed.protocol}//${parsed.host}`;
      }
    } catch {
      // Fallback below
    }
  }
  return STATIC_CONFIG.MEMBER_VAULT.DEV_ORIGIN;
}

export function isValidIdMeProviderUrl(urlString: string): boolean {
  try {
    const parsed = new URL(urlString);
    return parsed.protocol === 'https:' && ALLOWED_IDME_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function createPkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  return { codeVerifier, codeChallenge };
}

export function createOAuthStateToken(): string {
  return crypto.randomBytes(24).toString('base64url');
}

export function hashIdMeSubject(subjectId: string): string {
  const normalized = subjectId.trim();
  if (!normalized) {
    return '';
  }
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(`idme-sub:${normalized}`)
    .digest('hex')
    .slice(0, STATIC_CONFIG.MEMBER_VAULT.MAX_HASH_CHARS);
}

function parseYearMonthDay(rawDate: string): { year: number; month: number; day: number } | null {
  const trimmed = rawDate.trim();
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(trimmed);
  if (isoMatch) {
    return {
      year: Number(isoMatch[1]),
      month: Number(isoMatch[2]),
      day: Number(isoMatch[3])
    };
  }
  const usMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (usMatch) {
    return {
      year: Number(usMatch[3]),
      month: Number(usMatch[1]),
      day: Number(usMatch[2])
    };
  }
  return null;
}

function computeCompletedYears(
  birth: { year: number; month: number; day: number },
  referenceDate: Date
): number {
  const refYear = referenceDate.getUTCFullYear();
  const refMonth = referenceDate.getUTCMonth() + 1;
  const refDay = referenceDate.getUTCDate();
  let age = refYear - birth.year;
  if (refMonth < birth.month || (refMonth === birth.month && refDay < birth.day)) {
    age -= 1;
  }
  return age;
}

export function evaluateAge16Plus(
  claims: IdMeClaimsInput,
  minimumAge: number = STATIC_CONFIG.MEMBER_VAULT.MIN_AGE_YEARS,
  referenceDate: Date = new Date()
): AgeEvaluationResult {
  const rawBirth =
    (typeof claims.birthdate === 'string' && claims.birthdate) ||
    (typeof claims.birth_date === 'string' && claims.birth_date) ||
    (typeof claims.dob === 'string' && claims.dob) ||
    '';

  if (rawBirth) {
    const parsed = parseYearMonthDay(rawBirth);
    if (!parsed || parsed.month < 1 || parsed.month > 12 || parsed.day < 1 || parsed.day > 31) {
      return { verified16Plus: false, reason: 'Unrecognized birthdate format from ID.me.' };
    }
    const years = computeCompletedYears(parsed, referenceDate);
    if (years >= minimumAge && years <= 130) {
      return { verified16Plus: true, reason: `Verified ${minimumAge}+ eligibility.` };
    }
    return { verified16Plus: false, reason: `Member must be at least ${minimumAge} years old.` };
  }

  if (typeof claims.age === 'number' && Number.isFinite(claims.age)) {
    return claims.age >= minimumAge
      ? { verified16Plus: true, reason: `Verified ${minimumAge}+ eligibility.` }
      : { verified16Plus: false, reason: `Member must be at least ${minimumAge} years old.` };
  }

  if (claims.is_16_plus === true) {
    return { verified16Plus: true, reason: `Verified ${minimumAge}+ policy claim.` };
  }

  if (claims.verified === true && (claims.sub || claims.uuid || claims.id)) {
    return { verified16Plus: true, reason: 'Verified ID.me policy standing confirmed.' };
  }

  return {
    verified16Plus: false,
    reason: 'ID.me response did not confirm verified identity or 16+ age eligibility.'
  };
}

export function signVerificationAssertion(params: {
  subHash: string;
  environment: IdMeEnvironment;
  policyHandle: string;
  nowMs?: number;
}): IdMeSignedAssertion {
  const nowMs = params.nowMs ?? Date.now();
  const expiresMs = nowMs + STATIC_CONFIG.MEMBER_VAULT.ASSERTION_TTL_MS;
  const payload = {
    subHash: params.subHash.slice(0, STATIC_CONFIG.MEMBER_VAULT.MAX_HASH_CHARS),
    age16PlusVerified: true,
    environment: params.environment,
    policyHandle: (params.policyHandle || 'openid').slice(0, 128),
    issuedAt: new Date(nowMs).toISOString(),
    expiresAt: new Date(expiresMs).toISOString()
  };

  const bodyB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', getSigningSecret())
    .update(bodyB64)
    .digest('base64url');

  return {
    ...payload,
    token: `${bodyB64}.${sigB64}`
  };
}

export function verifyVerificationAssertion(
  token: string,
  nowMs: number = Date.now()
): { valid: boolean; payload: Omit<IdMeSignedAssertion, 'token'> | null; reason?: string } {
  if (typeof token !== 'string' || !token.includes('.')) {
    return { valid: false, payload: null, reason: 'Malformed assertion token.' };
  }

  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false, payload: null, reason: 'Invalid assertion structure.' };
  }

  const [bodyB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(bodyB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, payload: null, reason: 'Assertion signature mismatch.' };
  }

  try {
    const decoded = JSON.parse(Buffer.from(bodyB64, 'base64url').toString('utf8'));
    if (
      !decoded ||
      decoded.age16PlusVerified !== true ||
      typeof decoded.subHash !== 'string' ||
      decoded.subHash.length < 16 ||
      typeof decoded.expiresAt !== 'string'
    ) {
      return { valid: false, payload: null, reason: 'Invalid assertion payload claims.' };
    }
    const expTime = Date.parse(decoded.expiresAt);
    if (!Number.isFinite(expTime) || expTime < nowMs) {
      return { valid: false, payload: null, reason: 'Verification assertion expired.' };
    }
    return { valid: true, payload: decoded };
  } catch {
    return { valid: false, payload: null, reason: 'Unable to parse assertion payload.' };
  }
}
