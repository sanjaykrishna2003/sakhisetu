import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';
import {
  DEFAULT_USER_PREFERENCES,
  getUserPreferences,
  listSavedSchemes,
  listUserConversations,
  saveSchemeForUser,
  saveUserPreferences,
  unsaveSchemeForUser,
} from '../services/firestore';
import {
  DEFAULT_REMOTE_CONFIG,
  fetchRemoteConfigValues,
} from '../services/remoteConfig';
import { checkOnDeviceCapability } from '../services/firebaseAI';
import { getAppCheckStatus, type AppCheckRuntimeStatus } from '../services/firebase';
import type {
  Conversation,
  InferencePreference,
  OnDeviceCapabilityStatus,
  RemoteConfigValues,
  SavedScheme,
  SupportedLanguage,
  UserPreferences,
} from '../types';

interface AppContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
  preferences: Omit<UserPreferences, 'userId'>;
  updatePreferences: (patch: Partial<Omit<UserPreferences, 'userId'>>) => Promise<void>;
  remoteConfig: RemoteConfigValues;
  remoteConfigSource: 'remote' | 'default';
  remoteConfigFetchedAt: string;
  remoteConfigError?: string;
  refreshRemoteConfig: () => Promise<void>;
  savedSchemes: SavedScheme[];
  isSchemeSaved: (schemeId: string) => boolean;
  toggleSaveScheme: (schemeId: string) => Promise<boolean>;
  conversations: Conversation[];
  refreshConversations: () => Promise<void>;
  recentOpportunityIds: string[];
  markOpportunityExplored: (opportunityId: string) => void;
  onDeviceCapability: OnDeviceCapabilityStatus | null;
  refreshOnDeviceCapability: () => Promise<void>;
  appCheckStatus: AppCheckRuntimeStatus;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  const [preferences, setPreferences] = useState<Omit<UserPreferences, 'userId'>>(
    DEFAULT_USER_PREFERENCES
  );
  const [remoteConfig, setRemoteConfig] = useState<RemoteConfigValues>(
    DEFAULT_REMOTE_CONFIG
  );
  const [remoteConfigSource, setRemoteConfigSource] = useState<'remote' | 'default'>(
    'default'
  );
  const [remoteConfigFetchedAt, setRemoteConfigFetchedAt] = useState<string>(
    new Date().toISOString()
  );
  const [remoteConfigError, setRemoteConfigError] = useState<string | undefined>(
    undefined
  );

  const [savedSchemes, setSavedSchemes] = useState<SavedScheme[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [recentOpportunityIds, setRecentOpportunityIds] = useState<string[]>([]);
  const [onDeviceCapability, setOnDeviceCapability] =
    useState<OnDeviceCapabilityStatus | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const refreshRemoteConfig = useCallback(async () => {
    const res = await fetchRemoteConfigValues();
    setRemoteConfig(res.values);
    setRemoteConfigSource(res.source);
    setRemoteConfigFetchedAt(res.lastFetchedAt);
    setRemoteConfigError(res.error);
  }, []);

  const refreshOnDeviceCapability = useCallback(async () => {
    const cap = await checkOnDeviceCapability();
    setOnDeviceCapability(cap);
  }, []);

  const refreshConversations = useCallback(async () => {
    if (!user) {
      setConversations([]);
      return;
    }
    try {
      const list = await listUserConversations(user.uid);
      setConversations(list);
    } catch {
      setConversations([]);
    }
  }, [user]);

  useEffect(() => {
    void refreshRemoteConfig();
    void refreshOnDeviceCapability();
  }, [refreshRemoteConfig, refreshOnDeviceCapability]);

  useEffect(() => {
    if (!user) {
      setSavedSchemes([]);
      setConversations([]);
      setPreferences((prev) => ({
        ...prev,
        language: remoteConfig.defaultLanguage || prev.language,
      }));
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const [prefs, saved, convs] = await Promise.all([
          getUserPreferences(user.uid),
          listSavedSchemes(user.uid),
          listUserConversations(user.uid),
        ]);
        if (cancelled) return;
        setPreferences({
          language: prefs.language,
          voiceEnabled: prefs.voiceEnabled,
          speechRate: prefs.speechRate,
          inferencePreference: prefs.inferencePreference,
          theme: prefs.theme,
        });
        setSavedSchemes(saved);
        setConversations(convs);
      } catch {
        // Keep defaults if Firestore permissions/config are still being finalized
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, remoteConfig.defaultLanguage]);

  const updatePreferences = useCallback(
    async (patch: Partial<Omit<UserPreferences, 'userId'>>) => {
      const next = { ...preferences, ...patch };
      setPreferences(next);
      if (user) {
        await saveUserPreferences(user.uid, next);
      }
    },
    [preferences, user]
  );

  const setLanguage = useCallback(
    async (lang: SupportedLanguage) => {
      await updatePreferences({ language: lang });
    },
    [updatePreferences]
  );

  const isSchemeSaved = useCallback(
    (schemeId: string) => savedSchemes.some((s) => s.schemeId === schemeId),
    [savedSchemes]
  );

  const toggleSaveScheme = useCallback(
    async (schemeId: string): Promise<boolean> => {
      if (!user) {
        return false;
      }
      const existing = savedSchemes.some((s) => s.schemeId === schemeId);
      if (existing) {
        await unsaveSchemeForUser(user.uid, schemeId);
        setSavedSchemes((prev) => prev.filter((s) => s.schemeId !== schemeId));
        return false;
      }
      const saved = await saveSchemeForUser(user.uid, schemeId);
      setSavedSchemes((prev) => [saved, ...prev]);
      return true;
    },
    [savedSchemes, user]
  );

  const markOpportunityExplored = useCallback((opportunityId: string) => {
    setRecentOpportunityIds((prev) => {
      const filtered = prev.filter((id) => id !== opportunityId);
      return [opportunityId, ...filtered].slice(0, 6);
    });
  }, []);

  const appCheckStatus = useMemo(() => getAppCheckStatus(), []);

  const value = useMemo<AppContextValue>(
    () => ({
      language: preferences.language,
      setLanguage,
      preferences,
      updatePreferences,
      remoteConfig,
      remoteConfigSource,
      remoteConfigFetchedAt,
      remoteConfigError,
      refreshRemoteConfig,
      savedSchemes,
      isSchemeSaved,
      toggleSaveScheme,
      conversations,
      refreshConversations,
      recentOpportunityIds,
      markOpportunityExplored,
      onDeviceCapability,
      refreshOnDeviceCapability,
      appCheckStatus,
      searchQuery,
      setSearchQuery,
    }),
    [
      preferences,
      setLanguage,
      updatePreferences,
      remoteConfig,
      remoteConfigSource,
      remoteConfigFetchedAt,
      remoteConfigError,
      refreshRemoteConfig,
      savedSchemes,
      isSchemeSaved,
      toggleSaveScheme,
      conversations,
      refreshConversations,
      recentOpportunityIds,
      markOpportunityExplored,
      onDeviceCapability,
      refreshOnDeviceCapability,
      appCheckStatus,
      searchQuery,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside an AppProvider');
  }
  return ctx;
}

export type { InferencePreference };
