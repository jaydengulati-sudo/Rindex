/*
  M1 placeholder home page. Replaced by the real home page in M6.
  It shows the type scale and color tokens so fonts can be compared.
*/
export default function Home() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <p className="label-caps text-ink-2">Coming soon</p>
      <h1 className="mt-2 text-[2.5rem] md:text-5xl">The UChicago Rindex</h1>
      <p className="mt-3 font-heading text-xl text-maroon italic">
        Find your people. Find your path.
      </p>

      <hr className="my-10 border-maroon/40" />

      <h2 className="text-2xl">A quieter way to find your clubs</h2>
      <p className="mt-3 text-ink">
        Rindex will let you browse every Recognized Student Organization by career track,
        club type and time commitment, with search that forgives typos and understands
        that &ldquo;premed&rdquo; and &ldquo;pre-health&rdquo; mean the same thing.
      </p>
      <p className="mt-3 text-ink-2">
        This page is a placeholder for Milestone 1. It exists to check fonts, colors and
        deployment.
      </p>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <span className="label-caps rounded-full bg-tint px-3 py-1.5 text-maroon">
          Finance
        </span>
        <span className="label-caps rounded-full border border-line px-3 py-1.5 text-ink-2">
          Consulting
        </span>
        <span className="flex items-center gap-1.5 text-sm text-ink-2">
          <span className="h-2 w-2 rounded-full bg-commit-low" aria-hidden /> Low
        </span>
        <span className="flex items-center gap-1.5 text-sm text-ink-2">
          <span className="h-2 w-2 rounded-full bg-commit-medium" aria-hidden /> Medium
        </span>
        <span className="flex items-center gap-1.5 text-sm text-ink-2">
          <span className="h-2 w-2 rounded-full bg-commit-high" aria-hidden /> High
        </span>
      </div>
    </div>
  );
}
