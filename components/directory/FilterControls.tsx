"use client";

import type { FilterState, RecruitingFilter } from "@/lib/filters";
import { toggle } from "@/lib/filters";
import { taxonomy } from "@/lib/data";

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-3.5 py-1.5 text-left text-[0.88rem] leading-snug transition-colors lg:min-h-9 lg:py-1 ${
        pressed
          ? "border-maroon bg-tint text-maroon"
          : "border-line bg-paper text-ink hover:border-maroon/50 hover:text-maroon"
      }`}
    >
      {children}
    </button>
  );
}

function Group({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-maroon/20 pt-4 first:border-t-0 first:pt-0">
      <legend className="label-caps float-left mb-2.5 w-full text-ink-2">{legend}</legend>
      <div className="clear-left flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

const COMMITMENT_OPTIONS = [
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
] as const;

const RECRUITING_OPTIONS: { id: RecruitingFilter; label: string }[] = [
  { id: "open", label: "Open to join" },
  { id: "selective", label: "Application required" },
];

export default function FilterControls({
  value,
  onChange,
  idPrefix,
}: {
  value: FilterState;
  onChange: (next: FilterState) => void;
  /** Keeps ids unique when the controls appear twice (sidebar and sheet). */
  idPrefix: string;
}) {
  const set = (patch: Partial<FilterState>) => onChange({ ...value, ...patch });

  return (
    <div className="space-y-5">
      <Group legend="Career track">
        {taxonomy.career_tracks.map((t) => (
          <Chip key={t.id} pressed={value.tracks.includes(t.id)} onClick={() => set({ tracks: toggle(value.tracks, t.id) })}>
            {t.short_label}
          </Chip>
        ))}
      </Group>

      <Group legend="Club type">
        {taxonomy.club_types.map((t) => (
          <Chip key={t.id} pressed={value.types.includes(t.id)} onClick={() => set({ types: toggle(value.types, t.id) })}>
            {t.short_label}
          </Chip>
        ))}
      </Group>

      <Group legend="Commitment">
        {COMMITMENT_OPTIONS.map((c) => (
          <Chip
            key={c.id}
            pressed={value.commitments.includes(c.id)}
            onClick={() => set({ commitments: toggle(value.commitments, c.id) })}
          >
            {c.label}
          </Chip>
        ))}
        <label
          htmlFor={`${idPrefix}-unrated`}
          className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 text-[0.9rem] text-ink lg:min-h-9"
        >
          <input
            id={`${idPrefix}-unrated`}
            type="checkbox"
            checked={value.includeUnrated}
            onChange={(e) => set({ includeUnrated: e.target.checked })}
            className="h-4 w-4 accent-maroon"
          />
          Include clubs not yet rated
        </label>
      </Group>

      <Group legend="Recruiting">
        {RECRUITING_OPTIONS.map((r) => (
          <Chip
            key={r.id}
            pressed={value.recruiting.includes(r.id)}
            onClick={() => set({ recruiting: toggle(value.recruiting, r.id) })}
          >
            {r.label}
          </Chip>
        ))}
        <p className="w-full text-[0.8rem] text-ink-2">Application required includes auditions and tryouts.</p>
      </Group>
    </div>
  );
}
