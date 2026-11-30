import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { getFirebaseDb } from './firebase';
import type {
  ChatMessage,
  Conversation,
  InferenceSourceLabel,
  SavedScheme,
  SupportedLanguage,
  UserPreferences,
  UserProfile,
} from '../types';

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

export const DEFAULT_USER_PREFERENCES: Omit<UserPreferences, 'userId'> = {
  language: 'en',
  voiceEnabled: true,
  speechRate: 1,
  inferencePreference: 'prefer_on_device',
  theme: 'lavender',
};

export async function ensureUserProfile(
  user: User,
  preferredLanguage: SupportedLanguage = 'en',
  explicitName?: string
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;

  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      name: explicitName || user.displayName || 'SakhiSetu User',
      email: user.email || '',
      preferredLanguage,
      role: 'user',
      createdAt: serverTimestamp(),
    });
  }

  const prefRef = doc(db, 'userPreferences', user.uid);
  const prefSnap = await getDoc(prefRef);
  if (!prefSnap.exists()) {
    await setDoc(prefRef, {
      userId: user.uid,
      ...DEFAULT_USER_PREFERENCES,
      language: preferredLanguage,
    });
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const db = getFirebaseDb();
  if (!db) return null;

  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data();

  return {
    uid: String(data.uid ?? uid),
    name: String(data.name ?? 'SakhiSetu User'),
    email: String(data.email ?? ''),
    preferredLanguage: (data.preferredLanguage as SupportedLanguage) ?? 'en',
    createdAt: toIsoString(data.createdAt),
    role: 'user',
  };
}

export async function updateUserProfile(
  uid: string,
  updates: { name: string; preferredLanguage: SupportedLanguage }
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error('Cloud Firestore is not configured.');

  await updateDoc(doc(db, 'users', uid), {
    name: updates.name.trim().slice(0, 80),
    preferredLanguage: updates.preferredLanguage,
  });
}

export async function getUserPreferences(uid: string): Promise<UserPreferences> {
  const db = getFirebaseDb();
  if (!db) {
    return { userId: uid, ...DEFAULT_USER_PREFERENCES };
  }

  const snap = await getDoc(doc(db, 'userPreferences', uid));
  if (!snap.exists()) {
    return { userId: uid, ...DEFAULT_USER_PREFERENCES };
  }

  const data = snap.data();
  return {
    userId: uid,
    language: (data.language as SupportedLanguage) ?? DEFAULT_USER_PREFERENCES.language,
    voiceEnabled:
      typeof data.voiceEnabled === 'boolean'
        ? data.voiceEnabled
        : DEFAULT_USER_PREFERENCES.voiceEnabled,
    speechRate:
      typeof data.speechRate === 'number'
        ? data.speechRate
        : DEFAULT_USER_PREFERENCES.speechRate,
    inferencePreference:
      (data.inferencePreference as UserPreferences['inferencePreference']) ??
      DEFAULT_USER_PREFERENCES.inferencePreference,
    theme: (data.theme as UserPreferences['theme']) ?? DEFAULT_USER_PREFERENCES.theme,
  };
}

export async function saveUserPreferences(
  uid: string,
  prefs: Omit<UserPreferences, 'userId'>
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error('Cloud Firestore is not configured.');

  await setDoc(doc(db, 'userPreferences', uid), {
    userId: uid,
    language: prefs.language,
    voiceEnabled: prefs.voiceEnabled,
    speechRate: prefs.speechRate,
    inferencePreference: prefs.inferencePreference,
    theme: prefs.theme,
  });
}

