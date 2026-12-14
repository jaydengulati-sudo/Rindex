import type { Metadata } from "next";
import Directory from "@/components/directory/Directory";
import { clubs } from "@/lib/data";

export const metadata: Metadata = {
  title: "All clubs",
  description:
    "Browse every UChicago Recognized Student Organization on one page. Filter by career track, club type, commitment level and recruiting style.",
};

export default function ClubsPage() {
  return <Directory clubs={clubs} />;
}
