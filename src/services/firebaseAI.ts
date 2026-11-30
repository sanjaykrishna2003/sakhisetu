import {
  AIError,
  AIErrorCode,
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
  InferenceSource,
  type EnhancedGenerateContentResponse,
  type GenerativeModel,
  type HybridParams,
  type Part,
} from 'firebase/ai';
import { getFirebaseApp, isFirebaseConfigured } from './firebase';
import { getRelevantSchemesContext } from './schemeService';
import { getLanguageOption } from '../utils/language';
import type {
  ChatMessage,
  GovernmentScheme,
  InferencePreference,
  InferenceSourceLabel,
  OnDeviceCapabilityStatus,
  RemoteConfigValues,
  SupportedLanguage,
} from '../types';

interface BrowserLanguageModelApi {
  availability?: (
    options?: unknown
  ) => Promise<'unavailable' | 'downloadable' | 'downloading' | 'available'>;
}

export interface AIGenerationResult {
  text: string;
  inferenceSource: InferenceSourceLabel;
  modelDescription: string;
  referencedSchemes: GovernmentScheme[];
}

function mapPreferenceToInferenceMode(
  preference: InferencePreference,
  remoteConfig: RemoteConfigValues
): InferenceMode {
  if (!remoteConfig.featureFlags.hybridOnDevice) {
    return InferenceMode.ONLY_IN_CLOUD;
  }
  if (preference === 'only_on_device') {
    return InferenceMode.ONLY_ON_DEVICE;
  }
  if (preference === 'only_in_cloud' || !remoteConfig.allowCloudFallback) {
    return preference === 'only_in_cloud'
      ? InferenceMode.ONLY_IN_CLOUD
      : InferenceMode.ONLY_ON_DEVICE;
  }
  return InferenceMode.PREFER_ON_DEVICE;
}

function mapInferenceSource(
  source: InferenceSource | undefined,
  modeUsed: InferenceMode
): InferenceSourceLabel {
  if (source === InferenceSource.ON_DEVICE) return 'ON_DEVICE';
  if (source === InferenceSource.IN_CLOUD) return 'IN_CLOUD';
  if (modeUsed === InferenceMode.ONLY_IN_CLOUD) return 'IN_CLOUD';
  if (modeUsed === InferenceMode.ONLY_ON_DEVICE) return 'ON_DEVICE';
  return 'UNKNOWN';
}

function getModelDescription(
  source: InferenceSourceLabel,
  remoteConfig: RemoteConfigValues
): string {
  if (source === 'ON_DEVICE') return 'Gemini Nano (On-Device)';
  if (source === 'IN_CLOUD') {
    return `${remoteConfig.cloudModelName || 'gemini-3.5-flash-lite'} (Cloud)`;
  }
  return 'Firebase AI Logic';
}

