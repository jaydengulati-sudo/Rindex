"use client";

/*
  Mobile filter sheet. Slides up from the bottom, edits a draft copy of
  the filters, shows a live result count, and applies on "Apply".
  Uses the native <dialog> element for focus trapping and Esc to close.
*/
import { useRef, useState } from "react";
import type { FilterState } from "@/lib/filters";
import { activeFilterCount, clearFilters } from "@/lib/filters";
import FilterControls from "./FilterControls";

export default function FilterSheet({
  value,
  onApply,
  countFor,
}: {
  value: FilterState;
  onApply: (next: FilterState) => void;
  /** How many clubs a given set of filters would show. */
  countFor: (f: FilterState) => number;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<FilterState>(value);
  const active = activeFilterCount(value);
  const draftCount = countFor(draft);

  const open = () => {
    setDraft(value);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const apply = () => {
    onApply(draft);
    close();
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-maroon px-4 text-[0.95rem] text-maroon hover:bg-tint lg:hidden"
        aria-haspopup="dialog"
      >
        Filters
        {active > 0 && (
          <span className="rounded-full bg-maroon px-2 text-[0.8rem] text-paper" aria-label={`${active} active`}>
            {active}
          </span>
        )}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="filter-sheet-title"
        onClick={(e) => {
          // Clicking the dimmed backdrop closes the sheet.
          if (e.target === dialogRef.current) close();
        }}
        className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[88dvh] w-full max-w-none rounded-t-xl bg-paper p-0 text-ink backdrop:bg-ink/40 lg:hidden"
      >
        <div className="flex max-h-[88dvh] flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 id="filter-sheet-title" className="text-xl">
              Filters
            </h2>
            <button
              type="button"
              onClick={close}
              className="-mr-2 min-h-11 min-w-11 text-2xl leading-none text-ink-2 hover:text-maroon"
              aria-label="Close filters"
            >
              &times;
            </button>
          </div>

          <div className="overflow-y-auto px-5 py-5">
            <FilterControls value={draft} onChange={setDraft} idPrefix="sheet" />
          </div>

          <div className="flex items-center gap-3 border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => setDraft(clearFilters(draft))}
              className="min-h-11 px-2 text-[0.95rem] text-maroon underline-offset-4 hover:underline"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={apply}
              className="ml-auto min-h-11 flex-1 rounded-full bg-maroon px-5 text-paper hover:bg-maroon-dark"
            >
              Show {draftCount} {draftCount === 1 ? "club" : "clubs"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
