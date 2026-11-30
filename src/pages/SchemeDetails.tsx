import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  FileCheck,
  Mic,
  ShieldAlert,
} from 'lucide-react';
import { getSchemeById } from '../services/schemeService';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export function SchemeDetails() {
  const { id } = useParams<{ id: string }>();
  const scheme = id ? getSchemeById(id) : undefined;
  const { user } = useAuth();
  const { isSchemeSaved, toggleSaveScheme } = useApp();
  const [notice, setNotice] = useState<string | null>(null);
  const navigate = useNavigate();

  if (!scheme) {
    return (
      <div className="rounded-2xl border border-purple-100 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">Scheme not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This scheme ID is not in SakhiSetu&apos;s verified directory.
        </p>
        <Link
          to="/schemes"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-purple-700 px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Schemes
        </Link>
      </div>
    );
  }

  const saved = isSchemeSaved(scheme.id);

  const handleSave = async () => {
    if (!user) {
      setNotice('Please sign in to bookmark this scheme.');
      return;
    }
    await toggleSaveScheme(scheme.id);
    setNotice(null);
  };

  const askAssistant = () => {
    const query = encodeURIComponent(
      `Please explain ${scheme.name} simply in my language, including documents needed and how to verify eligibility.`
    );
    navigate(`/assistant?q=${query}`);
  };

  return (
    <div className="space-y-6">
      <Link
        to="/schemes"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all schemes
      </Link>

      <article className="rounded-3xl border border-purple-100 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-purple-100 pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Verified Curated Information
              </span>
              <span className="text-xs text-slate-500">
                Last verified: {scheme.lastVerified}
              </span>
            </div>
            <h1 className="font-display mt-3 text-2xl font-bold text-slate-950 sm:text-3xl">
              {scheme.name}
            </h1>
            <p className="mt-1 text-sm font-medium text-purple-800">{scheme.ministry}</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void handleSave()}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                saved
                  ? 'border-purple-300 bg-purple-50 text-purple-900'
                  : 'border-slate-200 text-slate-700 hover:border-purple-300'
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${saved ? 'fill-purple-700 text-purple-700' : ''}`}
                aria-hidden="true"
              />
              {saved ? 'Saved' : 'Save Scheme'}
            </button>

            <button
              type="button"
              onClick={askAssistant}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              Explain with SakhiSetu AI
            </button>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-purple-200 bg-purple-50 px-4 py-2.5 text-xs text-purple-900"
          >
            {notice}
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <section>
              <h2 className="text-base font-bold text-slate-900">Overview</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {scheme.description}
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">Target Beneficiaries</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {scheme.targetBeneficiaries}
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">Eligibility Criteria</h2>
              <ul className="mt-2 space-y-2 text-sm text-slate-700">
                {scheme.eligibility.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">Key Benefits</h2>
              <ul className="mt-2 space-y-2 text-sm text-slate-700">
                {scheme.benefits.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-600" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">How to Apply</h2>
              <ol className="mt-2 space-y-2 text-sm text-slate-700">
                {scheme.applicationProcess.map((step, index) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 text-xs font-bold text-purple-900">
                      {index + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-purple-100 bg-purple-50/50 p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-purple-950">
                <FileCheck className="h-4 w-4 text-purple-700" aria-hidden="true" />
                Required Documents Checklist
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-slate-700">
                {scheme.requiredDocuments.map((docItem) => (
                  <li key={docItem} className="rounded-lg bg-white px-3 py-2 shadow-2xs">
                    {docItem}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-5">
              <h2 className="text-sm font-bold text-teal-950">Official Government Portal</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-teal-900">
                Always confirm current circular updates, interest rates, and deadlines directly on
                the official government portal:
              </p>
              <a
                href={scheme.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-800"
              >
                Open Official Website
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <p>
                SakhiSetu does not submit applications on your behalf and never asks for OTPs or
                bank PINs.
              </p>
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}
