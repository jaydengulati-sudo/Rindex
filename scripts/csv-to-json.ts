/*
  csv-to-json: turns data/clubs.csv into data/clubs.json.

  Run:   npm run data           (validate and write clubs.json)
         npm run data:check     (validate only, write nothing)

  Every row is checked against the schema in lib/types.ts. Errors stop
  the file from being written. Warnings are printed but do not block.
  At the end it prints which optional fields are most often missing.

  CSV conventions:
  - List fields (career_tracks, blueprint_category, keywords) use "|"
    between values, e.g. "finance|consulting".
  - Dates are YYYY-MM-DD.
  - Blank commitment becomes "unrated"; blank recruiting becomes "unknown".
  - Filler text like "No Response", "N/A" or "null" is treated as blank.
*/
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsvObjects } from "../lib/csv.ts";
import type { Club, ClubsFile, Taxonomy } from "../lib/types.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CSV_PATH = join(ROOT, "data", "clubs.csv");
const JSON_PATH = join(ROOT, "data", "clubs.json");
const TAXONOMY_PATH = join(ROOT, "data", "taxonomy.json");
const CHECK_ONLY = process.argv.includes("--check");

const taxonomy: Taxonomy = JSON.parse(readFileSync(TAXONOMY_PATH, "utf8"));
const TRACKS = new Set<string>(taxonomy.career_tracks.map((t) => t.id));
const TYPES = new Set<string>(taxonomy.club_types.map((t) => t.id));
const COMMITMENTS = new Set<string>(taxonomy.commitment_levels.map((t) => t.id));
const RECRUITING = new Set<string>(taxonomy.recruiting_styles.map((t) => t.id));

const KNOWN_COLUMNS = [
  "slug", "name", "summary", "description", "blueprint_category", "career_tracks",
  "club_type", "commitment", "commitment_hours", "recruiting", "recruiting_window",
  "meeting_info", "website_url", "instagram_url", "linkedin_url", "contact_email",
  "listhost", "bylaws_url", "blueprint_url", "year_founded", "last_verified", "keywords",
  "placeholder",
];
// Columns allowed in the CSV but not copied to clubs.json.
const HELPER_COLUMNS = ["suggested_tracks", "notes"];

const REQUIRED = ["slug", "name", "summary", "career_tracks", "club_type", "blueprint_url", "last_verified"];
const OPTIONAL_REPORT = [
  "description", "commitment_hours", "recruiting_window", "meeting_info", "website_url",
  "instagram_url", "linkedin_url", "contact_email", "listhost", "bylaws_url", "year_founded",
  "keywords",
];
const FILLER = new Set(["no response", "n/a", "na", "null", "none", "undefined", "tbd", "-", "--", "?"]);
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const errors: string[] = [];
const warnings: string[] = [];
const missingCounts: Record<string, number> = Object.fromEntries(OPTIONAL_REPORT.map((f) => [f, 0]));

function list(v: string): string[] {
  return v.split("|").map((x) => x.trim()).filter(Boolean);
}

