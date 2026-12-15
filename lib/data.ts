/*
  The one place pages read club data from.
  Both JSON files are bundled at build time; there is no database.
*/
import clubsFile from "@/data/clubs.json";
import taxonomyFile from "@/data/taxonomy.json";
import type { Club, ClubsFile, Taxonomy, TrackId, ClubTypeId, Commitment, Recruiting } from "./types";

export const taxonomy = taxonomyFile as unknown as Taxonomy;
export const clubs: Club[] = (clubsFile as unknown as ClubsFile).clubs;

const bySlug = new Map(clubs.map((c) => [c.slug, c]));

export function getClub(slug: string): Club | undefined {
  return bySlug.get(slug);
}

export function getTrack(id: TrackId) {
  return taxonomy.career_tracks.find((t) => t.id === id);
}

export function trackLabel(id: TrackId): string {
  return getTrack(id)?.label ?? id;
}

export function clubTypeLabel(id: ClubTypeId): string {
  return taxonomy.club_types.find((t) => t.id === id)?.label ?? id;
}

export function commitmentLevel(id: Commitment) {
  return taxonomy.commitment_levels.find((t) => t.id === id);
}

export function recruitingStyle(id: Recruiting) {
  return taxonomy.recruiting_styles.find((t) => t.id === id);
}

export function clubsInTrack(id: TrackId): Club[] {
  return clubs.filter((c) => c.career_tracks.includes(id));
}

/** Number of clubs per career track, for the home page tiles. */
export function trackCounts(): Record<TrackId, number> {
  const counts = Object.fromEntries(taxonomy.career_tracks.map((t) => [t.id, 0])) as Record<TrackId, number>;
  for (const c of clubs) for (const t of c.career_tracks) counts[t]++;
  return counts;
}

/**
 * Up to `limit` clubs sharing a career track with `club`.
 * Ranked by how many tracks they share, then by sharing the main track, then by name.
 */
export function relatedClubs(club: Club, limit = 4): Club[] {
  const mine = new Set(club.career_tracks);
  return clubs
    .filter((c) => c.slug !== club.slug)
    .map((c) => ({
      c,
      shared: c.career_tracks.filter((t) => mine.has(t)).length,
      sameMain: c.career_tracks[0] === club.career_tracks[0] ? 1 : 0,
    }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared || b.sameMain - a.sameMain || a.c.name.localeCompare(b.c.name))
    .slice(0, limit)
    .map((x) => x.c);
}

/** True while the data file still contains made-up demo clubs. */
export const hasPlaceholders = clubs.some((c) => c.placeholder);
