import type { MetadataRoute } from "next";
import { clubs, taxonomy } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/clubs", "/match", "/about"].map((path) => ({ url: `${SITE_URL}${path}` }));
  const tracks = taxonomy.career_tracks.map((t) => ({ url: `${SITE_URL}/tracks/${t.id}` }));
  const clubPages = clubs.map((c) => ({ url: `${SITE_URL}/clubs/${c.slug}`, lastModified: c.last_verified }));
  return [...pages, ...tracks, ...clubPages];
}
