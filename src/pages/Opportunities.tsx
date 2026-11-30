import { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import {
  filterOpportunities,
  OPPORTUNITY_CATEGORIES,
} from '../services/schemeService';
import { OpportunityCard } from '../components/OpportunityCard';
import { useApp } from '../context/AppContext';
import type { OpportunityCategory } from '../types';

export function Opportunities() {
  const { markOpportunityExplored } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<OpportunityCategory | 'All'>('All');

  const items = filterOpportunities(query, category);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display flex items-center gap-2 text-2xl font-bold text-slate-950">
          <Sparkles className="h-6 w-6 text-purple-700" aria-hidden="true" />
          Opportunities Discovery
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Curated official portals for skill development, entrepreneurship, scholarships, training,
          and employment.
        </p>
      </div>

      <div className="rounded-2xl border border-purple-100 bg-white p-4 shadow-xs">
        <div role="search" className="relative">
            <label htmlFor="opp-search" className="visually-hidden">
              Search opportunities
            </label>
            <Search
              className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="opp-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills, scholarships, entrepreneurship, jobs..."
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-4 pl-10 text-sm text-slate-900"
            />
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('All')}
            aria-pressed={category === 'All'}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              category === 'All'
                ? 'bg-purple-700 text-white'
                : 'bg-purple-50 text-purple-900 hover:bg-purple-100'
            }`}
          >
            All Opportunities
          </button>
          {OPPORTUNITY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-purple-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-purple-50 hover:text-purple-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((opp) => (
          <OpportunityCard
            key={opp.id}
            opportunity={opp}
            onExplore={markOpportunityExplored}
          />
        ))}
      </div>
    </div>
  );
}
