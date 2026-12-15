/*
  Club detail page (spec Section 6.4). Every section hides itself when
  it has nothing to show, so blank CSV cells never appear on the page.
*/
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  clubTypeLabel,
  clubs,
  commitmentLevel,
  getClub,
  getTrack,
  recruitingStyle,
  relatedClubs,
} from "@/lib/data";
import { formatDate, paragraphs } from "@/lib/format";
import { CORRECTION_FORM_URL } from "@/lib/site";
import type { Club } from "@/lib/types";
import ClubCard from "@/components/ClubCard";
import CommitmentIndicator from "@/components/CommitmentIndicator";

// Render the whole page before responding, so a club that does not exist
// gets a real 404 status (not a 200 with "not found" text).
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return clubs.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/clubs/[slug]">): Promise<Metadata> {
  const club = getClub((await params).slug);
  if (!club) return { title: "Club not found" };
  return { title: club.name, description: club.summary };
}

export default async function ClubPage({ params }: PageProps<"/clubs/[slug]">) {
  const club = getClub((await params).slug);
  if (!club) notFound();

  const tracks = club.career_tracks.map(getTrack).filter((t) => t !== undefined);
  const related = relatedClubs(club);

  return (
    <article className="mx-auto max-w-3xl px-5 py-8 lg:py-10">
      <Link href="/clubs" className="inline-flex min-h-11 items-center text-[0.95rem] no-underline hover:underline">
        <span aria-hidden="true" className="mr-1.5">
          &larr;
        </span>
        All clubs
      </Link>

      {club.placeholder && (
        <p className="mt-4 rounded-sm border border-commit-medium/60 bg-subtle px-4 py-2.5 text-[0.9rem] text-ink-2">
          This is a made-up placeholder club used to test the site. Real club listings are coming soon.
        </p>
      )}

      {/* Name, summary, tracks, type */}
      <header className="mt-4">
        <h1 className="text-[2.4rem] md:text-5xl">{club.name}</h1>
        <p className="mt-3 text-[1.1rem] text-ink">{club.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {tracks.map((t) => (
            <Link
              key={t.id}
              href={`/clubs?track=${t.id}`}
              className="label-caps inline-flex min-h-9 items-center rounded-full bg-tint px-3 text-maroon no-underline hover:bg-maroon hover:text-paper"
            >
              {t.label}
            </Link>
          ))}
          <span className="label-caps ml-1 text-ink-2">{clubTypeLabel(club.club_type)}</span>
        </div>
      </header>

      <AtAGlance club={club} />

      {club.description && (
        <Section title="About">
          {paragraphs(club.description).map((p, i) => (
            <p key={i} className="mt-3 first:mt-0">
              {p}
            </p>
          ))}
        </Section>
      )}

      <GetInvolved club={club} />

      {club.bylaws_url && (
        <Section title="Documents">
          <a href={club.bylaws_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Constitution / Bylaws
            <span aria-hidden="true" className="ml-1.5 text-[0.85em]">
              &#8599;
            </span>
            <span className="sr-only"> (opens on Blueprint in a new tab)</span>
          </a>
          <p className="text-[0.85rem] text-ink-2">Opens on Blueprint.</p>
        </Section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-12 border-t border-maroon/30 pt-8">
          <h2 id="related-heading" className="text-[1.6rem]">
            Related clubs
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {related.map((c) => (
              <li key={c.slug}>
                <ClubCard club={c} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-12 text-[0.85rem] text-ink-2">
        Last verified {formatDate(club.last_verified)}. Something wrong?{" "}
        <a href={CORRECTION_FORM_URL} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline hover:text-maroon">
          Suggest an update
        </a>
        .
      </p>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const id = `section-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className="mt-10 border-t border-maroon/30 pt-6">
      <h2 id={id} className="text-[1.6rem]">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

// Shown when a club has a commitment level but no hours of its own (taxonomy.json ranges).
const TYPICAL_HOURS = { low: "1 to 2 hrs/week", medium: "2 to 5 hrs/week", high: "5+ hrs/week" } as const;

function AtAGlance({ club }: { club: Club }) {
  const commitment = commitmentLevel(club.commitment);
  const recruiting = recruitingStyle(club.recruiting);

  const rows: { label: string; value: React.ReactNode }[] = [];
  if (club.commitment !== "unrated" && commitment) {
    rows.push({
      label: "Commitment",
      value: (
        <>
          <CommitmentIndicator level={club.commitment} suffix="" />
          <span className="text-ink-2">
            {", "}
            {club.commitment_hours ?? `typically ${TYPICAL_HOURS[club.commitment]}`}
          </span>
        </>
      ),
    });
  }
  if (club.recruiting !== "unknown" && recruiting) {
    rows.push({
      label: "Recruiting",
      value: (
        <>
          {recruiting.label}
          {club.recruiting_window && <span className="text-ink-2">, {club.recruiting_window}</span>}
        </>
      ),
    });
  }
  if (club.meeting_info) rows.push({ label: "Meets", value: club.meeting_info });
  if (club.year_founded) rows.push({ label: "Founded", value: club.year_founded });

  if (!rows.length) return null;
  return (
    <Section title="At a glance">
      <dl className="divide-y divide-line">
        {rows.map((r) => (
          <div key={r.label} className="grid gap-0.5 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
            <dt className="label-caps pt-0.5 text-ink-2">{r.label}</dt>
            <dd className="text-ink">{r.value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function GetInvolved({ club }: { club: Club }) {
  const email = club.contact_email ?? club.listhost;
  const links: { label: string; href: string; primary?: boolean; external: boolean }[] = [];
  if (club.website_url) links.push({ label: "Website", href: club.website_url, external: true });
  if (club.instagram_url) links.push({ label: "Instagram", href: club.instagram_url, external: true });
  if (club.linkedin_url) links.push({ label: "LinkedIn", href: club.linkedin_url, external: true });
  if (email) links.push({ label: "Email the club", href: `mailto:${email}`, external: false });
  links.push({ label: "View on Blueprint", href: club.blueprint_url, external: true });
  // The first link is the most direct way in; give it the solid maroon style.
  links[0].primary = true;

  return (
    <Section title="Get involved">
      <ul className="flex flex-wrap gap-3">
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`inline-flex min-h-11 items-center rounded-full px-5 text-[0.95rem] no-underline ${
                l.primary
                  ? "bg-maroon text-paper hover:bg-maroon-dark hover:text-paper"
                  : "border border-maroon/60 text-maroon hover:bg-tint"
              }`}
            >
              {l.label}
              {l.external && (
                <>
                  <span aria-hidden="true" className="ml-1.5 text-[0.85em]">
                    &#8599;
                  </span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </>
              )}
            </a>
          </li>
        ))}
      </ul>
      {email && <p className="mt-3 text-[0.9rem] text-ink-2">{email}</p>}
    </Section>
  );
}
