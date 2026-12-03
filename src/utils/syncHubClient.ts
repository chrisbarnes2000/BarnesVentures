import type { User } from 'firebase/auth';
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
  AidBaseConnectionStatus,
  AidBaseWebhookEventRecord,
  GoldenSourceManifest,
  SyncRelayRecord,
  SyncRelayStatus,
  SyncScopeKey,
  SyncTargetRecord
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';
import { isVerifiedAdminUser } from './ventureApiClient';

export interface SyncHubHydratedState {
  manifest: GoldenSourceManifest;
  targets: SyncTargetRecord[];
  relays: SyncRelayRecord[];
  aidbaseStatus: AidBaseConnectionStatus;
  webhookEvents: AidBaseWebhookEventRecord[];
}

export async function loadSyncTargetsFromFirestore(user: User): Promise<SyncTargetRecord[]> {
  if (!isVerifiedAdminUser(user)) {
    throw new Error('Verified admin identity is required.');
  }
  try {
    const snap = await getDocs(collection(db, 'venture_sync_targets'));
    const items: SyncTargetRecord[] = [];
    snap.forEach((docSnap) => {
      if (items.length >= STATIC_CONFIG.SYNC_HUB.MAX_SYNC_TARGETS) {
        return;
      }
      const d = docSnap.data() as Partial<SyncTargetRecord>;
      if (d.slug && d.projectName) {
        items.push({
          slug: String(d.slug).slice(0, 64),
          projectName: String(d.projectName).slice(0, 80),
          status: d.status === 'upcoming' ? 'upcoming' : 'active',
          branchLabel: String(d.branchLabel || 'Upcoming Venture').slice(0, 64),
          routePath: String(d.routePath || `/${d.slug}`).slice(0, 96),
          liveUrl: String(d.liveUrl || STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN).slice(0, 256),
          aidbaseFormId: String(d.aidbaseFormId || '').slice(0, 96),
          referencePrefix: String(d.referencePrefix || `bv-${d.slug}`).slice(0, 48),
          syncVersion: String(d.syncVersion || STATIC_CONFIG.SYNC_HUB.SYNC_SCHEMA_VERSION).slice(0, 48),
          lastSyncedIso: String(d.lastSyncedIso || '').slice(0, 64),
          hasOpenQuestions: Boolean(d.hasOpenQuestions),
          updatedByUid: String(d.updatedByUid || user.uid).slice(0, 128)
        });
      }
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'venture_sync_targets');
  }
}

export async function persistSyncTargetToFirestore(
  user: User,
  record: SyncTargetRecord
): Promise<void> {
  if (!isVerifiedAdminUser(user)) {
    throw new Error('Verified admin identity is required.');
  }
  const safeSlug = record.slug.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  const ref = doc(db, 'venture_sync_targets', safeSlug);
  const path = `venture_sync_targets/${safeSlug}`;

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        projectName: record.projectName.slice(0, 80),
        status: record.status,
        branchLabel: record.branchLabel.slice(0, 64),
        routePath: record.routePath.slice(0, 96),
        liveUrl: record.liveUrl.slice(0, 256),
        aidbaseFormId: record.aidbaseFormId.slice(0, 96),
        referencePrefix: record.referencePrefix.slice(0, 48),
        syncVersion: record.syncVersion.slice(0, 48),
        lastSyncedIso: record.lastSyncedIso.slice(0, 64),
        hasOpenQuestions: Boolean(record.hasOpenQuestions),
        updatedByUid: user.uid,
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(ref, {
        slug: safeSlug,
        projectName: record.projectName.slice(0, 80),
        status: record.status,
        branchLabel: record.branchLabel.slice(0, 64),
        routePath: record.routePath.slice(0, 96),
        liveUrl: record.liveUrl.slice(0, 256),
        aidbaseFormId: record.aidbaseFormId.slice(0, 96),
        referencePrefix: record.referencePrefix.slice(0, 48),
        syncVersion: record.syncVersion.slice(0, 48),
        lastSyncedIso: record.lastSyncedIso.slice(0, 64),
        hasOpenQuestions: Boolean(record.hasOpenQuestions),
        updatedByUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadSyncRelaysFromFirestore(user: User): Promise<SyncRelayRecord[]> {
  if (!isVerifiedAdminUser(user)) {
    return [];
  }
  try {
    const q = query(collection(db, 'venture_sync_relays'), orderBy('createdAt', 'desc'), limit(25));
    const snap = await getDocs(q);
    const list: SyncRelayRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Partial<SyncRelayRecord> & {
        createdAt?: { toDate?: () => Date };
      };
      const ts = d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : '';
      list.push({
        relayId: String(d.relayId || docSnap.id),
        ventureSlug: String(d.ventureSlug || 'barnesventures'),
        direction: d.direction || 'goldensource_reply',
        questionSummary: String(d.questionSummary || ''),
        rawReturnPacket: String(d.rawReturnPacket || ''),
        resolvedFollowUpPrompt: String(d.resolvedFollowUpPrompt || ''),
        status: d.status || 'answered',
        actorUid: String(d.actorUid || user.uid),
        timestampIso: ts || new Date().toISOString()
      });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'venture_sync_relays');
  }
}

export async function persistSyncRelayToFirestore(
  user: User,
  relay: SyncRelayRecord
): Promise<void> {
  if (!isVerifiedAdminUser(user)) {
    return;
  }
  const safeId = relay.relayId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const ref = doc(db, 'venture_sync_relays', safeId);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        status: relay.status,
        resolvedFollowUpPrompt: relay.resolvedFollowUpPrompt.slice(0, STATIC_CONFIG.SYNC_HUB.MAX_PROMPT_CHARS),
        actorUid: user.uid,
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(ref, {
        relayId: safeId,
        ventureSlug: relay.ventureSlug.slice(0, 64),
        direction: relay.direction,
        questionSummary: relay.questionSummary.slice(0, 256),
        rawReturnPacket: relay.rawReturnPacket.slice(0, STATIC_CONFIG.SYNC_HUB.MAX_QUESTION_CHARS),
        resolvedFollowUpPrompt: relay.resolvedFollowUpPrompt.slice(0, STATIC_CONFIG.SYNC_HUB.MAX_PROMPT_CHARS),
        status: relay.status,
        actorUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `venture_sync_relays/${safeId}`);
  }
}

export async function fetchHydratedSyncHubState(user: User): Promise<SyncHubHydratedState> {
  const idToken = await user.getIdToken();
  const [fsTargets, fsRelays] = await Promise.all([
    loadSyncTargetsFromFirestore(user).catch(() => []),
    loadSyncRelaysFromFirestore(user).catch(() => [])
  ]);

  const res = await fetch('/api/ventures/admin/sync-hub/sync', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify({ targets: fsTargets, relays: fsRelays })
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Unable to synchronize GoldenSource SYNC Hub.');
  }
  return (await res.json()) as SyncHubHydratedState;
}

export async function saveSyncTargetAction(
  user: User,
  payload: Partial<SyncTargetRecord> & { slug: string; projectName: string }
): Promise<{ record: SyncTargetRecord; targets: SyncTargetRecord[]; manifest: GoldenSourceManifest }> {
  const idToken = await user.getIdToken();
  const res = await fetch('/api/ventures/admin/sync-hub/targets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Unable to save venture sync target.');
  }
  const data = (await res.json()) as {
    record: SyncTargetRecord;
    targets: SyncTargetRecord[];
    manifest: GoldenSourceManifest;
  };
  await persistSyncTargetToFirestore(user, data.record);
  return data;
}

export async function generateMasterPromptAction(
  user: User,
  params: { targetSlug: string; scopes: SyncScopeKey[]; customNotes?: string }
): Promise<{ prompt: string; syncVersion: string; targetSlug: string }> {
  const idToken = await user.getIdToken();
  const res = await fetch('/api/ventures/admin/sync-hub/master-prompt', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify(params)
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Unable to generate Master Sync Prompt.');
  }
  return (await res.json()) as { prompt: string; syncVersion: string; targetSlug: string };
}

export async function resolveDownstreamRelayAction(
  user: User,
  params: { ventureSlug: string; rawReturnPacket: string }
): Promise<{ relay: SyncRelayRecord; targets: SyncTargetRecord[] }> {
  const idToken = await user.getIdToken();
  const res = await fetch('/api/ventures/admin/sync-hub/resolve-relay', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify(params)
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Unable to resolve downstream return packet.');
  }
  const data = (await res.json()) as { relay: SyncRelayRecord; targets: SyncTargetRecord[] };
  await persistSyncRelayToFirestore(user, data.relay);
  return data;
}

export async function updateRelayStatusAction(
  user: User,
  relayId: string,
  status: SyncRelayStatus
): Promise<SyncRelayRecord> {
  const idToken = await user.getIdToken();
  const res = await fetch('/api/ventures/admin/sync-hub/relays/status', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify({ relayId, status })
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Unable to update relay status.');
  }
  const data = (await res.json()) as { relay: SyncRelayRecord };
  await persistSyncRelayToFirestore(user, data.relay);
  return data.relay;
}
