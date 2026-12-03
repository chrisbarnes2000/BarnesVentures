import type { User } from 'firebase/auth';
import { beforeEach, describe, expect, it } from 'vitest';
import { extractBearerToken } from '../../server/firebaseTokenVerify';
import { getIdMeConfigStatus } from '../../server/idme';
import {
  createPkcePair,
  evaluateAge16Plus,
  getIdMeBaseOrigin,
  hashIdMeSubject,
  isValidIdMeProviderUrl,
  resolveAppOrigin,
  resolveIdMeEnvironment,
  sanitizeEnvCredential,
  signVerificationAssertion,
  verifyVerificationAssertion
} from '../../server/idmeCrypto';
import {
  VENTURE_API_SPECS,
  authenticateVentureApiKey,
  clearVentureApiTestState,
  confirmMemberForVenture,
  generateVentureSecret,
  getAllVentureClientRecords,
  getRecentVentureAuditLogs,
  sha256Hex,
  timingSafeHashMatch
} from '../../server/ventureApi';
import { founderVentures } from '../../src/data/mockData';
import {
  buildPrivacyDataExportPayload,
  createFallbackIdMeStatus,
  isValidVaultMessageOrigin,
  sanitizeVentureOptIns
} from '../../src/utils/memberVault';
import {
  buildVentureConfirmationCurl,
  isVerifiedAdminUser
} from '../../src/utils/ventureApiClient';

