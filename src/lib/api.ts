// Client helper for calling SkillSetu API routes.
import type { ApiError } from "./types";

export async function postJSON<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new Error("Couldn't reach the server. Check your connection and retry.");
  }
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = (data as ApiError | null)?.error;
    throw new Error(msg || `Request failed (${res.status}). Please retry.`);
  }
  return data as T;
}

/** Turn a task's resourceQuery into search links (we never let the AI invent URLs). */
export function resourceLinks(query: string) {
  const q = encodeURIComponent(query);
  return {
    youtube: `https://www.youtube.com/results?search_query=${q}`,
    google: `https://www.google.com/search?q=${q}`,
  };
}
