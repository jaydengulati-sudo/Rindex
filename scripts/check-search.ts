/*
  check-search: runs the search acceptance tests from spec Section 9.

  Run:   npm run test:search

  Prints the top results for a set of queries and checks that the
  right kind of club comes first. Rerun after loading real data or
  changing synonyms in taxonomy.json.
*/
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createSearcher } from "../lib/search.ts";
import type { ClubsFile, Taxonomy, TrackId } from "../lib/types.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { clubs } = JSON.parse(readFileSync(join(ROOT, "data", "clubs.json"), "utf8")) as ClubsFile;
const taxonomy = JSON.parse(readFileSync(join(ROOT, "data", "taxonomy.json"), "utf8")) as Taxonomy;
const search = createSearcher(clubs, taxonomy);

// Each case: the query, and the track every one of the top N results must carry.
const CASES: { query: string; track: TrackId; top: number }[] = [
  { query: "premed", track: "prehealth", top: 3 },
  { query: "pre-med", track: "prehealth", top: 3 },
  { query: "pre med", track: "prehealth", top: 3 },
  { query: "medicine", track: "prehealth", top: 3 },
  { query: "consultng", track: "consulting", top: 2 },
  { query: "consulting", track: "consulting", top: 2 },
  { query: "investment banking", track: "finance", top: 3 },
  { query: "lawyer", track: "law", top: 2 },
  { query: "coding", track: "tech", top: 2 },
  { query: "startup", track: "entrepreneurship", top: 2 },
];

let failures = 0;
for (const c of CASES) {
  const r = search(c.query);
  const top = r.clubs.slice(0, c.top);
  const ok = top.length === c.top && top.every((club) => club.career_tracks.includes(c.track));
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  "${c.query}"  (${r.clubs.length} results; synonyms -> ${r.matchedTracks.join(", ") || "none"})`);
  for (const club of r.clubs.slice(0, 5)) {
    console.log(`        ${club.career_tracks.includes(c.track) ? "*" : " "} ${club.name}  [${club.career_tracks.join(", ")}]`);
  }
}

// A nonsense query should return nothing (empty state), not junk.
const junk = search("zzqxv");
if (junk.clubs.length) failures++;
console.log(`${junk.clubs.length ? "FAIL" : "PASS"}  "zzqxv" returns no results (${junk.clubs.length})`);

console.log(failures ? `\n${failures} check(s) failed.\n` : "\nAll search checks passed.\n");
process.exit(failures ? 1 : 0);
