import Link from "next/link";
import type { Club } from "@/lib/types";
import { getTrack, recruitingStyle } from "@/lib/data";
import CommitmentIndicator from "./CommitmentIndicator";

const MAX_TRACKS = 2;

export default function ClubCard({ club, reason }: { club: Club; /** Career Match explanation line. */ reason?: string }) {
  const tracks = club.career_tracks.map(getTrack).filter((t) => t !== undefined);
  const shown = tracks.slice(0, MAX_TRACKS);
  const extra = tracks.length - shown.length;
  const recruiting = recruitingStyle(club.recruiting)?.short_label;

  return (
    <Link
      href={`/clubs/${club.slug}`}
      className="group flex h-full flex-col rounded-sm border border-line bg-paper p-5 text-ink no-underline transition-colors hover:border-maroon/40 hover:bg-subtle hover:text-ink"
    >
      <h3 className="text-[1.35rem] text-ink group-hover:text-maroon">{club.name}</h3>
      <p className="mt-1.5 line-clamp-2 text-[0.95rem] text-ink-2">{club.summary}</p>
      {reason && <p className="mt-2 font-heading text-[1rem] text-maroon italic">{reason}</p>}

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-[0.85rem] text-ink-2">
        {shown.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Career tracks">
            {shown.map((t) => (
              <li key={t.id} className="label-caps rounded-full bg-tint px-2.5 py-0.5 text-maroon">
                {t.short_label}
              </li>
            ))}
            {extra > 0 && (
              <li className="label-caps rounded-full border border-line px-2 py-0.5" aria-label={`${extra} more`}>
                +{extra}
              </li>
            )}
          </ul>
        )}
        <CommitmentIndicator level={club.commitment} />
        {recruiting && <span>{recruiting}</span>}
      </div>
    </Link>
  );
}
