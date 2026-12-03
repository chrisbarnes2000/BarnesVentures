import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { Check, Copy, Download, MessageSquareCode, Sparkles } from 'lucide-react';
import type { SyncRelayRecord, SyncRelayStatus, SyncScopeKey, SyncTargetRecord } from '../types';
import {
  generateMasterPromptAction,
  resolveDownstreamRelayAction,
  updateRelayStatusAction
} from '../utils/syncHubClient';

interface SyncPromptAndRelayPanelsProps {
  user: User;
  targets: SyncTargetRecord[];
  relays: SyncRelayRecord[];
  onRelaysUpdated: (nextRelays: SyncRelayRecord[], nextTargets?: SyncTargetRecord[]) => void;
  onError: (message: string | null) => void;
}

const SCOPE_OPTIONS: ReadonlyArray<{ key: SyncScopeKey; label: string }> = [
  { key: 'branding', label: 'Branding & Assets' },
  { key: 'copytext', label: 'CopyText & Attributions' },
  { key: 'features', label: 'Shared Engineering' },
  { key: 'gate-16-plus', label: '16+ API Gate' },
  { key: 'aidbase-feedback', label: 'AidBase Feedback Forms' },
  { key: 'legal-careers', label: 'TOS / Privacy / Careers' }
];

