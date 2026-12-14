"use client";

import { useCallback, useMemo } from "react";
import type { Club } from "@/lib/types";
import type { FilterState, SortKey } from "@/lib/filters";
import {
  EMPTY_FILTERS,
  clearFilters,
  effectiveSort,
  filtersToQuery,
  matchesFilters,
  parseFilters,
  sortClubs,
} from "@/lib/filters";
import { getTrack, taxonomy, trackCounts } from "@/lib/data";
import { createSearcher } from "@/lib/search";
import { useQueryString } from "@/lib/useQueryString";
import ClubCard from "@/components/ClubCard";
import FilterControls from "./FilterControls";
import FilterSheet from "./FilterSheet";
import ActiveFilters from "./ActiveFilters";
import SearchBox from "./SearchBox";

const VALID = {
  tracks: taxonomy.career_tracks.map((t) => t.id),
  types: taxonomy.club_types.map((t) => t.id),
};

const SORT_LABELS: Record<SortKey, string> = {
  match: "Best match",
  az: "A to Z",
  commitment: "Commitment (low to high)",
  verified: "Recently verified",
};

export default function Directory({ clubs }: { clubs: Club[] }) {
  const [search, setSearch] = useQueryString();
  const filters = useMemo(() => parseFilters(search, VALID), [search]);
  const setFilters = useCallback((next: FilterState) => setSearch(filtersToQuery(next)), [setSearch]);

  const searchClubs = useMemo(() => createSearcher(clubs, taxonomy), [clubs]);
  const searching = filters.q.trim().length > 0;
  const searchResult = useMemo(() => (searching ? searchClubs(filters.q) : null), [searchClubs, searching, filters.q]);
  // Search first, then filters, then sort.
  const pool = searchResult ? searchResult.clubs : clubs;

  const countFor = useCallback((f: FilterState) => pool.filter((c) => matchesFilters(c, f)).length, [pool]);

  const sort = effectiveSort(filters);
  const results = useMemo(
    () => sortClubs(pool.filter((c) => matchesFilters(c, filters)), sort, searchResult?.rank),
    [pool, filters, sort, searchResult],
  );
  const synonymTracks = (searchResult?.matchedTracks ?? []).map(getTrack).filter((t) => t !== undefined);
  const sortOptions = (Object.keys(SORT_LABELS) as SortKey[]).filter((k) => k !== "match" || searching);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 lg:py-10">
      <h1 className="text-[2.25rem] md:text-[2.75rem]">All clubs</h1>
      <p className="mt-1 max-w-2xl text-ink-2">
        Every Recognized Student Organization on one page. Filter by career track, club type and time commitment.
      </p>

      <div className="mt-6 max-w-2xl">
        <SearchBox value={filters.q} onChange={(q) => setFilters({ ...filters, q })} />
      </div>

      <div className="mt-8 lg:grid lg:grid-cols-[17rem_1fr] lg:gap-10">
        {/* Desktop filter column */}
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-6 max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-sm bg-subtle p-5">
            <FilterControls value={filters} onChange={setFilters} idPrefix="side" />
          </div>
        </aside>

        <section aria-labelledby="results-heading">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-maroon/30 pb-3">
            <h2 id="results-heading" className="font-body text-[0.95rem] text-ink-2" aria-live="polite">
              Showing <span className="text-ink">{results.length}</span> of {clubs.length} clubs
            </h2>
            <div className="flex w-full items-center gap-3 sm:w-auto">
              <FilterSheet value={filters} onApply={setFilters} countFor={countFor} />
              <label className="flex min-w-0 flex-1 items-center gap-2 text-[0.9rem] text-ink-2 sm:flex-none">
                <span className="hidden sm:inline">Sort by</span>
                <span className="sr-only sm:hidden">Sort by</span>
                <select
                  value={sort}
                  onChange={(e) => setFilters({ ...filters, sort: e.target.value as SortKey })}
                  className="min-h-11 w-full min-w-0 rounded-full border border-line bg-paper px-3 text-ink hover:border-maroon/50 sm:w-auto lg:min-h-9"
                >
                  {sortOptions.map((k) => (
                    <option key={k} value={k}>
                      {SORT_LABELS[k]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="mt-4 empty:hidden">
            <ActiveFilters value={filters} onChange={setFilters} />
          </div>

          {synonymTracks.length > 0 && results.length > 0 && (
            <p className="mt-3 text-[0.9rem] text-ink-2">
              Including clubs in {synonymTracks.map((t) => t.label).join(" and ")}.
            </p>
          )}

          {results.length > 0 ? (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {results.map((club) => (
                <li key={club.slug}>
                  <ClubCard club={club} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState filters={filters} onChange={setFilters} />
          )}
        </section>
      </div>
    </div>
  );
}

function EmptyState({ filters, onChange }: { filters: FilterState; onChange: (f: FilterState) => void }) {
  // Suggest the three biggest tracks the student has not already picked.
  const counts = trackCounts();
  const suggestions = taxonomy.career_tracks
    .filter((t) => t.id !== "general" && !filters.tracks.includes(t.id))
    .sort((a, b) => counts[b.id] - counts[a.id])
    .slice(0, 3);

  return (
    <div className="mt-10 rounded-sm border border-line px-6 py-10 text-center">
      <p className="font-heading text-2xl">
        {filters.q.trim() ? `No clubs match ‘${filters.q.trim()}’.` : "No clubs match these filters."}
      </p>
      <p className="mt-2 text-ink-2">Try one of these career tracks instead:</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {suggestions.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange({ ...EMPTY_FILTERS, tracks: [t.id] })}
            className="min-h-11 rounded-full border border-maroon/50 px-4 text-[0.92rem] text-maroon hover:bg-tint"
          >
            {t.short_label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange({ ...clearFilters(filters), q: "" })}
        className="mt-6 min-h-11 rounded-full bg-maroon px-6 text-paper hover:bg-maroon-dark"
      >
        Clear filters
      </button>
    </div>
  );
}
