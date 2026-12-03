import { deleteUser, reauthenticateWithPopup, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { STATIC_CONFIG } from '../config';
import type { IdMeConfigStatus, IdMeSignedAssertion, MemberPassportRecord } from '../types';
import type { ConsentPreferences } from './consent';
import { db, googleProvider, handleFirestoreError, OperationType } from './firebase';

export const ALLOWED_VENTURE_PASSPORT_KEYS = [
  'rapportverse',
  'ascend-ats',
  'mentra-collective',
  'minibarnmaster',
  'lifecreatesart',
  'oden-nexus'
] as const;

export function isValidVaultMessageOrigin(origin: string, currentOrigin: string): boolean {
  if (!origin) {
    return false;
  }
  if (origin === currentOrigin) {
    return true;
  }
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    return host.endsWith('.run.app') || host === 'localhost' || host === '127.0.0.1';
  } catch {
    return false;
  }
}

export function sanitizeVentureOptIns(
  rawOptIns: Record<string, unknown> | undefined
): Record<string, boolean> {
  const clean: Record<string, boolean> = {};
  if (!rawOptIns || typeof rawOptIns !== 'object') {
    return clean;
  }
  for (let i = 0; i < ALLOWED_VENTURE_PASSPORT_KEYS.length; i++) {
    const key = ALLOWED_VENTURE_PASSPORT_KEYS[i];
    if (typeof rawOptIns[key] === 'boolean') {
      clean[key] = Boolean(rawOptIns[key]);
    }
  }
  return clean;
}

export function createFallbackIdMeStatus(): IdMeConfigStatus {
  const callbackPath = STATIC_CONFIG.MEMBER_VAULT.IDME_CALLBACK_PATH;
  const origin =
    typeof window !== 'undefined' ? window.location.origin : STATIC_CONFIG.MEMBER_VAULT.DEV_ORIGIN;
  return {
    configured: false,
    environment: 'sandbox',
    policyHandle: 'openid',
    scope: 'openid',
    redirectUri: `${origin}${callbackPath}`,
    devCallbackUrl: `${STATIC_CONFIG.MEMBER_VAULT.DEV_ORIGIN}${callbackPath}`,
    sharedCallbackUrl: `${STATIC_CONFIG.MEMBER_VAULT.SHARED_ORIGIN}${callbackPath}`,
    minimumAge: STATIC_CONFIG.MEMBER_VAULT.MIN_AGE_YEARS
  };
}

function clampString(value: string | null | undefined, maxLen: number): string {
  return (value || '').trim().slice(0, maxLen);
}

function validateAuthenticatedOwner(user: User): { uid: string; email: string; displayName: string } {
  if (!user.uid || !user.email || !user.emailVerified) {
    throw new Error('A Google account with a verified email address is required.');
  }
  return {
    uid: clampString(user.uid, 128),
    email: clampString(user.email, STATIC_CONFIG.MEMBER_VAULT.MAX_EMAIL_CHARS).toLowerCase(),
    displayName: clampString(user.displayName || 'Trusted Member', STATIC_CONFIG.MEMBER_VAULT.MAX_NAME_CHARS)
  };
}

