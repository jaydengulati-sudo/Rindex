/*
  Career Match engine (spec Section 6.3). Rules-based: no AI model,
  no API key, runs entirely in the browser.

  >>> getRecommendations() is the single entry point the /match page
  >>> calls. A later version can replace its body with a call to an AI
  >>> model and keep the same input and output shapes, so the page does
  >>> not need to change.

  How it works:
    1. Normalize the text and count synonym hits per career track
       (taxonomy.json). Quick-pick chips count as strong hits.
    2. Keep the top 1 to 3 tracks.
    3. Score clubs: +3 for each matching track, +1 for a pre-professional
       club when the track is career-oriented, +1 for keyword overlap
       with the text.
    4. Return 5 to 8 clubs grouped by track. If the matched tracks have
       too few clubs, top up from each track's related_tracks (or, for
       "not sure yet", from easy-to-try clubs).
*/
import { containsPhrase, matchTracks, normalize } from "./normalize.ts";
import { expandQuery } from "./search.ts";
import type { Club, Taxonomy, TrackId } from "./types";

export interface MatchInput {
  /** Free text, e.g. "investment banking then a healthcare startup". */
  text: string;
  /** Tracks picked with the quick-pick chips. */
  pickedTracks: TrackId[];
}

export interface MatchItem {
  club: Club;
  /** One line explaining the pick, e.g. "Matches Finance. Application-based, high commitment." */
  reason: string;
}

export interface MatchGroup {
  /** The career track this group is for, or null for "Also worth a look". */
  track: TrackId | null;
  title: string;
  items: MatchItem[];
}

export interface MatchResult {
  /** "ok" with groups, or "no-match" when nothing in the input mapped to a track. */
  status: "ok" | "no-match";
  /** Tracks the input mapped to, strongest first. */
  tracks: TrackId[];
  groups: MatchGroup[];
}

const MIN_RESULTS = 5;
const MAX_RESULTS = 8;
const MAX_TRACKS = 3;
const PICKED_TRACK_HITS = 3; // a chip counts like three synonym hits

const TRACK_POINTS = 3;
const PROFESSIONAL_POINTS = 1;
const KEYWORD_POINTS = 1;

// Common words that should never count as keyword overlap.
const STOPWORDS = new Set(
  "about after also become being career careers club clubs could from have into just like maybe more really some something then that their them there they things this want what when where which while with work would year years interested looking".split(
    " ",
  ),
);

function recruitingPhrase(club: Club): string | null {
  switch (club.recruiting) {
    case "open":
      return "Open to join";
    case "application":
      return "Application-based";
    case "audition":
      return "Audition-based";
    case "tryout":
      return "Tryout-based";
    default:
      return null;
  }
}

function detailsSentence(club: Club): string {
  const parts = [recruitingPhrase(club), club.commitment === "unrated" ? null : `${club.commitment} commitment`].filter(
    (p): p is string => p !== null,
  );
  if (!parts.length) return "";
  const s = parts.join(", ");
  return ` ${s[0].toUpperCase()}${s.slice(1)}.`;
}

