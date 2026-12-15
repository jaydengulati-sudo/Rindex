import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-20 text-center">
      <p className="label-caps text-ink-2">Page not found</p>
      <h1 className="mt-2 text-[2.4rem]">We couldn&rsquo;t find that page.</h1>
      <p className="mt-3 text-ink-2">The club may have changed its name, or the link may be out of date.</p>
      <Link
        href="/clubs"
        className="mt-8 inline-flex min-h-11 items-center rounded-full bg-maroon px-6 text-paper no-underline hover:bg-maroon-dark hover:text-paper"
      >
        Browse all clubs
      </Link>
    </div>
  );
}
