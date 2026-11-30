import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Cloud,
  ExternalLink,
  Loader2,
  ShieldAlert,
  Volume2,
  Square,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import {
  analyzeEligibilityWithAI,
  type AIGenerationResult,
} from '../services/firebaseAI';
import { VoiceRecorder } from '../components/VoiceRecorder';
import { sanitizeTextInput } from '../utils/validation';

export function Eligibility() {
  const { language, preferences, remoteConfig } = useApp();
  const voiceEnabled = preferences.voiceEnabled && remoteConfig.voiceEnabled;
  const voice = useVoiceAssistant(language, voiceEnabled, preferences.speechRate);

  const [ageGroup, setAgeGroup] = useState('18-35');
  const [locationType, setLocationType] = useState<'rural' | 'urban' | 'semi-urban'>(
    'semi-urban'
  );
  const [primaryGoal, setPrimaryGoal] = useState('Start or grow a small business');
  const [situation, setSituation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIGenerationResult | null>(null);

  if (!remoteConfig.featureFlags.eligibilityChecker) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        Eligibility Assistant is currently turned off via Firebase Remote Config.
      </div>
    );
  }

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeTextInput(situation, 2000);
    if (!clean) {
      setError('Please describe your situation briefly so SakhiSetu can guide you.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const response = await analyzeEligibilityWithAI({
        situation: clean,
        ageGroup,
        locationType,
        primaryGoal,
        language,
        inferencePreference: preferences.inferencePreference,
        remoteConfig,
      });
      setResult(response);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not run eligibility analysis.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display flex items-center gap-2 text-2xl font-bold text-slate-950">
          <ClipboardCheck className="h-6 w-6 text-purple-700" aria-hidden="true" />
          Eligibility Assistant
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Share only the minimum details needed. SakhiSetu matches your needs against curated
          schemes and highlights what to verify.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAnalyze}
          className="space-y-4 rounded-3xl border border-purple-100 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <div className="rounded-xl bg-purple-50/70 p-3 text-xs text-purple-950">
            <strong>Privacy First:</strong> Do not enter Aadhaar numbers, bank account numbers,
            or OTPs.
          </div>

          <div>
            <label htmlFor="elig-age" className="block text-sm font-semibold text-slate-800">
              Age bracket
            </label>
            <select
              id="elig-age"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="Below 18">Below 18 years</option>
              <option value="18-35">18 – 35 years</option>
              <option value="36-55">36 – 55 years</option>
              <option value="55+">55+ years</option>
            </select>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold text-slate-800">Area type</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(['rural', 'semi-urban', 'urban'] as const).map((area) => (
                <label
                  key={area}
                  className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border px-2 text-xs font-semibold capitalize transition ${
                    locationType === area
                      ? 'border-purple-600 bg-purple-50 text-purple-900'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="locationType"
                    value={area}
                    checked={locationType === area}
                    onChange={() => setLocationType(area)}
                    className="visually-hidden"
                  />
                  {area}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="elig-goal" className="block text-sm font-semibold text-slate-800">
              Primary goal
            </label>
            <select
              id="elig-goal"
              value={primaryGoal}
              onChange={(e) => setPrimaryGoal(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="Start or grow a small business">
                Start or grow a small business
              </option>
              <option value="Join a Self-Help Group (SHG)">
                Join a Self-Help Group (SHG)
              </option>
              <option value="Skill training or employment">
                Skill training or employment
              </option>
              <option value="Girl child education or scholarship">
                Girl child education or scholarship
              </option>
              <option value="Maternity, savings, or emergency support">
                Maternity, savings, or emergency support
              </option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="elig-situation"
                className="block text-sm font-semibold text-slate-800"
              >
                Describe your situation (voice or text)
              </label>
              {voiceEnabled && (
                <VoiceRecorder
                  recordingState={voice.recordingState}
                  supported={voice.capabilities.recognitionSupported}
                  onStart={() =>
                    void voice.startListening((t) =>
                      setSituation((prev) => (prev ? `${prev} ${t}` : t))
                    )
                  }
                  onStop={voice.stopListening}
                />
              )}
            </div>
            <span id="elig-hint" className="mt-1 block text-xs text-slate-500">
              You can write in English, Tamil, Hindi, Tanglish, or Hinglish.
            </span>
            <textarea
              id="elig-situation"
              rows={4}
              required
              aria-describedby="elig-hint"
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder="Example: Naan veetla irundhu tailoring business start panna nenaikuren. First time small loan venum."
              className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Checking via Firebase AI Logic...
              </>
            ) : (
              'Analyze Relevant Schemes'
            )}
          </button>
        </form>

        <section className="space-y-5 lg:col-span-7">
          {!result ? (
            <div className="flex h-full flex-col justify-center rounded-3xl border border-dashed border-purple-200 bg-white p-8 text-center">
              <CheckCircle2
                className="mx-auto h-10 w-10 text-purple-300"
                aria-hidden="true"
              />
              <h2 className="mt-3 text-base font-bold text-slate-900">
                Your personalized eligibility guidance will appear here
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                SakhiSetu explains likely schemes, missing info, required documents, and official
                portals without automatically submitting anything.
              </p>
            </div>
          ) : (
            <div className="space-y-5 rounded-3xl border border-purple-100 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-100 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-slate-950">
                    AI Eligibility Guidance
                  </h2>
                  {result.inferenceSource === 'ON_DEVICE' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
                      <Cpu className="h-3 w-3" aria-hidden="true" />
                      On-Device
                    </span>
                  )}
                  {result.inferenceSource === 'IN_CLOUD' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">
                      <Cloud className="h-3 w-3" aria-hidden="true" />
                      Cloud Fallback
                    </span>
                  )}
                </div>

                {voiceEnabled && (
                  <button
                    type="button"
                    onClick={() =>
                      voice.speakingMessageId === 'elig-result'
                        ? voice.stopPlayback()
                        : voice.speakMessage('elig-result', result.text)
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-800 hover:bg-purple-100"
                  >
                    {voice.speakingMessageId === 'elig-result' ? (
                      <>
                        <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Listen
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                {result.text}
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <p>
                  This guidance is informational only and does not guarantee approval. Verify exact
                  eligibility on the official portals below.
                </p>
              </div>

              {result.referencedSchemes.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                    Verified Official Portals to Check
                  </h3>
                  <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                    {result.referencedSchemes.map((s) => (
                      <div
                        key={s.id}
                        className="rounded-xl border border-purple-100 bg-purple-50/40 p-3 text-xs"
                      >
                        <Link
                          to={`/schemes/${s.id}`}
                          className="font-bold text-purple-950 hover:underline"
                        >
                          {s.shortName}
                        </Link>
                        <p className="mt-1 text-[11px] text-slate-600">{s.ministry}</p>
                        <a
                          href={s.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                        >
                          Official Portal
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
