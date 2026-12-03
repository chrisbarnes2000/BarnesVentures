import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { STATIC_CONFIG } from '../config';
import type { IdMeConfigStatus, IdMeSignedAssertion, MemberPassportRecord } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';
import { auth, googleProvider } from '../utils/firebase';
import {
  acceptTrustingMemberPledge,
  createFallbackIdMeStatus,
  ensureAndLoadMemberPassport,
  isValidVaultMessageOrigin,
  recordIdMeVerificationAssertion,
  revokeMemberIdMeVerification
} from '../utils/memberVault';
import { isVerifiedAdminUser } from '../utils/ventureApiClient';
import { MemberGateTab } from './MemberGateTab';
import { VentureApiControlTab } from './VentureApiControlTab';
import { GoldenSourceSyncTab } from './GoldenSourceSyncTab';

interface MemberControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (path: string) => void;
}

type PortalTab = 'member-gate' | 'api-control' | 'sync-hub';

export const MemberControlModal: React.FC<MemberControlModalProps> = ({
  isOpen,
  onClose,
  onNavigate
}) => {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<PortalTab>('member-gate');
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [passport, setPassport] = useState<MemberPassportRecord | null>(null);
  const [idmeStatus, setIdmeStatus] = useState<IdMeConfigStatus>(() => createFallbackIdMeStatus());
  const [pledgeChecked, setPledgeChecked] = useState<boolean>(false);
  const [loadingPassport, setLoadingPassport] = useState<boolean>(false);
  const [verifyingIdMe, setVerifyingIdMe] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isAdmin = isVerifiedAdminUser(user);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [isOpen, activeTab]);

  useEffect(() => {
    if (!isAdmin && (activeTab === 'api-control' || activeTab === 'sync-hub')) {
      setActiveTab('member-gate');
    }
  }, [isAdmin, activeTab]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void fetch('/api/idme/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: IdMeConfigStatus | null) => {
        if (active && data && typeof data.configured === 'boolean') {
          setIdmeStatus(data);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setErrorMessage(null);
      if (!nextUser) {
        setPassport(null);
        setPledgeChecked(false);
        return;
      }
      setLoadingPassport(true);
      void ensureAndLoadMemberPassport(nextUser)
        .then((loaded) => {
          setPassport(loaded);
          setPledgeChecked(loaded.trustPledgeAccepted);
        })
        .catch(() => {
          setErrorMessage('Unable to load your Firebase member record. Please verify Google email.');
        })
        .finally(() => setLoadingPassport(false));
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
      if (!isValidVaultMessageOrigin(event.origin, currentOrigin)) return;

      if (event.data?.type === 'IDME_AUTH_ERROR') {
        setVerifyingIdMe(false);
        setErrorMessage(typeof event.data.error === 'string' ? event.data.error : 'ID.me verification failed.');
        return;
      }

      if (event.data?.type === 'IDME_AUTH_SUCCESS' && event.data.assertion && user) {
        const assertion = event.data.assertion as IdMeSignedAssertion;
        void (async () => {
          try {
            const verifyRes = await fetch('/api/idme/verify-assertion', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ token: assertion.token })
            });
            if (!verifyRes.ok) throw new Error('Verification signature rejected.');
            await recordIdMeVerificationAssertion(user, assertion);
            const refreshed = await ensureAndLoadMemberPassport(user);
            setPassport(refreshed);
            setStatusMessage('ID.me 16+ verification confirmed. Portable confirmation token ready.');
            trackAnalyticsEvent('idme_verification_completed', { environment: assertion.environment });
          } catch {
            setErrorMessage('Unable to store your verified 16+ token. Please retry.');
          } finally {
            setVerifyingIdMe(false);
          }
        })();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [user]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
      trackAnalyticsEvent('member_google_signin', { provider: 'google' });
    } catch {
      setErrorMessage('Google sign-in was cancelled or blocked by browser popup settings.');
    }
  };

  const handlePledgeChange = async (accepted: boolean) => {
    setPledgeChecked(accepted);
    if (!accepted || !user || passport?.trustPledgeAccepted) return;
    setErrorMessage(null);
    try {
      await acceptTrustingMemberPledge(user);
      setPassport((prev) => (prev ? { ...prev, trustPledgeAccepted: true } : prev));
      setStatusMessage('Trusting Member Pledge recorded.');
    } catch {
      setPledgeChecked(false);
      setErrorMessage('Unable to record your Trusting Member Pledge.');
    }
  };

  const handleStartIdMe = async () => {
    if (!user || !passport?.trustPledgeAccepted) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setVerifyingIdMe(true);
    trackAnalyticsEvent('idme_verification_started', { environment: idmeStatus.environment });

    try {
      const res = await fetch('/api/idme/auth-url');
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || 'ID.me authorization unavailable.');
      const popup = window.open(data.url, 'idme_verification_popup', 'width=560,height=720,resizable=yes,scrollbars=yes');
      if (!popup) throw new Error('Popup blocked. Please allow popups to verify via ID.me.');
      const startedAt = Date.now();
      const pollId = window.setInterval(() => {
        if (popup.closed || Date.now() - startedAt > STATIC_CONFIG.MEMBER_VAULT.OAUTH_POPUP_TIMEOUT_MS) {
          window.clearInterval(pollId);
          setVerifyingIdMe(false);
        }
      }, 600);
    } catch (err: unknown) {
      setVerifyingIdMe(false);
      setErrorMessage(err instanceof Error ? err.message : 'Unable to launch ID.me verification.');
    }
  };

  const handleRevokeReceipt = async () => {
    if (!user) return;
    setErrorMessage(null);
    try {
      await revokeMemberIdMeVerification(user);
      const refreshed = await ensureAndLoadMemberPassport(user);
      setPassport(refreshed);
      setStatusMessage('Verification token revoked.');
    } catch {
      setErrorMessage('Unable to revoke verification token.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-control-modal-title"
        className="w-full max-w-4xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col overflow-hidden rounded-2xl border border-slate-700 bg-[#0b1528] shadow-2xl my-auto"
      >
        <div className="shrink-0 px-5 sm:px-6 pt-5 pb-3 border-b border-slate-800 space-y-4 bg-[#0b1528]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="text-[11px] font-mono font-semibold text-sky-400">
                BarnesVentures · 16+ Member Gate &amp; 6-Venture Confirmation API
              </div>
              <h3 id="member-control-modal-title" className="text-xl font-bold text-slate-100">
                Member Verification &amp; API Control Center
              </h3>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close Member Verification & API Control Center"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#081120] text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>

          {/* Segmented Tabs (Admin tab visible only to verified Chris.Barnes.2000@me.com) */}
          <div className="flex flex-wrap items-center gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'member-gate'}
              onClick={() => setActiveTab('member-gate')}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none ${
                activeTab === 'member-gate'
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/50'
                  : 'bg-[#081120] text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              16+ Member Gate
            </button>

            {isAdmin && user && (
              <>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'api-control'}
                  onClick={() => setActiveTab('api-control')}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-400 outline-none ${
                    activeTab === 'api-control'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                      : 'bg-[#081120] text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  6-Venture API Control Center
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'sync-hub'}
                  onClick={() => setActiveTab('sync-hub')}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none ${
                    activeTab === 'sync-hub'
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/50'
                      : 'bg-[#081120] text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  GoldenSource SYNC Hub
                </button>
              </>
            )}
          </div>
        </div>

        <div
          ref={scrollBodyRef}
          className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 py-4 space-y-4"
        >
          <div aria-live="polite" className="space-y-2">
            {errorMessage && (
              <div role="alert" className="rounded-xl border border-rose-500/45 bg-rose-950/30 px-4 py-3 flex items-start gap-2 text-xs text-rose-200">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}
            {statusMessage && (
              <div role="status" className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 px-4 py-3 flex items-start gap-2 text-xs text-emerald-200">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>

          {activeTab === 'member-gate' && (
            <MemberGateTab
              user={user}
              passport={passport}
              idmeStatus={idmeStatus}
              pledgeChecked={pledgeChecked}
              loadingPassport={loadingPassport}
              verifyingIdMe={verifyingIdMe}
              onGoogleSignIn={() => void handleGoogleSignIn()}
              onSignOut={() => void signOut(auth)}
              onPledgeChange={(accepted) => void handlePledgeChange(accepted)}
              onStartIdMe={() => void handleStartIdMe()}
              onRevokeReceipt={() => void handleRevokeReceipt()}
              onNavigate={onNavigate}
            />
          )}

          {activeTab === 'api-control' && isAdmin && user && (
            <VentureApiControlTab
              user={user}
              activeMemberToken={passport?.idmeAssertionToken || ''}
            />
          )}

          {activeTab === 'sync-hub' && isAdmin && user && (
            <GoldenSourceSyncTab user={user} />
          )}
        </div>
      </div>
    </div>
  );
};
