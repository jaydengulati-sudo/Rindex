import { hasPlaceholders } from "@/lib/data";

/** Shown only while data/clubs.csv still contains made-up demo clubs. */
export default function PlaceholderNotice({ className = "" }: { className?: string }) {
  if (!hasPlaceholders) return null;
  return (
    <p className={`rounded-sm border border-commit-medium/60 bg-subtle px-4 py-2.5 text-[0.9rem] text-ink-2 ${className}`}>
      Preview: the clubs listed here are made-up placeholders used to test the site. Real listings are coming soon.
    </p>
  );
}
