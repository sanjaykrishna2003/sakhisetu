import type { SupportedLanguage } from '../types';
import { getLanguageOption } from '../utils/language';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export interface SpeechCapability {
  recognitionSupported: boolean;
  synthesisSupported: boolean;
  microphoneApiSupported: boolean;
  browserNote: string;
}

export function getSpeechCapabilities(): SpeechCapability {
  const hasWindow = typeof window !== 'undefined';
  const recognitionSupported =
    hasWindow &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const synthesisSupported =
    hasWindow && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  const microphoneApiSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  let browserNote = 'Voice input and spoken playback are available in this browser.';
  if (!recognitionSupported && !synthesisSupported) {
    browserNote =
      'This browser does not support Web Speech recognition or synthesis. You can type naturally in any supported language.';
  } else if (!recognitionSupported) {
    browserNote =
      'Voice recognition is not supported in this browser (recommended: Chrome Desktop). Please type your question below; spoken playback may still work.';
  }

  return {
    recognitionSupported,
    synthesisSupported,
    microphoneApiSupported,
    browserNote,
  };
}

export async function requestMicrophonePermission(): Promise<{
  granted: boolean;
  error?: string;
}> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    !navigator.mediaDevices.getUserMedia
  ) {
    return {
      granted: false,
      error: 'Microphone API is unavailable in this browser or requires HTTPS / localhost.',
    };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Immediately stop tracks so we only verify permission without holding the mic open
    stream.getTracks().forEach((track) => track.stop());
    return { granted: true };
  } catch (err) {
    const name = err instanceof DOMException ? err.name : '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return {
        granted: false,
        error:
          'Microphone permission was denied. Please allow microphone access in your browser address bar, or type your message.',
      };
    }
    if (name === 'NotFoundError') {
      return {
        granted: false,
        error: 'No microphone was detected on this device. Please use text input.',
      };
    }
    return {
      granted: false,
      error: 'Could not access the microphone. Please check browser audio settings or type instead.',
    };
  }
}

export interface StartRecognitionOptions {
  language: SupportedLanguage;
  onInterimResult: (transcript: string) => void;
  onFinalResult: (transcript: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}

export function createSpeechRecognitionSession(
  options: StartRecognitionOptions
): { stop: () => void; abort: () => void } | null {
  const Recognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : undefined;

  if (!Recognition) {
    options.onError(
      'Speech recognition is not supported in this browser. Please type your question in the box.'
    );
    return null;
  }

  const recognition = new Recognition();
  const langConfig = getLanguageOption(options.language);

  recognition.lang = langConfig.speechLocale;
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      const text = result[0]?.transcript ?? '';
      if (result.isFinal) {
        finalTranscript += `${text} `;
      } else {
        interim += text;
      }
    }

    if (interim.trim()) {
      options.onInterimResult(interim.trim());
    }
    if (finalTranscript.trim()) {
      options.onFinalResult(finalTranscript.trim());
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'no-speech') {
      options.onError('No speech detected. Please speak clearly or type your question.');
    } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      options.onError(
        'Microphone access is blocked. Please enable microphone permission or use text input.'
      );
    } else if (event.error === 'language-not-supported') {
      options.onError(
        `Browser voice recognition for ${langConfig.label} is not available on this device. Try English or type your question.`
      );
    } else if (event.error !== 'aborted') {
      options.onError(`Voice recognition error (${event.error}). You can type your message anytime.`);
    }
  };

  recognition.onend = () => {
    options.onEnd();
  };

  recognition.start();

  return {
    stop: () => recognition.stop(),
    abort: () => recognition.abort(),
  };
}

export function speakText(
  text: string,
  language: SupportedLanguage,
  rate = 1,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): boolean {
  if (
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    callbacks?.onError?.();
    return false;
  }

  window.speechSynthesis.cancel();

  const cleanText = text
    .replace(/[*_`#>-]/g, ' ')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanText) return false;

  const utterance = new SpeechSynthesisUtterance(cleanText);
  const langConfig = getLanguageOption(language);
  utterance.lang = langConfig.speechLocale;
  utterance.rate = Math.min(1.5, Math.max(0.7, rate));
  utterance.pitch = 1;

  const voices = window.speechSynthesis.getVoices();
  for (const prefix of langConfig.ttsLangPrefixes) {
    const match = voices.find((v) =>
      v.lang.toLowerCase().startsWith(prefix.toLowerCase())
    );
    if (match) {
      utterance.voice = match;
      utterance.lang = match.lang;
      break;
    }
  }

  utterance.onstart = () => callbacks?.onStart?.();
  utterance.onend = () => callbacks?.onEnd?.();
  utterance.onerror = () => callbacks?.onError?.();

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
