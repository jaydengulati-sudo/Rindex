/*
  check-match: runs the Career Match acceptance tests from spec Section 9.

  Run:   npm run test:match

  For each phrase, checks that Career Match returns 5 to 8 clubs and that
  the first club belongs to the expected career track, then prints every
  group and reason so you can judge whether the picks are sensible.
*/
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getRecommendations } from "../lib/match.ts";
import type { ClubsFile, Taxonomy, TrackId } from "../lib/types.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { clubs } = JSON.parse(readFileSync(join(ROOT, "data", "clubs.json"), "utf8")) as ClubsFile;
const taxonomy = JSON.parse(readFileSync(join(ROOT, "data", "taxonomy.json"), "utf8")) as Taxonomy;

const CASES: { text: string; first: TrackId; picked?: TrackId[] }[] = [
  { text: "investment banking", first: "finance" },
  { text: "doctor", first: "prehealth" },
  { text: "startup founder", first: "entrepreneurship" },
  { text: "software engineer", first: "tech" },
  { text: "lawyer", first: "law" },
  { text: "I don't know yet", first: "general" },
  { text: "investment banking then a healthcare startup", first: "finance" },
  { text: "", first: "policy", picked: ["policy"] },
  { text: "", first: "arts", picked: ["arts"] },
];

let failures = 0;
for (const c of CASES) {
  const r = getRecommendations({ text: c.text, pickedTracks: c.picked ?? [] }, clubs, taxonomy);
  const items = r.groups.flatMap((g) => g.items);
  const firstOk = items[0]?.club.career_tracks.includes(c.first) ?? false;
  const countOk = items.length >= 5 && items.length <= 8;
  const unique = new Set(items.map((i) => i.club.slug)).size === items.length;
  const ok = r.status === "ok" && firstOk && countOk && unique;
  if (!ok) failures++;
  const label = c.text || `(chip: ${c.picked?.join(", ")})`;
  console.log(`${ok ? "PASS" : "FAIL"}  "${label}"  -> ${items.length} clubs, tracks: ${r.tracks.join(", ")}`);
  for (const g of r.groups) {
    console.log(`        ${g.title}`);
    for (const i of g.items) console.log(`          - ${i.club.name}: ${i.reason}`);
  }
}

const none = getRecommendations({ text: "asdfgh qwerty", pickedTracks: [] }, clubs, taxonomy);
if (none.status !== "no-match") failures++;
console.log(`${none.status === "no-match" ? "PASS" : "FAIL"}  "asdfgh qwerty" asks the student to pick a track (${none.status})`);

console.log(failures ? `\n${failures} check(s) failed.\n` : "\nAll Career Match checks passed.\n");
process.exit(failures ? 1 : 0);