describe('16+ Member Gate & 6-Venture API Control Center', () => {
  beforeEach(() => {
    clearVentureApiTestState();
    delete process.env.IDME_CLIENT_ID;
    delete process.env.IDME_CLIENT_SECRET;
    delete process.env.IDME_ENVIRONMENT;
    delete process.env.IDME_POLICY_HANDLE;
    delete process.env.IDME_SCOPE;
    delete process.env.APP_URL;
    delete process.env.VENTURE_API_KEY_RAPPORTVERSE;
    delete process.env.VENTURE_API_KEY_ASCEND_ATS;
  });

  it('validates ID.me provider URLs, PKCE challenges, origin checks & unconfigured defaults', () => {
    expect(resolveIdMeEnvironment(undefined)).toBe('sandbox');
    expect(resolveIdMeEnvironment('production')).toBe('production');
    expect(getIdMeBaseOrigin('sandbox')).toBe('https://api.idmelabs.com');
    expect(getIdMeBaseOrigin('production')).toBe('https://api.id.me');

    expect(isValidIdMeProviderUrl('https://api.idmelabs.com/oauth/authorize')).toBe(true);
    expect(isValidIdMeProviderUrl('https://api.id.me/api/public/v3/userinfo.json')).toBe(true);
    expect(isValidIdMeProviderUrl('http://api.id.me/oauth/authorize')).toBe(false);
    expect(isValidIdMeProviderUrl('https://evil.example.com/oauth/authorize')).toBe(false);

    const pkce = createPkcePair();
    expect(pkce.codeVerifier.length).toBeGreaterThanOrEqual(40);
    expect(pkce.codeChallenge.length).toBeGreaterThanOrEqual(40);
    expect(pkce.codeVerifier).not.toBe(pkce.codeChallenge);

    expect(resolveAppOrigin('')).toBe(
      'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app'
    );

    const status = getIdMeConfigStatus();
    expect(status.configured).toBe(false);
    expect(status.minimumAge).toBe(16);
    expect(status.devCallbackUrl).toBe(
      'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app/auth/idme/callback'
    );
    expect(status.sharedCallbackUrl).toBe(
      'https://ais-pre-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app/auth/idme/callback'
    );

    const fallback = createFallbackIdMeStatus();
    expect(fallback.configured).toBe(false);
    expect(fallback.minimumAge).toBe(16);

    expect(
      isValidVaultMessageOrigin(
        'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app',
        'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app'
      )
    ).toBe(true);
    expect(
      isValidVaultMessageOrigin(
        'https://evil-phishing.example.com',
        'https://ais-dev-pj5zodcrwxomjq2fk52rjr-154621295711.us-east5.run.app'
      )
    ).toBe(false);
  });

  it('enforces exact 16+ age boundary evaluation and rejects invalid or underage claims', () => {
    const refDate = new Date(Date.UTC(2026, 11, 1)); // 2026-12-01
    expect(evaluateAge16Plus({ birthdate: '2010-12-01' }, 16, refDate).verified16Plus).toBe(true);
    expect(evaluateAge16Plus({ birthdate: '2010-12-02' }, 16, refDate).verified16Plus).toBe(false);
    expect(evaluateAge16Plus({ dob: '05/14/2005' }, 16, refDate).verified16Plus).toBe(true);
    expect(evaluateAge16Plus({ age: 15 }, 16, refDate).verified16Plus).toBe(false);
    expect(evaluateAge16Plus({ age: 16 }, 16, refDate).verified16Plus).toBe(true);
    expect(evaluateAge16Plus({ birthdate: 'not-a-date' }, 16, refDate).verified16Plus).toBe(false);
    expect(evaluateAge16Plus({}, 16, refDate).verified16Plus).toBe(false);
  });

  it('signs, verifies, and tamper-protects HMAC ID.me verification assertions without storing PII', () => {
    const subHash = hashIdMeSubject('idme-user-subject-9981');
    expect(subHash).toMatch(/^[a-f0-9]{64}$/);

    const nowMs = Date.UTC(2026, 11, 1, 12, 0, 0);
    const assertion = signVerificationAssertion({
      subHash,
      environment: 'sandbox',
      policyHandle: 'barnes_16_plus',
      nowMs
    });

    const verified = verifyVerificationAssertion(assertion.token, nowMs + 1000);
    expect(verified.valid).toBe(true);
    expect(verified.payload?.age16PlusVerified).toBe(true);
    expect(verified.payload?.subHash).toBe(subHash);

    const tampered = `${assertion.token.slice(0, -4)}XXXX`;
    expect(verifyVerificationAssertion(tampered, nowMs + 1000).valid).toBe(false);

    const expired = verifyVerificationAssertion(
      assertion.token,
      nowMs + 31 * 24 * 60 * 60 * 1000
    );
    expect(expired.valid).toBe(false);
  });

  it('registers all 6 Barnes Ventures and generates SHA-256 hashed per-venture API keys', () => {
    const ventureApiKeysFromProjects = founderVentures.map((v) =>
      v.project.toLowerCase().replace(/\s+/g, '-')
    );
    expect(VENTURE_API_SPECS).toHaveLength(6);
    expect(VENTURE_API_SPECS.map((s) => s.ventureSlug)).toEqual([
      'rapportverse',
      'ascend-ats',
      'mentra-collective',
      'minibarnmaster',
      'lifecreatesart',
      'oden-nexus'
    ]);
    expect(ventureApiKeysFromProjects).toEqual(VENTURE_API_SPECS.map((s) => s.ventureSlug));

    const secret = generateVentureSecret(VENTURE_API_SPECS[0]);
    expect(secret.rawKey.startsWith('bv_rv_')).toBe(true);
    expect(secret.keyPrefix).toBe(secret.rawKey.slice(0, 12));
    expect(secret.keyHash).toMatch(/^[a-f0-9]{64}$/);
    expect(timingSafeHashMatch(sha256Hex(secret.rawKey), secret.keyHash)).toBe(true);
    expect(timingSafeHashMatch('wrong', secret.keyHash)).toBe(false);

    const defaults = getAllVentureClientRecords();
    expect(defaults).toHaveLength(6);
    expect(defaults.every((r) => r.status === 'unissued')).toBe(true);
  });

  it('confirms 16+ members via POST /api/ventures/confirm-member logic and records audit logs', () => {
    const rapportEnvKey = 'bv_rv_test_environment_secret_key_9901';
    process.env.VENTURE_API_KEY_RAPPORTVERSE = rapportEnvKey;

    expect(authenticateVentureApiKey(rapportEnvKey)?.ventureSlug).toBe('rapportverse');
    expect(authenticateVentureApiKey('bv_rv_wrong_key')).toBeNull();

    const nowMs = Date.UTC(2026, 11, 2, 10, 0, 0);
    const subHash = hashIdMeSubject('idme-member-8821');
    const assertion = signVerificationAssertion({
      subHash,
      environment: 'sandbox',
      policyHandle: 'openid',
      nowMs
    });

    const invalidKeyResult = confirmMemberForVenture({
      rawApiKey: 'bv_rv_invalid_key_1234',
      memberToken: assertion.token,
      nowMs: nowMs + 1000
    });
    expect(invalidKeyResult.httpStatus).toBe(401);
    expect(invalidKeyResult.body.confirmed).toBe(false);
    expect(invalidKeyResult.log.verdict).toBe('DENIED_INVALID_KEY');

    const badTokenResult = confirmMemberForVenture({
      rawApiKey: rapportEnvKey,
      memberToken: 'tampered.member.token',
      nowMs: nowMs + 1000
    });
    expect(badTokenResult.httpStatus).toBe(422);
    expect(badTokenResult.body.confirmed).toBe(false);
    expect(badTokenResult.log.verdict).toBe('UNVERIFIED_OR_EXPIRED');

    const validResult = confirmMemberForVenture({
      rawApiKey: rapportEnvKey,
      memberToken: assertion.token,
      nowMs: nowMs + 1000
    });
    expect(validResult.httpStatus).toBe(200);
    expect(validResult.body.confirmed).toBe(true);
    expect(validResult.body.minimumAge).toBe(16);
    expect(validResult.body.confirmedByVenture).toBe('rapportverse');
    expect(validResult.body.memberRef).toMatch(/^ID-[A-F0-9]{10}$/);

    const logs = getRecentVentureAuditLogs();
    expect(logs).toHaveLength(3);
    expect(logs[0].verdict).toBe('CONFIRMED_16_PLUS');
  });

  it('enforces Chris-only admin gating, bearer extraction, curl generation & opt-in sanitization', () => {
    expect(extractBearerToken('Bearer abc.def.ghi')).toBe('abc.def.ghi');
    expect(extractBearerToken('Basic xyz')).toBe('');
    expect(extractBearerToken(undefined)).toBe('');

    const chrisVerified = {
      email: 'Chris.Barnes.2000@me.com',
      emailVerified: true
    } as User;
    const chrisUnverified = {
      email: 'Chris.Barnes.2000@me.com',
      emailVerified: false
    } as User;
    const otherUser = {
      email: 'visitor@example.com',
      emailVerified: true
    } as User;

    expect(isVerifiedAdminUser(chrisVerified)).toBe(true);
    expect(isVerifiedAdminUser(chrisUnverified)).toBe(false);
    expect(isVerifiedAdminUser(otherUser)).toBe(false);
    expect(isVerifiedAdminUser(null)).toBe(false);

    const curl = buildVentureConfirmationCurl('bv_rv_sample_key', 'https://barnesventures.site/');
    expect(curl).toContain('POST "https://barnesventures.site/api/ventures/confirm-member"');
    expect(curl).toContain('x-venture-api-key: bv_rv_sample_key');

    const sanitized = sanitizeVentureOptIns({
      rapportverse: true,
      'oden-nexus': false,
      'rogue-venture': true
    });
    expect(sanitized).toEqual({ rapportverse: true, 'oden-nexus': false });
  });

  it('treats n/a and placeholder env vars as unconfigured and builds clean GDPR export payloads', () => {
    expect(sanitizeEnvCredential('n/a')).toBe('');
    expect(sanitizeEnvCredential(' N/A ')).toBe('');
    expect(sanitizeEnvCredential('pending')).toBe('');
    expect(sanitizeEnvCredential('<TBD>')).toBe('');
    expect(sanitizeEnvCredential('[placeholder]')).toBe('');
    expect(sanitizeEnvCredential('actual_client_id_123')).toBe('actual_client_id_123');

    process.env.IDME_CLIENT_ID = 'n/a';
    process.env.IDME_CLIENT_SECRET = 'N/A';
    process.env.IDME_POLICY_HANDLE = 'n/a';
    process.env.IDME_SCOPE = 'pending';
    const placeholderStatus = getIdMeConfigStatus();
    expect(placeholderStatus.configured).toBe(false);
    expect(placeholderStatus.policyHandle).toBe('openid');
    expect(placeholderStatus.scope).toBe('openid');

    process.env.VENTURE_API_KEY_ASCEND_ATS = 'n/a';
    expect(authenticateVentureApiKey('n/a')).toBeNull();
    const ascendClient = getAllVentureClientRecords().find((r) => r.ventureSlug === 'ascend-ats');
    expect(ascendClient?.status).toBe('unissued');
    expect(ascendClient?.envConfigured).toBe(false);

    const signedOutBundle = buildPrivacyDataExportPayload({
      consentPreferences: null,
      user: null,
      passport: null,
      nowIso: '2026-12-02T22:00:00.000Z'
    });
    expect(signedOutBundle.exportedAtIso).toBe('2026-12-02T22:00:00.000Z');
    expect(signedOutBundle.googleAccount).toBeNull();
    expect(signedOutBundle.memberPassport).toBeNull();

    const signedInBundle = buildPrivacyDataExportPayload({
      consentPreferences: {
        version: 1,
        essential: true,
        analytics: true,
        updatedAt: '2026-12-02T21:00:00.000Z'
      },
      user: {
        uid: 'uid_member_1',
        email: 'member@example.com',
        emailVerified: true,
        displayName: 'Trusted Tester'
      } as User,
      passport: {
        ownerUid: 'uid_member_1',
        email: 'member@example.com',
        displayName: 'Trusted Tester',
        trustPledgeAccepted: true,
        idmeStatus: 'verified_16_plus',
        idmeEnvironment: 'sandbox',
        idmePolicyHandle: 'openid',
        idmeSubjectHash: 'abc123',
        idmeAssertionToken: 'signed.token',
        ventureOptIns: {}
      },
      nowIso: '2026-12-02T22:05:00.000Z'
    });
    expect(signedInBundle.consentPreferences?.analytics).toBe(true);
    expect(signedInBundle.googleAccount?.email).toBe('member@example.com');
    expect(signedInBundle.memberPassport?.hasActiveAssertionToken).toBe(true);
    expect(signedInBundle.memberPassport?.idmeStatus).toBe('verified_16_plus');
  });
});
