"use client";

/*
  Directory search box. Updates results about 150ms after typing stops,
  "/" jumps here from anywhere on the page, and Esc clears it.
*/
import { useEffect, useRef, useState } from "react";

const DEBOUNCE_MS = 150;

export default function SearchBox({ value, onChange }: { value: string; onChange: (q: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [draft, setDraft] = useState(value);
  const [lastValue, setLastValue] = useState(value);

  // If the query changes from outside (Clear filters, Back button), show it.
  if (value !== lastValue) {
    setLastValue(value);
    setDraft(value);
  }

  const commit = (q: string, delay = DEBOUNCE_MS) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(q), delay);
  };

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // "/" focuses the search box unless the student is already typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      e.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); commit(draft, 0); inputRef.current?.blur(); }}>
      <label htmlFor="club-search" className="sr-only">
        Search clubs
      </label>
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-ink-2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <circle cx="8.5" cy="8.5" r="5.75" />
          <path d="m13 13 4.25 4.25" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          id="club-search"
          type="search"
          inputMode="search"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          placeholder="Search clubs, careers or interests, e.g. premed"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            commit(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && draft) {
              e.preventDefault();
              setDraft("");
              commit("", 0);
            }
          }}
          className="h-13 w-full rounded-full border border-line bg-paper pr-12 pl-12 text-[1rem] text-ink placeholder:text-ink-2 hover:border-maroon/40 focus:border-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon/30 [&::-webkit-search-cancel-button]:hidden"
        />
        {draft ? (
          <button
            type="button"
            onClick={() => {
              setDraft("");
              commit("", 0);
              inputRef.current?.focus();
            }}
            className="absolute top-1/2 right-1.5 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-xl text-ink-2 hover:text-maroon"
            aria-label="Clear search"
          >
            &times;
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="absolute top-1/2 right-4 hidden -translate-y-1/2 rounded border border-line px-1.5 text-[0.8rem] text-ink-2 lg:block"
          >
            /
          </kbd>
        )}
      </div>
    </form>
  );
}
