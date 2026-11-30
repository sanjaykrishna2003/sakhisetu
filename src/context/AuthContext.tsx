import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from 'firebase/auth';
import {
  loginWithEmail,
  loginWithGoogle,
  logoutUser,
  registerWithEmail,
  subscribeToAuthState,
} from '../services/auth';
import { ensureUserProfile, getUserProfile } from '../services/firestore';
import type { SupportedLanguage, UserProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
  isDemoMode: boolean;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    preferredLanguage: SupportedLanguage
  ) => Promise<void>;
  loginGoogle: (preferredLanguage?: SupportedLanguage) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_STORAGE_KEY = 'sakhisetu_demo_mode';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DEMO_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const loadProfile = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setProfile(null);
      return;
    }
    try {
      await ensureUserProfile(firebaseUser);
      const loaded = await getUserProfile(firebaseUser.uid);
      setProfile(loaded);
    } catch {
      setProfile({
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || 'SakhiSetu User',
        email: firebaseUser.email || '',
        preferredLanguage: 'en',
        createdAt: new Date().toISOString(),
        role: 'user',
      });
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setIsDemoMode(false);
        try {
          sessionStorage.removeItem(DEMO_STORAGE_KEY);
        } catch {
          // ignore storage errors
        }
        await loadProfile(firebaseUser);
      } else {
        setProfile(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [loadProfile]);

  const enterDemoMode = useCallback(() => {
    setIsDemoMode(true);
    try {
      sessionStorage.setItem(DEMO_STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
  }, []);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
    try {
      sessionStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const loggedInUser = await loginWithEmail(email, password);
    await loadProfile(loggedInUser);
  }, [loadProfile]);

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      preferredLanguage: SupportedLanguage
    ) => {
      const created = await registerWithEmail(name, email, password, preferredLanguage);
      await loadProfile(created);
    },
    [loadProfile]
  );

  const loginGoogle = useCallback(
    async (preferredLanguage: SupportedLanguage = 'en') => {
      const loggedIn = await loginWithGoogle(preferredLanguage);
      await loadProfile(loggedIn);
    },
    [loadProfile]
  );

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setProfile(null);
    exitDemoMode();
  }, [exitDemoMode]);

  const refreshProfile = useCallback(async () => {
    await loadProfile(user);
  }, [loadProfile, user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      authLoading,
      isDemoMode,
      enterDemoMode,
      exitDemoMode,
      login,
      register,
      loginGoogle,
      logout,
      refreshProfile,
    }),
    [
      user,
      profile,
      authLoading,
      isDemoMode,
      enterDemoMode,
      exitDemoMode,
      login,
      register,
      loginGoogle,
      logout,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
