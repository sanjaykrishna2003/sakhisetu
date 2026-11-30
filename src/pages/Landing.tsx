import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  FileText,
  Landmark,
  Languages,
  Mic,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Landing() {
  const { user, enterDemoMode } = useAuth();
  const navigate = useNavigate();

  const handleDemoStart = () => {
    enterDemoMode();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#faf8fd] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-purple-100 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-700 to-teal-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-display block text-lg font-bold text-purple-950">
                SakhiSetu
              </span>
              <span className="block text-[11px] font-medium text-teal-700">
                Your Voice. Your Opportunities.
              </span>
            </div>
          </Link>

          <nav aria-label="Landing Navigation" className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex min-h-[40px] items-center rounded-xl px-3.5 py-2 text-sm font-semibold text-purple-900 hover:bg-purple-50"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[40px] items-center rounded-xl bg-purple-700 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-purple-800"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-purple-100 bg-gradient-to-b from-purple-50/70 via-[#faf8fd] to-white py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-purple-800 shadow-xs">
                <Cpu className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                Powered by Firebase AI Logic Hybrid (Gemini Nano + Cloud)
              </div>

              <h1 className="font-display mt-5 text-4xl leading-tight font-extrabold tracking-tight text-slate-950 sm:text-5xl">
                Your Voice. Your Opportunities.{' '}
                <span className="text-purple-700">Your Empowerment.</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                SakhiSetu helps women across India discover verified government welfare schemes,
                understand eligibility, and decode official documents simply by speaking naturally in{' '}
                <strong className="font-semibold text-slate-800">
                  Tamil, Hindi, English, Tanglish, or Hinglish
                </strong>
                .
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={user ? '/assistant' : '/register'}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-purple-700 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-purple-200 transition hover:bg-purple-800"
                >
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  {user ? 'Launch Voice Assistant' : 'Create Free Account'}
                </Link>

                <button
                  type="button"
                  onClick={handleDemoStart}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-teal-200 bg-white px-6 py-3 text-sm font-semibold text-teal-800 shadow-xs transition hover:border-teal-400 hover:bg-teal-50/50"
                >
                  Explore Limited Demo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-4 text-xs text-slate-500">
                Sign in with Google or Email to save conversations and bookmark schemes privately.
              </p>
            </div>

            {/* Interactive Preview Card */}
            <div className="lg:col-span-5">
              <div className="glass-panel rounded-3xl p-6 shadow-xl shadow-purple-100/60">
                <div className="flex items-center justify-between border-b border-purple-100 pb-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-teal-500" aria-hidden="true" />
                    <span className="text-xs font-bold tracking-wide text-purple-950 uppercase">
                      Tanglish Example
                    </span>
                  </div>
                  <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700">
                    Voice + Text
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  <div className="ml-6 rounded-2xl bg-purple-700 p-3.5 text-sm text-white">
                    <p className="text-[11px] font-semibold text-purple-200">User (Tanglish)</p>
                    <p className="mt-1">
                      &ldquo;Enakku government scheme edhavadhu available ah irukka? Naan small
                      business start panna poren.&rdquo;
                    </p>
                  </div>

                  <div className="mr-4 rounded-2xl border border-purple-100 bg-white p-4 text-sm text-slate-700 shadow-xs">
                    <p className="text-[11px] font-semibold text-teal-700">
                      SakhiSetu Assistant
                    </p>
                    <p className="mt-1.5 leading-relaxed">
                      Kandippa! Women entrepreneurs-ku{' '}
                      <strong>PM MUDRA Yojana</strong> and <strong>Stand-Up India</strong> pola
                      schemes irukku. Ungaloda business plan, Aadhaar, and bank details ready-a
                      vechikonga. Official eligibility-a <code>mudra.org.in</code>-la verify
                      pannunga.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Capabilities */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-slate-950 sm:text-3xl">
              Built for Accessibility, Trust, and Privacy
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Every feature separates curated official scheme data from AI guidance and supports
              hybrid on-device + cloud inference.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Languages,
                title: 'Code-Mixed Indian Languages',
                desc: 'Speak or type naturally in Tamil, Hindi, English, Tanglish, or Hinglish with Web Speech API + spoken playback.',
              },
              {
                icon: Cpu,
                title: 'Hybrid On-Device & Cloud AI',
                desc: 'Uses Firebase AI Logic with Chrome Gemini Nano on-device preference and transparent cloud fallback.',
              },
              {
                icon: Landmark,
                title: 'Verified Government Schemes',
                desc: 'Curated real Indian welfare schemes with official ministry portals, required documents, and last-verified dates.',
              },
              {
                icon: CheckCircle2,
                title: 'Supportive Eligibility Guidance',
                desc: 'Describe your situation in plain words to discover matching schemes, missing details, and next steps.',
              },
              {
                icon: FileText,
                title: 'Private Document Explainer',
                desc: 'Upload a scheme notice, PDF, or photo to understand requirements and dates privately without public exposure.',
              },
              {
                icon: ShieldCheck,
                title: 'App Check & Strict Firestore Rules',
                desc: 'Protected by Firebase App Check, Firebase Authentication, Remote Config flags, and owner-only Firestore security rules.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-purple-100 bg-white p-6 shadow-xs"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-purple-100 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:px-6">
          <p>SakhiSetu — Open Source (Apache 2.0) • Built for the Firebase AI Logic Hackathon</p>
          <p>Always verify final eligibility &amp; deadlines on official .gov.in portals.</p>
        </div>
      </footer>
    </div>
  );
}
