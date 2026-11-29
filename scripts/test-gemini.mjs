// Smoke test for the Gemini API key in .env.local.
// Usage: node scripts/test-gemini.mjs
// 1) lists models available to the key, 2) calls generateContent("Say hi") with GEMINI_MODEL.
// If GEMINI_MODEL fails, picks a working Flash model from the list and writes it back to .env.local.
// The API key is never printed in full.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { GoogleGenAI } from "@google/genai";

const ENV_PATH = resolve(process.cwd(), ".env.local");
if (!existsSync(ENV_PATH)) {
  console.error(`No .env.local found at ${ENV_PATH}`);
  process.exit(1);
}
process.loadEnvFile(ENV_PATH);

const apiKey = process.env.GEMINI_API_KEY?.trim();
const configuredModel = process.env.GEMINI_MODEL?.trim() || "gemini-flash-latest";
const mask = (k) => (k ? `${k.slice(0, 4)}…${k.slice(-4)} (${k.length} chars)` : "<missing>");

console.log(`Key:   ${mask(apiKey)}`);
console.log(`Model: ${configuredModel}\n`);
if (!apiKey) {
  console.error("GEMINI_API_KEY is not set in .env.local");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: 20_000 } });
const scrub = (msg) => String(msg).split(apiKey).join("<redacted>");

// 1) List models
let models = [];
try {
  const pager = await ai.models.list({ config: { pageSize: 100 } });
  for await (const m of pager) models.push(m);
} catch (err) {
  console.error("models.list FAILED:", scrub(err?.message ?? err));
}
const generative = models.filter((m) => (m.supportedActions ?? []).includes("generateContent"));
console.log(`models.list: ${models.length} models, ${generative.length} support generateContent`);
for (const m of generative) console.log(`  - ${m.name.replace(/^models\//, "")}`);
console.log();

// 2) generateContent
async function tryModel(model) {
  try {
    const res = await ai.models.generateContent({ model, contents: "Say hi" });
    console.log(`generateContent OK with ${model}: ${JSON.stringify(res.text?.trim())}`);
    return true;
  } catch (err) {
    console.error(`generateContent FAILED with ${model}: ${scrub(err?.message ?? err).slice(0, 400)}`);
    return false;
  }
}

if (await tryModel(configuredModel)) process.exit(0);

// 3) Fallback: pick a Flash model (prefer stable, non-preview, non-lite, newest first)
const flash = generative
  .map((m) => m.name.replace(/^models\//, ""))
  .filter((n) => /flash/i.test(n) && !/(image|tts|audio|live|embedding)/i.test(n))
  .sort((a, b) => {
    const score = (n) => (/preview|exp/.test(n) ? 2 : 0) + (/lite/.test(n) ? 1 : 0);
    return score(a) - score(b) || b.localeCompare(a, undefined, { numeric: true });
  });

for (const candidate of flash) {
  if (candidate === configuredModel) continue;
  if (await tryModel(candidate)) {
    const env = readFileSync(ENV_PATH, "utf8");
    const next = /^GEMINI_MODEL=.*$/m.test(env)
      ? env.replace(/^GEMINI_MODEL=.*$/m, `GEMINI_MODEL=${candidate}`)
      : `${env.replace(/\n?$/, "\n")}GEMINI_MODEL=${candidate}\n`;
    writeFileSync(ENV_PATH, next);
    console.log(`\nUpdated .env.local: GEMINI_MODEL=${candidate}`);
    process.exit(0);
  }
}

console.error("\nNo working Flash model found. The key itself is likely invalid or not enabled for the Gemini API.");
process.exit(1);
