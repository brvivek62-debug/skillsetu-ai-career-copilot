// Server-only Gemini wrapper. Import ONLY from src/app/api/**/route.ts.
import { ApiError, GoogleGenAI } from "@google/genai";
import { z, type ZodType } from "zod";

const CALL_TIMEOUT_MS = 25_000;
/** Whole generateJSON budget, kept under the routes' maxDuration (60 s). */
const TOTAL_BUDGET_MS = 55_000;
const MIN_CALL_MS = 5_000;

export class AIError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.name = "AIError";
    this.status = status;
  }
}

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AIError(
      "AI is not configured on the server (GEMINI_API_KEY missing). Try the demo data instead.",
      500,
    );
  }
  client ??= new GoogleGenAI({ apiKey, httpOptions: { timeout: CALL_TIMEOUT_MS } });
  return client;
}

function models(): string[] {
  const primary = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const fallback = process.env.GEMINI_FALLBACK_MODEL?.trim();
  return fallback && fallback !== primary ? [primary, fallback] : [primary];
}

/** 429 (quota/rate), 503 (overloaded), 504 (deadline) or a client-side timeout → try the other model. */
function isRetryable(err: unknown): boolean {
  if (err instanceof ApiError && [429, 503, 504].includes(err.status)) return true;
  if (err instanceof Error) {
    if (err.name === "AbortError" || err.name === "TimeoutError") return true;
    return /timeout|timed out|aborted|deadline|RESOURCE_EXHAUSTED|UNAVAILABLE|overloaded|high demand/i.test(
      err.message,
    );
  }
  return false;
}

function friendly(err: unknown): AIError {
  if (err instanceof AIError) return err;
  if (err instanceof ApiError) {
    if (err.status === 429) return new AIError("The AI is getting too many requests right now. Please retry in a minute.", 429);
    if (err.status === 503 || err.status === 504) return new AIError("The AI is busy right now. Please retry.", 503);
    if (err.status === 400 || err.status === 401 || err.status === 403)
      return new AIError("The AI service rejected the request (check the API key / model on the server).", 502);
    if (err.status === 404) return new AIError("The configured AI model was not found on the server.", 502);
  }
  if (isRetryable(err)) return new AIError("The AI took too long to respond. Please retry.", 504);
  return new AIError("Something went wrong talking to the AI. Please retry.", 502);
}

/** Binary input sent alongside the prompt (e.g. a résumé PDF), base64-encoded. */
export type InlineFile = { mimeType: string; data: string };

async function callOnce(
  model: string,
  system: string,
  prompt: string,
  temperature: number,
  timeoutMs: number,
  files: InlineFile[] = [],
): Promise<string> {
  const res = await getClient().models.generateContent({
    model,
    contents: files.length
      ? [{ role: "user", parts: [...files.map((f) => ({ inlineData: f })), { text: prompt }] }]
      : prompt,
    config: {
      systemInstruction: system,
      responseMimeType: "application/json",
      temperature,
      abortSignal: AbortSignal.timeout(timeoutMs),
    },
  });
  const text = res.text;
  if (!text) throw new AIError("The AI returned an empty response. Please retry.", 502);
  return text;
}

/** Primary model, then fallback model on 429/503/504/timeout. Returns raw text + the model that answered. */
async function callWithFallback(
  system: string,
  prompt: string,
  temperature: number,
  deadline: number,
  startAt = 0,
  files: InlineFile[] = [],
) {
  const list = models();
  let lastErr: unknown = new AIError("The AI took too long to respond. Please retry.", 504);
  for (let i = startAt; i < list.length; i++) {
    const timeoutMs = Math.min(CALL_TIMEOUT_MS, deadline - Date.now());
    if (timeoutMs < MIN_CALL_MS) break; // out of time budget
    try {
      return { text: await callOnce(list[i], system, prompt, temperature, timeoutMs, files), modelIndex: i };
    } catch (err) {
      lastErr = err;
      console.warn(`[ai] ${list[i]} failed: ${err instanceof Error ? err.message.slice(0, 200) : String(err)}`);
      if (!isRetryable(err)) break;
    }
  }
  throw friendly(lastErr);
}

function parseJSON(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}

export async function generateJSON<T>(opts: {
  system: string;
  prompt: string;
  schema: ZodType<T>;
  temperature?: number;
  /** Optional inline files (PDF etc.) sent before the prompt text. */
  files?: InlineFile[];
}): Promise<T> {
  const files = opts.files ?? [];
  const temperature = opts.temperature ?? 0.5;
  const jsonSchema = JSON.stringify(z.toJSONSchema(opts.schema, { io: "input", unrepresentable: "any" }));
  const prompt = `${opts.prompt}\n\nReturn ONLY valid JSON (no markdown) matching this JSON Schema:\n${jsonSchema}`;

  const deadline = Date.now() + TOTAL_BUDGET_MS;
  const first = await callWithFallback(opts.system, prompt, temperature, deadline, 0, files);
  let problem: string;
  try {
    const parsed = opts.schema.safeParse(parseJSON(first.text));
    if (parsed.success) return parsed.data;
    problem = z.prettifyError(parsed.error);
  } catch {
    problem = "The response was not valid JSON.";
  }

  // One repair attempt, starting from the model that answered.
  const fixPrompt = `${prompt}\n\nYour previous answer was:\n${first.text.slice(0, 6000)}\n\nFix the JSON to match this schema. Problems:\n${problem}`;
  const second = await callWithFallback(opts.system, fixPrompt, temperature, deadline, first.modelIndex, files);
  try {
    const parsed = opts.schema.safeParse(parseJSON(second.text));
    if (parsed.success) return parsed.data;
  } catch {
    /* fall through */
  }
  throw new AIError("The AI returned data in an unexpected format. Please retry.", 502);
}