function isUrl(v: string): boolean {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

const csvText = readFileSync(CSV_PATH, "utf8");
const { headers, records } = parseCsvObjects(csvText);

for (const h of headers) {
  if (!KNOWN_COLUMNS.includes(h) && !HELPER_COLUMNS.includes(h)) {
    warnings.push(`Unknown column "${h}" will be ignored.`);
  }
}
for (const h of REQUIRED) {
  if (!headers.includes(h)) errors.push(`Missing required column "${h}".`);
}

const seenSlugs = new Map<string, number>();
const clubs: Club[] = [];
const today = new Date().toISOString().slice(0, 10);

records.forEach((raw, index) => {
  const line = index + 2; // spreadsheet row number: row 1 is the header
  const label = `Row ${line}${raw.name ? ` (${raw.name})` : ""}`;
  const rowErrors: string[] = [];
  const err = (m: string) => rowErrors.push(`${label}: ${m}`);
  const warn = (m: string) => warnings.push(`${label}: ${m}`);

  // Clean filler text first so it can never reach the site.
  const r: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (FILLER.has(v.toLowerCase())) {
      warn(`"${k}" said "${v}", treated as blank.`);
      r[k] = "";
    } else {
      r[k] = v;
    }
  }

  for (const f of REQUIRED) if (!r[f]) err(`"${f}" is required.`);

  // slug
  if (r.slug) {
    if (!SLUG_RE.test(r.slug)) err(`slug "${r.slug}" must be lowercase letters, numbers and single hyphens.`);
    if (seenSlugs.has(r.slug)) err(`slug "${r.slug}" is a duplicate of row ${seenSlugs.get(r.slug)}.`);
    else seenSlugs.set(r.slug, line);
  }

  // taxonomy fields
  const tracks = list(r.career_tracks ?? "");
  if (r.career_tracks && (tracks.length < 1 || tracks.length > 3)) err(`career_tracks needs 1 to 3 values, found ${tracks.length}.`);
  for (const t of tracks) if (!TRACKS.has(t)) err(`career track "${t}" is not in taxonomy.json.`);
  if (r.club_type && !TYPES.has(r.club_type)) err(`club_type "${r.club_type}" is not in taxonomy.json.`);

  const commitment = r.commitment || "unrated";
  if (!COMMITMENTS.has(commitment)) err(`commitment "${r.commitment}" must be low, medium, high or unrated.`);
  const recruiting = r.recruiting || "unknown";
  if (!RECRUITING.has(recruiting)) err(`recruiting "${r.recruiting}" must be open, application, audition, tryout or unknown.`);

  // links
  for (const f of ["website_url", "instagram_url", "linkedin_url", "bylaws_url", "blueprint_url"]) {
    if (r[f] && !isUrl(r[f])) err(`${f} "${r[f]}" is not a valid web address (must start with https://).`);
  }
  if (r.blueprint_url && isUrl(r.blueprint_url) && new URL(r.blueprint_url).hostname !== "blueprint.uchicago.edu") {
    warn(`blueprint_url is not on blueprint.uchicago.edu.`);
  }
  if (r.bylaws_url && isUrl(r.bylaws_url) && new URL(r.bylaws_url).hostname !== "blueprint.uchicago.edu") {
    warn(`bylaws_url should link to the file on Blueprint, not a copy hosted elsewhere.`);
  }
  for (const f of ["contact_email", "listhost"]) {
    if (r[f] && !EMAIL_RE.test(r[f])) err(`${f} "${r[f]}" is not a valid email address.`);
  }

  // numbers and dates
  let year: number | undefined;
  if (r.year_founded) {
    year = Number(r.year_founded);
    const thisYear = new Date().getFullYear();
    if (!Number.isInteger(year) || year < 1890 || year > thisYear) {
      err(`year_founded "${r.year_founded}" must be a year between 1890 and ${thisYear}.`);
    }
  }
  if (r.last_verified) {
    const valid = DATE_RE.test(r.last_verified) && !Number.isNaN(Date.parse(r.last_verified));
    if (!valid) err(`last_verified "${r.last_verified}" must be a date like 2026-12-14.`);
    else if (r.last_verified > today) warn(`last_verified ${r.last_verified} is in the future.`);
  }

  if (r.summary && r.summary.length > 280) warn(`summary is ${r.summary.length} characters; aim for 1 to 2 sentences.`);
  if (commitment === "unrated" && r.commitment_hours) warn(`has commitment_hours but commitment is unrated.`);

  for (const f of OPTIONAL_REPORT) if (!r[f]) missingCounts[f]++;

  if (rowErrors.length) {
    errors.push(...rowErrors);
    return;
  }

  // Build the club with only non-empty optional fields.
  const club: Club = {
    slug: r.slug,
    name: r.name,
    summary: r.summary,
    blueprint_category: list(r.blueprint_category ?? ""),
    career_tracks: tracks as Club["career_tracks"],
    club_type: r.club_type as Club["club_type"],
    commitment: commitment as Club["commitment"],
    recruiting: recruiting as Club["recruiting"],
    blueprint_url: r.blueprint_url,
    last_verified: r.last_verified,
    keywords: list(r.keywords ?? ""),
  };
  const optionalText = [
    "description", "commitment_hours", "recruiting_window", "meeting_info", "website_url",
    "instagram_url", "linkedin_url", "contact_email", "listhost", "bylaws_url",
  ] as const;
  for (const f of optionalText) if (r[f]) club[f] = r[f];
  if (year !== undefined) club.year_founded = year;
  if (["true", "yes", "1"].includes((r.placeholder ?? "").toLowerCase())) club.placeholder = true;

  clubs.push(club);
});

// ---------- Report ----------
const total = records.length;
const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);

console.log(`\nRindex data check: ${total} rows in data/clubs.csv\n`);

if (errors.length) {
  console.log(`ERRORS (${errors.length}). Fix these before clubs.json can be written:`);
  for (const e of errors) console.log(`  x ${e}`);
  console.log("");
}
if (warnings.length) {
  console.log(`Warnings (${warnings.length}). Worth a look, but not blocking:`);
  for (const w of warnings) console.log(`  ! ${w}`);
  console.log("");
}

console.log("Missing optional fields (hidden on the site when blank):");
for (const f of OPTIONAL_REPORT) {
  if (missingCounts[f]) console.log(`  ${f.padEnd(18)} ${String(missingCounts[f]).padStart(4)} rows (${pct(missingCounts[f])}%)`);
}
const unrated = clubs.filter((c) => c.commitment === "unrated").length;
const unknown = clubs.filter((c) => c.recruiting === "unknown").length;
console.log(`  ${"commitment".padEnd(18)} ${String(unrated).padStart(4)} rows unrated`);
console.log(`  ${"recruiting".padEnd(18)} ${String(unknown).padStart(4)} rows unknown`);

console.log("\nClubs per career track (aim for about 8 to 40 each with real data):");
for (const t of taxonomy.career_tracks) {
  const n = clubs.filter((c) => c.career_tracks.includes(t.id)).length;
  console.log(`  ${t.id.padEnd(18)} ${String(n).padStart(4)}`);
}

if (errors.length) {
  console.log(`\nclubs.json was NOT written because of ${errors.length} error(s).\n`);
  process.exit(1);
}

if (CHECK_ONLY) {
  console.log("\nCheck passed. Nothing written (--check).\n");
} else {
  const placeholders = clubs.filter((c) => c.placeholder).length;
  const out: ClubsFile = {
    _note:
      "GENERATED FILE. Do not edit by hand. Edit data/clubs.csv, then run `npm run data`." +
      (placeholders ? ` Contains ${placeholders} PLACEHOLDER clubs (placeholder: true) that are made up for testing.` : ""),
    generated_at: new Date().toISOString(),
    clubs: clubs.sort((a, b) => a.name.localeCompare(b.name)),
  };
  writeFileSync(JSON_PATH, JSON.stringify(out, null, 2) + "\n");
  console.log(`\nWrote ${clubs.length} clubs to data/clubs.json.\n`);
}
