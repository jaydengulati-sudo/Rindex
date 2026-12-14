/*
  Text normalization and synonym matching, shared by search (M4),
  Career Match (M7) and scripts/auto-tag.ts.

  normalize("Pre-Med & MCAT!")  ->  "pre med mcat"
  Hyphens and punctuation become spaces, so "pre-med" and "pre med"
  look the same. Taxonomy synonyms list joined forms too ("premed").
*/
import type { Track, TrackId } from "./types";

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip accents
    .replace(/['’]/g, "") // "don't" -> "dont"
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** True if `phrase` appears in `text` as whole words. Both must be normalized. */
export function containsPhrase(text: string, phrase: string): boolean {
  if (!phrase) return false;
  return ` ${text} `.includes(` ${phrase} `);
}

/**
 * Count synonym hits per track in some text.
 * Returns tracks with at least one hit, most hits first.
 */
export function matchTracks(
  text: string,
  tracks: Track[],
): { id: TrackId; hits: number; matched: string[] }[] {
  const norm = normalize(text);
  const results: { id: TrackId; hits: number; matched: string[] }[] = [];
  for (const track of tracks) {
    const matched: string[] = [];
    // Longest synonyms first, so "investment banking" wins over "investment".
    const synonyms = track.synonyms.map(normalize).sort((a, b) => b.length - a.length);
    for (const s of synonyms) {
      // Skip a synonym already covered by a longer one ("investment" inside "investment banking").
      if (containsPhrase(norm, s) && !matched.some((m) => containsPhrase(m, s))) matched.push(s);
    }
    if (matched.length) results.push({ id: track.id, hits: matched.length, matched });
  }
  return results.sort((a, b) => b.hits - a.hits);
}
