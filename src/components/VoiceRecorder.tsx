import { Mic, MicOff, Loader2 } from 'lucide-react';
import type { RecordingState } from '../hooks/useVoiceAssistant';

interface VoiceRecorderProps {
  recordingState: RecordingState;
  disabled?: boolean;
  supported: boolean;
  onStart: () => void;
  onStop: () => void;
}

export function VoiceRecorder({
  recordingState,
  disabled = false,
  supported,
  onStart,
  onStop,
}: VoiceRecorderProps) {
  const isListening = recordingState === 'listening';
  const isRequesting = recordingState === 'requesting_permission';

  const handleClick = () => {
    if (isListening) {
      onStop();
    } else {
      onStart();
    }
  };

  return (
    <div className="relative inline-flex items-center">
      {isListening && (
        <span
          aria-hidden="true"
          className="mic-pulse-ring absolute inset-0 rounded-full bg-teal-400/50"
        />
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || isRequesting}
        aria-pressed={isListening}
        aria-label={
          isListening
            ? 'Stop voice recording'
            : supported
              ? 'Start voice recording'
              : 'Voice input unavailable in this browser'
        }
        className={`relative inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-full px-4 font-semibold transition ${
          isListening
            ? 'bg-rose-600 text-white shadow-lg shadow-rose-200 hover:bg-rose-700'
            : supported
              ? 'bg-gradient-to-br from-purple-700 to-teal-600 text-white shadow-md shadow-purple-200 hover:brightness-105 disabled:opacity-50'
              : 'border border-slate-200 bg-slate-100 text-slate-500'
        }`}
      >
        {isRequesting ? (
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        ) : isListening ? (
          <MicOff className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Mic className="h-5 w-5" aria-hidden="true" />
        )}
        <span className="hidden text-sm sm:inline">
          {isRequesting
            ? 'Checking Mic...'
            : isListening
              ? 'Stop'
              : 'Speak'}
        </span>
      </button>
    </div>
  );
}
