/**
 * The words the visit counter sends: which page it was, and what kind of place
 * the visitor came from (README › "The visit counter"). They are a contract
 * with the portal (open_ims microservices/ims/shared/schemas/zod/visits.ts): it
 * refuses a word it doesn't know, so a new one is added and deployed there first.
 */

/** One per page; BaseLayout.astro won't build a page without its word. */
export const VISIT_PAGES = ["home", "features", "roadmap", "contact", "updates", "not_found"] as const;
export type VisitPage = (typeof VISIT_PAGES)[number];

/** What a link we share says of itself: `stocklore.app/?from=ad` (README › "Links to share"). */
export const CAMPAIGN_SOURCES = ["ad", "newsletter", "qr_code"] as const;

/** `own_site` is this site or the portal; `direct` means the browser named no other page. */
export type VisitSource = "own_site" | "search" | "social" | "other_site" | "direct" | (typeof CAMPAIGN_SOURCES)[number];
