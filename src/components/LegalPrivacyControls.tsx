import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, type User } from 'firebase/auth';
import { Download, SlidersHorizontal, Trash2, UserCheck } from 'lucide-react';
import type { MemberPassportRecord } from '../types';
import { trackAnalyticsEvent } from '../utils/analytics';
import type { ConsentPreferences } from '../utils/consent';
import { auth, googleProvider } from '../utils/firebase';
import {
  buildPrivacyDataExportPayload,
  deleteMemberGateAccountAndData,
  ensureAndLoadMemberPassport
} from '../utils/memberVault';

interface LegalPrivacyControlsProps {
  consentPreferences: ConsentPreferences | null;
  onOpenPrivacyPreferences: () => void;
}

function triggerJsonDownload(filename: string, payload: unknown): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export const LegalPrivacyControls: React.FC<LegalPrivacyControlsProps> = ({
  consentPreferences,
  onOpenPrivacyPreferences
}) => {
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [passport, setPassport] = useState<MemberPassportRecord | null>(null);
  const [loadingPassport, setLoadingPassport] = useState<boolean>(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState<boolean>(false);
  const [deletingAccount, setDeletingAccount] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setConfirmDeleteOpen(false);
      if (!nextUser) {
        setPassport(null);
        return;
      }
      setLoadingPassport(true);
      void ensureAndLoadMemberPassport(nextUser)
        .then((loaded) => setPassport(loaded))
        .catch(() => setPassport(null))
        .finally(() => setLoadingPassport(false));
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setStatusMessage('Signed in with Google. Your Member Gate passport is ready for export or erasure.');
    } catch {
      setErrorMessage('Google sign-in was cancelled or blocked by browser popup settings.');
    }
  };

  const handleExportData = async () => {
    setErrorMessage(null);
    let latestPassport = passport;
    if (user && !latestPassport) {
      try {
        latestPassport = await ensureAndLoadMemberPassport(user);
        setPassport(latestPassport);
      } catch {
        // Proceed exporting Google Account & Consent state even if Firestore read failed
      }
    }
    const bundle = buildPrivacyDataExportPayload({
      consentPreferences,
      user,
      passport: latestPassport
    });
    const dateStamp = bundle.exportedAtIso.slice(0, 10);
    triggerJsonDownload(`barnesventures-privacy-export-${dateStamp}.json`, bundle);
    trackAnalyticsEvent('gdpr_data_exported', { signed_in: Boolean(user) });
    setStatusMessage(
      user
        ? `Exported GDPR JSON bundle (${dateStamp}) including Consent Mode & Member Gate passport.`
        : `Exported GDPR JSON bundle (${dateStamp}) with Consent Mode preferences. Sign in with Google to include Member Gate passport data.`
    );
  };

  const handleConfirmDelete = async () => {
    if (!user || deletingAccount) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setDeletingAccount(true);
    try {
      await deleteMemberGateAccountAndData(user);
      setPassport(null);
      setConfirmDeleteOpen(false);
      trackAnalyticsEvent('gdpr_account_deleted', { source: 'privacy_policy' });
      setStatusMessage(
        'Your Member Gate Firestore passport and Firebase Auth account have been permanently deleted.'
      );
    } catch {
      setErrorMessage(
        'Unable to complete account deletion. Please verify Google popup re-authentication and try again.'
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  const analyticsStatusText = consentPreferences
    ? consentPreferences.analytics
      ? 'Tier 1 Essential + Tier 2 Analytics Enabled'
      : 'Tier 1 Essential Only (Analytics Disabled)'
    : 'Default Denied (Pending Selection)';

  return (
    <section
      id="gdpr-privacy-controls"
      aria-labelledby="gdpr-controls-heading"
      className="rounded-2xl border border-slate-800 bg-[#0b1528] p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-2 border-b border-slate-800/80 pb-5">
        <div className="text-xs font-mono font-semibold text-sky-400">
          Interactive Compliance Controls · GDPR Art. 7, 15, 17 &amp; 20
        </div>
        <h2 id="gdpr-controls-heading" className="text-2xl font-bold text-slate-100">
          Self-Service Privacy, Data Export &amp; Account Erasure
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
          Inspect your live Consent Mode status, download a portable JSON snapshot of your record,
          or permanently erase your Member Gate data and Firebase account without contacting support.
        </p>
      </div>

      <div aria-live="polite" className="space-y-2">
        {statusMessage && (
          <p role="status" className="text-xs font-medium text-emerald-300">
            {statusMessage}
          </p>
        )}
        {errorMessage && (
          <p role="alert" className="text-xs font-medium text-rose-300">
            {errorMessage}
          </p>
        )}
      </div>

      {/* Control 01: Consent Preferences */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/70">
        <div className="space-y-1">
          <div className="text-xs font-mono text-sky-400">01 · Consent Mode v2</div>
          <h3 className="text-base font-bold text-slate-100">Manage Telemetry &amp; Cookie Tiers</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Current state:{' '}
            <span className="font-mono text-slate-100 tabular-nums">{analyticsStatusText}</span>
          </p>
        </div>
        <button
          id="btn-legal-open-consent"
          type="button"
          onClick={onOpenPrivacyPreferences}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
        >
          <SlidersHorizontal className="w-4 h-4 text-sky-400" aria-hidden="true" />
          <span>Open Consent Preferences</span>
        </button>
      </div>

      {/* Control 02: Data Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/70">
        <div className="space-y-1">
          <div className="text-xs font-mono text-emerald-400">02 · Right of Access &amp; Portability</div>
          <h3 className="text-base font-bold text-slate-100">Export Personal Data (JSON)</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {user
              ? `Signed in as ${user.email} (${loadingPassport ? 'syncing passport...' : passport?.idmeStatus || 'record ready'}).`
              : 'Downloads your local Consent Mode record immediately. Sign in with Google to include Member Gate passport data.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!user && (
            <button
              id="btn-legal-signin-export"
              type="button"
              onClick={() => void handleGoogleSignIn()}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              <UserCheck className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>Sign in with Google</span>
            </button>
          )}
          <button
            id="btn-legal-export-json"
            type="button"
            onClick={() => void handleExportData()}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap focus-visible:ring-2 focus-visible:ring-emerald-300 outline-none"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export JSON Snapshot</span>
          </button>
        </div>
      </div>

      {/* Control 03: Account & Passport Erasure */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-mono text-rose-400">03 · Right to Erasure</div>
          <h3 className="text-base font-bold text-slate-100">Delete Member Gate Account &amp; Data</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Permanently removes <code className="font-mono text-slate-200">members/{'{uid}'}</code>,{' '}
            <code className="font-mono text-slate-200">private/passport</code>, and your Firebase
            Authentication user record.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!user ? (
            <button
              type="button"
              disabled
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs font-semibold text-slate-500 cursor-not-allowed whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Sign In Required to Delete</span>
            </button>
          ) : confirmDeleteOpen ? (
            <>
              <button
                id="btn-legal-cancel-delete"
                type="button"
                disabled={deletingAccount}
                onClick={() => setConfirmDeleteOpen(false)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
              >
                Cancel
              </button>
              <button
                id="btn-legal-confirm-delete"
                type="button"
                disabled={deletingAccount}
                onClick={() => void handleConfirmDelete()}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-60 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap focus-visible:ring-2 focus-visible:ring-rose-300 outline-none"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>{deletingAccount ? 'Deleting Account...' : 'Confirm Permanent Deletion'}</span>
              </button>
            </>
          ) : (
            <button
              id="btn-legal-request-delete"
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-rose-950/50 border border-rose-500/45 text-xs font-semibold text-rose-300 transition-colors whitespace-nowrap focus-visible:ring-2 focus-visible:ring-rose-400 outline-none"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Delete Account &amp; Data</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
