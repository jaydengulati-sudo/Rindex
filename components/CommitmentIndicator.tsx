import type { Commitment } from "@/lib/types";

const DOT: Record<Exclude<Commitment, "unrated">, string> = {
  low: "bg-commit-low",
  medium: "bg-commit-medium",
  high: "bg-commit-high",
};
const WORD: Record<Exclude<Commitment, "unrated">, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

/** Small colored dot plus a word. Renders nothing for unrated clubs. */
export default function CommitmentIndicator({
  level,
  suffix = " commitment",
}: {
  level: Commitment;
  suffix?: string;
}) {
  if (level === "unrated") return null;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2 w-2 shrink-0 rounded-full ${DOT[level]}`} aria-hidden="true" />
      <span>
        {WORD[level]}
        <span className="sr-only">{suffix}</span>
      </span>
    </span>
  );
}
