import { Send } from 'lucide-react';
import { VoiceRecorder } from './VoiceRecorder';
import type { RecordingState } from '../hooks/useVoiceAssistant';

interface ChatInputProps {
  value: string;
  onChange: (val: string) => void;
  onSend: () => void;
  isGenerating: boolean;
  recordingState: RecordingState;
  interimTranscript: string;
  voiceSupported: boolean;
  voiceEnabled: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  placeholder: string;
}

export function ChatInput({
  value,
  onChange,
  onSend,
  isGenerating,
  recordingState,
  interimTranscript,
  voiceSupported,
  voiceEnabled,
  onStartRecording,
  onStopRecording,
  placeholder,
}: ChatInputProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || isGenerating) return;
    onSend();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isGenerating) {
        onSend();
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-purple-200 bg-white p-3 shadow-sm"
    >
      {recordingState === 'listening' && (
        <div
          role="status"
          aria-live="polite"
          className="mb-2 flex items-center gap-2 rounded-xl bg-teal-50 px-3 py-2 text-xs text-teal-900"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-teal-600" aria-hidden="true" />
          <span className="font-semibold">Listening...</span>
          <span className="truncate text-teal-800">
            {interimTranscript || 'Speak naturally in your chosen language.'}
          </span>
        </div>
      )}

      <div className="flex items-end gap-2.5">
        {voiceEnabled && (
          <VoiceRecorder
            recordingState={recordingState}
            disabled={isGenerating}
            supported={voiceSupported}
            onStart={onStartRecording}
            onStop={onStopRecording}
          />
        )}

        <div className="flex-1">
          <label htmlFor="assistant-chat-input" className="visually-hidden">
            Ask SakhiSetu a question
          </label>
          <textarea
            id="assistant-chat-input"
            name="prompt"
            rows={2}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isGenerating}
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-400 focus:bg-white"
          />
        </div>

        <button
          type="submit"
          disabled={!value.trim() || isGenerating}
          aria-label="Send message"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden text-sm sm:inline">Send</span>
        </button>
      </div>
    </form>
  );
}
