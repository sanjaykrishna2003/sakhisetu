import { afterEach, describe, expect, it, vi } from 'vitest';
import { AIError, AIErrorCode, InferenceSource } from 'firebase/ai';

const mockGetAI = vi.fn();
const mockGetGenerativeModel = vi.fn();

vi.mock('firebase/ai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('firebase/ai')>();
  return {
    ...actual,
    getAI: (...args: unknown[]) => mockGetAI(...args),
    getGenerativeModel: (...args: unknown[]) => mockGetGenerativeModel(...args),
  };
});

import {
  buildSakhiSystemPrompt,
  checkOnDeviceCapability,
  generateAssistantResponse,
} from '../services/firebaseAI';
import { DEFAULT_REMOTE_CONFIG } from '../services/remoteConfig';
import { getRelevantSchemesContext } from '../services/schemeService';

describe('firebaseAI service', () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it('builds a safe, language-aware system prompt with verified schemes', () => {
    const contextSchemes = getRelevantSchemesContext('business loan', 2);
    const prompt = buildSakhiSystemPrompt(
      'tanglish',
      DEFAULT_REMOTE_CONFIG,
      contextSchemes
    );

    expect(prompt).toContain('SakhiSetu');
    expect(prompt).toContain('Tanglish');
    expect(prompt).toContain('NEVER invent government scheme names');
    expect(prompt).toContain('NEVER ask for passwords, OTPs');
    expect(prompt).toContain(contextSchemes[0].officialUrl);
  });

  it('detects unavailable Chrome Prompt API cleanly without crashing', async () => {
    const status = await checkOnDeviceCapability();
    expect(status.chromePromptApiAvailable).toBe('unsupported');
    expect(status.browserSupported).toBe(false);
    expect(status.reason.length).toBeGreaterThan(10);
  });

  it('streams chunks safely and ignores empty metadata chunks', async () => {
    const chunks = [
      {
        candidates: [
          { index: 0, content: { role: 'model', parts: [{ text: 'Vanakkam! ' }] } },
        ],
        text: () => 'Vanakkam! ',
      },
      {
        // Metadata-only trailing chunk with no parts
        candidates: [{ index: 0, content: { role: 'model', parts: [] } }],
        text: () => {
          throw new Error('No text parts');
        },
      },
      {
        candidates: [
          {
            index: 0,
            content: { role: 'model', parts: [{ text: 'PM MUDRA helps women.' }] },
          },
        ],
        text: () => 'PM MUDRA helps women.',
      },
    ];

    const generateContentStream = vi.fn().mockResolvedValue({
      stream: (async function* () {
        for (const c of chunks) yield c;
      })(),
      response: Promise.resolve({
        candidates: [
          {
            index: 0,
            content: {
              role: 'model',
              parts: [{ text: 'Vanakkam! PM MUDRA helps women.' }],
            },
          },
        ],
        text: () => 'Vanakkam! PM MUDRA helps women.',
        inferenceSource: InferenceSource.IN_CLOUD,
      }),
    });
    const generateContent = vi.fn();

    mockGetAI.mockReturnValue({});
    mockGetGenerativeModel.mockReturnValue({
      generateContentStream,
      generateContent,
    });

    const partials: string[] = [];
    const result = await generateAssistantResponse({
      userMessage: 'Enakku business loan venum',
      language: 'tanglish',
      history: [],
      inferencePreference: 'only_in_cloud',
      remoteConfig: DEFAULT_REMOTE_CONFIG,
      onStreamChunk: (p) => partials.push(p),
    });

    expect(generateContentStream).toHaveBeenCalledTimes(1);
    expect(generateContent).not.toHaveBeenCalled();
    expect(partials).toEqual(['Vanakkam! ', 'Vanakkam! PM MUDRA helps women.']);
    expect(result.text).toBe('Vanakkam! PM MUDRA helps women.');
    expect(result.inferenceSource).toBe('IN_CLOUD');
  });

  it('falls back cleanly to generateContent() once when streaming throws AI/parse-failed', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const parseErr = new AIError(AIErrorCode.PARSE_FAILED, 'Failed to parse stream');

    const generateContentStream = vi.fn().mockImplementation(async () => {
      const response = Promise.reject(parseErr);
      response.catch(() => {});
      return {
        stream: (async function* () {
          yield {
            candidates: [
              { index: 0, content: { role: 'model', parts: [{ text: 'Partial' }] } },
            ],
            text: () => 'Partial',
          };
          throw parseErr;
        })(),
        response,
      };
    });

    const generateContent = vi.fn().mockResolvedValue({
      response: {
        candidates: [
          {
            index: 0,
            content: {
              role: 'model',
              parts: [{ text: 'Complete non-stream fallback response.' }],
            },
          },
        ],
        text: () => 'Complete non-stream fallback response.',
        inferenceSource: InferenceSource.IN_CLOUD,
      },
    });

    mockGetAI.mockReturnValue({});
    mockGetGenerativeModel.mockReturnValue({
      generateContentStream,
      generateContent,
    });

    const partials: string[] = [];
    const result = await generateAssistantResponse({
      userMessage: 'பெண்கள் சிறு தொழில் தொடங்க அரசு திட்டங்கள் உள்ளதா?',
      language: 'ta',
      history: [],
      inferencePreference: 'only_in_cloud',
      remoteConfig: DEFAULT_REMOTE_CONFIG,
      onStreamChunk: (p) => partials.push(p),
    });

    expect(generateContentStream).toHaveBeenCalledTimes(1);
    expect(generateContent).toHaveBeenCalledTimes(1);
    expect(partials).toEqual(['Partial', '']);
    expect(result.text).toBe('Complete non-stream fallback response.');
    expect(result.inferenceSource).toBe('IN_CLOUD');
    expect(warnSpy).toHaveBeenCalled();
  });

  it('uses generateContent() directly when streaming callback is omitted', async () => {
    const generateContent = vi.fn().mockResolvedValue({
      response: {
        candidates: [
          {
            index: 0,
            content: { role: 'model', parts: [{ text: 'Direct response.' }] },
          },
        ],
        text: () => 'Direct response.',
        inferenceSource: InferenceSource.IN_CLOUD,
      },
    });

    mockGetAI.mockReturnValue({});
    mockGetGenerativeModel.mockReturnValue({
      generateContent,
    });

    const result = await generateAssistantResponse({
      userMessage: 'Tell me about Stand-Up India',
      language: 'en',
      history: [],
      inferencePreference: 'only_in_cloud',
      remoteConfig: DEFAULT_REMOTE_CONFIG,
    });

    expect(generateContent).toHaveBeenCalledTimes(1);
    expect(result.text).toBe('Direct response.');
  });

  it('returns a user-friendly error message without exposing raw AI/parse-failed codes when fallback also fails', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const parseErr = new AIError(AIErrorCode.PARSE_FAILED, 'Failed to parse stream');

    mockGetAI.mockReturnValue({});
    mockGetGenerativeModel.mockReturnValue({
      generateContentStream: vi.fn().mockRejectedValue(parseErr),
      generateContent: vi.fn().mockRejectedValue(parseErr),
    });

    await expect(
      generateAssistantResponse({
        userMessage: 'Hello',
        language: 'en',
        history: [],
        inferencePreference: 'only_in_cloud',
        remoteConfig: DEFAULT_REMOTE_CONFIG,
        onStreamChunk: () => {},
      })
    ).rejects.toThrow(/interrupted while receiving data/i);

    expect(errSpy).toHaveBeenCalled();
  });
});
