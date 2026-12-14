/*
  Club search (spec Section 6.2).

  1. Normalize the query: lowercase, punctuation and hyphens become
     spaces ("Pre-Med!" -> "pre med").
  2. Synonym expansion: match the query against every career track's
     synonyms in taxonomy.json ("premed" -> Medicine & Pre-Health).
     Single words also match with a small typo allowance, so
     "consultng" still reaches the Consulting track.
  3. Fuzzy text search with Fuse.js over name, keywords, career track
     labels, summary and club type. Name is weighted highest.
  4. Combine: clubs tagged with a matched track get a boost, clubs whose
     text matches still appear, and the best of both rise to the top.
*/
import Fuse from "fuse.js";
import { containsPhrase, normalize } from "./normalize.ts";
import type { Club, Taxonomy, TrackId } from "./types";

export interface SearchResult {
  /** Clubs in best-match order. */
  clubs: Club[];
  /** Position of each club (0 = best), for the "Best match" sort. */
  rank: Map<string, number>;
  /** Tracks the query mapped to through synonyms, strongest first. */
  matchedTracks: TrackId[];
}

interface Doc {
  slug: string;
  name: string;
  keywords: string[];
  tracks: string[];
  summary: string;
  type: string;
}

const MIN_QUERY_LENGTH = 2;
const TRACK_BOOST = 1; // a synonym hit on a club's main track
const SECONDARY_TRACK_FACTOR = 0.75; // the same hit on its 2nd or 3rd track
const TYPO_MATCH_FACTOR = 0.8; // synonym matched with a typo, not exactly
const NAME_CONTAINS_BONUS = 0.5; // query appears word-for-word in the name

/** Edit distance with an early exit once it exceeds `max`. */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** Which tracks does the query point to? Exact synonym phrases first, then near-misses. */
export function expandQuery(
  normQuery: string,
  taxonomy: Taxonomy,
  { includeGeneral = false }: { includeGeneral?: boolean } = {},
): Map<TrackId, number> {
  const weights = new Map<TrackId, number>();
  const tokens = normQuery.split(" ").filter(Boolean);

  for (const track of taxonomy.career_tracks) {
    // "General" is a catch-all ("fun", "games"), so search does not boost it.
    if (track.id === "general" && !includeGeneral) continue;
    const synonyms = track.synonyms.map(normalize);
    if (synonyms.some((s) => containsPhrase(normQuery, s))) {
      weights.set(track.id, 1);
      continue;
    }
    // Typo allowance for single words of 5+ letters: 1 edit, or 2 for 8+ letters.
    const typoHit = tokens.some((tok) => {
      if (tok.length < 5) return false;
      const max = tok.length >= 8 ? 2 : 1;
      return synonyms.some((s) => !s.includes(" ") && s.length >= 4 && editDistance(tok, s, max) <= max);
    });
    if (typoHit) weights.set(track.id, TYPO_MATCH_FACTOR);
  }
  return weights;
}

export function createSearcher(clubs: Club[], taxonomy: Taxonomy) {
  const trackText = new Map(
    taxonomy.career_tracks.map((t) => [t.id, `${normalize(t.label)} ${normalize(t.short_label)}`]),
  );
  const typeText = new Map(taxonomy.club_types.map((t) => [t.id, normalize(t.label)]));

  const docs: Doc[] = clubs.map((c) => ({
    slug: c.slug,
    name: normalize(c.name),
    keywords: c.keywords.map(normalize),
    tracks: c.career_tracks.map((t) => trackText.get(t) ?? t),
    summary: normalize(c.summary),
    type: typeText.get(c.club_type) ?? c.club_type,
  }));

  const fuseOptions = {
    keys: [
      { name: "name", weight: 3 },
      { name: "keywords", weight: 2 },
      { name: "tracks", weight: 1.5 },
      { name: "summary", weight: 1 },
      { name: "type", weight: 0.7 },
    ],
    includeScore: true,
    ignoreLocation: true, // match anywhere in a field, not just near the start
    minMatchCharLength: 2,
  };
  // threshold: 0 = exact only, 1 = anything. Short words get a strict index,
  // otherwise "media" fuzzy-matches "medical" and "chess" matches "research".
  const fuse = new Fuse(docs, { ...fuseOptions, threshold: 0.25 });
  const strictFuse = new Fuse(docs, { ...fuseOptions, threshold: 0.05 });
  const SHORT_QUERY = 6;
  const TINY_QUERY = 3;

  const bySlug = new Map(clubs.map((c) => [c.slug, c]));
  const nameBySlug = new Map(docs.map((d) => [d.slug, d.name]));

  return function search(query: string): SearchResult {
    const q = normalize(query);
    if (q.length < MIN_QUERY_LENGTH) {
      return { clubs: [], rank: new Map(), matchedTracks: [] };
    }

    const scores = new Map<string, number>();
    const add = (slug: string, s: number) => scores.set(slug, (scores.get(slug) ?? 0) + s);

    // Text matches.
    if (q.length <= TINY_QUERY) {
      // "law" or "ai": whole words only, so "law" skips "Woodlawn" and "ai" skips "brain".
      for (const d of docs) {
        const fields = [d.name, d.summary, d.type, ...d.keywords, ...d.tracks];
        if (fields.some((f) => containsPhrase(f, q))) add(d.slug, containsPhrase(d.name, q) ? 1 + NAME_CONTAINS_BONUS : 0.8);
      }
    } else {
      // Fuse score: 0 is perfect, 1 is no match.
      for (const r of (q.length < SHORT_QUERY ? strictFuse : fuse).search(q)) {
        add(r.item.slug, 1 - (r.score ?? 1));
        if (containsPhrase(nameBySlug.get(r.item.slug) ?? "", q)) add(r.item.slug, NAME_CONTAINS_BONUS);
      }
    }

    // Synonym boosts.
    const trackWeights = expandQuery(q, taxonomy);
    for (const club of clubs) {
      let boost = 0;
      club.career_tracks.forEach((t, i) => {
        const w = trackWeights.get(t);
        if (w) boost = Math.max(boost, w * TRACK_BOOST * (i === 0 ? 1 : SECONDARY_TRACK_FACTOR));
      });
      if (boost) add(club.slug, boost);
    }

    const ordered = [...scores.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([slug]) => bySlug.get(slug))
      .filter((c): c is Club => c !== undefined);

    return {
      clubs: ordered,
      rank: new Map(ordered.map((c, i) => [c.slug, i])),
      matchedTracks: [...trackWeights.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id),
    };
  };
}
