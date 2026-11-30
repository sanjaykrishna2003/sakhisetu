import { Link } from 'react-router-dom';
import { Bookmark, Landmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { getSchemeById } from '../services/schemeService';
import { SchemeCard } from '../components/SchemeCard';

export function SavedItems() {
  const { user } = useAuth();
  const { savedSchemes, isSchemeSaved, toggleSaveScheme } = useApp();

  const items = savedSchemes
    .map((s) => getSchemeById(s.schemeId))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display flex items-center gap-2 text-2xl font-bold text-slate-950">
          <Bookmark className="h-6 w-6 text-purple-700" aria-hidden="true" />
          Saved Schemes
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Bookmarked government schemes synced privately to your Cloud Firestore account.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-purple-200 bg-white p-10 text-center">
          <Landmark className="mx-auto h-9 w-9 text-purple-300" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-slate-900">
            No saved schemes yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Browse verified schemes and click the bookmark icon to keep them here.
          </p>
          <Link
            to="/schemes"
            className="mt-4 inline-flex rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800"
          >
            Explore Schemes
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((scheme) => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              isSaved={isSchemeSaved(scheme.id)}
              canSave={Boolean(user)}
              onToggleSave={(id) => void toggleSaveScheme(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
