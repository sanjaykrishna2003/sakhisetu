import type { SupportedLanguage } from '../types';

export interface LanguageOption {
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
  speechLocale: string;
  ttsLangPrefixes: string[];
  description: string;
  samplePrompt: string;
  aiStyleInstruction: string;
}

export const LANGUAGE_OPTIONS: Record<SupportedLanguage, LanguageOption> = {
  en: {
    code: 'en',
    label: 'English',
    nativeLabel: 'English (India)',
    speechLocale: 'en-IN',
    ttsLangPrefixes: ['en-IN', 'en-GB', 'en'],
    description: 'Clear, simple Indian English',
    samplePrompt: 'Which government schemes help women start a tailoring business?',
    aiStyleInstruction:
      'Respond in clear, warm, simple English suitable for everyday readers in India. Avoid bureaucratic jargon.',
  },
  ta: {
    code: 'ta',
    label: 'Tamil',
    nativeLabel: 'தமிழ்',
    speechLocale: 'ta-IN',
    ttsLangPrefixes: ['ta-IN', 'ta'],
    description: 'Natural, respectful Tamil',
    samplePrompt: 'பெண்கள் சிறு தொழில் தொடங்க அரசு திட்டங்கள் உள்ளதா?',
    aiStyleInstruction:
      'Respond naturally in simple, respectful Tamil (தமிழ்) that is easy for any woman to understand. Keep official scheme names clear.',
  },
  hi: {
    code: 'hi',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    speechLocale: 'hi-IN',
    ttsLangPrefixes: ['hi-IN', 'hi'],
    description: 'Natural, simple Hindi',
    samplePrompt: 'महिलाओं के छोटे व्यवसाय शुरू करने के लिए कौन सी सरकारी योजनाएं हैं?',
    aiStyleInstruction:
      'Respond naturally in simple, warm, respectful Hindi (हिन्दी). Keep official scheme names and portal links clear.',
  },
  tanglish: {
    code: 'tanglish',
    label: 'Tanglish',
    nativeLabel: 'Tanglish (Tamil + English)',
    speechLocale: 'ta-IN',
    ttsLangPrefixes: ['en-IN', 'ta-IN', 'en'],
    description: 'Conversational Tamil + English mix',
    samplePrompt:
      'Enakku government scheme edhavadhu available ah irukka? Naan small business start panna poren.',
    aiStyleInstruction:
      'Respond naturally in conversational Tanglish (Tamil words written in Latin/Roman script mixed gently with simple English, just like everyday spoken Tanglish). Do NOT force formal literary Tamil. Keep it warm, supportive, and easy to read.',
  },
  hinglish: {
    code: 'hinglish',
    label: 'Hinglish',
    nativeLabel: 'Hinglish (Hindi + English)',
    speechLocale: 'hi-IN',
    ttsLangPrefixes: ['en-IN', 'hi-IN', 'en'],
    description: 'Conversational Hindi + English mix',
    samplePrompt:
      'Mujhe apna small business shuru karne ke liye koi government loan ya scheme mil sakti hai kya?',
    aiStyleInstruction:
      'Respond naturally in conversational Hinglish (everyday Hindi written in Roman script mixed with simple English). Keep it warm, respectful, and easy to understand.',
  },
};

export function getLanguageOption(code: SupportedLanguage): LanguageOption {
  return LANGUAGE_OPTIONS[code] ?? LANGUAGE_OPTIONS.en;
}
