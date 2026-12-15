/*
  Site-wide settings. Change these in one place.
*/

/**
 * Google Form where clubs request corrections.
 * TODO (Jayden): replace with the real form link once it exists.
 */
export const CORRECTION_FORM_URL = "https://forms.gle/REPLACE-WITH-RINDEX-FORM";

export const SITE_NAME = "The UChicago Rindex";
export const SHORT_NAME = "Rindex";

/**
 * The site's public address, used for the sitemap and link previews.
 * Vercel provides VERCEL_PROJECT_PRODUCTION_URL automatically at build
 * time. Set NEXT_PUBLIC_SITE_URL in Vercel to override it (for example,
 * once you add a custom domain).
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
