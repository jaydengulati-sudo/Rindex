import type { Metadata } from "next";
import MatchClient from "@/components/match/MatchClient";

export const metadata: Metadata = {
  title: "Career Match",
  description:
    "Describe the career you want and get a short list of UChicago student organizations to look at, grouped by career track.",
};

export default function MatchPage() {
  return <MatchClient />;
}
