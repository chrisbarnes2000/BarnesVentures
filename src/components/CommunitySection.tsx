import React, { useCallback, useEffect, useState } from 'react';
import { Radio } from 'lucide-react';
import type { CommunityFeedPayload } from '../types';
import { createInitialCommunityPayload, loadCommunityFeed } from '../utils/community';
import { SubstackPanel } from './SubstackPanel';
import { LumaEventsPanel } from './LumaEventsPanel';

export const CommunitySection: React.FC = () => {
  const [payload, setPayload] = useState<CommunityFeedPayload>(() => createInitialCommunityPayload());

  const refreshFeed = useCallback(async () => {
    setPayload(createInitialCommunityPayload());
    const nextPayload = await loadCommunityFeed();
    setPayload(nextPayload);
  }, []);

  useEffect(() => {
    let active = true;
    void loadCommunityFeed().then((nextPayload) => {
      if (active) {
        setPayload(nextPayload);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="community-section"
      aria-labelledby="community-section-heading"
      className="space-y-6"
    >
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-sky-400">
          <Radio className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Community · Substack &amp; Luma</span>
        </div>
        <h2
          id="community-section-heading"
          className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight text-balance"
        >
          Writing, Salons &amp; Live Office Hours
        </h2>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          Long-form engineering dispatches published via Substack alongside upcoming systems
          architecture discussions and workshops hosted on Luma.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <SubstackPanel feed={payload.substack} onRetry={() => void refreshFeed()} />
        <LumaEventsPanel feed={payload.luma} onRetry={() => void refreshFeed()} />
      </div>
    </section>
  );
};