export async function ensureAndLoadMemberPassport(user: User): Promise<MemberPassportRecord> {
  const { uid, email, displayName } = validateAuthenticatedOwner(user);
  const rootRef = doc(db, 'members', uid);
  const passportRef = doc(db, 'members', uid, 'private', 'passport');
  const pathLabel = `members/${uid}/private/passport`;

  let rootExists = false;
  try {
    const [rootSnap, snap] = await Promise.all([getDoc(rootRef), getDoc(passportRef)]);
    rootExists = rootSnap.exists();
    if (snap.exists()) {
      const data = snap.data() as Partial<MemberPassportRecord>;
      return {
        ownerUid: uid,
        email: clampString(data.email || email, STATIC_CONFIG.MEMBER_VAULT.MAX_EMAIL_CHARS),
        displayName: clampString(data.displayName || displayName, STATIC_CONFIG.MEMBER_VAULT.MAX_NAME_CHARS),
        trustPledgeAccepted: Boolean(data.trustPledgeAccepted),
        pledgeAcceptedAt: data.pledgeAcceptedAt,
        idmeStatus: data.idmeStatus || 'unverified',
        idmeEnvironment: data.idmeEnvironment || null,
        idmePolicyHandle: clampString(data.idmePolicyHandle || 'openid', 128),
        idmeSubjectHash: clampString(data.idmeSubjectHash || '', STATIC_CONFIG.MEMBER_VAULT.MAX_HASH_CHARS),
        idmeAssertionToken: clampString(data.idmeAssertionToken || '', STATIC_CONFIG.MEMBER_VAULT.MAX_TOKEN_CHARS),
        idmeVerifiedAt: data.idmeVerifiedAt,
        ventureOptIns: sanitizeVentureOptIns(data.ventureOptIns as Record<string, unknown>),
        createdAt: data.createdAt,
        updatedAt: data.updatedAt
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, pathLabel);
  }

  try {
    const batch = writeBatch(db);
    if (!rootExists) {
      batch.set(rootRef, {
        ownerUid: uid,
        trustPledgeAccepted: false,
        verified16Plus: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    batch.set(passportRef, {
      ownerUid: uid,
      email,
      displayName,
      trustPledgeAccepted: false,
      idmeStatus: 'unverified',
      idmeEnvironment: null,
      idmePolicyHandle: 'openid',
      idmeSubjectHash: '',
      idmeAssertionToken: '',
      ventureOptIns: {},
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    await batch.commit();

    return {
      ownerUid: uid,
      email,
      displayName,
      trustPledgeAccepted: false,
      idmeStatus: 'unverified',
      idmeEnvironment: null,
      idmePolicyHandle: 'openid',
      idmeSubjectHash: '',
      idmeAssertionToken: '',
      ventureOptIns: {}
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, pathLabel);
  }
}

export async function acceptTrustingMemberPledge(user: User): Promise<void> {
  const { uid } = validateAuthenticatedOwner(user);
  const rootRef = doc(db, 'members', uid);
  const passportRef = doc(db, 'members', uid, 'private', 'passport');

  try {
    const batch = writeBatch(db);
    batch.update(rootRef, {
      trustPledgeAccepted: true,
      updatedAt: serverTimestamp()
    });
    batch.update(passportRef, {
      trustPledgeAccepted: true,
      pledgeAcceptedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `members/${uid}/private/passport`);
  }
}

export async function recordIdMeVerificationAssertion(
  user: User,
  assertion: IdMeSignedAssertion
): Promise<void> {
  const { uid } = validateAuthenticatedOwner(user);
  if (!assertion.age16PlusVerified || assertion.subHash.length < 16 || assertion.token.length < 32) {
    throw new Error('ID.me 16+ verification receipt is incomplete.');
  }

  const rootRef = doc(db, 'members', uid);
  const passportRef = doc(db, 'members', uid, 'private', 'passport');

  try {
    const batch = writeBatch(db);
    batch.update(rootRef, {
      verified16Plus: true,
      updatedAt: serverTimestamp()
    });
    batch.update(passportRef, {
      idmeStatus: 'verified_16_plus',
      idmeEnvironment: assertion.environment,
      idmePolicyHandle: clampString(assertion.policyHandle || 'openid', 128),
      idmeSubjectHash: clampString(assertion.subHash, STATIC_CONFIG.MEMBER_VAULT.MAX_HASH_CHARS),
      idmeAssertionToken: clampString(assertion.token, STATIC_CONFIG.MEMBER_VAULT.MAX_TOKEN_CHARS),
      idmeVerifiedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `members/${uid}/private/passport`);
  }
}

export async function revokeMemberIdMeVerification(user: User): Promise<void> {
  const { uid } = validateAuthenticatedOwner(user);
  const rootRef = doc(db, 'members', uid);
  const passportRef = doc(db, 'members', uid, 'private', 'passport');

  try {
    const batch = writeBatch(db);
    batch.update(rootRef, {
      verified16Plus: false,
      updatedAt: serverTimestamp()
    });
    batch.update(passportRef, {
      idmeStatus: 'revoked',
      idmeAssertionToken: '',
      updatedAt: serverTimestamp()
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `members/${uid}/private/passport`);
  }
}

export interface PrivacyExportBundle {
  exportedAtIso: string;
  controller: {
    name: string;
    contactEmail: string;
    jurisdiction: string;
    effectiveDate: string;
  };
  consentPreferences: ConsentPreferences | null;
  googleAccount: {
    uid: string;
    email: string;
    emailVerified: boolean;
    displayName: string;
  } | null;
  memberPassport: {
    trustPledgeAccepted: boolean;
    idmeStatus: string;
    idmeEnvironment: string | null;
    idmePolicyHandle: string;
    idmeSubjectHash: string;
    hasActiveAssertionToken: boolean;
  } | null;
}

export function buildPrivacyDataExportPayload(params: {
  consentPreferences: ConsentPreferences | null;
  user: User | null;
  passport: MemberPassportRecord | null;
  nowIso?: string;
}): PrivacyExportBundle {
  return {
    exportedAtIso: params.nowIso || new Date().toISOString(),
    controller: {
      name: STATIC_CONFIG.LEGAL.CONTROLLER_NAME,
      contactEmail: STATIC_CONFIG.LEGAL.CONTROLLER_EMAIL,
      jurisdiction: STATIC_CONFIG.LEGAL.JURISDICTION,
      effectiveDate: STATIC_CONFIG.LEGAL.EFFECTIVE_DATE
    },
    consentPreferences: params.consentPreferences,
    googleAccount: params.user
      ? {
          uid: params.user.uid,
          email: params.user.email || '',
          emailVerified: Boolean(params.user.emailVerified),
          displayName: params.user.displayName || 'Trusted Member'
        }
      : null,
    memberPassport: params.passport
      ? {
          trustPledgeAccepted: params.passport.trustPledgeAccepted,
          idmeStatus: params.passport.idmeStatus,
          idmeEnvironment: params.passport.idmeEnvironment,
          idmePolicyHandle: params.passport.idmePolicyHandle,
          idmeSubjectHash: params.passport.idmeSubjectHash,
          hasActiveAssertionToken: Boolean(params.passport.idmeAssertionToken)
        }
      : null
  };
}

export async function deleteMemberGateAccountAndData(user: User): Promise<void> {
  const { uid } = validateAuthenticatedOwner(user);
  const rootRef = doc(db, 'members', uid);
  const passportRef = doc(db, 'members', uid, 'private', 'passport');

  let rootExists = false;
  let passportExists = false;
  try {
    const [rootSnap, passportSnap] = await Promise.all([getDoc(rootRef), getDoc(passportRef)]);
    rootExists = rootSnap.exists();
    passportExists = passportSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `members/${uid}/private/passport`);
  }

  if (rootExists || passportExists) {
    try {
      const batch = writeBatch(db);
      if (passportExists) {
        batch.delete(passportRef);
      }
      if (rootExists) {
        batch.delete(rootRef);
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `members/${uid}/private/passport`);
    }
  }

  try {
    await deleteUser(user);
  } catch (err: unknown) {
    const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : '';
    if (code === 'auth/requires-recent-login') {
      await reauthenticateWithPopup(user, googleProvider);
      await deleteUser(user);
      return;
    }
    throw err;
  }
}
