import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createSpeechRecognitionSession,
  getSpeechCapabilities,
  requestMicrophonePermission,
  speakText,
  stopSpeaking,
  type SpeechCapability,
} from '../services/speech';
import type { SupportedLanguage } from '../types';

export type RecordingState = 'idle' | 'requesting_permission' | 'listening' | 'error';

export function useVoiceAssistant(
  language: SupportedLanguage,
  voiceEnabled: boolean,
  speechRate = 1
) {
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [capabilities] = useState<SpeechCapability>(() => getSpeechCapabilities());

  const sessionRef = useRef<{ stop: () => void; abort: () => void } | null>(null);

  useEffect(() => {
    return () => {
      sessionRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  const startListening = useCallback(
    async (onFinalTranscript: (text: string) => void) => {
      if (!voiceEnabled) {
        setVoiceError('Voice input is currently disabled in Settings or Remote Config.');
        return;
      }
      if (!capabilities.recognitionSupported) {
        setRecordingState('error');
        setVoiceError(capabilities.browserNote);
        return;
      }

      setVoiceError(null);
      setInterimTranscript('');
      setRecordingState('requesting_permission');

      const perm = await requestMicrophonePermission();
      if (!perm.granted) {
        setRecordingState('error');
        setVoiceError(perm.error || 'Microphone permission denied.');
        return;
      }

      setRecordingState('listening');
      sessionRef.current = createSpeechRecognitionSession({
        language,
        onInterimResult: (text) => setInterimTranscript(text),
        onFinalResult: (text) => {
          setInterimTranscript('');
          onFinalTranscript(text);
        },
        onError: (msg) => {
          setVoiceError(msg);
          setRecordingState('error');
        },
        onEnd: () => {
          setRecordingState((prev) => (prev === 'error' ? 'error' : 'idle'));
          setInterimTranscript('');
        },
      });
    },
    [capabilities.browserNote, capabilities.recognitionSupported, language, voiceEnabled]
  );

  const stopListening = useCallback(() => {
    sessionRef.current?.stop();
    sessionRef.current = null;
    setRecordingState('idle');
    setInterimTranscript('');
  }, []);

  const speakMessage = useCallback(
    (messageId: string, text: string) => {
      if (!voiceEnabled) return;
      const started = speakText(text, language, speechRate, {
        onStart: () => setSpeakingMessageId(messageId),
        onEnd: () => setSpeakingMessageId(null),
        onError: () => setSpeakingMessageId(null),
      });
      if (!started) {
        setVoiceError('Speech playback is unavailable in this browser.');
      }
    },
    [language, speechRate, voiceEnabled]
  );

  const stopPlayback = useCallback(() => {
    stopSpeaking();
    setSpeakingMessageId(null);
  }, []);

  return {
    recordingState,
    interimTranscript,
    voiceError,
    clearVoiceError: () => setVoiceError(null),
    speakingMessageId,
    capabilities,
    startListening,
    stopListening,
    speakMessage,
    stopPlayback,
  };
}