export async function createConversation(
  userId: string,
  title: string,
  language: SupportedLanguage
): Promise<Conversation> {
  const db = getFirebaseDb();
  if (!db) throw new Error('Cloud Firestore is not configured.');

  const convRef = doc(collection(db, 'conversations'));
  const cleanTitle = title.trim().slice(0, 120) || 'New Conversation';

  await setDoc(convRef, {
    conversationId: convRef.id,
    userId,
    title: cleanTitle,
    language,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const nowIso = new Date().toISOString();
  return {
    conversationId: convRef.id,
    userId,
    title: cleanTitle,
    language,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function listUserConversations(userId: string): Promise<Conversation[]> {
  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, 'conversations'),
    where('userId', '==', userId),
    orderBy('updatedAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      conversationId: String(data.conversationId ?? d.id),
      userId: String(data.userId),
      title: String(data.title ?? 'Conversation'),
      language: (data.language as SupportedLanguage) ?? 'en',
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    };
  });
}

export async function addConversationMessage(params: {
  conversationId: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  language: SupportedLanguage;
  inferenceSource?: InferenceSourceLabel;
}): Promise<ChatMessage> {
  const db = getFirebaseDb();
  if (!db) throw new Error('Cloud Firestore is not configured.');

  const msgRef = doc(collection(db, 'messages'));
  const payload: Record<string, unknown> = {
    messageId: msgRef.id,
    conversationId: params.conversationId,
    userId: params.userId,
    role: params.role,
    content: params.content.slice(0, 12000),
    language: params.language,
    timestamp: serverTimestamp(),
  };

  if (params.inferenceSource) {
    payload.inferenceSource = params.inferenceSource;
  }

  await setDoc(msgRef, payload);

  await updateDoc(doc(db, 'conversations', params.conversationId), {
    updatedAt: serverTimestamp(),
    language: params.language,
  });

  return {
    messageId: msgRef.id,
    conversationId: params.conversationId,
    userId: params.userId,
    role: params.role,
    content: params.content,
    language: params.language,
    inferenceSource: params.inferenceSource,
    timestamp: new Date().toISOString(),
  };
}

export async function listConversationMessages(
  userId: string,
  conversationId: string
): Promise<ChatMessage[]> {
  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, 'messages'),
    where('conversationId', '==', conversationId),
    where('userId', '==', userId),
    orderBy('timestamp', 'asc')
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      messageId: String(data.messageId ?? d.id),
      conversationId: String(data.conversationId),
      userId: String(data.userId),
      role: (data.role as 'user' | 'assistant') ?? 'user',
      content: String(data.content ?? ''),
      language: (data.language as SupportedLanguage) ?? 'en',
      inferenceSource: data.inferenceSource as InferenceSourceLabel | undefined,
      timestamp: toIsoString(data.timestamp),
    };
  });
}

export async function deleteConversation(
  userId: string,
  conversationId: string
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error('Cloud Firestore is not configured.');

  const msgQuery = query(
    collection(db, 'messages'),
    where('conversationId', '==', conversationId),
    where('userId', '==', userId)
  );
  const msgSnap = await getDocs(msgQuery);

  const batch = writeBatch(db);
  msgSnap.docs.forEach((msgDoc) => {
    batch.delete(msgDoc.ref);
  });
  batch.delete(doc(db, 'conversations', conversationId));
  await batch.commit();
}

export async function clearAllUserConversations(userId: string): Promise<void> {
  const convs = await listUserConversations(userId);
  for (const conv of convs) {
    await deleteConversation(userId, conv.conversationId);
  }
}

export async function saveSchemeForUser(
  userId: string,
  schemeId: string
): Promise<SavedScheme> {
  const db = getFirebaseDb();
  if (!db) throw new Error('Cloud Firestore is not configured.');

  const savedSchemeId = `${userId}_${schemeId}`;
  await setDoc(doc(db, 'savedSchemes', savedSchemeId), {
    savedSchemeId,
    userId,
    schemeId,
    savedAt: serverTimestamp(),
  });

  return {
    savedSchemeId,
    userId,
    schemeId,
    savedAt: new Date().toISOString(),
  };
}

export async function unsaveSchemeForUser(
  userId: string,
  schemeId: string
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error('Cloud Firestore is not configured.');

  const savedSchemeId = `${userId}_${schemeId}`;
  await deleteDoc(doc(db, 'savedSchemes', savedSchemeId));
}

export async function listSavedSchemes(userId: string): Promise<SavedScheme[]> {
  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, 'savedSchemes'),
    where('userId', '==', userId),
    orderBy('savedAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      savedSchemeId: String(data.savedSchemeId ?? d.id),
      userId: String(data.userId),
      schemeId: String(data.schemeId),
      savedAt: toIsoString(data.savedAt),
    };
  });
}