export async function checkOnDeviceCapability(): Promise<OnDeviceCapabilityStatus> {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') {
    return {
      browserSupported: false,
      chromePromptApiAvailable: 'unsupported',
      isChromeDesktop: false,
      userAgentSummary: 'Non-browser environment',
      reason: 'On-device Gemini Nano requires Chrome Desktop.',
    };
  }

  const ua = navigator.userAgent;
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const isChrome = /Chrome\/\d+/.test(ua) && !/Edg\/|OPR\//.test(ua);
  const isChromeDesktop = isChrome && !isMobile;

  const langModelApi = (globalThis as unknown as { LanguageModel?: BrowserLanguageModelApi })
    .LanguageModel;

  if (!langModelApi || typeof langModelApi.availability !== 'function') {
    return {
      browserSupported: false,
      chromePromptApiAvailable: 'unsupported',
      isChromeDesktop,
      userAgentSummary: isChromeDesktop
        ? 'Chrome Desktop (Prompt API disabled)'
        : 'Non-Chrome or Mobile Browser',
      reason: isChromeDesktop
        ? 'Chrome Prompt API (LanguageModel) is not enabled in this browser. Enable chrome://flags/#prompt-api-for-gemini-nano or use Cloud Fallback.'
        : 'On-device Gemini Nano via Chrome Prompt API is supported on Chrome Desktop (v139+). Hybrid mode will automatically use Cloud Fallback if enabled.',
    };
  }

  try {
    const availability = await langModelApi.availability();
    if (availability === 'available') {
      return {
        browserSupported: true,
        chromePromptApiAvailable: 'readily',
        isChromeDesktop,
        userAgentSummary: 'Chrome Desktop (Gemini Nano Ready)',
        reason: 'On-device Gemini Nano is downloaded and ready for private local inference.',
      };
    }
    if (availability === 'downloadable' || availability === 'downloading') {
      return {
        browserSupported: true,
        chromePromptApiAvailable: 'after-download',
        isChromeDesktop,
        userAgentSummary: 'Chrome Desktop (Gemini Nano Downloadable)',
        reason:
          'Gemini Nano is supported on this device and can be downloaded via "Initialize On-Device Model" in Settings or Assistant.',
      };
    }
    return {
      browserSupported: false,
      chromePromptApiAvailable: 'no',
      isChromeDesktop,
      userAgentSummary: 'Chrome Desktop (Hardware/Model Unavailable)',
      reason:
        'Chrome reports that the on-device Gemini Nano model is unavailable on this hardware. Cloud fallback will be used when permitted.',
    };
  } catch {
    return {
      browserSupported: false,
      chromePromptApiAvailable: 'unsupported',
      isChromeDesktop,
      userAgentSummary: 'Browser Prompt API check failed',
      reason:
        'Could not query Chrome on-device model availability. Cloud fallback will be used when permitted.',
    };
  }
}

function createSakhiHybridModel(
  mode: InferenceMode,
  systemInstruction: string,
  remoteConfig: RemoteConfigValues,
  language: SupportedLanguage = 'en'
): GenerativeModel {
  const app = getFirebaseApp();
  if (!app || !isFirebaseConfigured) {
    throw new Error(
      'Firebase is not configured yet. Please add your Firebase project credentials in .env.local and enable Firebase AI Logic.'
    );
  }

  const ai = getAI(app, { backend: new GoogleAIBackend() });

  const cloudModel = remoteConfig.cloudModelName || 'gemini-3.5-flash-lite';
  const maxTokens = Math.min(
    2048,
    Math.max(256, Number(remoteConfig.maxResponseLength) || 1024)
  );

  // Keep on-device system context concise to stay well within Gemini Nano context limits.
  const compactOnDevicePrompt = `You are ${remoteConfig.assistantName}, a warm, supportive assistant for women in India. ${getLanguageOption(language).aiStyleInstruction} Never invent schemes, guarantee eligibility, or ask for OTPs/bank details.`;

  const hybridParams: HybridParams = {
    mode,
    ...(mode !== InferenceMode.ONLY_IN_CLOUD
      ? {
          onDeviceParams: {
            createOptions: {
              initialPrompts: [
                {
                  role: 'system',
                  content: [{ type: 'text', value: compactOnDevicePrompt }],
                },
              ],
            },
          },
        }
      : {}),
    inCloudParams: {
      model: cloudModel,
      systemInstruction,
      generationConfig: {
        temperature: 0.5,
        topP: 0.9,
        maxOutputTokens: maxTokens,
      },
    },
  };

  return getGenerativeModel(ai, hybridParams);
}

export async function initializeOnDeviceGeminiNano(
  remoteConfig: RemoteConfigValues,
  onProgress?: (progress: number) => void
): Promise<void> {
  const model = createSakhiHybridModel(
    InferenceMode.ONLY_ON_DEVICE,
    'You are SakhiSetu, a helpful assistant for women in India.',
    remoteConfig
  );
  await model.initializeDeviceModel(onProgress);
}

