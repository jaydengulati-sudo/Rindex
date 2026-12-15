"use client";

/*
  Career Match page. The text and picked tracks live in the URL
  (/match?q=doctor&track=prehealth) so results can be shared.
  All matching happens in getRecommendations() in lib/match.ts.
*/
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { clubs, taxonomy } from "@/lib/data";
import { getRecommendations } from "@/lib/match";
import { toggle } from "@/lib/filters";
import { useQueryString } from "@/lib/useQueryString";
import type { TrackId } from "@/lib/types";
import ClubCard from "@/components/ClubCard";

const VALID_TRACKS = new Set<string>(taxonomy.career_tracks.map((t) => t.id));

function parse(search: string): { text: string; picked: TrackId[] } {
  const p = new URLSearchParams(search);
  const picked = (p.get("track") ?? "")
    .split(",")
    .filter((t) => VALID_TRACKS.has(t)) as TrackId[];
  return { text: p.get("q") ?? "", picked: [...new Set(picked)] };
}

function toQuery(text: string, picked: TrackId[]): string {
  const p = new URLSearchParams();
  if (text.trim()) p.set("q", text.trim());
  if (picked.length) p.set("track", picked.join(","));
  return p.toString().replace(/%2C/g, ",");
}

export default function MatchClient() {
  const [search, setSearch] = useQueryString();
  const { text, picked } = useMemo(() => parse(search), [search]);
  const resultsRef = useRef<HTMLHeadingElement>(null);

  // Draft text in the box; results update when the form is submitted.
  const [draft, setDraft] = useState(text);
  const [lastText, setLastText] = useState(text);
  if (text !== lastText) {
    setLastText(text);
    setDraft(text);
  }

  const submitted = text.trim().length > 0 || picked.length > 0;
  const result = useMemo(
    () => (submitted ? getRecommendations({ text, pickedTracks: picked }, clubs, taxonomy) : null),
    [submitted, text, picked],
  );

  const run = (nextText: string, nextPicked: TrackId[]) => {
    setSearch(toQuery(nextText, nextPicked));
    requestAnimationFrame(() => resultsRef.current?.focus({ preventScroll: false }));
  };

  const total = result?.groups.reduce((n, g) => n + g.items.length, 0) ?? 0;

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 lg:py-10">
      <p className="label-caps text-ink-2">Career Match</p>
      <h1 className="mt-1 text-[2.4rem] md:text-5xl">Which clubs fit the career you want?</h1>
      <p className="mt-3 max-w-2xl text-[1.05rem] text-ink-2">
        Describe where you are headed, in your own words, and Rindex will suggest five to eight clubs to look at.
      </p>

      <form
        className="mt-8"
        onSubmit={(e) => {
          e.preventDefault();
          run(draft, picked);
        }}
      >
        <label htmlFor="career-text" className="block font-heading text-[1.3rem]">
          Describe the career you want
        </label>
        <textarea
          id="career-text"
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            // Enter submits; Shift+Enter adds a new line.
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              run(draft, picked);
            }
          }}
          placeholder="e.g. investment banking then a healthcare startup"
          className="mt-2 w-full resize-y rounded-sm border border-line bg-paper px-4 py-3 text-[1.05rem] text-ink placeholder:text-ink-2 hover:border-maroon/40 focus:border-maroon focus-visible:ring-2 focus-visible:ring-maroon/30 focus-visible:outline-none"
        />

        <fieldset className="mt-5">
          <legend className="label-caps mb-2.5 text-ink-2">Or pick one or more career tracks</legend>
          <TrackChips picked={picked} onToggle={(id) => run(draft, toggle(picked, id))} />
        </fieldset>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="submit" className="min-h-11 rounded-full bg-maroon px-7 text-paper hover:bg-maroon-dark">
            Find clubs
          </button>
          {submitted && (
            <button
              type="button"
              onClick={() => {
                setDraft("");
                setSearch("");
              }}
              className="min-h-11 px-1 text-[0.95rem] text-maroon underline underline-offset-4 hover:text-maroon-dark"
            >
              Start over
            </button>
          )}
        </div>
      </form>

      <section aria-live="polite" className="mt-12">
        {result?.status === "ok" && (
          <>
            <h2 ref={resultsRef} tabIndex={-1} className="border-t border-maroon/30 pt-8 text-[1.9rem] outline-none">
              {total} clubs to look at
            </h2>
            {result.groups.map((g) => (
              <div key={g.title} className="mt-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[1.4rem]">{g.title}</h3>
                  {g.track && (
                    <Link href={`/tracks/${g.track}`} className="inline-flex min-h-11 items-center text-[0.92rem]">
                      All clubs in this track <span aria-hidden="true" className="ml-1.5">&rarr;</span>
                    </Link>
                  )}
                </div>
                <ul className="mt-3 grid gap-4 sm:grid-cols-2">
                  {g.items.map((i) => (
                    <li key={i.club.slug}>
                      <ClubCard club={i.club} reason={i.reason} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="mt-10 text-[0.92rem] text-ink-2">
              Recommendations are based on club descriptions and tags. Check each club&rsquo;s page before applying.
            </p>
          </>
        )}

        {result?.status === "no-match" && (
          <div className="border-t border-maroon/30 pt-8">
            <h2 ref={resultsRef} tabIndex={-1} className="text-[1.6rem] outline-none">
              We could not match that to a career track yet.
            </h2>
            <p className="mt-2 text-ink-2">
              Pick one or more career tracks below, or try different words, like &ldquo;consulting&rdquo; or
              &ldquo;doctor&rdquo;.
            </p>
            <div className="mt-4">
              <TrackChips picked={picked} onToggle={(id) => run(draft, toggle(picked, id))} />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function TrackChips({ picked, onToggle }: { picked: TrackId[]; onToggle: (id: TrackId) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {taxonomy.career_tracks.map((t) => {
        const on = picked.includes(t.id);
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(t.id)}
            className={`min-h-11 rounded-full border px-3.5 text-[0.9rem] transition-colors ${
              on ? "border-maroon bg-tint text-maroon" : "border-line bg-paper text-ink hover:border-maroon/50 hover:text-maroon"
            }`}
          >
            {t.short_label}
          </button>
        );
      })}
    </div>
  );
}