function labelList(labels: string[]): string {
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

/** Does the club share a meaningful word or keyword with the input? */
function keywordOverlap(club: Club, normText: string): boolean {
  if (club.keywords.some((k) => containsPhrase(normText, normalize(k)))) return true;
  const words = normText.split(" ").filter((w) => w.length >= 4 && !STOPWORDS.has(w));
  if (!words.length) return false;
  const clubText = ` ${normalize([club.name, ...club.keywords].join(" "))} `;
  return words.some((w) => clubText.includes(` ${w} `));
}

/** Step 1 and 2: which career tracks does the input point to? */
export function detectTracks(input: MatchInput, taxonomy: Taxonomy): TrackId[] {
  const hits = new Map<TrackId, number>();
  for (const m of matchTracks(input.text, taxonomy.career_tracks)) hits.set(m.id, m.hits);
  if (hits.size === 0) {
    // Nothing exact: allow small typos ("enginer", "investmnt").
    for (const [id, w] of expandQuery(normalize(input.text), taxonomy, { includeGeneral: true })) hits.set(id, w);
  }
  for (const id of input.pickedTracks) hits.set(id, (hits.get(id) ?? 0) + PICKED_TRACK_HITS);

  let ranked = [...hits.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  // "General" only stands alone ("I don't know yet"); a real career signal wins.
  if (ranked.length > 1) ranked = ranked.filter((id) => id !== "general" || input.pickedTracks.includes("general"));
  return ranked.slice(0, MAX_TRACKS);
}

/**
 * >>> Career Match entry point. Swap this body for an AI model later. <<<
 */
export function getRecommendations(input: MatchInput, clubs: Club[], taxonomy: Taxonomy): MatchResult {
  const tracks = detectTracks(input, taxonomy);
  if (!tracks.length) return { status: "no-match", tracks: [], groups: [] };

  const normText = normalize(input.text);
  const trackInfo = new Map(taxonomy.career_tracks.map((t) => [t.id, t]));
  const label = (id: TrackId) => trackInfo.get(id)?.label ?? id;

  // Step 3: score every club that carries one of the matched tracks.
  const scored = clubs
    .map((club) => {
      const shared = tracks.filter((t) => club.career_tracks.includes(t));
      if (!shared.length) return null;
      let score = shared.length * TRACK_POINTS;
      if (club.club_type === "professional" && shared.some((t) => trackInfo.get(t)?.career_oriented)) {
        score += PROFESSIONAL_POINTS;
      }
      if (keywordOverlap(club, normText)) score += KEYWORD_POINTS;
      // Tie-break: clubs whose main track is a matched track come first.
      const mainMatch = tracks.includes(club.career_tracks[0]) ? 1 : 0;
      return { club, shared, score, mainMatch };
    })
    .filter((x) => x !== null)
    .sort((a, b) => b.score - a.score || b.mainMatch - a.mainMatch || a.club.name.localeCompare(b.club.name));

  // Group each club under the strongest matched track it belongs to.
  const byTrack = new Map<TrackId, typeof scored>(tracks.map((t) => [t, []]));
  for (const s of scored) byTrack.get(s.shared[0])!.push(s);

  // Take clubs round-robin across groups so every matched track is represented.
  const picked: typeof scored = [];
  for (let round = 0; picked.length < MAX_RESULTS; round++) {
    let added = false;
    for (const t of tracks) {
      const s = byTrack.get(t)![round];
      if (s && picked.length < MAX_RESULTS) {
        picked.push(s);
        added = true;
      }
    }
    if (!added) break;
  }

  const groups: MatchGroup[] = tracks
    .map((t) => ({
      track: t as TrackId | null,
      title: label(t),
      items: picked
        .filter((s) => s.shared[0] === t)
        .map((s) => ({
          club: s.club,
          reason:
            t === "general"
              ? `Open to everyone, with no specific career focus.${detailsSentence(s.club)}`
              : `Matches ${labelList(s.shared.map(label))}.${detailsSentence(s.club)}`,
        })),
    }))
    .filter((g) => g.items.length > 0);

  // Step 4: top up to at least MIN_RESULTS from related tracks or easy-to-try clubs.
  const used = new Set(picked.map((s) => s.club.slug));
  const extras: MatchItem[] = [];
  const need = () => MIN_RESULTS - used.size; // `used` already includes extras as they are added

  if (need() > 0) {
    const onlyGeneral = tracks.length === 1 && tracks[0] === "general";
    if (onlyGeneral) {
      // Not sure yet: suggest open, low-commitment clubs from any field.
      const easy = clubs
        .filter((c) => !used.has(c.slug) && c.recruiting === "open" && c.commitment === "low")
        .sort((a, b) => a.name.localeCompare(b.name));
      for (const c of easy) {
        if (need() <= 0) break;
        extras.push({ club: c, reason: "Easy to try: open to join, low commitment. A good way to explore a field." });
        used.add(c.slug);
      }
    } else {
      // Walk outward from the matched tracks: their related tracks first,
      // then the related tracks of those (so sparse tracks still reach 5).
      const order: { origin: TrackId; track: TrackId }[] = [];
      const seen = new Set<TrackId>(tracks);
      let frontier = tracks.map((t) => ({ origin: t, track: t }));
      for (let depth = 0; depth < 2; depth++) {
        const next: typeof frontier = [];
        for (const { origin, track } of frontier) {
          for (const r of trackInfo.get(track)?.related_tracks ?? []) {
            if (seen.has(r) || r === "general") continue;
            seen.add(r);
            order.push({ origin, track: r });
            next.push({ origin, track: r });
          }
        }
        frontier = next;
      }

      for (const { origin, track: r } of order) {
        if (need() <= 0) break;
        const candidates = clubs
          .filter((c) => !used.has(c.slug) && c.career_tracks.includes(r))
          .sort(
            (a, b) =>
              Number(b.career_tracks[0] === r) - Number(a.career_tracks[0] === r) ||
              Number(b.club_type === "professional") - Number(a.club_type === "professional") ||
              Number(keywordOverlap(b, normText)) - Number(keywordOverlap(a, normText)) ||
              a.name.localeCompare(b.name),
          );
        for (const c of candidates) {
          if (need() <= 0) break;
          extras.push({ club: c, reason: `Related to ${label(origin)}: ${label(r)}.${detailsSentence(c)}` });
          used.add(c.slug);
        }
      }
    }
  }
  if (extras.length) groups.push({ track: null, title: "Also worth a look", items: extras });

  return { status: "ok", tracks, groups };
}