export function buildSakhiSystemPrompt(
  language: SupportedLanguage,
  remoteConfig: RemoteConfigValues,
  relevantSchemes: GovernmentScheme[]
): string {
  const lang = getLanguageOption(language);

  const verifiedSchemesSummary = relevantSchemes
    .map(
      (s) =>
        `- ${s.name} (${s.ministry}): ${s.description} | Eligibility: ${s.eligibility.join(' ')} | Documents: ${s.requiredDocuments.join(', ')} | Official Portal: ${s.officialUrl}`
    )
    .join('\n');

  return [
    `You are ${remoteConfig.assistantName} (Prompt ${remoteConfig.systemPromptVersion}), a warm, respectful, supportive, and trustworthy AI guide helping women in India discover welfare schemes, opportunities, and support services.`,
    `Language instruction: ${lang.aiStyleInstruction}`,
    'Core safety and accuracy rules (STRICT):',
    '1. NEVER invent government scheme names, loan amounts, interest rates, or official URLs. Rely ONLY on verified facts provided below or clearly state when details must be confirmed on an official government portal.',
    '2. NEVER guarantee that a user qualifies for a scheme or claim an application is approved.',
    '3. NEVER ask for passwords, OTPs, Aadhaar numbers, or bank account credentials.',
    '4. Avoid bureaucratic jargon. Use clear headings or short bullet points covering: (a) Potentially relevant options, (b) Typical eligibility checks, (c) Documents to keep ready, and (d) Official portal to verify.',
    '5. Clearly distinguish helpful AI guidance from official eligibility verification.',
    '',
    'Verified Reference Schemes from SakhiSetu Curated Dataset:',
    verifiedSchemesSummary ||
      'No specific matched schemes; guide the user to check https://www.india.gov.in/ or https://www.myscheme.gov.in/.',
  ].join('\n');
}

function getAIErrorCode(error: unknown): string | undefined {
  if (error instanceof AIError) return error.code;
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return String((error as { code: unknown }).code);
  }
  return undefined;
}

function sanitizeDiagnosticText(input: string): string {
  return input
    .replace(/key=[A-Za-z0-9_-]+/gi, 'key=[REDACTED]')
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED_API_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]');
}

function logAIDiagnostic(context: string, error: unknown, mode: InferenceMode): void {
  const code = getAIErrorCode(error) ?? 'unknown';
  const rawMessage = error instanceof Error ? error.message : String(error);
  const status =
    error instanceof AIError && error.customErrorData?.status
      ? error.customErrorData.status
      : undefined;

  console.error(`[SakhiSetu AI] ${context}`, {
    code,
    mode,
    status,
    message: sanitizeDiagnosticText(rawMessage),
  });
}

function formatAIError(error: unknown, mode: InferenceMode): Error {
  logAIDiagnostic('Request failed', error, mode);

  const code = getAIErrorCode(error);
  const msg = error instanceof Error ? error.message : String(error);
  const lower = msg.toLowerCase();

  if (
    mode === InferenceMode.ONLY_ON_DEVICE &&
    (code === AIErrorCode.API_NOT_ENABLED ||
      code === AIErrorCode.UNSUPPORTED ||
      lower.includes('unavailable') ||
      lower.includes('device') ||
      lower.includes('prompt api') ||
      lower.includes('not supported'))
  ) {
    return new Error(
      'On-device Gemini Nano is not available in this browser (requires Chrome Desktop v139+ with Gemini Nano enabled). Switch AI mode to "Hybrid (Prefer On-Device + Cloud Fallback)" to continue.'
    );
  }

  if (code === AIErrorCode.PARSE_FAILED || lower.includes('parse-failed') || lower.includes('failed to parse stream')) {
    return new Error(
      'The AI response was interrupted while receiving data. Please try sending your question again.'
    );
  }

  if (
    code === AIErrorCode.API_NOT_ENABLED ||
    lower.includes('app check') ||
    lower.includes('appcheck') ||
    lower.includes('403') ||
    lower.includes('permission_denied')
  ) {
    return new Error(
      'SakhiSetu could not authorize the AI request. Please verify Firebase AI Logic is enabled and App Check is configured in Settings.'
    );
  }

  if (
    code === AIErrorCode.NO_API_KEY ||
    code === AIErrorCode.NO_APP_ID ||
    code === AIErrorCode.NO_PROJECT_ID ||
    lower.includes('api-key') ||
    lower.includes('api key') ||
    lower.includes('not configured')
  ) {
    return new Error(
      'Firebase configuration is incomplete. Please verify your project settings and try again.'
    );
  }

  if (code === AIErrorCode.FETCH_ERROR || lower.includes('network') || lower.includes('failed to fetch')) {
    return new Error(
      'Unable to reach the AI service right now. Please check your internet connection and try again.'
    );
  }

  return new Error(
    'Sorry, SakhiSetu could not generate a response right now. Please try again in a moment.'
  );
}

