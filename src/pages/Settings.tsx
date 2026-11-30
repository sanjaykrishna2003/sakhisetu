import { useState } from 'react';
import {
  Cpu,
  Download,
  RefreshCw,
  Settings as SettingsIcon,
  ShieldCheck,
  Sliders,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { clearAllUserConversations } from '../services/firestore';
import { initializeOnDeviceGeminiNano } from '../services/firebaseAI';
import { firebaseConfigSummary } from '../services/firebase';
import { LANGUAGE_OPTIONS } from '../utils/language';
import type { InferencePreference, SupportedLanguage } from '../types';

export function Settings() {
  const { user } = useAuth();
  const {
    language,
    setLanguage,
    preferences,
    updatePreferences,
    remoteConfig,
    remoteConfigSource,
    remoteConfigFetchedAt,
    remoteConfigError,
    refreshRemoteConfig,
    onDeviceCapability,
    refreshOnDeviceCapability,
    appCheckStatus,
    refreshConversations,
  } = useApp();

  const [refreshingRc, setRefreshingRc] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [clearingHistory, setClearingHistory] = useState(false);

  const handleRefreshRemoteConfig = async () => {
    setRefreshingRc(true);
    await refreshRemoteConfig();
    setRefreshingRc(false);
    setStatusMsg('Remote Config values refreshed.');
  };

  const handleInitNano = async () => {
    setStatusMsg(null);
    setDownloadProgress(0);
    try {
      await initializeOnDeviceGeminiNano(remoteConfig, (p) =>
        setDownloadProgress(Math.round(p * 100))
      );
      setDownloadProgress(null);
      await refreshOnDeviceCapability();
      setStatusMsg('On-device Gemini Nano initialized successfully.');
    } catch (err) {
      setDownloadProgress(null);
      setStatusMsg(
        err instanceof Error
          ? err.message
          : 'Could not initialize Gemini Nano on this device.'
      );
    }
  };

  const handleClearConversations = async () => {
    if (!user) return;
    setClearingHistory(true);
    try {
      await clearAllUserConversations(user.uid);
      await refreshConversations();
      setStatusMsg('All saved conversations have been deleted from Cloud Firestore.');
    } catch (err) {
      setStatusMsg(
        err instanceof Error ? err.message : 'Failed to clear conversation history.'
      );
    } finally {
      setClearingHistory(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display flex items-center gap-2 text-2xl font-bold text-slate-950">
          <SettingsIcon className="h-6 w-6 text-purple-700" aria-hidden="true" />
          Settings &amp; System Diagnostics
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure voice, language, Firebase AI Logic hybrid mode, Remote Config, and App Check.
        </p>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 text-xs font-semibold text-purple-950"
        >
          {statusMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Voice & Language */}
        <section className="space-y-4 rounded-3xl border border-purple-100 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
            <Volume2 className="h-5 w-5 text-purple-700" aria-hidden="true" />
            Language &amp; Voice Preferences
          </h2>

          <div>
            <label htmlFor="settings-lang" className="block text-sm font-semibold text-slate-800">
              Preferred language
            </label>
            <select
              id="settings-lang"
              value={language}
              onChange={(e) => void setLanguage(e.target.value as SupportedLanguage)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              {remoteConfig.availableLanguages.map((code) => {
                const opt = LANGUAGE_OPTIONS[code];
                if (!opt) return null;
                return (
                  <option key={code} value={code}>
                    {opt.label} — {opt.nativeLabel}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5">
            <div>
              <label htmlFor="settings-voice-toggle" className="text-sm font-semibold text-slate-900">
                Enable voice input &amp; spoken playback
              </label>
              <p className="text-xs text-slate-500">
                Remote Config master flag: {remoteConfig.voiceEnabled ? 'Enabled' : 'Disabled'}
              </p>
            </div>
            <input
              id="settings-voice-toggle"
              type="checkbox"
              checked={preferences.voiceEnabled}
              onChange={(e) => void updatePreferences({ voiceEnabled: e.target.checked })}
              className="h-5 w-5 accent-purple-700"
            />
          </div>

          <div>
            <label htmlFor="settings-speech-rate" className="block text-sm font-semibold text-slate-800">
              Spoken playback speed ({preferences.speechRate}x)
            </label>
            <input
              id="settings-speech-rate"
              type="range"
              min="0.75"
              max="1.4"
              step="0.05"
              value={preferences.speechRate}
              onChange={(e) =>
                void updatePreferences({ speechRate: Number(e.target.value) })
              }
              className="mt-2 w-full accent-purple-700"
            />
          </div>
        </section>

        {/* Firebase AI Logic Hybrid Inference */}
        <section className="space-y-4 rounded-3xl border border-purple-100 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
            <Cpu className="h-5 w-5 text-teal-700" aria-hidden="true" />
            Firebase AI Logic Hybrid Mode
          </h2>

          <div>
            <label htmlFor="settings-ai-mode" className="block text-sm font-semibold text-slate-800">
              Inference routing preference
            </label>
            <select
              id="settings-ai-mode"
              value={preferences.inferencePreference}
              onChange={(e) =>
                void updatePreferences({
                  inferencePreference: e.target.value as InferencePreference,
                })
              }
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="prefer_on_device">
                Hybrid: Prefer On-Device (Gemini Nano) + Cloud Fallback
              </option>
              <option value="only_on_device">
                Strict On-Device Only (Chrome Gemini Nano)
              </option>
              <option value="only_in_cloud">
                Cloud Only ({remoteConfig.cloudModelName})
              </option>
            </select>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
            <p className="font-semibold text-slate-900">
              Chrome Prompt API: {onDeviceCapability?.userAgentSummary ?? 'Checking...'}
            </p>
            <p className="mt-1 leading-relaxed">{onDeviceCapability?.reason}</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void handleInitNano()}
              disabled={downloadProgress !== null}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {downloadProgress !== null
                ? `Downloading (${downloadProgress}%)...`
                : 'Initialize On-Device Gemini Nano'}
            </button>
            <button
              type="button"
              onClick={() => void refreshOnDeviceCapability()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Re-check Capability
            </button>
          </div>
        </section>

        {/* Firebase Remote Config Inspector */}
        <section className="space-y-4 rounded-3xl border border-purple-100 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
              <Sliders className="h-5 w-5 text-purple-700" aria-hidden="true" />
              Firebase Remote Config
            </h2>
            <button
              type="button"
              onClick={() => void handleRefreshRemoteConfig()}
              disabled={refreshingRc}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 px-3 py-1.5 text-xs font-semibold text-purple-800 hover:bg-purple-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshingRc ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Fetch &amp; Activate
            </button>
          </div>

          <dl className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs">
            <div>
              <dt className="text-slate-500">Assistant Name</dt>
              <dd className="font-semibold text-slate-900">{remoteConfig.assistantName}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Prompt Version</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {remoteConfig.systemPromptVersion}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Cloud Fallback Model</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {remoteConfig.cloudModelName}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Max Tokens</dt>
              <dd className="font-semibold text-slate-900">
                {remoteConfig.maxResponseLength}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Config Source</dt>
              <dd className="font-mono font-semibold text-teal-700">{remoteConfigSource}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Last Checked</dt>
              <dd className="truncate text-slate-700">
                {new Date(remoteConfigFetchedAt).toLocaleTimeString()}
              </dd>
            </div>
          </dl>

          {remoteConfigError && (
            <p className="text-xs text-amber-800">{remoteConfigError}</p>
          )}
        </section>

        {/* Firebase App Check & Privacy Controls */}
        <section className="space-y-4 rounded-3xl border border-purple-100 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
            <ShieldCheck className="h-5 w-5 text-teal-700" aria-hidden="true" />
            Firebase App Check &amp; Privacy
          </h2>

          <div className="space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
            <p>
              <strong>Project ID:</strong>{' '}
              <span className="font-mono">{firebaseConfigSummary.projectId}</span>
            </p>
            <p>
              <strong>App Check Status:</strong>{' '}
              <span className={appCheckStatus.initialized ? 'font-semibold text-teal-700' : 'font-semibold text-amber-800'}>
                {appCheckStatus.statusMessage}
              </span>
            </p>
            <p>
              <strong>Debug Mode:</strong> {appCheckStatus.debugMode ? 'Enabled (localhost)' : 'Off'}
            </p>
          </div>

          {user && (
            <div className="border-t border-slate-100 pt-3">
              <h3 className="text-xs font-bold text-slate-800">Data Controls</h3>
              <p className="mt-1 text-xs text-slate-500">
                You control your conversation history stored in Cloud Firestore.
              </p>
              <button
                type="button"
                disabled={clearingHistory}
                onClick={() => void handleClearConversations()}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {clearingHistory ? 'Deleting...' : 'Delete All Saved Conversations'}
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
