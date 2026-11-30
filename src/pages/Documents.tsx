import { useState } from 'react';
import {
  AlertCircle,
  Cloud,
  Cpu,
  FileText,
  Loader2,
  ShieldCheck,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import {
  explainDocumentWithAI,
  type AIGenerationResult,
} from '../services/firebaseAI';
import { formatBytes, sanitizeTextInput, validateDocumentFile } from '../utils/validation';

export function Documents() {
  const { language, preferences, remoteConfig } = useApp();
  const voiceEnabled = preferences.voiceEnabled && remoteConfig.voiceEnabled;
  const voice = useVoiceAssistant(language, voiceEnabled, preferences.speechRate);

  const [file, setFile] = useState<File | null>(null);
  const [question, setQuestion] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIGenerationResult | null>(null);

  if (!remoteConfig.featureFlags.documentAssistant) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        Document Assistant is currently disabled via Firebase Remote Config.
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    setError(null);
    setResult(null);
    if (!selected) {
      setFile(null);
      return;
    }

    const validation = validateDocumentFile(selected);
    if (!validation.valid) {
      setFile(null);
      setError(validation.error || 'Invalid file.');
      return;
    }
    setFile(selected);
  };

  const handleExplain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a document image, PDF, or text file first.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const response = await explainDocumentWithAI({
        file,
        userQuestion: sanitizeTextInput(question, 500),
        language,
        inferencePreference: preferences.inferencePreference,
        remoteConfig,
      });
      setResult(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not analyze this document with Firebase AI Logic.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display flex items-center gap-2 text-2xl font-bold text-slate-950">
          <FileText className="h-6 w-6 text-purple-700" aria-hidden="true" />
          AI Document Assistant
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload a government notice, scheme brochure, or application form photo. SakhiSetu
          explains it simply in your selected language.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleExplain}
          className="space-y-4 rounded-3xl border border-purple-100 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex items-start gap-2.5 rounded-xl bg-teal-50/70 p-3 text-xs text-teal-950">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <p>
              <strong>Private Processing:</strong> Uploaded files are never stored publicly or
              published. Avoid uploading sensitive identity cards unless blurred.
            </p>
          </div>

          <div>
            <label
              htmlFor="doc-file-input"
              className="block text-sm font-semibold text-slate-800"
            >
              Select document (PDF, PNG, JPG, WebP, or TXT — max 10 MB)
            </label>
            <div className="mt-2 rounded-2xl border-2 border-dashed border-purple-200 bg-purple-50/30 p-5 text-center">
              <Upload className="mx-auto h-7 w-7 text-purple-700" aria-hidden="true" />
              <input
                id="doc-file-input"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,application/pdf,image/png,image/jpeg,image/webp,text/plain"
                onChange={handleFileChange}
                className="mt-3 block w-full text-xs text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-purple-700 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-purple-800"
              />
              {file && (
                <p className="mt-2 text-xs font-medium text-purple-900">
                  Selected: {file.name} ({formatBytes(file.size)})
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="doc-question"
              className="block text-sm font-semibold text-slate-800"
            >
              What would you like to understand? (optional)
            </label>
            <textarea
              id="doc-question"
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Example: What is the last date and which documents should I attach?"
              className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900"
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
            disabled={loading || !file}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-semibold text-white hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Reading document via Firebase AI Logic...
              </>
            ) : (
              'Explain Document'
            )}
          </button>
        </form>

        <section className="rounded-3xl border border-purple-100 bg-white p-6 shadow-xs lg:col-span-7">
          {!result ? (
            <div className="flex h-full flex-col items-center justify-center py-14 text-center">
              <FileText className="h-10 w-10 text-purple-300" aria-hidden="true" />
              <h2 className="mt-3 text-base font-bold text-slate-900">
                Plain-language explanation will appear here
              </h2>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                SakhiSetu highlights what the document says, key requirements, important dates, and
                what documents you may need next.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-100 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-slate-950">
                    Document Explanation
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
                      Cloud Inference
                    </span>
                  )}
                </div>

                {voiceEnabled && (
                  <button
                    type="button"
                    onClick={() =>
                      voice.speakingMessageId === 'doc-result'
                        ? voice.stopPlayback()
                        : voice.speakMessage('doc-result', result.text)
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-800 hover:bg-purple-100"
                  >
                    {voice.speakingMessageId === 'doc-result' ? (
                      <>
                        <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                        Stop Audio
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
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
