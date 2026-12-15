/*
  Data types for Rindex (spec Section 5).
  clubs.json and taxonomy.json follow these shapes exactly.
*/

export type TrackId =
  | "finance"
  | "consulting"
  | "entrepreneurship"
  | "tech"
  | "prehealth"
  | "life-sciences"
  | "physical-sciences"
  | "law"
  | "policy"
  | "media"
  | "arts"
  | "education"
  | "general";

export type ClubTypeId =
  | "professional"
  | "academic"
  | "cultural"
  | "service"
  | "performance"
  | "media"
  | "political"
  | "religious"
  | "social"
  | "sports"
  | "governance";

export type Commitment = "low" | "medium" | "high" | "unrated";

export type Recruiting = "open" | "application" | "audition" | "tryout" | "unknown";

export interface Club {
  slug: string;
  name: string;
  summary: string;
  description?: string;
  blueprint_category: string[];
  career_tracks: TrackId[];
  club_type: ClubTypeId;
  commitment: Commitment;
  commitment_hours?: string;
  recruiting: Recruiting;
  recruiting_window?: string;
  meeting_info?: string;
  website_url?: string;
  instagram_url?: string;
  linkedin_url?: string;
  contact_email?: string;
  listhost?: string;
  bylaws_url?: string;
  blueprint_url: string;
  year_founded?: number;
  /** ISO date, YYYY-MM-DD. */
  last_verified: string;
  keywords: string[];
  /** True for made-up demo clubs. Remove once real data is loaded. */
  placeholder?: boolean;
}

/** Shape of data/clubs.json. */
export interface ClubsFile {
  _note: string;
  generated_at: string;
  clubs: Club[];
}

export interface TaxonomyEntry<Id extends string = string> {
  id: Id;
  label: string;
  description: string;
  synonyms: string[];
}

export interface Track extends TaxonomyEntry<TrackId> {
  /** Compact name for chips, e.g. "Pre-Health". */
  short_label: string;
  /** Career Match adds +1 for "professional" clubs only when this is true. */
  career_oriented: boolean;
  /** Nearby tracks Career Match draws on when this track has few clubs. */
  related_tracks: TrackId[];
}

export interface CommitmentLevel extends TaxonomyEntry<Commitment> {
  /** Sort order: low first, unrated last. */
  order: number;
}

export interface RecruitingStyle extends TaxonomyEntry<Recruiting> {
  /** Short word for club cards, e.g. "Open" or "Applies". */
  short_label: string;
}

export interface ClubType extends TaxonomyEntry<ClubTypeId> {
  /** Compact name for filter chips, e.g. "Academic". */
  short_label: string;
}

export interface Taxonomy {
  career_tracks: Track[];
  club_types: ClubType[];
  commitment_levels: CommitmentLevel[];
  recruiting_styles: RecruitingStyle[];
}
