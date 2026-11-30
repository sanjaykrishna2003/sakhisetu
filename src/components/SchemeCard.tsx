import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, ExternalLink, ArrowRight } from 'lucide-react';
import type { GovernmentScheme } from '../types';

interface SchemeCardProps {
  scheme: GovernmentScheme;
  isSaved: boolean;
  canSave: boolean;
  onToggleSave: (schemeId: string) => void;
}

export function SchemeCard({
  scheme,
  isSaved,
  canSave,
  onToggleSave,
}: SchemeCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-purple-100 bg-white p-5 shadow-xs transition hover:border-purple-200 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-800">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            Verified Dataset
          </span>
          <button
            type="button"
            onClick={() => onToggleSave(scheme.id)}
            aria-pressed={isSaved}
            aria-label={
              canSave
                ? isSaved
                  ? `Remove ${scheme.shortName} from saved schemes`
                  : `Save ${scheme.shortName}`
                : 'Sign in to save schemes'
            }
            className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border transition ${
              isSaved
                ? 'border-purple-300 bg-purple-50 text-purple-800'
                : 'border-slate-200 text-slate-500 hover:border-purple-300 hover:text-purple-700'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${isSaved ? 'fill-purple-700 text-purple-700' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <h3 className="mt-3 text-base font-bold text-slate-900">{scheme.name}</h3>
        <p className="mt-1 text-xs font-medium text-purple-700">{scheme.ministry}</p>
        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {scheme.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {scheme.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg bg-purple-50/80 px-2 py-0.5 text-[11px] font-medium text-purple-800"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs">
        <a
          href={scheme.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-teal-700"
        >
          Official Portal
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <Link
          to={`/schemes/${scheme.id}`}
          className="inline-flex items-center gap-1 font-semibold text-purple-700 hover:text-purple-900"
        >
          View Details
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
