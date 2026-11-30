import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Cpu,
  Download,
  ExternalLink,
  Loader2,
  PlusCircle,
  Sparkles,
  VolumeX,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import {
  generateAssistantResponse,
  initializeOnDeviceGeminiNano,
} from '../services/firebaseAI';
import {
  addConversationMessage,
  createConversation,
  listConversationMessages,
} from '../services/firestore';
import { ChatMessage } from '../components/ChatMessage';
import { ChatInput } from '../components/ChatInput';
import { getLanguageOption } from '../utils/language';
import { sanitizeTextInput } from '../utils/validation';
import type {
  ChatMessage as ChatMessageType,
  GovernmentScheme,
  InferencePreference,
} from '../types';

export function Assistant() {
  const { user } = useAuth();
  const {
    language,
    preferences,
    updatePreferences,
    remoteConfig,
    onDeviceCapability,
    refreshOnDeviceCapability,
    refreshConversations,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const initialConvId = searchParams.get('conversationId');
  const initialQuery = searchParams.get('q') || '';

  const [conversationId, setConversationId] = useState<string | null>(initialConvId);
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [inputText, setInputText] = useState(initialQuery);
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingDraft, setStreamingDraft] = useState<string>('');
  const [aiError, setAiError] = useState<string | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [referencedSchemes, setReferencedSchemes] = useState<GovernmentScheme[]>([]);
  const [nanoDownloadProgress, setNanoDownloadProgress] = useState<number | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);

  const voiceEnabled = preferences.voiceEnabled && remoteConfig.voiceEnabled;
  const voice = useVoiceAssistant(language, voiceEnabled, preferences.speechRate);

  const langOption = getLanguageOption(language);

  useEffect(() => {
    if (!initialConvId || !user) {
      return;
    }
    let cancelled = false;
    setLoadingHistory(true);
    listConversationMessages(user.uid, initialConvId)
      .then((msgs) => {
        if (!cancelled) {
          setConversationId(initialConvId);
          setMessages(msgs);
        }
      })
     .catch((error) => {
        console.error('Conversation history Firestore error:', error);

          if (!cancelled) {
          setAiError('Could not load conversation history.');
           }
       })
      .finally(() => {
        if (!cancelled) setLoadingHistory(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialConvId, user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingDraft]);

  const handleNewChat = () => {
    voice.stopPlayback();
    setConversationId(null);
    setMessages([]);
    setReferencedSchemes([]);
    setAiError(null);
    setSearchParams({});
  };

  const handleDownloadGeminiNano = async () => {
    setAiError(null);
    setNanoDownloadProgress(0);
    try {
      await initializeOnDeviceGeminiNano(remoteConfig, (p) => {
        setNanoDownloadProgress(Math.round(p * 100));
      });
      setNanoDownloadProgress(null);
      await refreshOnDeviceCapability();
    } catch (err) {
      setNanoDownloadProgress(null);
      setAiError(
        err instanceof Error
          ? err.message
          : 'Could not initialize on-device Gemini Nano model.'
      );
    }
  };

  const handleSendMessage = async (overrideText?: string) => {
    const cleanText = sanitizeTextInput(overrideText ?? inputText);
    if (!cleanText || isGenerating) return;

    setAiError(null);
    setInputText('');
    setIsGenerating(true);
    setStreamingDraft('');

    const priorMessages = messages;
    let activeConvId = conversationId;
    const optimisticUserMsg: ChatMessageType = {
      messageId: `local-${Date.now()}`,
      conversationId: activeConvId || 'local',
      userId: user?.uid || 'demo',
      role: 'user',
      content: cleanText,
      language,
      timestamp: new Date().toISOString(),
    };

    setMessages([...priorMessages, optimisticUserMsg]);

    try {
      const aiResult = await generateAssistantResponse({
        userMessage: cleanText,
        language,
        history: priorMessages,
        inferencePreference: preferences.inferencePreference,
        remoteConfig,
        onStreamChunk: (partial) => setStreamingDraft(partial),
      });

      setStreamingDraft('');
      setReferencedSchemes(aiResult.referencedSchemes);

      const assistantMsg: ChatMessageType = {
        messageId: `assistant-${Date.now()}`,
        conversationId: activeConvId || 'local',
        userId: user?.uid || 'demo',
        role: 'assistant',
        content: aiResult.text,
        language,
        inferenceSource: aiResult.inferenceSource,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (user) {
        try {
          if (!activeConvId) {
            const created = await createConversation(
              user.uid,
              cleanText.slice(0, 60),
              language
            );
            activeConvId = created.conversationId;
            setConversationId(activeConvId);
            setSearchParams({ conversationId: activeConvId });
          }

          await addConversationMessage({
            conversationId: activeConvId,
            userId: user.uid,
            role: 'user',
            content: cleanText,
            language,
          });
          await addConversationMessage({
            conversationId: activeConvId,
            userId: user.uid,
            role: 'assistant',
            content: aiResult.text,
            language,
            inferenceSource: aiResult.inferenceSource,
          });
          await refreshConversations();
        } catch (persistErr) {
          console.error('[SakhiSetu Firestore] Failed to save conversation message', persistErr);
          setAiError(
            'Response generated, but could not save to Firestore history. Check Firestore rules and connection.'
          );
        }
      }
    } catch (err) {
      setStreamingDraft('');
      setMessages(priorMessages);
      setInputText(cleanText);
      setAiError(
        err instanceof Error
          ? err.message
          : 'Unable to generate a response right now. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Main Conversational Column */}
      <section className="flex flex-col rounded-3xl border border-purple-100 bg-white shadow-xs lg:col-span-8">
        {/* Assistant Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-100 px-5 py-4">
          <div>
            <h1 className="font-display flex items-center gap-2 text-lg font-bold text-slate-950">
              <Sparkles className="h-5 w-5 text-purple-700" aria-hidden="true" />
              {remoteConfig.assistantName} Voice &amp; Chat Assistant
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Active language: <strong>{langOption.nativeLabel}</strong> • Prompt{' '}
              {remoteConfig.systemPromptVersion}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="assistant-inference-mode" className="visually-hidden">
              AI Inference Mode
            </label>
            <select
              id="assistant-inference-mode"
              value={preferences.inferencePreference}
              onChange={(e) =>
                void updatePreferences({
                  inferencePreference: e.target.value as InferencePreference,
                })
              }
              className="min-h-[36px] rounded-xl border border-purple-200 bg-purple-50/60 px-3 py-1.5 text-xs font-semibold text-purple-950"
            >
              <option value="prefer_on_device">Hybrid (Prefer On-Device)</option>
              <option value="only_on_device">Strict On-Device (Gemini Nano)</option>
              <option value="only_in_cloud">Cloud Only ({remoteConfig.cloudModelName})</option>
            </select>

            {voice.speakingMessageId && (
              <button
                type="button"
                onClick={voice.stopPlayback}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200"
              >
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                Stop Audio
              </button>
            )}

            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
              New Chat
            </button>
          </div>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5" style={{ minHeight: '420px', maxHeight: '60vh' }}>
          {loadingHistory ? (
            <div className="flex items-center justify-center py-16 text-sm text-slate-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-purple-700" aria-hidden="true" />
              Loading conversation history...
            </div>
          ) : messages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-purple-200 bg-purple-50/40 p-6 text-center">
              <p className="text-sm font-semibold text-purple-950">
                Ask anything in {langOption.label} — voice or text!
              </p>
              <p className="mt-1.5 text-xs text-slate-600">
                Try speaking or clicking the sample prompt below:
              </p>
              <button
                type="button"
                onClick={() => void handleSendMessage(langOption.samplePrompt)}
                className="mt-4 rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-left text-xs font-medium text-purple-900 shadow-xs transition hover:border-purple-400 hover:bg-purple-50"
              >
                &ldquo;{langOption.samplePrompt}&rdquo;
              </button>
            </div>
          ) : (
            messages.map((msg) => (
              <ChatMessage
                key={msg.messageId}
                message={msg}
                isSpeaking={voice.speakingMessageId === msg.messageId}
                voiceEnabled={voiceEnabled}
                onSpeak={voice.speakMessage}
                onStopSpeaking={voice.stopPlayback}
              />
            ))
          )}

          {isGenerating && (
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-800">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              </div>
              <div className="max-w-[80%] rounded-2xl border border-purple-100 bg-purple-50/40 px-4 py-3 text-sm text-slate-800">
                {streamingDraft ? (
                  <p className="whitespace-pre-wrap leading-relaxed">{streamingDraft}</p>
                ) : (
                  <p className="text-xs font-medium text-purple-800">
                    Thinking via Firebase AI Logic...
                  </p>
                )}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Errors (Voice or AI) */}
        {(voice.voiceError || aiError) && (
          <div
            role="alert"
            className="mx-5 mb-3 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
            <div className="flex-1">
              <p className="font-semibold">{aiError || voice.voiceError}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAiError(null);
                voice.clearVoiceError();
              }}
              className="font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Composer */}
        <div className="border-t border-purple-100 p-4">
          <ChatInput
            value={inputText}
            onChange={setInputText}
            onSend={() => void handleSendMessage()}
            isGenerating={isGenerating}
            recordingState={voice.recordingState}
            interimTranscript={voice.interimTranscript}
            voiceSupported={voice.capabilities.recognitionSupported}
            voiceEnabled={voiceEnabled}
            onStartRecording={() =>
              void voice.startListening((transcript) => {
                setInputText(transcript);
              })
            }
            onStopRecording={voice.stopListening}
            placeholder={`Speak or type in ${langOption.label}... (e.g. "${langOption.samplePrompt}")`}
          />
          {!voice.capabilities.recognitionSupported && (
            <p className="mt-2 text-[11px] text-slate-500">{voice.capabilities.browserNote}</p>
          )}
        </div>
      </section>

      {/* Side Panel: Hybrid On-Device Status + Matched Verified Schemes */}
      <aside className="space-y-5 lg:col-span-4">
        <div className="rounded-2xl border border-purple-100 bg-white p-5 shadow-xs">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Cpu className="h-4 w-4 text-teal-700" aria-hidden="true" />
            On-Device Gemini Nano Status
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {onDeviceCapability?.reason ?? 'Checking Chrome Desktop Prompt API capability...'}
          </p>

          {onDeviceCapability?.chromePromptApiAvailable === 'after-download' && (
            <button
              type="button"
              onClick={() => void handleDownloadGeminiNano()}
              disabled={nanoDownloadProgress !== null}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {nanoDownloadProgress !== null
                ? `Downloading Gemini Nano (${nanoDownloadProgress}%)...`
                : 'Initialize On-Device Gemini Nano'}
            </button>
          )}

          <div className="mt-3 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
            <strong>Transparency:</strong> Each assistant reply shows whether Firebase AI Logic
            executed locally on-device or via cloud inference when reported by the SDK.
          </div>
        </div>

        <div className="rounded-2xl border border-purple-100 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900">
            Verified Schemes Referenced
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Official portals matched to your conversation topic.
          </p>

          {referencedSchemes.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              Ask a question about loans, scholarships, SHGs, or skilling to see verified portals
              here.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {referencedSchemes.map((s) => (
                <li
                  key={s.id}
                  className="rounded-xl border border-purple-100 bg-purple-50/40 p-3 text-xs"
                >
                  <Link
                    to={`/schemes/${s.id}`}
                    className="font-semibold text-purple-950 hover:underline"
                  >
                    {s.shortName}
                  </Link>
                  <p className="mt-0.5 text-[11px] text-slate-600">{s.ministry}</p>
                  <a
                    href={s.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                  >
                    Official Portal
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
