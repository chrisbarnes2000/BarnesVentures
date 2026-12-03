import React, { useState } from 'react';
import { type User } from 'firebase/auth';
import { Check, Copy, KeyRound, Lock, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { STATIC_CONFIG } from '../config';
import type { IdMeConfigStatus, MemberPassportRecord } from '../types';

interface MemberGateTabProps {
  user: User | null;
  passport: MemberPassportRecord | null;
  idmeStatus: IdMeConfigStatus;
  pledgeChecked: boolean;
  loadingPassport: boolean;
  verifyingIdMe: boolean;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onPledgeChange: (accepted: boolean) => void;
  onStartIdMe: () => void;
  onRevokeReceipt: () => void;
  onNavigate?: (path: string) => void;
}

export const MemberGateTab: React.FC<MemberGateTabProps> = ({
  user,
  passport,
  idmeStatus,
  pledgeChecked,
  loadingPassport,
  verifyingIdMe,
  onGoogleSignIn,
  onSignOut,
  onPledgeChange,
  onStartIdMe,
  onRevokeReceipt,
  onNavigate
}) => {
  const [copiedKey, setCopiedKey] = useState<'token' | 'dev' | 'shared' | null>(null);
  const is16PlusVerified = passport?.idmeStatus === 'verified_16_plus';
  const activeToken = passport?.idmeAssertionToken || '';
  const maskedToken = activeToken
    ? `${activeToken.slice(0, 18)}...${activeToken.slice(-10)}`
    : '';
  const maskedSubject = passport?.idmeSubjectHash
    ? `ID-${passport.idmeSubjectHash.slice(0, 10).toUpperCase()}`
    : 'Unverified';

  const copyValue = async (key: 'token' | 'dev' | 'shared', value: string) => {
    if (!value || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard blocked gracefully
    }
  };

  return (
    <div className="space-y-5">
      {/* Steps 01 & 02 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-xl border border-slate-800 bg-[#081222] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-semibold text-sky-400">
              01. Google Account Identity
            </span>
            <span className="text-xs font-mono text-slate-300 tabular-nums">
              {user ? '● Signed In' : '○ Required'}
            </span>
          </div>

          {user ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-sm font-bold text-slate-100 truncate">
                  {user.displayName || 'Verified Member'}
                </div>
                <div className="text-xs font-mono text-slate-400 truncate">{user.email}</div>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#0d182b] text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-slate-300 leading-relaxed">
                Sign in with Google to initialize your owner-isolated confirmation record and access
                verified 16+ status across Barnes Ventures.
              </p>
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>Sign in with Google</span>
              </button>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#081222] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-semibold text-emerald-400">
              02. Pledge &amp; ID.me 16+ Gate
            </span>
            <span className="text-xs font-mono text-slate-300 tabular-nums">
              {is16PlusVerified ? '● Verified 16+' : verifyingIdMe ? '◐ Verifying...' : '○ Pending'}
            </span>
          </div>

          <div className="flex items-start gap-2.5">
            <input
              id="gate-trust-pledge"
              type="checkbox"
              disabled={!user || loadingPassport || passport?.trustPledgeAccepted}
              checked={pledgeChecked}
              onChange={(e) => onPledgeChange(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-900 text-sky-400 focus:ring-2 focus:ring-sky-400"
            />
            <label htmlFor="gate-trust-pledge" className="text-xs text-slate-300 leading-relaxed">
              I confirm I am at least <strong className="text-slate-100">16+</strong> years old and
              agree to respectful, neurodiversity-safe participation across all six Barnes Ventures.
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={
                !user ||
                !passport?.trustPledgeAccepted ||
                verifyingIdMe ||
                !idmeStatus.configured
              }
              onClick={onStartIdMe}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-slate-950 font-bold text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-300 outline-none"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {!idmeStatus.configured
                  ? 'ID.me Setup Required'
                  : verifyingIdMe
                  ? 'Waiting for ID.me...'
                  : is16PlusVerified
                  ? 'Re-verify via ID.me'
                  : 'Verify 16+ via ID.me'}
              </span>
            </button>

            {is16PlusVerified && (
              <button
                type="button"
                onClick={onRevokeReceipt}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 hover:border-rose-400 text-xs font-semibold text-slate-300 hover:text-rose-300 transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-rose-400 outline-none"
              >
                <span>Revoke Receipt</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Step 03: Portable Confirmation Token */}
      <section className="rounded-xl border border-slate-800 bg-[#081222] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className={`w-4 h-4 shrink-0 ${is16PlusVerified ? 'text-emerald-400' : 'text-sky-400'}`}
              aria-hidden="true"
            />
            <h4 className="text-sm font-bold text-slate-100">
              03. Portable 16+ Confirmation Token
            </h4>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {maskedSubject} · {passport?.idmeEnvironment || idmeStatus.environment}
          </span>
        </div>

        {is16PlusVerified && activeToken ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/35 bg-[#0b1b26] px-3.5 py-2.5">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] font-mono text-emerald-300">
                ● Active Signed Receipt (Share with Barnes Ventures Confirmation API)
              </div>
              <code className="block text-xs font-mono text-slate-200 truncate max-w-md">
                {maskedToken}
              </code>
            </div>
            <button
              type="button"
              onClick={() => void copyValue('token', activeToken)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-300 outline-none"
            >
              {copiedKey === 'token' ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copied Token</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Token</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <p className="text-xs text-slate-400 leading-relaxed">
            Once Google Sign-In, the 16+ Trusting Member Pledge, and ID.me verification succeed,
            your signed confirmation token appears here so RapportVerse, Ascend ATS, Mentra
            Collective, MiniBarnMaster, LifeCreatesArt, and ODEN Nexus can verify your 16+ standing
            via REST without storing raw government IDs or birthdates.
          </p>
        )}
      </section>

      {/* ID.me Setup Checklist when unconfigured */}
      {!idmeStatus.configured && (
        <section
          aria-labelledby="gate-idme-setup-heading"
          className="rounded-xl border border-amber-500/35 bg-[#0f1b2e] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <KeyRound className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h4 id="gate-idme-setup-heading">
                ID.me OAuth Credentials Checklist ({idmeStatus.environment})
              </h4>
            </div>
            <span className="text-xs font-mono text-amber-300/90 tabular-nums">
              ○ Env Setup Pending
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Set <span className="font-mono text-sky-300">IDME_CLIENT_ID</span> and{' '}
            <span className="font-mono text-sky-300">IDME_CLIENT_SECRET</span> in Secrets and add
            both redirect URIs below in your ID.me Developer Portal:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-700/80 bg-[#081120] p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-slate-400">Development Callback</div>
                <code className="block text-[11px] font-mono text-sky-300 truncate">
                  {idmeStatus.devCallbackUrl}
                </code>
              </div>
              <button
                type="button"
                aria-label="Copy Development Callback URL"
                onClick={() => void copyValue('dev', idmeStatus.devCallbackUrl)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-700 hover:border-sky-400 text-slate-200 hover:text-sky-300 shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
              >
                {copiedKey === 'dev' ? (
                  <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="rounded-lg border border-slate-700/80 bg-[#081120] p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-slate-400">Shared Callback</div>
                <code className="block text-[11px] font-mono text-emerald-300 truncate">
                  {idmeStatus.sharedCallbackUrl}
                </code>
              </div>
              <button
                type="button"
                aria-label="Copy Shared Callback URL"
                onClick={() => void copyValue('shared', idmeStatus.sharedCallbackUrl)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-700 hover:border-emerald-400 text-slate-200 hover:text-emerald-300 shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-400 outline-none"
              >
                {copiedKey === 'shared' ? (
                  <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/70 text-xs text-slate-400">
        <span>Zero raw IDs or birthdates stored · Google OAuth Limited Use compliant.</span>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={STATIC_CONFIG.LEGAL.PRIVACY_PATH}
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate(STATIC_CONFIG.LEGAL.PRIVACY_PATH);
              }
            }}
            className="text-sky-300 hover:text-sky-200 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            Privacy Policy
          </a>
          <span aria-hidden="true">·</span>
          <a
            href={STATIC_CONFIG.LEGAL.TERMS_PATH}
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate(STATIC_CONFIG.LEGAL.TERMS_PATH);
              }
            }}
            className="text-sky-300 hover:text-sky-200 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-sky-400 rounded outline-none"
          >
            Terms of Service
          </a>
        </div>
      </div>
    </div>
  );
};
