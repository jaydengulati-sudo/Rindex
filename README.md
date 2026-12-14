# The UChicago Rindex

A fast, mobile-first directory that helps UChicago students find Recognized
Student Organizations by career track, commitment level and interest.

Independent student project. Not affiliated with, endorsed by, or sponsored by
the University of Chicago.

## Run it on your computer

You need [Node.js](https://nodejs.org) version 20 or newer.

```bash
npm install      # first time only: downloads the libraries
npm run dev      # starts the site at http://localhost:3000
```

Press `Ctrl + C` in the terminal to stop it.

While `npm run dev` is running, a small "Font (dev)" dropdown in the bottom
right corner lets you switch between the four font options. It never appears
on the live site.

## Other commands

```bash
npm run build    # builds the production version (Vercel runs this too)
npm run lint     # checks the code for common mistakes
```

## Where things live

| Path | What it is |
| --- | --- |
| `app/` | Pages. Each folder is a URL. |
| `app/globals.css` | Colors, fonts and base styles (the design tokens). |
| `components/` | Reusable pieces: header, footer, cards. |
| `data/` | Club data and taxonomy (added in Milestone 2). |
| `scripts/` | Data tools (added in Milestone 2). |
