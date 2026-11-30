import { Languages } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../utils/language';
import type { SupportedLanguage } from '../types';

interface LanguageSelectorProps {
  id?: string;
  compact?: boolean;
}

export function LanguageSelector({ id = 'global-language-select', compact = false }: LanguageSelectorProps) {
  const { language, setLanguage, remoteConfig } = useApp();

  const available = remoteConfig.availableLanguages.filter(
    (code): code is SupportedLanguage => code in LANGUAGE_OPTIONS
  );

  return (
    <div className="inline-flex items-center gap-2">
      <label htmlFor={id} className="visually-hidden">
        Select preferred language
      </label>
      <div className="relative flex items-center">
        <Languages
          className="pointer-events-none absolute left-3 h-4 w-4 text-purple-700"
          aria-hidden="true"
        />
        <select
          id={id}
          name="preferredLanguage"
          value={language}
          onChange={(e) => void setLanguage(e.target.value as SupportedLanguage)}
          className={`min-h-[40px] appearance-none rounded-xl border border-purple-200 bg-white pr-8 pl-9 font-medium text-slate-800 shadow-xs transition hover:border-purple-400 ${
            compact ? 'py-1.5 text-xs sm:text-sm' : 'py-2 text-sm'
          }`}
        >
          {available.map((code) => {
            const opt = LANGUAGE_OPTIONS[code];
            return (
              <option key={code} value={code}>
                {opt.label} — {opt.nativeLabel}
              </option>
            );
          })}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 text-xs text-slate-500"
        >
          ▾
        </span>
      </div>
    </div>
  );
}
