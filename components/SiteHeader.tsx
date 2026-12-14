import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="border-b border-maroon/30">
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-5 py-4">
        <Link href="/" className="group no-underline" aria-label="The UChicago Rindex, home">
          <span className="block font-heading text-[0.8rem] tracking-[0.06em] text-ink-2 [font-variant:small-caps]">
            The UChicago
          </span>
          <span className="-mt-1 block font-heading text-3xl text-maroon group-hover:text-maroon-dark">
            Rindex
          </span>
        </Link>
        <nav aria-label="Main" className="flex gap-1 text-[0.95rem]">
          <Link href="/clubs" className="px-2 py-2.5 text-ink hover:text-maroon">
            Clubs
          </Link>
          <Link href="/match" className="px-2 py-2.5 text-ink hover:text-maroon">
            Match
          </Link>
          <Link href="/about" className="px-2 py-2.5 text-ink hover:text-maroon">
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}
