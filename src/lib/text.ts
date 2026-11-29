// Small text helpers (safe on client and server).

/** Letters whose spoken name starts with a vowel sound: "an SDE", "an ML Engineer", "an AI/ML Engineer". */
const VOWEL_SOUND_LETTERS = new Set(["A", "E", "F", "H", "I", "L", "M", "N", "O", "R", "S", "X"]);

/** Returns "a" or "an" for a phrase, by sound: "an AI/ML Engineer", "a UI/UX Designer", "a Data Scientist". */
export function article(phrase: string): "a" | "an" {
  const word = phrase.trim().split(/\s+/)[0] ?? "";
  if (!word) return "a";
  // Acronyms (AI/ML, SDE, UI/UX, ML) and single letters ("R", "C"): read letter by letter.
  const letters = word.replace(/[^A-Za-z]/g, "");
  if (letters && letters === letters.toUpperCase() && (letters.length >= 2 || word.length === 1)) {
    return VOWEL_SOUND_LETTERS.has(letters[0]) ? "an" : "a";
  }
  const w = word.toLowerCase();
  if (/^(hour|honest|honou?r|heir)/.test(w)) return "an";
  if (/^(uni|use|usu|uti|ure|eu|one|once)/.test(w)) return "a"; // "a user", "a university", "a one-…"
  return /^[aeiou]/.test(w) ? "an" : "a";
}

/** "an AI/ML Engineer", "a Data Scientist". */
export function withArticle(phrase: string): string {
  return `${article(phrase)} ${phrase}`;
}
