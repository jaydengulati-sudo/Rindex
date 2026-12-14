/*
  auto-tag (optional helper): suggests career tracks for clubs that
  have none yet.

  Run:   npm run auto-tag

  For every row in data/clubs.csv with an EMPTY career_tracks cell, it
  reads the name, summary, description, keywords and Blueprint category,
  matches them against the synonyms in data/taxonomy.json, and writes
  up to 3 suggestions into a "suggested_tracks" column.

  It NEVER changes career_tracks. Review each suggestion, then copy the
  ones you agree with into career_tracks yourself. Rows that already
  have career_tracks are left alone.
*/
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsvObjects, stringifyCsv } from "../lib/csv.ts";
import { matchTracks } from "../lib/normalize.ts";
import type { Taxonomy } from "../lib/types.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CSV_PATH = join(ROOT, "data", "clubs.csv");
const taxonomy: Taxonomy = JSON.parse(readFileSync(join(ROOT, "data", "taxonomy.json"), "utf8"));

const { headers, records } = parseCsvObjects(readFileSync(CSV_PATH, "utf8"));
const outHeaders = headers.includes("suggested_tracks") ? headers : [...headers, "suggested_tracks"];

let suggested = 0;
let noMatch = 0;
let skipped = 0;

for (const r of records) {
  if (r.career_tracks) {
    skipped++;
    continue;
  }
  const text = [r.name, r.summary, r.description, r.keywords, r.blueprint_category]
    .filter(Boolean)
    .join(" ")
    .replace(/\|/g, " ");
  // "general" is a fallback, not something to detect from keywords.
  const matches = matchTracks(text, taxonomy.career_tracks).filter((m) => m.id !== "general");
  const top = matches.slice(0, 3).map((m) => m.id);
  r.suggested_tracks = top.length ? top.join("|") : "general";
  if (top.length) suggested++;
  else noMatch++;
  console.log(`  ${(r.name || r.slug).padEnd(40)} -> ${r.suggested_tracks}`);
}

writeFileSync(CSV_PATH, stringifyCsv(outHeaders, records));
console.log(
  `\nauto-tag: ${suggested} suggested, ${noMatch} with no keyword match (marked "general"), ` +
    `${skipped} already tagged and left alone.\nReview the suggested_tracks column in data/clubs.csv.\n`,
);
