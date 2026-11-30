import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  type AppCheck,
} from 'firebase/app-check';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

export interface AppCheckRuntimeStatus {
  initialized: boolean;
  debugMode: boolean;
  siteKeyConfigured: boolean;
  providerType: 'ReCaptchaEnterpriseProvider' | 'None';
  statusMessage: string;
}

const rawConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
};

function isPlaceholder(val: string): boolean {
  return (
    !val ||
    val.startsWith('your_') ||
    val.startsWith('your-') ||
    val.includes('your-project-id')
  );
}

export const isFirebaseConfigured = Boolean(
  !isPlaceholder(rawConfig.apiKey) &&
    !isPlaceholder(rawConfig.authDomain) &&
    !isPlaceholder(rawConfig.projectId) &&
    !isPlaceholder(rawConfig.appId)
);

export const firebaseConfigSummary = {
  projectId: isPlaceholder(rawConfig.projectId) ? 'Not configured' : rawConfig.projectId,
  authDomain: isPlaceholder(rawConfig.authDomain) ? 'Not configured' : rawConfig.authDomain,
  configured: isFirebaseConfigured,
};

let appInstance: FirebaseApp | null = null;
let appCheckInstance: AppCheck | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

let appCheckStatus: AppCheckRuntimeStatus = {
  initialized: false,
  debugMode: false,
  siteKeyConfigured: false,
  providerType: 'None',
  statusMessage: 'Firebase configuration is missing in .env.local.',
};

function initAppAndAppCheck(): void {
  if (!isFirebaseConfigured) {
    return;
  }

  // 1. Initialize Firebase App (single instance)
  appInstance = getApps().length > 0 ? getApp() : initializeApp(rawConfig);

  // 2. Initialize Firebase App Check IMMEDIATELY after initializeApp and BEFORE other services
  const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY ?? '';
  const debugFlag = import.meta.env.VITE_APPCHECK_DEBUG_TOKEN ?? '';
  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const debugEnabled =
    (import.meta.env.DEV || isLocalhost) &&
    Boolean(debugFlag && debugFlag !== 'false');

  if (debugEnabled && typeof self !== 'undefined') {
    const globalSelf = self as unknown as {
      FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string;
    };
    globalSelf.FIREBASE_APPCHECK_DEBUG_TOKEN =
      debugFlag === 'true' ? true : debugFlag;
  }

  const hasValidSiteKey = !isPlaceholder(recaptchaSiteKey);

  if (hasValidSiteKey) {
    try {
      appCheckInstance = initializeAppCheck(appInstance, {
        provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
      appCheckStatus = {
        initialized: true,
        debugMode: debugEnabled,
        siteKeyConfigured: true,
        providerType: 'ReCaptchaEnterpriseProvider',
        statusMessage: debugEnabled
          ? 'App Check initialized with Debug Token mode enabled for localhost development.'
          : 'App Check active with reCAPTCHA Enterprise.',
      };
    } catch (error) {
      appCheckStatus = {
        initialized: false,
        debugMode: debugEnabled,
        siteKeyConfigured: true,
        providerType: 'ReCaptchaEnterpriseProvider',
        statusMessage:
          error instanceof Error
            ? `App Check initialization error: ${error.message}`
            : 'App Check initialization failed.',
      };
    }
  } else {
    appCheckStatus = {
      initialized: false,
      debugMode: debugEnabled,
      siteKeyConfigured: false,
      providerType: 'None',
      statusMessage:
        'VITE_RECAPTCHA_ENTERPRISE_SITE_KEY is not configured yet. Add your reCAPTCHA Enterprise site key to activate App Check attestation.',
    };
  }

  // 3. Initialize Auth & Firestore after App Check
  authInstance = getAuth(appInstance);
  dbInstance = getFirestore(appInstance);
}

initAppAndAppCheck();

export function getFirebaseApp(): FirebaseApp | null {
  return appInstance;
}

export function getFirebaseAuth(): Auth | null {
  return authInstance;
}

export function getFirebaseDb(): Firestore | null {
  return dbInstance;
}

export function getAppCheckInstance(): AppCheck | null {
  return appCheckInstance;
}

export function getAppCheckStatus(): AppCheckRuntimeStatus {
  return appCheckStatus;
}
