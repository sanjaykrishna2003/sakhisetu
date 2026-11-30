import { useState } from 'react';
import { Filter, Landmark, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { filterSchemes, SCHEME_CATEGORIES } from '../services/schemeService';
import { SchemeCard } from '../components/SchemeCard';
import type { SchemeCategory } from '../types';
import { useNavigate } from 'react-router-dom';

export function Schemes() {
  const { user } = useAuth();
  const { searchQuery, setSearchQuery, isSchemeSaved, toggleSaveScheme } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<SchemeCategory | 'All'>('All');
  const [notice, setNotice] = useState<string | null>(null);
  const navigate = useNavigate();

  const schemes = filterSchemes(searchQuery, selectedCategory);

  const handleToggleSave = async (schemeId: string) => {
    if (!user) {
      setNotice('Sign in to bookmark schemes to your personal dashboard.');
      return;
    }
    try {
      await toggleSaveScheme(schemeId);
      setNotice(null);
    } catch {
      setNotice('Could not update saved schemes. Please check Firestore configuration.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display flex items-center gap-2 text-2xl font-bold text-slate-950">
            <Landmark className="h-6 w-6 text-purple-700" aria-hidden="true" />
            Government Welfare Schemes
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Curated dataset of real Indian government programs with verified official portals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/eligibility')}
          className="rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
        >
          Check My Eligibility with AI
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 text-xs text-purple-900"
        >
          {notice}
        </div>
      )}

      {/* Search and Category Filters */}
      <div className="rounded-2xl border border-purple-100 bg-white p-4 shadow-xs">
        <div role="search" className="relative">
            <label htmlFor="schemes-filter-search" className="visually-hidden">
              Search schemes by keyword, ministry, or benefit
            </label>
            <Search
              className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="schemes-filter-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by scheme name, loan, scholarship, rural, SHG..."
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-4 pl-10 text-sm text-slate-900"
            />
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            Categories:
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            aria-pressed={selectedCategory === 'All'}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              selectedCategory === 'All'
                ? 'bg-purple-700 text-white'
                : 'bg-purple-50 text-purple-900 hover:bg-purple-100'
            }`}
          >
            All ({filterSchemes('', 'All').length})
          </button>

          {SCHEME_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              aria-pressed={selectedCategory === category}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                selectedCategory === category
                  ? 'bg-purple-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-purple-50 hover:text-purple-900'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {schemes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-purple-200 bg-white p-10 text-center text-sm text-slate-600">
          No matching schemes found for &ldquo;{searchQuery}&rdquo;. Try clearing your filter or
          asking the AI Assistant.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {schemes.map((scheme) => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              isSaved={isSchemeSaved(scheme.id)}
              canSave={Boolean(user)}
              onToggleSave={(id) => void handleToggleSave(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
