/*
  Career track page, e.g. /tracks/finance. A shareable landing page:
  an intro line, every club in the track, and a link into the full
  directory with that track already selected.
*/
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { clubsInTrack, getTrack, taxonomy, trackCounts } from "@/lib/data";
import type { TrackId } from "@/lib/types";
import ClubCard from "@/components/ClubCard";
import PlaceholderNotice from "@/components/PlaceholderNotice";

// Render fully before responding so unknown tracks get a real 404.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return taxonomy.career_tracks.map((t) => ({ track: t.id }));
}

function findTrack(id: string) {
  return getTrack(id as TrackId);
}

export async function generateMetadata({ params }: PageProps<"/tracks/[track]">): Promise<Metadata> {
  const track = findTrack((await params).track);
  if (!track) return { title: "Career track not found" };
  if (track.id === "general") {
    return {
      title: "Clubs with no specific career focus",
      description: `UChicago student organizations with no specific career focus. ${track.description}`,
    };
  }
  return {
    title: `${track.label} clubs`,
    description: `UChicago student organizations for ${track.label.toLowerCase()}: ${track.description}`,
  };
}

export default async function TrackPage({ params }: PageProps<"/tracks/[track]">) {
  const track = findTrack((await params).track);
  if (!track) notFound();

  const list = clubsInTrack(track.id).sort((a, b) => a.name.localeCompare(b.name));
  const counts = trackCounts();
  const others = taxonomy.career_tracks.filter((t) => t.id !== track.id);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 lg:py-10">
      <Link href="/" className="inline-flex min-h-11 items-center text-[0.95rem] no-underline hover:underline">
        <span aria-hidden="true" className="mr-1.5">
          &larr;
        </span>
        All career tracks
      </Link>

      <header className="mt-3 max-w-3xl">
        <p className="label-caps text-ink-2">Career track</p>
        <h1 className="mt-1 text-[2.4rem] md:text-5xl">{track.label}</h1>
        <p className="mt-3 text-[1.1rem]">
          {track.description} {list.length} {list.length === 1 ? "club" : "clubs"} at UChicago.
        </p>
      </header>

      <PlaceholderNotice className="mt-6 max-w-3xl" />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-maroon/30 pb-3">
        <h2 className="font-body text-[0.95rem] text-ink-2">
          {list.length} {list.length === 1 ? "club" : "clubs"}, A to Z
        </h2>
        <Link
          href={`/clubs?track=${track.id}`}
          className="inline-flex min-h-11 items-center rounded-full border border-maroon/60 px-4 text-[0.92rem] no-underline hover:bg-tint"
        >
          Filter and search these clubs
        </Link>
      </div>

      {list.length > 0 ? (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((club) => (
            <li key={club.slug}>
              <ClubCard club={club} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-ink-2">
          No clubs are listed in this track yet. <Link href="/clubs">Browse all clubs</Link>.
        </p>
      )}

      <section aria-labelledby="other-tracks" className="mt-14 border-t border-maroon/30 pt-8">
        <h2 id="other-tracks" className="text-[1.6rem]">
          Other career tracks
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {others.map((t) => (
            <li key={t.id}>
              <Link
                href={`/tracks/${t.id}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-[0.92rem] text-ink no-underline hover:border-maroon/50 hover:text-maroon"
              >
                {t.short_label}
                <span className="text-ink-2">{counts[t.id]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
