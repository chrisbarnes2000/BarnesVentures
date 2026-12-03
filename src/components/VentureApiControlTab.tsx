import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { Check, Copy, Play, RefreshCw, ShieldAlert, Terminal, Trash2 } from 'lucide-react';
import { STATIC_CONFIG } from '../config';
import type {
  VentureApiClientRecord,
  VentureApiLogEntry,
  VentureApiSlug,
  VentureConfirmResponse
} from '../types';
import {
  buildVentureConfirmationCurl,
  fetchSyncedAdminVentureState,
  revokeVentureKeyAction,
  rotateVentureKeyAction,
  runLiveVentureConfirmationTest
} from '../utils/ventureApiClient';

interface VentureApiControlTabProps {
  user: User;
  activeMemberToken: string;
}

function formatShortTimestamp(iso?: string): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export const VentureApiControlTab: React.FC<VentureApiControlTabProps> = ({
  user,
  activeMemberToken
}) => {
  const [clients, setClients] = useState<VentureApiClientRecord[]>([]);
  const [logs, setLogs] = useState<VentureApiLogEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [busySlug, setBusySlug] = useState<VentureApiSlug | null>(null);
  const [revealedSecret, setRevealedSecret] = useState<{ slug: VentureApiSlug; rawKey: string } | null>(null);
  const [copiedId, setCopiedId] = useState<'key' | 'curl' | null>(null);
  const [testerApiKey, setTesterApiKey] = useState<string>('');
  const [testerToken, setTesterToken] = useState<string>(activeMemberToken);
  const [testingEndpoint, setTestingEndpoint] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ httpStatus: number; body: VentureConfirmResponse } | null>(null);
  const [logFilter, setLogFilter] = useState<string>('ALL');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    if (activeMemberToken && !testerToken) {
      setTesterToken(activeMemberToken);
    }
  }, [activeMemberToken, testerToken]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorBanner(null);
    void fetchSyncedAdminVentureState(user)
      .then((state) => {
        if (active) {
          setClients(state.clients);
          setLogs(state.logs);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorBanner(err instanceof Error ? err.message : 'Unable to load Venture API Control Center.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleCopy = async (id: 'key' | 'curl', text: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked gracefully
    }
  };

  const handleRotate = async (slug: VentureApiSlug) => {
    setBusySlug(slug);
    setErrorBanner(null);
    try {
      const res = await rotateVentureKeyAction(user, slug);
      setClients((prev) => prev.map((c) => (c.ventureSlug === slug ? res.record : c)));
      setLogs((prev) => [res.log, ...prev].slice(0, 50));
      setRevealedSecret({ slug, rawKey: res.rawKey });
      setTesterApiKey(res.rawKey);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Key rotation failed.');
    } finally {
      setBusySlug(null);
    }
  };

  const handleRevoke = async (slug: VentureApiSlug) => {
    setBusySlug(slug);
    setErrorBanner(null);
    try {
      const res = await revokeVentureKeyAction(user, slug);
      setClients((prev) => prev.map((c) => (c.ventureSlug === slug ? res.record : c)));
      setLogs((prev) => [res.log, ...prev].slice(0, 50));
      if (revealedSecret?.slug === slug) setRevealedSecret(null);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Key revocation failed.');
    } finally {
      setBusySlug(null);
    }
  };

  const handleRunTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setTestingEndpoint(true);
    setErrorBanner(null);
    try {
      const res = await runLiveVentureConfirmationTest(user, testerApiKey, testerToken);
      setTestResult({ httpStatus: res.httpStatus, body: res.data });
      if (res.data.logEntry) {
        setLogs((prev) => [res.data.logEntry as VentureApiLogEntry, ...prev].slice(0, 50));
      }
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Live confirmation request failed.');
    } finally {
      setTestingEndpoint(false);
    }
  };

  const filteredLogs = useMemo(() => {
    if (logFilter === 'ALL') return logs;
    return logs.filter((entry) => entry.verdict === logFilter);
  }, [logFilter, logs]);

  const origin = typeof window !== 'undefined' ? window.location.origin : STATIC_CONFIG.MEMBER_VAULT.DEV_ORIGIN;

  return (
    <div className="space-y-5">
      {errorBanner && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/45 bg-rose-950/30 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-200"
        >
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* One-time reveal banner for freshly rotated/issued API key */}
      {revealedSecret && (
        <section
          aria-live="polite"
          className="rounded-xl border border-sky-500/45 bg-[#0d1c33] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-sky-300">
              One-Time Venture API Key Revealed · {revealedSecret.slug}
            </span>
            <button
              type="button"
              onClick={() => setRevealedSecret(null)}
              className="min-h-[44px] px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              Dismiss Secret
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700 bg-[#081120] px-3 py-2">
            <code className="text-xs font-mono text-emerald-300 break-all">{revealedSecret.rawKey}</code>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleCopy('key', revealedSecret.rawKey)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
              >
                {copiedId === 'key' ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{copiedId === 'key' ? 'Copied Key' : 'Copy Key'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopy('curl', buildVentureConfirmationCurl(revealedSecret.rawKey, origin))}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:border-sky-400 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
              >
                <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copiedId === 'curl' ? 'Copied curl' : 'Copy curl'}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 1. Per-Venture API Key Registry Table */}
      <section className="rounded-xl border border-slate-800 bg-[#081222] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-100">
            01. Six-Venture API Key Registry (POST {STATIC_CONFIG.MEMBER_VAULT.VENTURE_CONFIRM_PATH})
          </h4>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {clients.filter((c) => c.status === 'active').length} / 6 Active Keys
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400">
                <th className="py-2.5 px-4">Venture Application</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Key Prefix</th>
                <th className="py-2.5 px-4 text-right">Key Lifecycle Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {loading && (
                <tr>
                  <td colSpan={4} className="py-5 px-4 text-slate-400 font-mono">
                    Syncing 6-venture API credentials with Firestore...
                  </td>
                </tr>
              )}
              {!loading &&
                clients.map((client) => {
                  const isBusy = busySlug === client.ventureSlug;
                  return (
                    <tr key={client.ventureSlug} className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-slate-100">{client.projectName}</div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {client.ventureSlug}{client.envConfigured ? ' · Env Seeded' : ''}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                        <span
                          className={
                            client.status === 'active'
                              ? 'text-emerald-400'
                              : client.status === 'revoked'
                              ? 'text-rose-400'
                              : 'text-slate-400'
                          }
                        >
                          {client.status === 'active'
                            ? '● Active'
                            : client.status === 'revoked'
                            ? '✕ Revoked'
                            : '○ Unissued'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-300 tabular-nums">
                        {client.keyPrefix === 'unissued' || client.keyPrefix === 'revoked'
                          ? client.keyPrefix
                          : `${client.keyPrefix}...`}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleRotate(client.ventureSlug)}
                            className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-xs font-semibold text-sky-300 disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
                          >
                            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{client.status === 'active' ? 'Rotate Key' : 'Issue Key'}</span>
                          </button>
                          {client.status === 'active' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleRevoke(client.ventureSlug)}
                              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-rose-400 text-xs font-semibold text-slate-300 hover:text-rose-300 disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-rose-400 outline-none"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Revoke</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Live Confirmation Endpoint Tester & Audit Log Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-xl border border-slate-800 bg-[#081222] p-4 space-y-3">
          <h4 className="text-sm font-bold text-slate-100">02. Live Confirmation Endpoint Tester</h4>
          <form onSubmit={(e) => void handleRunTest(e)} className="space-y-3">
            <div>
              <label htmlFor="tester-venture-key" className="block text-[11px] font-mono text-slate-400 mb-1">
                Venture API Key Header (x-venture-api-key)
              </label>
              <input
                id="tester-venture-key"
                type="password"
                value={testerApiKey}
                onChange={(e) => setTesterApiKey(e.target.value)}
                placeholder="Paste newly issued or env bv_* venture API key"
                className="w-full rounded-lg border border-slate-700 bg-[#0d182b] px-3 py-2 text-xs font-mono text-slate-100 focus:border-sky-400 outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="tester-member-token" className="text-[11px] font-mono text-slate-400">
                  Member 16+ Verification Token
                </label>
                {activeMemberToken && (
                  <button
                    type="button"
                    onClick={() => setTesterToken(activeMemberToken)}
                    className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 underline"
                  >
                    Use My Active 16+ Token
                  </button>
                )}
              </div>
              <textarea
                id="tester-member-token"
                rows={2}
                value={testerToken}
                onChange={(e) => setTesterToken(e.target.value)}
                placeholder="Paste signed member 16+ confirmation token"
                className="w-full rounded-lg border border-slate-700 bg-[#0d182b] px-3 py-2 text-xs font-mono text-slate-100 focus:border-sky-400 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={testingEndpoint}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-300 outline-none"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{testingEndpoint ? 'Running Check...' : 'Run Confirmation Check'}</span>
            </button>
          </form>

          {testResult && (
            <div aria-live="polite" className="rounded-lg border border-slate-700 bg-[#050b16] p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                <span className={testResult.body.confirmed ? 'text-emerald-400' : 'text-rose-400'}>
                  HTTP {testResult.httpStatus} · {testResult.body.confirmed ? 'CONFIRMED 16+' : 'REJECTED'}
                </span>
                <span className="text-slate-400">{testResult.body.latencyMs}ms</span>
              </div>
              <pre className="text-[11px] font-mono text-slate-300 overflow-x-auto max-h-36">
                {JSON.stringify(testResult.body, null, 2)}
              </pre>
            </div>
          )}
        </section>

        {/* 3. Audit Log Table */}
        <section className="rounded-xl border border-slate-800 bg-[#081222] flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-100">03. Confirmation &amp; Key Audit Logs</h4>
            <label className="sr-only" htmlFor="audit-verdict-filter">Filter audit logs</label>
            <select
              id="audit-verdict-filter"
              value={logFilter}
              onChange={(e) => setLogFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-[#0d182b] px-2.5 py-1.5 text-[11px] font-mono text-slate-200 focus:border-sky-400 outline-none"
            >
              <option value="ALL">All Verdicts</option>
              <option value="CONFIRMED_16_PLUS">CONFIRMED_16_PLUS</option>
              <option value="UNVERIFIED_OR_EXPIRED">UNVERIFIED_OR_EXPIRED</option>
              <option value="DENIED_INVALID_KEY">DENIED_INVALID_KEY</option>
              <option value="KEY_ISSUED">KEY_ISSUED</option>
              <option value="KEY_ROTATED">KEY_ROTATED</option>
              <option value="KEY_REVOKED">KEY_REVOKED</option>
            </select>
          </div>

          <div className="overflow-x-auto flex-1 max-h-72">
            <table className="w-full text-left text-[11px] font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 px-3">Time</th>
                  <th className="py-2 px-3">Venture</th>
                  <th className="py-2 px-3">Verdict</th>
                  <th className="py-2 px-3 text-right">HTTP · ms</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 tabular-nums">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-3 text-center text-slate-400">
                      No confirmation requests or key changes logged yet.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((entry) => (
                    <tr key={entry.logId} className="hover:bg-slate-900/40">
                      <td className="py-2 px-3 text-slate-400 whitespace-nowrap">
                        {formatShortTimestamp(entry.timestampIso)}
                      </td>
                      <td className="py-2 px-3 text-slate-200">{entry.ventureSlug}</td>
                      <td
                        className={`py-2 px-3 whitespace-nowrap ${
                          entry.verdict === 'CONFIRMED_16_PLUS'
                            ? 'text-emerald-400'
                            : entry.verdict.startsWith('KEY_')
                            ? 'text-sky-300'
                            : 'text-rose-400'
                        }`}
                      >
                        {entry.verdict}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-300 whitespace-nowrap">
                        {entry.httpStatus} · {entry.latencyMs}ms
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