export const SyncPromptAndRelayPanels: React.FC<SyncPromptAndRelayPanelsProps> = ({
  user,
  targets,
  relays,
  onRelaysUpdated,
  onError
}) => {
  const [promptTarget, setPromptTarget] = useState<string>('all');
  const [selectedScopes, setSelectedScopes] = useState<SyncScopeKey[]>(
    SCOPE_OPTIONS.map((item) => item.key)
  );
  const [customNotes, setCustomNotes] = useState<string>('');
  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [generatingPrompt, setGeneratingPrompt] = useState<boolean>(false);

  const [relayVenture, setRelayVenture] = useState<string>('rapportverse');
  const [rawReturnPacket, setRawReturnPacket] = useState<string>('');
  const [resolvingRelay, setResolvingRelay] = useState<boolean>(false);
  const [activeFollowUp, setActiveFollowUp] = useState<SyncRelayRecord | null>(null);
  const [copiedId, setCopiedId] = useState<'master' | 'followup' | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | SyncRelayStatus>('ALL');

  const toggleScope = (key: SyncScopeKey) => {
    setSelectedScopes((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleCopy = async (id: 'master' | 'followup', text: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked gracefully
    }
  };

  const handleDownloadPrompt = () => {
    if (!generatedPrompt) return;
    const blob = new Blob([generatedPrompt], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `barnesventures-sync-${promptTarget}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGeneratePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    onError(null);
    setGeneratingPrompt(true);
    try {
      const res = await generateMasterPromptAction(user, {
        targetSlug: promptTarget,
        scopes: selectedScopes.length > 0 ? selectedScopes : SCOPE_OPTIONS.map((s) => s.key),
        customNotes
      });
      setGeneratedPrompt(res.prompt);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Unable to generate Master Sync Prompt.');
    } finally {
      setGeneratingPrompt(false);
    }
  };

  const handleResolveRelay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawReturnPacket.trim()) return;
    onError(null);
    setResolvingRelay(true);
    try {
      const res = await resolveDownstreamRelayAction(user, {
        ventureSlug: relayVenture,
        rawReturnPacket
      });
      setActiveFollowUp(res.relay);
      onRelaysUpdated([res.relay, ...relays].slice(0, 50), res.targets);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Unable to resolve downstream return packet.');
    } finally {
      setResolvingRelay(false);
    }
  };

  const handleMarkStatus = async (relayId: string, status: SyncRelayStatus) => {
    onError(null);
    try {
      const updated = await updateRelayStatusAction(user, relayId, status);
      onRelaysUpdated(relays.map((r) => (r.relayId === relayId ? updated : r)));
      if (activeFollowUp?.relayId === relayId) {
        setActiveFollowUp(updated);
      }
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Unable to update relay status.');
    }
  };

  const visibleRelays =
    statusFilter === 'ALL' ? relays : relays.filter((r) => r.status === statusFilter);

  return (
    <div className="space-y-4">
      {/* 03. Master Sync Prompt Generator */}
      <section className="rounded-xl border border-slate-800 bg-[#081222] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <h4 className="text-sm font-bold text-slate-100">
            03. Master Sync Prompt Builder (Copy-Paste to 7+ AI Studio Envs)
          </h4>
          <span className="text-xs font-mono text-slate-400">
            Grounded in /Docs + founder_ventures.json + AidBase + 16+ Gate
          </span>
        </div>

        <form onSubmit={(e) => void handleGeneratePrompt(e)} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="sync-prompt-target" className="block text-[11px] font-mono text-slate-400 mb-1">
                Target Dev Environment
              </label>
              <select
                id="sync-prompt-target"
                value={promptTarget}
                onChange={(e) => setPromptTarget(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-slate-700 bg-[#0d182b] px-3 py-2 text-xs text-slate-100 focus:border-sky-400 outline-none"
              >
                <option value="all">All 7+ Ventures Broadcast (Master Sync)</option>
                {targets
                  .filter((t) => t.slug !== 'barnesventures')
                  .map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.projectName} ({t.slug})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label htmlFor="sync-custom-notes" className="block text-[11px] font-mono text-slate-400 mb-1">
                Optional Release / Operator Note
              </label>
              <input
                id="sync-custom-notes"
                type="text"
                maxLength={500}
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="e.g., Prioritize AidBase Form ID + Privacy footer link"
                className="w-full min-h-[44px] rounded-lg border border-slate-700 bg-[#0d182b] px-3 py-2 text-xs text-slate-100 focus:border-sky-400 outline-none"
              />
            </div>
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-[11px] font-mono text-slate-400">Sync Scopes Included</legend>
            <div className="flex flex-wrap gap-2">
              {SCOPE_OPTIONS.map((scope) => {
                const active = selectedScopes.includes(scope.key);
                return (
                  <button
                    key={scope.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleScope(scope.key)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 outline-none ${
                      active
                        ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                        : 'bg-[#0d182b] border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {scope.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={generatingPrompt}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-bold text-xs whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-300 outline-none"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{generatingPrompt ? 'Compiling GoldenSource...' : 'Generate Master Sync Prompt'}</span>
            </button>

            {generatedPrompt && (
              <>
                <button
                  type="button"
                  onClick={() => void handleCopy('master', generatedPrompt)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 hover:border-emerald-400 text-xs font-semibold text-emerald-300 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-400 outline-none"
                >
                  {copiedId === 'master' ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{copiedId === 'master' ? 'Copied Master Prompt' : 'Copy Master Prompt'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPrompt}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 hover:border-sky-400 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-sky-400 outline-none"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download .md</span>
                </button>
              </>
            )}
          </div>
        </form>

        {generatedPrompt && (
          <pre
            aria-live="polite"
            className="rounded-lg border border-slate-800 bg-[#050b16] p-3 text-[11px] font-mono text-slate-200 overflow-x-auto max-h-64 whitespace-pre-wrap"
          >
            {generatedPrompt}
          </pre>
        )}
      </section>

      {/* 04. Inter-Venture Q&A & Follow-Up Relay Studio */}
      <section className="rounded-xl border border-slate-800 bg-[#081222] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <h4 className="text-sm font-bold text-slate-100">
            04. Inter-Venture Q&amp;A &amp; Follow-Up Prompt Relay
          </h4>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {relays.length} Logged Exchanges
          </span>
        </div>

        <form onSubmit={(e) => void handleResolveRelay(e)} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-[240px_1fr] gap-3 items-start">
            <div>
              <label htmlFor="relay-venture-select" className="block text-[11px] font-mono text-slate-400 mb-1">
                Source Venture Dev Env
              </label>
              <select
                id="relay-venture-select"
                value={relayVenture}
                onChange={(e) => setRelayVenture(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-slate-700 bg-[#0d182b] px-3 py-2 text-xs text-slate-100 focus:border-sky-400 outline-none"
              >
                {targets
                  .filter((t) => t.slug !== 'barnesventures')
                  .map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.projectName}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label htmlFor="relay-return-packet" className="block text-[11px] font-mono text-slate-400 mb-1">
                Paste Downstream Return Packet or Questions
              </label>
              <textarea
                id="relay-return-packet"
                rows={3}
                maxLength={4000}
                value={rawReturnPacket}
                onChange={(e) => setRawReturnPacket(e.target.value)}
                placeholder="Paste the SYNC RETURN PACKET or questions from RapportVerse, AscendATS, OdenNexus, etc..."
                className="w-full rounded-lg border border-slate-700 bg-[#0d182b] px-3 py-2 text-xs font-mono text-slate-100 focus:border-sky-400 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={resolvingRelay || !rawReturnPacket.trim()}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-300 outline-none"
          >
            <MessageSquareCode className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{resolvingRelay ? 'Resolving...' : 'Resolve & Generate Follow-Up Prompt'}</span>
          </button>
        </form>

        {activeFollowUp && (
          <div aria-live="polite" className="rounded-lg border border-emerald-500/40 bg-[#050b16] p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold text-emerald-300">
                Follow-Up Prompt Ready · {activeFollowUp.ventureSlug}
              </span>
              <button
                type="button"
                onClick={() => void handleCopy('followup', activeFollowUp.resolvedFollowUpPrompt)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-300 outline-none"
              >
                {copiedId === 'followup' ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{copiedId === 'followup' ? 'Copied Follow-Up' : 'Copy Follow-Up Prompt'}</span>
              </button>
            </div>
            <pre className="text-[11px] font-mono text-slate-200 overflow-x-auto max-h-48 whitespace-pre-wrap">
              {activeFollowUp.resolvedFollowUpPrompt}
            </pre>
          </div>
        )}

        {/* Relay Thread History */}
        <div className="space-y-2 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-300">Recent Q&amp;A Relay History</span>
            <select
              aria-label="Filter relay threads by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | SyncRelayStatus)}
              className="rounded-lg border border-slate-700 bg-[#0d182b] px-2.5 py-1 text-[11px] font-mono text-slate-200 focus:border-sky-400 outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="open">Open</option>
              <option value="answered">Answered</option>
              <option value="applied">Applied</option>
            </select>
          </div>

          {visibleRelays.length === 0 ? (
            <div className="text-xs text-slate-400 py-3 font-mono">
              No Q&amp;A relay exchanges logged yet. Paste a downstream return packet above or post to /api/ventures/sync-relay.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-56">
              <table className="w-full text-left text-[11px] font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 px-2">Venture</th>
                    <th className="py-2 px-2">Question Summary</th>
                    <th className="py-2 px-2">Status</th>
                    <th className="py-2 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {visibleRelays.map((entry) => (
                    <tr key={entry.relayId} className="hover:bg-slate-900/40">
                      <td className="py-2 px-2 text-sky-300 whitespace-nowrap">{entry.ventureSlug}</td>
                      <td className="py-2 px-2 text-slate-300 max-w-xs truncate">{entry.questionSummary}</td>
                      <td className="py-2 px-2 text-emerald-300 whitespace-nowrap">{entry.status}</td>
                      <td className="py-2 px-2 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => setActiveFollowUp(entry)}
                          className="text-sky-400 hover:text-sky-300 underline"
                        >
                          View
                        </button>
                        {entry.status !== 'applied' && (
                          <button
                            type="button"
                            onClick={() => void handleMarkStatus(entry.relayId, 'applied')}
                            className="text-emerald-400 hover:text-emerald-300 underline"
                          >
                            Mark Applied
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