function safeExtractResponseText(response: EnhancedGenerateContentResponse): string {
  const firstCandidate = response.candidates?.[0];
  if (response.promptFeedback?.blockReason) {
    throw new AIError(
      AIErrorCode.RESPONSE_ERROR,
      `Prompt blocked (${response.promptFeedback.blockReason}).`
    );
  }

  if (!firstCandidate?.content?.parts?.length) {
    return '';
  }

  try {
    return response.text() ?? '';
  } catch (err) {
    // Only rethrow if the candidate was blocked for safety; empty chunks return ''
    if (firstCandidate.finishReason && firstCandidate.finishReason !== 'STOP' && firstCandidate.finishReason !== 'MAX_TOKENS') {
      throw err;
    }
    return '';
  }
}

function shouldFallbackFromStreamError(error: unknown): boolean {
  const code = getAIErrorCode(error);
  if (
    code === AIErrorCode.PARSE_FAILED ||
    code === AIErrorCode.RESPONSE_ERROR ||
    code === AIErrorCode.FETCH_ERROR ||
    code === AIErrorCode.ERROR
  ) {
    return true;
  }

  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    msg.includes('parse-failed') ||
    msg.includes('failed to parse stream') ||
    msg.includes('stream') ||
    msg.includes('abort') ||
    msg.includes('body')
  );
}

async function generateNonStreamingResult(
  model: GenerativeModel,
  prompt: string | Array<string | Part>,
  mode: InferenceMode,
  remoteConfig: RemoteConfigValues,
  referencedSchemes: GovernmentScheme[]
): Promise<AIGenerationResult> {
  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = safeExtractResponseText(response).trim();

  if (!text) {
    throw new AIError(
      AIErrorCode.RESPONSE_ERROR,
      'Empty response received from Firebase AI Logic.'
    );
  }

  const inferenceSource = mapInferenceSource(response.inferenceSource, mode);
  return {
    text,
    inferenceSource,
    modelDescription: getModelDescription(inferenceSource, remoteConfig),
    referencedSchemes,
  };
}

