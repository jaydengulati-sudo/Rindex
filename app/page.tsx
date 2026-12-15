import Link from "next/link";
import { clubs, taxonomy, trackCounts } from "@/lib/data";
import PlaceholderNotice from "@/components/PlaceholderNotice";

export default function Home() {
  const counts = trackCounts();

  return (
    <div className="mx-auto max-w-6xl px-5">
      {/* Hero */}
      <section className="mx-auto max-w-3xl py-14 text-center md:py-20">
        <h1 className="font-heading">
          <span className="block text-[1.05rem] tracking-[0.08em] text-ink-2 [font-variant:small-caps] md:text-[1.25rem]">
            The UChicago
          </span>
          <span className="mt-1 block text-[3.75rem] leading-none text-maroon md:text-[5.5rem]">Rindex</span>
        </h1>
        <p className="mt-5 font-heading text-[1.4rem] text-ink italic md:text-[1.6rem]">Find your people. Find your path.</p>

        <form action="/clubs" method="get" role="search" className="mx-auto mt-9 max-w-2xl">
          <label htmlFor="home-search" className="sr-only">
            Search clubs
          </label>
          <div className="relative">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-ink-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <circle cx="8.5" cy="8.5" r="5.75" />
              <path d="m13 13 4.25 4.25" strokeLinecap="round" />
            </svg>
            <input
              id="home-search"
              name="q"
              type="search"
              autoComplete="off"
              enterKeyHint="search"
              placeholder="Try &ldquo;premed&rdquo;"
              className="h-15 w-full rounded-full border border-maroon/40 bg-paper pr-28 pl-13 text-[1.05rem] text-ink placeholder:text-ink-2 hover:border-maroon/70 focus:border-maroon focus-visible:ring-2 focus-visible:ring-maroon/30 focus-visible:outline-none"
            />
            <button
              type="submit"
              className="absolute top-1/2 right-2 h-11 -translate-y-1/2 rounded-full bg-maroon px-5 text-paper hover:bg-maroon-dark"
            >
              Search
            </button>
          </div>
        </form>

        <p className="mx-auto mt-6 max-w-xl text-ink-2">
          Every UChicago student organization in one place, sorted by the career you want, the time you have and how to
          join.
        </p>
        <PlaceholderNotice className="mx-auto mt-6 max-w-xl" />
      </section>

      {/* Browse by career */}
      <section aria-labelledby="browse-heading" className="border-t border-maroon/30 pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="browse-heading" className="text-[2rem]">
            Browse by career
          </h2>
          <Link href="/clubs" className="inline-flex min-h-11 items-center text-[0.95rem]">
            All {clubs.length} clubs <span aria-hidden="true" className="ml-1.5">&rarr;</span>
          </Link>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {taxonomy.career_tracks.map((t) => (
            <li key={t.id}>
              <Link
                href={`/tracks/${t.id}`}
                className="group flex h-full flex-col rounded-sm border border-line p-5 text-ink no-underline transition-colors hover:border-maroon/40 hover:bg-subtle hover:text-ink"
              >
                <span className="font-heading text-[1.3rem] leading-snug group-hover:text-maroon">{t.label}</span>
                <span className="mt-1 text-[0.92rem] text-ink-2">{t.description}</span>
                <span className="label-caps mt-auto pt-3 text-maroon">
                  {counts[t.id]} {counts[t.id] === 1 ? "club" : "clubs"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Match me */}
      <section className="mt-14 rounded-sm bg-subtle px-6 py-10 text-center">
        <h2 className="text-[1.75rem]">Not sure where to start?</h2>
        <p className="mt-2 text-ink-2">Describe the career you have in mind and we will suggest clubs to look at.</p>
        <Link
          href="/match"
          className="mt-6 inline-flex min-h-11 items-center rounded-full bg-maroon px-7 text-paper no-underline hover:bg-maroon-dark hover:text-paper"
        >
          Match me
        </Link>
      </section>
    </div>
  );
}
