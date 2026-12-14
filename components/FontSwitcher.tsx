"use client";

/*
  DEVELOPMENT ONLY. Lets Jayden compare the four font options live.
  layout.tsx renders this only when NODE_ENV is "development", so it
  never ships to production. Remove it in M8 once a font is chosen.
*/
import { useEffect, useRef } from "react";

const OPTIONS = [
  { id: "a", label: "A: EB Garamond" },
  { id: "b", label: "B: EB Garamond + Source Serif 4" },
  { id: "c", label: "C: Cormorant + EB Garamond" },
  { id: "d", label: "D: Times New Roman" },
];

const STORAGE_KEY = "rindex-dev-font";

function applyFont(id: string) {
  document.documentElement.dataset.font = id;
  window.localStorage.setItem(STORAGE_KEY, id);
}

export default function FontSwitcher() {
  const selectRef = useRef<HTMLSelectElement>(null);

  // Restore the last choice after a reload.
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && selectRef.current) {
      selectRef.current.value = saved;
      applyFont(saved);
    }
  }, []);

  return (
    <div className="fixed right-3 bottom-3 z-50 rounded border border-line bg-subtle px-2 py-1 text-xs shadow-sm">
      <label className="flex items-center gap-2">
        <span className="text-ink-2">Font (dev)</span>
        <select
          ref={selectRef}
          defaultValue="b"
          onChange={(e) => applyFont(e.target.value)}
          className="bg-transparent py-1"
        >
          {OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
