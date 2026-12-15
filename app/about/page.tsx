import type { Metadata } from "next";
import Link from "next/link";
import { CORRECTION_FORM_URL } from "@/lib/site";
import PlaceholderNotice from "@/components/PlaceholderNotice";

export const metadata: Metadata = {
  title: "About",
  description:
    "What the UChicago Rindex is, where its club information comes from, and how clubs can request a correction.",
};

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-10 border-t border-maroon/30 pt-6">
      <h2 id={id} className="text-[1.6rem]">
        {title}
      </h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-8 lg:py-10">
      <p className="label-caps text-ink-2">About</p>
      <h1 className="mt-1 text-[2.4rem] md:text-5xl">What Rindex is</h1>
      <p className="mt-4 text-[1.1rem]">
        The UChicago Rindex is a student-built directory of Recognized Student Organizations. It answers the question
        most students actually have: which clubs fit the career I want, the time I have, and how do I get in?
      </p>
      <p className="mt-3">
        You can browse every club on one page, filter by career track, club type, time commitment and recruiting
        style, and search in plain words. Searching &ldquo;premed&rdquo;, &ldquo;pre-med&rdquo; or
        &ldquo;medicine&rdquo; finds the same clubs, and a typo will not leave you with nothing.
      </p>

      <PlaceholderNotice className="mt-6" />

      <Section id="sources" title="Where the information comes from">
        <ul className="list-disc space-y-2 pl-5 marker:text-maroon">
          <li>
            <strong className="font-medium">Club facts</strong> such as names, categories, meeting times and links come
            from public club pages on Blueprint and from the clubs themselves.
          </li>
          <li>
            <strong className="font-medium">Summaries</strong> are written in our own words or approved by the club.
          </li>
          <li>
            <strong className="font-medium">Commitment and recruiting</strong> details come from surveys of club
            leaders. Clubs that have not been surveyed yet are marked as not yet rated.
          </li>
          <li>
            <strong className="font-medium">Career tracks</strong> are assigned by hand after reading each
            club&rsquo;s description. A club can belong to up to three.
          </li>
          <li>
            <strong className="font-medium">Constitutions and bylaws</strong> are always linked on Blueprint, never
            copied here.
          </li>
        </ul>
        <p>
          Rindex does not list student names, officer names, rosters or personal email addresses unless a club asks us
          to publish them.
        </p>
      </Section>

      <Section id="corrections" title="For club leaders">
        <p>
          If something about your club is wrong or out of date, or you would like to share your commitment level and
          recruiting timeline, please let us know. Each club page shows when it was last verified.
        </p>
        <p>
          <a
            href={CORRECTION_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full bg-maroon px-6 text-paper no-underline hover:bg-maroon-dark hover:text-paper"
          >
            Suggest an update
            <span aria-hidden="true" className="ml-1.5 text-[0.85em]">
              &#8599;
            </span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </Section>

      <Section id="privacy" title="Privacy">
        <p>
          Rindex has no accounts and no sign-in, and it does not ask for or store any personal information. Search and
          filters run entirely in your browser.
        </p>
      </Section>

      <Section id="disclaimer" title="Disclaimer">
        <p>
          The UChicago Rindex is an independent student project and is not affiliated with, endorsed by, or sponsored
          by the University of Chicago. Club information comes from public sources and the clubs themselves.
        </p>
      </Section>

      <p className="mt-12">
        <Link href="/clubs" className="inline-flex min-h-11 items-center">
          Browse all clubs <span aria-hidden="true" className="ml-1.5">&rarr;</span>
        </Link>
      </p>
    </article>
  );
}
