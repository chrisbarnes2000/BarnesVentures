import crypto from 'node:crypto';
import { STATIC_CONFIG } from '../src/config';

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const CERT_FETCH_TIMEOUT_MS = 5000;

interface CachedCerts {
  certs: Record<string, string>;
  expiresAtMs: number;
}

export interface VerifiedAdminToken {
  valid: boolean;
  uid?: string;
  email?: string;
  reason?: string;
}

let certCache: CachedCerts | null = null;

function parseMaxAgeSeconds(cacheControl: string | null): number {
  if (!cacheControl) {
    return 300;
  }
  const match = /max-age=(\d+)/i.exec(cacheControl);
  if (!match) {
    return 300;
  }
  const seconds = Number(match[1]);
  return Number.isFinite(seconds) && seconds > 0 ? Math.min(seconds, 86_400) : 300;
}

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (certCache && certCache.expiresAtMs > now) {
    return certCache.certs;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CERT_FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(GOOGLE_CERTS_URL, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Failed to fetch Firebase signing certs (HTTP ${response.status}).`);
    }
    const raw = (await response.json()) as Record<string, string>;
    const maxAgeSec = parseMaxAgeSeconds(response.headers.get('cache-control'));
    certCache = {
      certs: raw || {},
      expiresAtMs: now + maxAgeSec * 1000
    };
    return certCache.certs;
  } finally {
    clearTimeout(timeoutId);
  }
}

function decodeJwtSegment<T>(segment: string): T | null {
  try {
    const json = Buffer.from(segment, 'base64url').toString('utf8');
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export function extractBearerToken(authHeader?: string | string[]): string {
  if (typeof authHeader !== 'string') {
    return '';
  }
  const match = /^Bearer\s+([^\s]+)$/i.exec(authHeader.trim());
  return match ? match[1] : '';
}

export async function verifyAdminFirebaseBearer(
  authHeader?: string | string[],
  nowSec: number = Math.floor(Date.now() / 1000)
): Promise<VerifiedAdminToken> {
  const token = extractBearerToken(authHeader);
  if (!token) {
    return { valid: false, reason: 'Missing Firebase Bearer token.' };
  }

  const parts = token.split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    return { valid: false, reason: 'Malformed JWT token structure.' };
  }

  const header = decodeJwtSegment<{ alg?: string; kid?: string }>(parts[0]);
  const payload = decodeJwtSegment<{
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  }>(parts[1]);

  if (!header || header.alg !== 'RS256' || !header.kid || !payload) {
    return { valid: false, reason: 'Invalid JWT header or claims.' };
  }

  const projectId = STATIC_CONFIG.MEMBER_VAULT.FIREBASE_PROJECT_ID;
  if (
    payload.aud !== projectId ||
    payload.iss !== `https://securetoken.google.com/${projectId}` ||
    !payload.sub
  ) {
    return { valid: false, reason: 'Token project audience mismatch.' };
  }

  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    return { valid: false, reason: 'Firebase session expired. Please sign in again.' };
  }

  const certs = await getGooglePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    return { valid: false, reason: 'Unrecognized Firebase signing key.' };
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${parts[0]}.${parts[1]}`);
  const signatureOk = verifier.verify(certPem, parts[2], 'base64url');
  if (!signatureOk) {
    return { valid: false, reason: 'Invalid Firebase ID token signature.' };
  }

  const adminEmail = STATIC_CONFIG.MEMBER_VAULT.ADMIN_EMAIL.toLowerCase();
  if ((payload.email || '').toLowerCase() !== adminEmail || payload.email_verified !== true) {
    return { valid: false, reason: 'Admin email verification required.' };
  }

  return { valid: true, uid: payload.sub, email: payload.email };
}
