# The UChicago Rindex

A fast, mobile-first directory that helps UChicago students find Recognized
Student Organizations by career track, commitment level and interest.

Independent student project. Not affiliated with, endorsed by, or sponsored by
the University of Chicago.

## Run it on your computer

You need [Node.js](https://nodejs.org) version 22.18 or newer (the data scripts rely on it).

```bash
npm install      # first time only: downloads the libraries
npm run dev      # starts the site at http://localhost:3000
```

Press `Ctrl + C` in the terminal to stop it.

The site uses EB Garamond for headings and Source Serif 4 for body text
(font option B), loaded through `next/font/google`.

## Other commands

```bash
npm run build    # builds the production version (Vercel runs this too)
npm run lint     # checks the code for common mistakes
npm run test:search  # checks that searches like "premed" and "consultng" work
npm run test:match   # checks Career Match on the test phrases from the spec
```

## How search works

Search runs in the browser, so it is instant and needs no server.

1. The query is cleaned up: lowercase, hyphens and punctuation removed
   ("Pre-Med" becomes "pre med").
2. It is matched against each career track's **synonyms** in
   `data/taxonomy.json`. "premed", "mcat" and "doctor" all point to
   Medicine & Pre-Health. Clubs in a matched track get a boost.
3. Fuse.js does a typo-tolerant search over club names, keywords, track
   names, summaries and club types, so "consultng" still finds consulting.

To teach search a new word, add it to the right track's `synonyms` list in
`data/taxonomy.json`, then run `npm run test:search`.

## Where things live

| Path | What it is |
| --- | --- |
| `app/` | Pages. Each folder is a URL. |
| `app/globals.css` | Colors, fonts and base styles (the design tokens). |
| `components/` | Reusable pieces: header, footer, cards. |
| `data/clubs.csv` | The club list. **This is the file you edit.** |
| `data/clubs.json` | Generated from the CSV. Never edit by hand. |
| `data/taxonomy.json` | Career tracks, club types, commitment levels and search synonyms. |
| `lib/` | Shared code: data types, data access, text matching. |
| `scripts/` | Data tools (see below). |

## How Career Match works

Career Match (`/match`) is rules-based and runs in the browser. The logic is
in `lib/match.ts`, in one function called `getRecommendations`, so a later
version can swap in an AI model without changing the page.

1. The student's words are matched against each career track's synonyms in
   `data/taxonomy.json`. Quick-pick chips count as strong matches.
2. The top 1 to 3 tracks are kept.
3. Clubs score +3 per matching track, +1 if pre-professional, and +1 if
   their keywords appear in what the student typed.
4. It returns 5 to 8 clubs grouped by track. If a track has too few clubs,
   it tops up from that track's `related_tracks` in `taxonomy.json`.

## Adding or editing a club

All club data lives in **`data/clubs.csv`**, one row per club. The site reads
`data/clubs.json`, which a script builds from the CSV.

1. Open `data/clubs.csv` in Excel, Numbers or Google Sheets.
2. Add a row or change the cells you need (column guide below).
3. Save it as **CSV** (in Excel: "CSV UTF-8"). Keep the file name `clubs.csv`.
4. In a terminal in the project folder, run:

   ```bash
   npm run data
   ```

   This checks every row and prints a report. Lines marked `x` are errors and
   must be fixed; the JSON file is not updated until there are none. Lines
   marked `!` are warnings worth reading. To check without writing anything,
   use `npm run data:check`.
5. Commit and push both `clubs.csv` and `clubs.json`. Vercel redeploys on its own.

### Column guide

| Column | Required | What to put |
| --- | --- | --- |
| `slug` | yes | The end of the Blueprint address: `blueprint.uchicago.edu/organization/`**`this-part`**. Lowercase, hyphens. Must be unique. |
| `name` | yes | Club name. |
| `summary` | yes | One or two sentences in our own words (or approved by the club). |
| `description` | | Longer text. |
| `blueprint_category` | | Blueprint's category, for reference. |
| `career_tracks` | yes | 1 to 3 track ids from `taxonomy.json`, e.g. `finance\|consulting`. |
| `club_type` | yes | One id: `professional`, `academic`, `cultural`, `service`, `performance`, `media`, `political`, `religious`, `social`, `sports`, `governance`. |
| `commitment` | | `low`, `medium`, `high`. Leave blank if not surveyed (becomes `unrated`). |
| `commitment_hours` | | e.g. `2-4 hrs/week`. |
| `recruiting` | | `open`, `application`, `audition`, `tryout`. Leave blank if not known (becomes `unknown`). |
| `recruiting_window` | | e.g. `Weeks 1-3, Autumn`. |
| `meeting_info` | | e.g. `Tuesdays, 7 pm`. Leave blank if unknown. |
| `website_url`, `instagram_url`, `linkedin_url` | | Full addresses starting with `https://`. |
| `contact_email`, `listhost` | | Public club addresses only. Never a personal student email unless the club gave it to us. |
| `bylaws_url` | | Link to the bylaws file **on Blueprint**. Never upload a copy anywhere. |
| `blueprint_url` | yes | The club's Blueprint page. |
| `year_founded` | | A year, e.g. `2009`. |
| `last_verified` | yes | Date you last checked the row, as `YYYY-MM-DD`. |
| `keywords` | | Extra search words, e.g. `mcat\|shadowing`. |
| `placeholder` | | `true` only for made-up demo clubs. |

Lists use a `|` between values. Leave a cell **blank** when you don't know the
answer. The site hides blank fields, and the script treats filler like
"No Response", "N/A" or "null" as blank.

### Suggesting career tracks automatically (optional)

For new rows with an empty `career_tracks` cell, run:

```bash
npm run auto-tag
```

It writes up to three guesses into a `suggested_tracks` column, based on the
club's text and the synonyms in `taxonomy.json`. It never touches
`career_tracks`. Review each guess and copy the ones you agree with into
`career_tracks` yourself.

### About the current data

The 25 clubs in `data/clubs.csv` are **made-up placeholders** (`placeholder`
is `true`) so the site can be built and tested. Their links point to
example.org or to Blueprint addresses that do not exist. Replace them with
real clubs before launch.

## Before going public

These are the open items from the build. None of them block the site from
running.

1. **Correction form.** Make the Google Form for club updates and paste its
   link into `CORRECTION_FORM_URL` in `lib/site.ts`. Until then, "Suggest an
   update" links go to a placeholder address.
2. **Real club data.** Replace the 25 placeholder rows in `data/clubs.csv`
   (see "Adding or editing a club"). The "Preview" banners disappear on their
   own once no row has `placeholder` set to `true`.
3. **Custom domain (optional).** If you add one in Vercel, also add an
   environment variable `NEXT_PUBLIC_SITE_URL` set to the full address (for
   example `https://rindex.org`) so the sitemap uses it.
4. **University approval.** Keep the footer disclaimer until the University
   gives written approval, and be ready to rename to "Rindex" alone if asked.
5. **License.** No license file has been added. Add one only after you
   confirm code ownership.
