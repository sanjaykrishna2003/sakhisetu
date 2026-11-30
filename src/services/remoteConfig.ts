import {
  fetchAndActivate,
  getRemoteConfig,
  getValue,
  type RemoteConfig,
} from 'firebase/remote-config';
import { getFirebaseApp } from './firebase';
import type { RemoteConfigValues, SupportedLanguage } from '../types';

export const DEFAULT_REMOTE_CONFIG: RemoteConfigValues = {
  assistantName: 'SakhiSetu',
  defaultLanguage: 'en',
  voiceEnabled: true,
  systemPromptVersion: 'v1.0',
  maxResponseLength: 1024,
  availableLanguages: ['en', 'ta', 'hi', 'tanglish', 'hinglish'],
  cloudModelName: import.meta.env.VITE_AI_CLOUD_MODEL || 'gemini-3.5-flash-lite',
  allowCloudFallback: import.meta.env.VITE_ENABLE_CLOUD_FALLBACK !== 'false',
  featureFlags: {
    documentAssistant: true,
    eligibilityChecker: true,
    hybridOnDevice: true,
    voiceSynthesis: true,
  },
};

export interface RemoteConfigFetchResult {
  values: RemoteConfigValues;
  source: 'remote' | 'default';
  lastFetchedAt: string;
  error?: string;
}

let remoteConfigInstance: RemoteConfig | null = null;

function initRemoteConfig(): RemoteConfig | null {
  if (remoteConfigInstance) return remoteConfigInstance;
  const app = getFirebaseApp();
  if (!app) return null;

  const rc = getRemoteConfig(app);
  rc.settings.minimumFetchIntervalMillis = import.meta.env.DEV ? 60_000 : 3_600_000;
  rc.defaultConfig = {
    assistant_name: DEFAULT_REMOTE_CONFIG.assistantName,
    default_language: DEFAULT_REMOTE_CONFIG.defaultLanguage,
    voice_enabled: DEFAULT_REMOTE_CONFIG.voiceEnabled,
    system_prompt_version: DEFAULT_REMOTE_CONFIG.systemPromptVersion,
    max_response_length: DEFAULT_REMOTE_CONFIG.maxResponseLength,
    available_languages: JSON.stringify(DEFAULT_REMOTE_CONFIG.availableLanguages),
    cloud_model_name: DEFAULT_REMOTE_CONFIG.cloudModelName,
    allow_cloud_fallback: DEFAULT_REMOTE_CONFIG.allowCloudFallback,
    feature_flags: JSON.stringify(DEFAULT_REMOTE_CONFIG.featureFlags),
  };
  remoteConfigInstance = rc;
  return rc;
}

function parseJsonSafe<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function fetchRemoteConfigValues(): Promise<RemoteConfigFetchResult> {
  const rc = initRemoteConfig();
  if (!rc) {
    return {
      values: DEFAULT_REMOTE_CONFIG,
      source: 'default',
      lastFetchedAt: new Date().toISOString(),
      error: 'Firebase is not configured; using in-app Remote Config defaults.',
    };
  }

  try {
    const activated = await fetchAndActivate(rc);
    const availableLangs = parseJsonSafe<SupportedLanguage[]>(
      getValue(rc, 'available_languages').asString(),
      DEFAULT_REMOTE_CONFIG.availableLanguages
    );
    const flags = parseJsonSafe<RemoteConfigValues['featureFlags']>(
      getValue(rc, 'feature_flags').asString(),
      DEFAULT_REMOTE_CONFIG.featureFlags
    );

    const defaultLangRaw = getValue(rc, 'default_language').asString() as SupportedLanguage;
    const validDefaultLang = availableLangs.includes(defaultLangRaw)
      ? defaultLangRaw
      : DEFAULT_REMOTE_CONFIG.defaultLanguage;

    const maxLen = getValue(rc, 'max_response_length').asNumber();

    return {
      values: {
        assistantName:
          getValue(rc, 'assistant_name').asString() || DEFAULT_REMOTE_CONFIG.assistantName,
        defaultLanguage: validDefaultLang,
        voiceEnabled: getValue(rc, 'voice_enabled').asBoolean(),
        systemPromptVersion:
          getValue(rc, 'system_prompt_version').asString() ||
          DEFAULT_REMOTE_CONFIG.systemPromptVersion,
        maxResponseLength: maxLen > 128 ? maxLen : DEFAULT_REMOTE_CONFIG.maxResponseLength,
        availableLanguages:
          availableLangs.length > 0 ? availableLangs : DEFAULT_REMOTE_CONFIG.availableLanguages,
        cloudModelName:
          getValue(rc, 'cloud_model_name').asString() || DEFAULT_REMOTE_CONFIG.cloudModelName,
        allowCloudFallback: getValue(rc, 'allow_cloud_fallback').asBoolean(),
        featureFlags: {
          ...DEFAULT_REMOTE_CONFIG.featureFlags,
          ...flags,
        },
      },
      source: activated ? 'remote' : 'default',
      lastFetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      values: DEFAULT_REMOTE_CONFIG,
      source: 'default',
      lastFetchedAt: new Date().toISOString(),
      error:
        error instanceof Error
          ? error.message
          : 'Could not fetch Remote Config; using default values.',
    };
  }
}
