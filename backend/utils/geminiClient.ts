import { GoogleGenAI, GenerateContentConfig } from "@google/genai";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";
const TEMPERATURE = 0.3;
const RETRYABLE_STATUS_CODES = [429, 500, 503];

// Lazy-initialised Gemini client (avoids module-level crash in serverless).
let _ai: GoogleGenAI | null = null;
export const getAI = (): GoogleGenAI => {
  if (!_ai) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error(
        "GEMINI_API_KEY is not set in environment variables. " +
          "Add it to your .env file or Vercel project settings."
      );
    }
    _ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return _ai;
};

const getStatusCode = (error: any): number | undefined => error?.status || error?.statusCode;

export const isRateLimited = (error: unknown): boolean => getStatusCode(error) === 429;

/** The free tier's daily quota. Waiting a few seconds can't help, unlike with the per-minute one. */
const isDailyLimit = (error: any): boolean => isRateLimited(error) && /PerDay/i.test(error?.message ?? "");


/**
 * Retry a function with exponential backoff for transient API and network errors.
 */
export const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  signal?: AbortSignal,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> => {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      const statusCode = getStatusCode(error);
      const isRetryable =
        !isDailyLimit(error) &&
        (RETRYABLE_STATUS_CODES.includes(statusCode as number) || error?.message?.includes("fetch"));

      if (attempt === maxRetries || !isRetryable || signal?.aborted) {
        throw error;
      }

      const delay = baseDelay * Math.pow(2, attempt); // 1s, 2s, 4s
      console.warn(
        `Gemini API returned ${statusCode || error?.message}. Retrying in ${delay}ms... (attempt ${attempt + 1}/${maxRetries})`
      );
      await new Promise((resolve) => setTimeout(resolve, delay));
      if (signal?.aborted) throw error;
    }
  }
};

export const generateText = async (
  prompt: string,
  config: GenerateContentConfig & { maxOutputTokens: number }
): Promise<string> => {
  const response = await retryWithBackoff(() =>
    getAI().models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: { temperature: TEMPERATURE, ...config },
    })
  );
  return response.text || "";
};

export interface StreamOptions {
  onChunk?: (chunkText: string) => void;
  signal?: AbortSignal;
}

/**
 * Streams a completion and resolves to the full text. If the signal aborts, the
 * Gemini request is cancelled and the text received so far is returned.
 */
export const streamText = async (
  prompt: string,
  maxOutputTokens: number,
  { onChunk, signal }: StreamOptions
): Promise<string> => {
  let fullText = "";
  if (signal?.aborted) return fullText;

  try {
    const responseStream = await retryWithBackoff(
      () =>
        getAI().models.generateContentStream({
          model: GEMINI_MODEL,
          contents: prompt,
          config: { temperature: TEMPERATURE, maxOutputTokens, abortSignal: signal },
        }),
      signal
    );

    for await (const chunk of responseStream) {
      if (signal?.aborted) break;
      if (chunk.text) {
        fullText += chunk.text;
        onChunk?.(chunk.text);
      }
    }
  } catch (error) {
    if (!signal?.aborted) throw error;
  }
  return fullText;
};

/** Logs an API failure and returns the error to show the user. */
export const toUserError = (error: unknown, fallback: string): Error => {
  console.error("Gemini API error:", (error as Error)?.message || error);
  if (isDailyLimit(error)) {
    return new Error("Today's free AI limit is used up. It resets at midnight Pacific time.");
  }
  const isOverloaded = [429, 503].includes(getStatusCode(error) as number);
  return new Error(
    isOverloaded
      ? "Gemini API is temporarily unavailable due to high demand. Please try again in a moment."
      : fallback
  );
};
