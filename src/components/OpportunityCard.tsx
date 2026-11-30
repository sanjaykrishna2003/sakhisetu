import { ExternalLink, Globe, CheckCircle2 } from 'lucide-react';
import type { Opportunity } from '../types';

interface OpportunityCardProps {
  opportunity: Opportunity;
  onExplore?: (opportunityId: string) => void;
}

export function OpportunityCard({ opportunity, onExplore }: OpportunityCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-purple-100 bg-white p-5 shadow-xs transition hover:border-teal-200 hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-purple-50 px-2.5 py-1 text-[11px] font-semibold text-purple-800">
            {opportunity.category}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
            <Globe className="h-3 w-3" aria-hidden="true" />
            {opportunity.mode}
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold text-slate-900">{opportunity.title}</h3>
        <p className="mt-1 text-xs font-medium text-teal-700">{opportunity.organization}</p>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          {opportunity.summary}
        </p>

        <p className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700">
          <strong className="font-semibold text-slate-900">Eligibility: </strong>
          {opportunity.eligibilitySummary}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
        <span className="inline-flex items-center gap-1 text-slate-500">
          <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
          Verified {opportunity.lastVerified}
        </span>

        <a
          href={opportunity.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onExplore?.(opportunity.id)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 font-semibold text-white transition hover:bg-teal-700"
        >
          Visit Official Resource
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
