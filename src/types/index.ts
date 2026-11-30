export type SupportedLanguage = 'en' | 'ta' | 'hi' | 'tanglish' | 'hinglish';

export type InferencePreference = 'prefer_on_device' | 'only_on_device' | 'only_in_cloud';

export type InferenceSourceLabel = 'ON_DEVICE' | 'IN_CLOUD' | 'UNKNOWN';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  preferredLanguage: SupportedLanguage;
  createdAt: string;
  role: 'user';
}

export interface UserPreferences {
  userId: string;
  language: SupportedLanguage;
  voiceEnabled: boolean;
  speechRate: number;
  inferencePreference: InferencePreference;
  theme: 'light' | 'lavender';
}

export interface Conversation {
  conversationId: string;
  userId: string;
  title: string;
  language: SupportedLanguage;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  messageId: string;
  conversationId: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  language: SupportedLanguage;
  inferenceSource?: InferenceSourceLabel;
  timestamp: string;
}

export interface SavedScheme {
  savedSchemeId: string;
  userId: string;
  schemeId: string;
  savedAt: string;
}

export type SchemeCategory =
  | 'Women Entrepreneurs'
  | 'Education'
  | 'Employment'
  | 'Financial Assistance'
  | 'Skill Development'
  | 'Self-Help Groups'
  | 'Rural Development';

export interface GovernmentScheme {
  id: string;
  name: string;
  shortName: string;
  ministry: string;
  category: SchemeCategory;
  tags: SchemeCategory[];
  description: string;
  targetBeneficiaries: string;
  eligibility: string[];
  benefits: string[];
  requiredDocuments: string[];
  applicationProcess: string[];
  officialUrl: string;
  lastVerified: string;
}

export type OpportunityCategory =
  | 'Skill Development'
  | 'Entrepreneurship'
  | 'Scholarships'
  | 'Training'
  | 'Employment';

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  mode: 'Online' | 'Offline' | 'Hybrid';
  summary: string;
  eligibilitySummary: string;
  officialUrl: string;
  isCuratedOfficial: boolean;
  lastVerified: string;
}

export interface RemoteConfigValues {
  assistantName: string;
  defaultLanguage: SupportedLanguage;
  voiceEnabled: boolean;
  systemPromptVersion: string;
  maxResponseLength: number;
  availableLanguages: SupportedLanguage[];
  cloudModelName: string;
  allowCloudFallback: boolean;
  featureFlags: {
    documentAssistant: boolean;
    eligibilityChecker: boolean;
    hybridOnDevice: boolean;
    voiceSynthesis: boolean;
  };
}

export interface OnDeviceCapabilityStatus {
  browserSupported: boolean;
  chromePromptApiAvailable: 'readily' | 'after-download' | 'no' | 'unsupported';
  isChromeDesktop: boolean;
  userAgentSummary: string;
  reason: string;
}
