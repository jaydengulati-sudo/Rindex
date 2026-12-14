/*
  Directory filter state, URL encoding, filtering and sorting.

  URL format (every part optional):
    /clubs?track=finance,consulting&type=professional&commitment=low,medium
          &unrated=0&recruiting=open&sort=az&q=premed

  Within one group, values are combined with OR (Finance OR Consulting).
  Across groups, with AND (Finance AND Low commitment).
*/
import type { Club, ClubTypeId, Commitment, TrackId } from "./types";

export type RecruitingFilter = "open" | "selective";
export type SortKey = "match" | "az" | "commitment" | "verified";
type RatedCommitment = Exclude<Commitment, "unrated">;

export interface FilterState {
  q: string;
  tracks: TrackId[];
  types: ClubTypeId[];
  commitments: RatedCommitment[];
  includeUnrated: boolean;
  recruiting: RecruitingFilter[];
  /** null means "use the default" (Best match when searching, else A to Z). */
  sort: SortKey | null;
}

export const EMPTY_FILTERS: FilterState = {
  q: "",
  tracks: [],
  types: [],
  commitments: [],
  includeUnrated: true,
  recruiting: [],
  sort: null,
};

const SORT_KEYS: SortKey[] = ["match", "az", "commitment", "verified"];
const COMMITMENTS: RatedCommitment[] = ["low", "medium", "high"];
const RECRUITING: RecruitingFilter[] = ["open", "selective"];
const COMMITMENT_ORDER: Record<Commitment, number> = { low: 1, medium: 2, high: 3, unrated: 4 };

function csv<T extends string>(value: string | null, allowed?: readonly T[]): T[] {
  if (!value) return [];
  const parts = value.split(",").map((v) => v.trim()).filter(Boolean) as T[];
  const unique = [...new Set(parts)];
  return allowed ? unique.filter((v) => allowed.includes(v)) : unique;
}

/** Read filters from a query string. Unknown values are ignored, never an error. */
export function parseFilters(
  search: string,
  valid: { tracks: readonly TrackId[]; types: readonly ClubTypeId[] },
): FilterState {
  const p = new URLSearchParams(search);
  const sort = p.get("sort") as SortKey | null;
  return {
    q: p.get("q") ?? "",
    tracks: csv(p.get("track"), valid.tracks),
    types: csv(p.get("type"), valid.types),
    commitments: csv(p.get("commitment"), COMMITMENTS),
    includeUnrated: p.get("unrated") !== "0",
    recruiting: csv(p.get("recruiting"), RECRUITING),
    sort: sort && SORT_KEYS.includes(sort) ? sort : null,
  };
}

/** Write filters to a query string ("" when nothing is set). */
export function filtersToQuery(f: FilterState): string {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.tracks.length) p.set("track", f.tracks.join(","));
  if (f.types.length) p.set("type", f.types.join(","));
  if (f.commitments.length) p.set("commitment", f.commitments.join(","));
  if (!f.includeUnrated) p.set("unrated", "0");
  if (f.recruiting.length) p.set("recruiting", f.recruiting.join(","));
  if (f.sort) p.set("sort", f.sort);
  // Keep commas readable in shared links.
  return p.toString().replace(/%2C/g, ",");
}

/** How many filter values are active (search and sort not counted). */
export function activeFilterCount(f: FilterState): number {
  return (
    f.tracks.length +
    f.types.length +
    f.commitments.length +
    (f.includeUnrated ? 0 : 1) +
    f.recruiting.length
  );
}

export function clearFilters(f: FilterState): FilterState {
  return { ...EMPTY_FILTERS, q: f.q, sort: f.sort };
}

export function matchesFilters(club: Club, f: FilterState): boolean {
  if (f.tracks.length && !club.career_tracks.some((t) => f.tracks.includes(t))) return false;
  if (f.types.length && !f.types.includes(club.club_type)) return false;

  if (club.commitment === "unrated") {
    if (!f.includeUnrated) return false;
  } else if (f.commitments.length && !f.commitments.includes(club.commitment)) {
    return false;
  }

  if (f.recruiting.length) {
    const kind: RecruitingFilter | null =
      club.recruiting === "open"
        ? "open"
        : club.recruiting === "unknown"
          ? null
          : "selective"; // application, audition or tryout
    if (!kind || !f.recruiting.includes(kind)) return false;
  }
  return true;
}

export function effectiveSort(f: FilterState): SortKey {
  if (f.sort === "match" && !f.q.trim()) return "az";
  return f.sort ?? (f.q.trim() ? "match" : "az");
}

/**
 * Sort clubs. For "match", `rank` gives each club's search position
 * (lower is better); clubs without a rank go last. Search ranking
 * arrives in M4.
 */
export function sortClubs(list: Club[], sort: SortKey, rank?: Map<string, number>): Club[] {
  const byName = (a: Club, b: Club) => a.name.localeCompare(b.name);
  const out = [...list];
  switch (sort) {
    case "commitment":
      return out.sort((a, b) => COMMITMENT_ORDER[a.commitment] - COMMITMENT_ORDER[b.commitment] || byName(a, b));
    case "verified":
      return out.sort((a, b) => b.last_verified.localeCompare(a.last_verified) || byName(a, b));
    case "match":
      if (rank) {
        const r = (c: Club) => rank.get(c.slug) ?? Number.MAX_SAFE_INTEGER;
        return out.sort((a, b) => r(a) - r(b) || byName(a, b));
      }
      return out.sort(byName);
    default:
      return out.sort(byName);
  }
}

export function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
