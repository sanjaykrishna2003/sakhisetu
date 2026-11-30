import { Cpu, Cloud, Volume2, Square, Sparkles, User } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '../types';
import { getLanguageOption } from '../utils/language';

interface ChatMessageProps {
  message: ChatMessageType;
  isSpeaking: boolean;
  voiceEnabled: boolean;
  onSpeak: (messageId: string, text: string) => void;
  onStopSpeaking: () => void;
}

export function ChatMessage({
  message,
  isSpeaking,
  voiceEnabled,
  onSpeak,
  onStopSpeaking,
}: ChatMessageProps) {
  const isUser = message.role === 'user';
  const langLabel = getLanguageOption(message.language).label;

  return (
    <article
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
      aria-label={isUser ? 'Your message' : 'Assistant response'}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          isUser
            ? 'bg-purple-700 text-white'
            : 'bg-gradient-to-br from-purple-100 to-teal-100 text-purple-900 ring-1 ring-purple-200'
        }`}
        aria-hidden="true"
      >
        {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
      </div>

      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3.5 shadow-xs sm:max-w-[78%] ${
          isUser
            ? 'bg-purple-700 text-white'
            : 'border border-purple-100 bg-white text-slate-800'
        }`}
      >
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px]">
          <span
            className={`font-semibold ${isUser ? 'text-purple-100' : 'text-purple-900'}`}
          >
            {isUser ? 'You' : 'SakhiSetu AI'}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 ${
              isUser
                ? 'bg-purple-600 text-purple-50'
                : 'bg-purple-50 text-purple-700'
            }`}
          >
            {langLabel}
          </span>

          {!isUser && message.inferenceSource === 'ON_DEVICE' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 font-medium text-teal-800 ring-1 ring-teal-200">
              <Cpu className="h-3 w-3" aria-hidden="true" />
              On-Device (Gemini Nano)
            </span>
          )}

          {!isUser && message.inferenceSource === 'IN_CLOUD' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-800 ring-1 ring-indigo-200">
              <Cloud className="h-3 w-3" aria-hidden="true" />
              Cloud Inference (Firebase AI Logic)
            </span>
          )}
        </div>

        <div className="whitespace-pre-wrap text-sm leading-relaxed">
          {message.content}
        </div>

        {!isUser && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
            <span className="text-[11px] text-slate-500">
              AI guidance — verify eligibility &amp; terms on official government portals.
            </span>

            {voiceEnabled && (
              <button
                type="button"
                onClick={() =>
                  isSpeaking
                    ? onStopSpeaking()
                    : onSpeak(message.messageId, message.content)
                }
                aria-label={isSpeaking ? 'Stop reading response' : 'Listen to response'}
                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  isSpeaking
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100'
                    : 'bg-purple-50 text-purple-800 hover:bg-purple-100'
                }`}
              >
                {isSpeaking ? (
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
        )}
      </div>
    </article>
  );
}
