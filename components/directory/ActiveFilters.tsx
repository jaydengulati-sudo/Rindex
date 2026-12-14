"use client";

import type { FilterState } from "@/lib/filters";
import { clearFilters } from "@/lib/filters";
import { getTrack, taxonomy } from "@/lib/data";

interface ActiveChip {
  key: string;
  label: string;
  remove: (f: FilterState) => FilterState;
}

const COMMITMENT_WORD = { low: "Low", medium: "Medium", high: "High" } as const;
const RECRUITING_WORD = { open: "Open to join", selective: "Application required" } as const;

function chipsFor(f: FilterState): ActiveChip[] {
  return [
    ...f.tracks.map((t) => ({
      key: `track-${t}`,
      label: getTrack(t)?.short_label ?? t,
      remove: (s: FilterState) => ({ ...s, tracks: s.tracks.filter((x) => x !== t) }),
    })),
    ...f.types.map((t) => ({
      key: `type-${t}`,
      label: taxonomy.club_types.find((x) => x.id === t)?.short_label ?? t,
      remove: (s: FilterState) => ({ ...s, types: s.types.filter((x) => x !== t) }),
    })),
    ...f.commitments.map((c) => ({
      key: `commitment-${c}`,
      label: `${COMMITMENT_WORD[c]} commitment`,
      remove: (s: FilterState) => ({ ...s, commitments: s.commitments.filter((x) => x !== c) }),
    })),
    ...(f.includeUnrated
      ? []
      : [{ key: "unrated", label: "Rated clubs only", remove: (s: FilterState) => ({ ...s, includeUnrated: true }) }]),
    ...f.recruiting.map((r) => ({
      key: `recruiting-${r}`,
      label: RECRUITING_WORD[r],
      remove: (s: FilterState) => ({ ...s, recruiting: s.recruiting.filter((x) => x !== r) }),
    })),
  ];
}

export default function ActiveFilters({
  value,
  onChange,
}: {
  value: FilterState;
  onChange: (next: FilterState) => void;
}) {
  const chips = chipsFor(value);
  if (!chips.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="sr-only">Active filters:</span>
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={() => onChange(c.remove(value))}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-maroon py-1 pr-2.5 pl-3.5 text-[0.85rem] text-paper hover:bg-maroon-dark lg:min-h-9"
          aria-label={`Remove filter: ${c.label}`}
        >
          {c.label}
          <span aria-hidden="true" className="text-base leading-none">
            &times;
          </span>
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange(clearFilters(value))}
        className="min-h-11 px-1.5 text-[0.88rem] lg:min-h-9 text-maroon underline underline-offset-4 hover:text-maroon-dark"
      >
        Clear all
      </button>
    </div>
  );
}
