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
