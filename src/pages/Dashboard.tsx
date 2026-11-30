import { Link } from 'react-router-dom';
import {
  Mic,
  Landmark,
  ClipboardCheck,
  FileText,
  Sparkles,
  Bookmark,
  History,
  Volume2,
  Languages,
  ArrowRight,
  Cpu,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { getAllOpportunities, getSchemeById } from '../services/schemeService';
import { getLanguageOption } from '../utils/language';

export function Dashboard() {
  const { user, profile, isDemoMode } = useAuth();
  const {
    language,
    preferences,
    remoteConfig,
    savedSchemes,
    conversations,
    recentOpportunityIds,
    onDeviceCapability,
  } = useApp();

  const langOpt = getLanguageOption(language);
  const allOpportunities = getAllOpportunities();
  const exploredOpps = recentOpportunityIds
    .map((id) => allOpportunities.find((o) => o.id === id))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));

  const savedSchemeItems = savedSchemes
    .map((s) => getSchemeById(s.schemeId))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const displayName = user
    ? profile?.name || user.displayName || 'Friend'
    : isDemoMode
      ? 'Guest Explorer'
      : 'Friend';

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-purple-900 via-purple-800 to-teal-700 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-teal-200 uppercase">
              {remoteConfig.assistantName} • Personal Empowerment Workspace
            </p>
            <h1 className="font-display mt-2 text-2xl font-bold sm:text-3xl">
              Welcome, {displayName}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-purple-100">
              Speak naturally in {langOpt.label} or switch languages anytime. Discover verified
              government schemes, check eligibility, and decode documents with privacy-first AI.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/assistant"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-purple-900 shadow-sm hover:bg-purple-50"
              >
                <Mic className="h-4 w-4 text-teal-700" aria-hidden="true" />
                Start Voice Assistant
              </Link>
              <Link
                to="/eligibility"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                Check Eligibility
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm lg:w-72">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-200">
              <Cpu className="h-4 w-4" aria-hidden="true" />
              <span>AI Runtime &amp; Preferences</span>
            </div>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-purple-200">Language</dt>
                <dd className="font-semibold">{langOpt.label}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-purple-200">Voice Playback</dt>
                <dd className="font-semibold">
                  {preferences.voiceEnabled && remoteConfig.voiceEnabled ? 'Enabled' : 'Off'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-purple-200">Gemini Nano</dt>
                <dd className="font-semibold">
                  {onDeviceCapability?.chromePromptApiAvailable === 'readily'
                    ? 'Ready On-Device'
                    : 'Hybrid Cloud Fallback'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Quick Action Cards */}
      <section aria-label="Quick Tools">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              to: '/assistant',
              title: 'Voice AI Assistant',
              desc: 'Ask questions in Tanglish, Hinglish, Tamil, Hindi, or English.',
              icon: Mic,
              accent: 'bg-purple-50 text-purple-700',
            },
            {
              to: '/schemes',
              title: 'Government Schemes',
              desc: 'Browse verified MUDRA, NRLM, Lakhpati Didi & scholarship portals.',
              icon: Landmark,
              accent: 'bg-teal-50 text-teal-700',
            },
            {
              to: '/documents',
              title: 'Document Explainer',
              desc: 'Upload a form or notice to get a plain-language summary.',
              icon: FileText,
              accent: 'bg-indigo-50 text-indigo-700',
            },
            {
              to: '/opportunities',
              title: 'Opportunities Hub',
              desc: 'Explore free skill courses, RSETI training, and entrepreneurship portals.',
              icon: Sparkles,
              accent: 'bg-amber-50 text-amber-700',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group rounded-2xl border border-purple-100 bg-white p-5 shadow-xs transition hover:border-purple-300 hover:shadow-md"
              >
                <div className={`inline-flex rounded-xl p-2.5 ${card.accent}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-3.5 text-sm font-bold text-slate-900 group-hover:text-purple-800">
                  {card.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{card.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Dashboard Panels */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Conversations */}
        <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <History className="h-4 w-4 text-purple-700" aria-hidden="true" />
              Recent Conversations
            </h2>
            <Link to="/history" className="text-xs font-semibold text-purple-700 hover:underline">
              View all
            </Link>
          </div>

          {!user ? (
            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              Sign in to save your voice and chat sessions privately in Cloud Firestore.
            </p>
          ) : conversations.length === 0 ? (
            <div className="mt-4 rounded-xl bg-purple-50/60 p-4 text-xs text-slate-600">
              No saved conversations yet. Start chatting in the{' '}
              <Link to="/assistant" className="font-semibold text-purple-800 underline">
                AI Assistant
              </Link>
              .
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {conversations.slice(0, 4).map((conv) => (
                <li key={conv.conversationId}>
                  <Link
                    to={`/assistant?conversationId=${conv.conversationId}`}
                    className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2.5 text-xs hover:border-purple-200 hover:bg-purple-50/40"
                  >
                    <span className="truncate font-medium text-slate-800">{conv.title}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Saved Schemes */}
        <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Bookmark className="h-4 w-4 text-teal-700" aria-hidden="true" />
              Saved Schemes
            </h2>
            <Link to="/saved" className="text-xs font-semibold text-purple-700 hover:underline">
              Manage
            </Link>
          </div>

          {!user ? (
            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              Sign in to bookmark government schemes and revisit required documents anytime.
            </p>
          ) : savedSchemeItems.length === 0 ? (
            <div className="mt-4 rounded-xl bg-teal-50/60 p-4 text-xs text-slate-600">
              You haven&apos;t bookmarked any schemes yet.{' '}
              <Link to="/schemes" className="font-semibold text-teal-800 underline">
                Explore verified schemes
              </Link>
              .
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {savedSchemeItems.slice(0, 4).map((scheme) => (
                <li key={scheme.id}>
                  <Link
                    to={`/schemes/${scheme.id}`}
                    className="block rounded-xl border border-slate-100 px-3 py-2.5 text-xs hover:border-teal-200 hover:bg-teal-50/40"
                  >
                    <span className="block font-semibold text-slate-900">{scheme.shortName}</span>
                    <span className="block truncate text-[11px] text-slate-500">
                      {scheme.ministry}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Preferences & Recently Explored */}
        <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Languages className="h-4 w-4 text-purple-700" aria-hidden="true" />
              Preferences &amp; Activity
            </h2>
            <Link to="/settings" className="text-xs font-semibold text-purple-700 hover:underline">
              Settings
            </Link>
          </div>

          <div className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
              <span className="flex items-center gap-1.5 text-slate-600">
                <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                Active Language
              </span>
              <span className="font-semibold text-slate-900">{langOpt.nativeLabel}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
              <span className="flex items-center gap-1.5 text-slate-600">
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                Voice Output
              </span>
              <span className="font-semibold text-slate-900">
                {preferences.voiceEnabled ? 'On' : 'Muted'} ({preferences.speechRate}x)
              </span>
            </div>
          </div>

          <h3 className="mt-4 text-xs font-bold tracking-wide text-slate-500 uppercase">
            Recently Explored Opportunities
          </h3>
          {exploredOpps.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              Visit the{' '}
              <Link to="/opportunities" className="font-semibold text-purple-700 underline">
                Opportunities Hub
              </Link>{' '}
              to explore curated training &amp; jobs.
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {exploredOpps.slice(0, 3).map((opp) => (
                <li key={opp.id} className="truncate text-xs text-slate-700">
                  • {opp.title}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