export async function generateAssistantResponse(params: {
  userMessage: string;
  language: SupportedLanguage;
  history: ChatMessage[];
  inferencePreference: InferencePreference;
  remoteConfig: RemoteConfigValues;
  onStreamChunk?: (partialText: string) => void;
}): Promise<AIGenerationResult> {
  const relevantSchemes = getRelevantSchemesContext(params.userMessage, 4);
  const systemPrompt = buildSakhiSystemPrompt(
    params.language,
    params.remoteConfig,
    relevantSchemes
  );
  const mode = mapPreferenceToInferenceMode(
    params.inferencePreference,
    params.remoteConfig
  );

  const model = createSakhiHybridModel(
    mode,
    systemPrompt,
    params.remoteConfig,
    params.language
  );

  const recentTurns = params.history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');

  const fullPrompt = recentTurns
    ? `Recent conversation context:\n${recentTurns}\n\nCurrent user message (${getLanguageOption(params.language).label}):\n${params.userMessage}`
    : `User message (${getLanguageOption(params.language).label}):\n${params.userMessage}`;

  if (params.onStreamChunk) {
    try {
      const streamResult = await model.generateContentStream(fullPrompt);
      // Capture response rejection without leaving an unawaited rejected promise if stream iteration throws first
      let responseRejection: unknown = null;
      const safeResponsePromise = streamResult.response.catch((err: unknown) => {
        responseRejection = err;
        return undefined;
      });

      let accumulated = '';
      for await (const chunk of streamResult.stream) {
        const piece = safeExtractResponseText(chunk);
        if (piece) {
          accumulated += piece;
          params.onStreamChunk(accumulated);
        }
      }

      const finalResponse = await safeResponsePromise;
      if (responseRejection) {
        throw responseRejection;
      }

      const finalText = (
        accumulated || (finalResponse ? safeExtractResponseText(finalResponse) : '')
      ).trim();

      if (!finalText) {
        throw new AIError(
          AIErrorCode.RESPONSE_ERROR,
          'Streaming completed without text content.'
        );
      }

      const inferenceSource = mapInferenceSource(
        finalResponse?.inferenceSource,
        mode
      );
      return {
        text: finalText,
        inferenceSource,
        modelDescription: getModelDescription(inferenceSource, remoteConfigFallback(params.remoteConfig)),
        referencedSchemes: relevantSchemes,
      };
    } catch (streamError) {
      if (!shouldFallbackFromStreamError(streamError)) {
        throw formatAIError(streamError, mode);
      }

      console.warn(
        '[SakhiSetu AI] Streaming interrupted or failed to parse; falling back to non-streaming generateContent().',
        {
          code: getAIErrorCode(streamError) ?? 'unknown',
          mode,
        }
      );
      params.onStreamChunk('');

      // Fall back once to non-streaming generateContent() on the same model
      try {
        return await generateNonStreamingResult(
          model,
          fullPrompt,
          mode,
          params.remoteConfig,
          relevantSchemes
        );
      } catch (fallbackError) {
        // If PREFER_ON_DEVICE failed inside Chrome's on-device execution after isAvailable(),
        // retry once via ONLY_IN_CLOUD when permitted.
        if (
          mode === InferenceMode.PREFER_ON_DEVICE &&
          params.remoteConfig.allowCloudFallback
        ) {
          console.warn(
            '[SakhiSetu AI] Hybrid on-device fallback failed; retrying once with cloud inference.',
            { code: getAIErrorCode(fallbackError) ?? 'unknown' }
          );
          try {
            const cloudModel = createSakhiHybridModel(
              InferenceMode.ONLY_IN_CLOUD,
              systemPrompt,
              params.remoteConfig,
              params.language
            );
            return await generateNonStreamingResult(
              cloudModel,
              fullPrompt,
              InferenceMode.ONLY_IN_CLOUD,
              params.remoteConfig,
              relevantSchemes
            );
          } catch (cloudError) {
            throw formatAIError(cloudError, InferenceMode.ONLY_IN_CLOUD);
          }
        }
        throw formatAIError(fallbackError, mode);
      }
    }
  }

  try {
    return await generateNonStreamingResult(
      model,
      fullPrompt,
      mode,
      params.remoteConfig,
      relevantSchemes
    );
  } catch (error) {
    if (
      mode === InferenceMode.PREFER_ON_DEVICE &&
      params.remoteConfig.allowCloudFallback
    ) {
      console.warn(
        '[SakhiSetu AI] Hybrid non-streaming call failed; retrying once with cloud inference.',
        { code: getAIErrorCode(error) ?? 'unknown' }
      );
      try {
        const cloudModel = createSakhiHybridModel(
          InferenceMode.ONLY_IN_CLOUD,
          systemPrompt,
          params.remoteConfig,
          params.language
        );
        return await generateNonStreamingResult(
          cloudModel,
          fullPrompt,
          InferenceMode.ONLY_IN_CLOUD,
          params.remoteConfig,
          relevantSchemes
        );
      } catch (cloudError) {
        throw formatAIError(cloudError, InferenceMode.ONLY_IN_CLOUD);
      }
    }
    throw formatAIError(error, mode);
  }
}

function remoteConfigFallback(rc: RemoteConfigValues): RemoteConfigValues {
  return rc;
}

