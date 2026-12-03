import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc
} from 'firebase/firestore';
import { STATIC_CONFIG } from '../config';
import type {
  VentureApiClientRecord,
  VentureApiLogEntry,
  VentureApiSlug,
  VentureConfirmResponse
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

const ALLOWED_SLUGS: readonly VentureApiSlug[] = [
  'rapportverse',
  'ascend-ats',
  'mentra-collective',
  'minibarnmaster',
  'lifecreatesart',
  'oden-nexus'
];

export function isVerifiedAdminUser(user: User | null | undefined): boolean {
  if (!user || !user.email || !user.emailVerified) {
    return false;
  }
  return user.email.trim().toLowerCase() === STATIC_CONFIG.MEMBER_VAULT.ADMIN_EMAIL.toLowerCase();
}

export function buildVentureConfirmationCurl(rawApiKey: string, origin: string): string {
  const base = (origin || STATIC_CONFIG.MEMBER_VAULT.DEV_ORIGIN).replace(/\/+$/, '');
  const endpoint = `${base}${STATIC_CONFIG.MEMBER_VAULT.VENTURE_CONFIRM_PATH}`;
  return [
    `curl -X POST "${endpoint}" \\`,
    `  -H "Content-Type: application/json" \\`,
    `  -H "x-venture-api-key: ${rawApiKey}" \\`,
    `  -d '{"token":"<MEMBER_PORTABLE_16_PLUS_TOKEN>"}'`
  ].join('\n');
}

export async function loadVentureClientsFromFirestore(
  user: User
): Promise<VentureApiClientRecord[]> {
  if (!isVerifiedAdminUser(user)) {
    throw new Error('Verified admin identity is required.');
  }
  try {
    const snap = await getDocs(collection(db, 'venture_api_clients'));
    const list: VentureApiClientRecord[] = [];
    snap.forEach((docSnap) => {
      if (list.length >= STATIC_CONFIG.MEMBER_VAULT.MAX_VENTURES) {
        return;
      }
      const data = docSnap.data() as Partial<VentureApiClientRecord>;
      if (data.ventureSlug && ALLOWED_SLUGS.includes(data.ventureSlug)) {
        list.push({
          ventureSlug: data.ventureSlug,
          projectName: String(data.projectName || data.ventureSlug).slice(0, 64),
          keyPrefix: String(data.keyPrefix || 'unissued').slice(0, 32),
          keyHash: String(data.keyHash || '').slice(0, 128),
          status: data.status || 'unissued',
          rotatedByUid: String(data.rotatedByUid || user.uid).slice(0, 128)
        });
      }
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'venture_api_clients');
  }
}

export async function persistVentureClientToFirestore(
  user: User,
  record: VentureApiClientRecord
): Promise<void> {
  if (!isVerifiedAdminUser(user)) {
    throw new Error('Verified admin identity is required.');
  }
  const ref = doc(db, 'venture_api_clients', record.ventureSlug);
  const path = `venture_api_clients/${record.ventureSlug}`;

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        keyPrefix: record.keyPrefix.slice(0, 32),
        keyHash: record.keyHash.slice(0, 128),
        status: record.status,
        rotatedByUid: user.uid,
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(ref, {
        ventureSlug: record.ventureSlug,
        projectName: record.projectName.slice(0, 64),
        keyPrefix: record.keyPrefix.slice(0, 32),
        keyHash: record.keyHash.slice(0, 128),
        status: record.status,
        rotatedByUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function persistVentureLogToFirestore(
  user: User,
  entry: VentureApiLogEntry
): Promise<void> {
  if (!isVerifiedAdminUser(user)) {
    return;
  }
  const safeId = entry.logId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const ref = doc(db, 'venture_api_logs', safeId);

  try {
    await setDoc(ref, {
      logId: safeId,
      ventureSlug: entry.ventureSlug.slice(0, 64),
      verdict: entry.verdict,
      httpStatus: entry.httpStatus,
      memberRef: entry.memberRef.slice(0, 64),
      latencyMs: entry.latencyMs,
      actorUid: user.uid,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `venture_api_logs/${safeId}`);
  }
}

export async function loadVentureAuditLogsFromFirestore(
  user: User
): Promise<VentureApiLogEntry[]> {
  if (!isVerifiedAdminUser(user)) {
    return [];
  }
  try {
    const q = query(
      collection(db, 'venture_api_logs'),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    const items: VentureApiLogEntry[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Partial<VentureApiLogEntry> & {
        createdAt?: { toDate?: () => Date };
      };
      const ts = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : '';
      items.push({
        logId: String(data.logId || docSnap.id),
        ventureSlug: String(data.ventureSlug || 'unknown'),
        verdict: data.verdict || 'UNVERIFIED_OR_EXPIRED',
        httpStatus: Number(data.httpStatus || 200),
        memberRef: String(data.memberRef || 'none'),
        latencyMs: Number(data.latencyMs || 0),
        actorUid: String(data.actorUid || user.uid),
        timestampIso: ts || new Date().toISOString()
      });
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'venture_api_logs');
  }
}

export async function fetchSyncedAdminVentureState(user: User): Promise<{
  clients: VentureApiClientRecord[];
  logs: VentureApiLogEntry[];
}> {
  const idToken = await user.getIdToken();
  const fsClients = await loadVentureClientsFromFirestore(user);
  const res = await fetch('/api/ventures/admin/sync', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify({ clients: fsClients })
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Unable to synchronize Venture API Control Center.');
  }
  const serverData = (await res.json()) as {
    clients: VentureApiClientRecord[];
    logs: VentureApiLogEntry[];
  };
  const fsLogs = await loadVentureAuditLogsFromFirestore(user).catch(() => []);
  const seenIds = new Set(serverData.logs.map((item) => item.logId));
  const mergedLogs = [...serverData.logs];
  for (let i = 0; i < fsLogs.length && mergedLogs.length < 50; i++) {
    if (!seenIds.has(fsLogs[i].logId)) {
      mergedLogs.push(fsLogs[i]);
    }
  }
  return { clients: serverData.clients, logs: mergedLogs };
}

export async function rotateVentureKeyAction(
  user: User,
  ventureSlug: VentureApiSlug
): Promise<{ record: VentureApiClientRecord; rawKey: string; log: VentureApiLogEntry }> {
  const idToken = await user.getIdToken();
  const res = await fetch('/api/ventures/admin/keys/rotate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify({ ventureSlug })
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Unable to rotate venture API key.');
  }
  const payload = (await res.json()) as {
    record: VentureApiClientRecord;
    rawKey: string;
    log: VentureApiLogEntry;
  };
  await persistVentureClientToFirestore(user, payload.record);
  await persistVentureLogToFirestore(user, payload.log);
  return payload;
}

export async function revokeVentureKeyAction(
  user: User,
  ventureSlug: VentureApiSlug
): Promise<{ record: VentureApiClientRecord; log: VentureApiLogEntry }> {
  const idToken = await user.getIdToken();
  const res = await fetch('/api/ventures/admin/keys/revoke', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify({ ventureSlug })
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Unable to revoke venture API key.');
  }
  const payload = (await res.json()) as {
    record: VentureApiClientRecord;
    log: VentureApiLogEntry;
  };
  await persistVentureClientToFirestore(user, payload.record);
  await persistVentureLogToFirestore(user, payload.log);
  return payload;
}

export async function runLiveVentureConfirmationTest(
  user: User | null,
  rawApiKey: string,
  memberToken: string
): Promise<{ httpStatus: number; data: VentureConfirmResponse & { logEntry?: VentureApiLogEntry } }> {
  const res = await fetch('/api/ventures/confirm-member', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-venture-api-key': rawApiKey.trim()
    },
    body: JSON.stringify({ token: memberToken.trim() })
  });
  const data = (await res.json()) as VentureConfirmResponse & { logEntry?: VentureApiLogEntry };
  if (user && isVerifiedAdminUser(user) && data.logEntry) {
    await persistVentureLogToFirestore(user, data.logEntry).catch(() => undefined);
  }
  return { httpStatus: res.status, data };
}
