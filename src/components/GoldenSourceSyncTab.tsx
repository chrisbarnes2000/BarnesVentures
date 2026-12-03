import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Check, Copy, Plus, RefreshCw, Save, ShieldAlert, Webhook } from 'lucide-react';
import { STATIC_CONFIG } from '../config';
import type {
  AidBaseConnectionStatus,
  AidBaseWebhookEventRecord,
  SyncRelayRecord,
  SyncTargetRecord
} from '../types';
import {
  fetchHydratedSyncHubState,
  saveSyncTargetAction
} from '../utils/syncHubClient';
import { SyncPromptAndRelayPanels } from './SyncPromptAndRelayPanels';

interface GoldenSourceSyncTabProps {
  user: User;
}

export const GoldenSourceSyncTab: React.FC<GoldenSourceSyncTabProps> = ({ user }) => {
  const [targets, setTargets] = useState<SyncTargetRecord[]>([]);
  const [relays, setRelays] = useState<SyncRelayRecord[]>([]);
  const [aidbaseStatus, setAidbaseStatus] = useState<AidBaseConnectionStatus | null>(null);
  const [webhookEvents, setWebhookEvents] = useState<AidBaseWebhookEventRecord[]>([]);
  const [formDrafts, setFormDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [newProjectName, setNewProjectName] = useState<string>('');
  const [newLiveUrl, setNewLiveUrl] = useState<string>('');
  const [newFormId, setNewFormId] = useState<string>('');
  const [copiedWebhookUrl, setCopiedWebhookUrl] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const activeOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : STATIC_CONFIG.MEMBER_VAULT.DEV_ORIGIN;
  const webhookEndpointUrl = `${activeOrigin}/api/aidbase/webhook`;

  const handleCopyWebhookUrl = async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(webhookEndpointUrl);
      setCopiedWebhookUrl(true);
      window.setTimeout(() => setCopiedWebhookUrl(false), 2000);
    } catch {
      // Clipboard blocked gracefully
    }
  };

  const loadHub = async () => {
    setLoading(true);
    setErrorBanner(null);
    try {
      const state = await fetchHydratedSyncHubState(user);
      setTargets(state.targets);
      setRelays(state.relays);
      setAidbaseStatus(state.aidbaseStatus);
      setWebhookEvents(state.webhookEvents);
      const drafts: Record<string, string> = {};
      for (let i = 0; i < state.targets.length; i++) {
        drafts[state.targets[i].slug] = state.targets[i].aidbaseFormId;
      }
      setFormDrafts(drafts);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load GoldenSource SYNC Hub.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHub();
  }, [user]);

  const handleSaveTargetForm = async (target: SyncTargetRecord) => {
    setSavingSlug(target.slug);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      const nextFormId = (formDrafts[target.slug] || '').trim();
      const res = await saveSyncTargetAction(user, {
        ...target,
        aidbaseFormId: nextFormId,
        lastSyncedIso: new Date().toISOString()
      });
      setTargets(res.targets);
      setStatusBanner(`Saved AidBase Ticket Form ID for ${target.projectName}.`);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save venture target.');
    } finally {
      setSavingSlug(null);
    }
  };

  const handleAddUpcomingVenture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    setSavingSlug('__new__');
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      const slug = newProjectName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 64);
      const res = await saveSyncTargetAction(user, {
        slug,
        projectName: newProjectName.trim(),
        status: 'upcoming',
        branchLabel: 'Upcoming Venture',
        routePath: `/${slug}`,
        liveUrl: newLiveUrl.trim() || STATIC_CONFIG.SYNC_HUB.CANONICAL_ORIGIN,
        aidbaseFormId: newFormId.trim(),
        referencePrefix: `bv-${slug}`,
        lastSyncedIso: new Date().toISOString()
      });
      setTargets(res.targets);
      setFormDrafts((prev) => ({ ...prev, [res.record.slug]: res.record.aidbaseFormId }));
      setNewProjectName('');
      setNewLiveUrl('');
      setNewFormId('');
      setStatusBanner(`Registered upcoming venture ${res.record.projectName} in GoldenSource SYNC roster.`);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to register upcoming venture.');
    } finally {
      setSavingSlug(null);
    }
  };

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

      {statusBanner && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 px-4 py-3 text-xs text-emerald-200"
        >
          {statusBanner}
        </div>
      )}

      {/* 01. AidBase API Connection & Webhook Status */}
      <section className="rounded-xl border border-slate-800 bg-[#081222] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-bold text-slate-100">
                01. AidBase API &amp; Feedback Form Bridge
              </h4>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold border ${
                  aidbaseStatus?.reachable
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : aidbaseStatus?.configured
                    ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                }`}
              >
                {aidbaseStatus?.reachable
                  ? 'API Connected'
                  : aidbaseStatus?.configured
                  ? 'Key Loaded'
                  : 'Setup Needed'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {aidbaseStatus?.message || 'Checking server-side AidBase API v1 status...'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const markdownContent = `# BarnesVentures GoldenSource SYNC Protocol Skill\n\n- Skill File: /public/skills/barnesventures-golden-source-sync/SKILL.md\n- MCP Server Config: /public/mcp.json\n- Endpoints: GET /api/ventures/sync-manifest, POST /api/ventures/sync-relay\n`;
                const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'barnesventures-mcp-sync-kit.md';
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-xs font-semibold text-sky-300 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download MCP &amp; Skillset Kit</span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => void loadHub()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-sky-400 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh Sync State</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
          <div className="rounded-lg border border-slate-800 bg-[#050b16] p-3 space-y-1">
            <div className="text-slate-400 text-[11px]">AidBase API Key</div>
            <div className={aidbaseStatus?.configured ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
              {aidbaseStatus?.configured ? 'Configured' : 'Unset / Pending'}
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#050b16] p-3 space-y-1">
            <div className="text-slate-400 text-[11px]">REST API v1 Status</div>
            <div className={aidbaseStatus?.reachable ? 'text-emerald-400 font-bold' : 'text-slate-300 font-bold'}>
              {aidbaseStatus?.reachable ? `HTTP ${aidbaseStatus.statusCode}` : 'Offline / Unchecked'}
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#050b16] p-3 space-y-1">
            <div className="text-slate-400 text-[11px]">Hub Default Form ID</div>
            <div className="text-slate-200 font-bold truncate" title={aidbaseStatus?.hubFormId || 'Not set'}>
              {aidbaseStatus?.hubFormId || 'Not Configured'}
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#050b16] p-3 space-y-1">
            <div className="text-slate-400 text-[11px]">Webhook Telemetry</div>
            <div className={aidbaseStatus?.webhookConfigured ? 'text-emerald-400 font-bold' : 'text-sky-300 font-bold'}>
              {webhookEvents.length} Logged ({aidbaseStatus?.webhookConfigured ? 'Verified' : 'Secret Unset'})
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#050b16] p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-sky-400">
                <Webhook className="w-3.5 h-3.5" aria-hidden="true" />
                <span>AidBase Webhook Endpoint &amp; Ticket Events</span>
              </div>
              <div className="text-xs font-mono text-slate-300 break-all">
                POST {webhookEndpointUrl}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyWebhookUrl()}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-sky-400 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
            >
              {copiedWebhookUrl ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copiedWebhookUrl ? 'Copied URL' : 'Copy Webhook URL'}</span>
            </button>
          </div>

          <div className="text-[11px] font-mono text-slate-400 leading-relaxed">
            Subscribe in AidBase Dashboard:{' '}
            <span className="text-slate-200">
              ticket.created · ticket.status.changed · ticket.priority.changed · ticket.new.comment
            </span>
          </div>

          {webhookEvents.length > 0 && (
            <div className="border-t border-slate-800/80 pt-2 space-y-1.5">
              {webhookEvents.slice(0, 4).map((evt) => (
                <div
                  key={evt.eventId}
                  className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300"
                >
                  <span>
                    <strong className="text-sky-300">{evt.maskedRef}</strong> · {evt.eventType} · {evt.ventureSlug}
                  </span>
                  <span className="text-slate-400">
                    {evt.ticketStatus} · {evt.receivedAtIso.slice(0, 19).replace('T', ' ')}Z
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 02. 7+ Venture SYNC Roster & Per-Venture AidBase Form IDs */}
      <section className="rounded-xl border border-slate-800 bg-[#081222] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-100">
            02. 7+ Dev Environment Roster &amp; AidBase Ticket Form IDs
          </h4>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {targets.length} / {STATIC_CONFIG.SYNC_HUB.MAX_SYNC_TARGETS} Registered Envs
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400">
                <th className="py-2.5 px-4">Environment</th>
                <th className="py-2.5 px-3">Stage</th>
                <th className="py-2.5 px-3">AidBase ticketFormID</th>
                <th className="py-2.5 px-4 text-right">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {targets.map((target) => (
                <tr key={target.slug} className="hover:bg-slate-900/40">
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-slate-100">{target.projectName}</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {target.slug} · ref: {target.referencePrefix}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-300 whitespace-nowrap">
                    {target.status}
                  </td>
                  <td className="py-2.5 px-3">
                    <label className="sr-only" htmlFor={`aidbase-form-${target.slug}`}>
                      AidBase ticketFormID for {target.projectName}
                    </label>
                    <input
                      id={`aidbase-form-${target.slug}`}
                      type="text"
                      maxLength={96}
                      value={formDrafts[target.slug] ?? ''}
                      onChange={(e) =>
                        setFormDrafts((prev) => ({ ...prev, [target.slug]: e.target.value }))
                      }
                      placeholder="e.g., form_abc123"
                      className="w-44 rounded-lg border border-slate-700 bg-[#0d182b] px-2.5 py-1.5 text-xs font-mono text-slate-100 focus:border-sky-400 outline-none"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      disabled={savingSlug === target.slug}
                      onClick={() => void handleSaveTargetForm(target)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-xs font-semibold text-sky-300 disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
                    >
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{savingSlug === target.slug ? 'Saving...' : 'Save'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Register Upcoming Venture ("and more to come") */}
        <form
          onSubmit={(e) => void handleAddUpcomingVenture(e)}
          className="p-4 border-t border-slate-800 bg-[#060f1d] grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end"
        >
          <div>
            <label htmlFor="new-venture-name" className="block text-[11px] font-mono text-slate-400 mb-1">
              Add Upcoming Venture
            </label>
            <input
              id="new-venture-name"
              type="text"
              maxLength={80}
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="e.g., Stochastic Sage"
              className="w-full min-h-[40px] rounded-lg border border-slate-700 bg-[#0d182b] px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-400 outline-none"
            />
          </div>
          <div>
            <label htmlFor="new-venture-url" className="block text-[11px] font-mono text-slate-400 mb-1">
              Deployment URL
            </label>
            <input
              id="new-venture-url"
              type="url"
              maxLength={256}
              value={newLiveUrl}
              onChange={(e) => setNewLiveUrl(e.target.value)}
              placeholder="https://..."
              className="w-full min-h-[40px] rounded-lg border border-slate-700 bg-[#0d182b] px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-400 outline-none"
            />
          </div>
          <div>
            <label htmlFor="new-venture-form" className="block text-[11px] font-mono text-slate-400 mb-1">
              AidBase Form ID (Optional)
            </label>
            <input
              id="new-venture-form"
              type="text"
              maxLength={96}
              value={newFormId}
              onChange={(e) => setNewFormId(e.target.value)}
              placeholder="form_..."
              className="w-full min-h-[40px] rounded-lg border border-slate-700 bg-[#0d182b] px-2.5 py-1.5 text-xs font-mono text-slate-100 focus:border-sky-400 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={savingSlug === '__new__' || !newProjectName.trim()}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-300 outline-none"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Register Venture</span>
          </button>
        </form>
      </section>

      <SyncPromptAndRelayPanels
        user={user}
        targets={targets}
        relays={relays}
        onRelaysUpdated={(nextRelays, nextTargets) => {
          setRelays(nextRelays);
          if (nextTargets) setTargets(nextTargets);
        }}
        onError={setErrorBanner}
      />
    </div>
  );
};