export async function analyzeEligibilityWithAI(params: {
  situation: string;
  ageGroup: string;
  locationType: 'rural' | 'urban' | 'semi-urban';
  primaryGoal: string;
  language: SupportedLanguage;
  inferencePreference: InferencePreference;
  remoteConfig: RemoteConfigValues;
}): Promise<AIGenerationResult> {
  const combinedQuery = `${params.primaryGoal} ${params.locationType} ${params.situation}`;
  const candidateSchemes = getRelevantSchemesContext(combinedQuery, 5);
  const systemPrompt = buildSakhiSystemPrompt(
    params.language,
    params.remoteConfig,
    candidateSchemes
  );

  const mode = mapPreferenceToInferenceMode(
    params.inferencePreference,
    params.remoteConfig
  );
  const model = createSakhiHybridModel(
    mode,
    systemPrompt,
    params.remoteConfig,
    params.language
  );

  const prompt = [
    `Analyze the user's eligibility profile in ${getLanguageOption(params.language).label}:`,
    `- Age bracket: ${params.ageGroup || 'Not specified'}`,
    `- Area: ${params.locationType}`,
    `- Primary goal: ${params.primaryGoal}`,
    `- User's description: ${params.situation}`,
    '',
    'Provide a structured, supportive response with:',
    '1. Potentially relevant verified schemes (from the reference list only).',
    '2. Key eligibility conditions to check.',
    '3. Missing details that the user should clarify.',
    '4. Common required documents to prepare.',
    '5. Official portal links for verification.',
    'Explicitly state that this is preliminary guidance and NOT an eligibility guarantee or application submission.',
  ].join('\n');

  try {
    return await generateNonStreamingResult(
      model,
      prompt,
      mode,
      params.remoteConfig,
      candidateSchemes
    );
  } catch (error) {
    throw formatAIError(error, mode);
  }
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : '';
      if (!base64) {
        reject(new Error('Failed to encode file data.'));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

export async function explainDocumentWithAI(params: {
  file: File;
  userQuestion: string;
  language: SupportedLanguage;
  inferencePreference: InferencePreference;
  remoteConfig: RemoteConfigValues;
}): Promise<AIGenerationResult> {
  const systemPrompt = buildSakhiSystemPrompt(
    params.language,
    params.remoteConfig,
    getRelevantSchemesContext(params.userQuestion || 'scheme document', 3)
  );

  // Note: PDF multimodal input is routed to cloud automatically under PREFER_ON_DEVICE
  const mode = mapPreferenceToInferenceMode(
    params.inferencePreference,
    params.remoteConfig
  );
  const model = createSakhiHybridModel(
    mode,
    systemPrompt,
    params.remoteConfig,
    params.language
  );

  const instructionPrompt = [
    `Explain the uploaded document in ${getLanguageOption(params.language).label} using simple, reassuring language.`,
    params.userQuestion ? `Specific user question: ${params.userQuestion}` : '',
    'Organize your explanation clearly into:',
    '1. What this document says (plain-language summary)',
    '2. Important requirements or conditions mentioned',
    '3. Important dates, deadlines, or amounts (or state if none are visible)',
    '4. Documents or next steps that may be needed next',
    '5. Privacy & verification reminder (remind the user never to share OTPs/bank PINs and to confirm details on the official portal).',
    'If any part of the image/document is blurry or illegible, explicitly say so instead of guessing.',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    let parts: Array<string | Part>;

    if (
      params.file.type === 'text/plain' ||
      params.file.name.toLowerCase().endsWith('.txt')
    ) {
      const textContent = await params.file.text();
      parts = [
        `${instructionPrompt}\n\n--- Uploaded Document Text ---\n${textContent.slice(0, 15000)}`,
      ];
    } else {
      const base64Data = await fileToBase64(params.file);
      const mimeType = params.file.type || 'application/pdf';
      parts = [
        instructionPrompt,
        {
          inlineData: {
            data: base64Data,
            mimeType,
          },
        },
      ];
    }

    return await generateNonStreamingResult(
      model,
      parts,
      mode,
      params.remoteConfig,
      []
    );
  } catch (error) {
    throw formatAIError(error, mode);
  }
}
