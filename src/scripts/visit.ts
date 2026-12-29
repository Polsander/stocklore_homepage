/**
 * The visit counter: each view of a page sends the portal one request, saying
 * which page it was and what kind of place the visitor came from (README ›
 * "The visit counter"). A browser that pressed "Allow" adds its id.
 *
 * The page's word and the portal's address come from BaseLayout.astro as data
 * attributes. Importing SITE here would share a module with EmailCapture's
 * script, and Astro writes a script into the page only while it shares nothing:
 * both would become files for every page to fetch. ./visitor and ../data/visits
 * are this script's alone, so they are written in with it.
 */
import { CAMPAIGN_SOURCES, type VisitSource } from "../data/visits";
import { allowedId, askVisitor, forgotten, unforgotten } from "./visitor";

// Tested on the referrer's host, which is a package name when an Android app opened the link.
// Google is matched by its search hosts alone: Gmail, Docs and Messages carry its name too, as mail.yandex does.
const SEARCH =
  /^((www|gemini)\.)?google\.|^(?!mail\.)(.+\.)?(googlequicksearchbox|search\.brave|search\.yahoo|bing|duckduckgo|ecosia|qwant|startpage|baidu|yandex|kagi|chatgpt|perplexity|claude|copilot)(\.|$)/;
const SOCIAL = /^(t\.co|x\.com)$|(^|\.)(facebook|instagram|linkedin|lnkd|twitter|reddit|youtube|pinterest|tiktok|threads|bsky|whatsapp)(\.|$)/;

/** The referrer itself never leaves the browser, only the word this returns. A link of ours that names itself wins. */
const sourceOf = (referrer: string): VisitSource => {
  const from = new URLSearchParams(location.search).get("from");
  const campaign = CAMPAIGN_SOURCES.find((word) => word === from);
  if (campaign) return campaign;
  if (!referrer) return "direct";
  const host = new URL(referrer).hostname;
  if (`.${host}`.endsWith(`.${location.hostname}`)) return "own_site";
  if (SEARCH.test(host)) return "search";
  return SOCIAL.test(host) ? "social" : "other_site";
};

// Reload, Back and Forward show a page that was already counted.
const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
const isNewView = navigation?.type !== "reload" && navigation?.type !== "back_forward";

// Only the live site sends anything, not a deploy preview, localhost or the merge gate.
const isLive = location.origin === import.meta.env.SITE;
const { page, visitUrl } = document.body.dataset;
const view = `${visitUrl}?${new URLSearchParams({ page: page!, source: sourceOf(document.referrer) })}`;

/**
 * Answers the portal's status, or 0 when it could not be read. A visitor's id goes in the body: an address is written
 * down by every server it passes.
 */
const send = async (url: string, body?: { visitor_id: string; counted?: true }): Promise<number> => {
  if (!isLive) return 0;
  // Not sendBeacon: it always sends the portal's cookies and stores any it answers with.
  return fetch(url, {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true, // still sent when the visitor leaves at once
    ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { mode: "no-cors" as const }),
  }).then(
    ({ status }) => status,
    () => 0,
  );
};

/**
 * Have the portal delete what it kept under an id. A lost view costs the visitor nothing and is let go; this was
 * promised, so it is asked for until the portal confirms it: on this page at growing intervals, and on every page after.
 */
const forget = async (visitor_id: string, wait = 5_000): Promise<void> => {
  const status = await send(`${visitUrl}/forget`, { visitor_id });
  // Nothing was ever kept for a site that isn't live, nor under what the portal says is no id (400).
  if (!isLive || status === 204 || status === 400) forgotten(visitor_id);
  else setTimeout(() => forget(visitor_id, wait * 2), wait);
};
unforgotten().forEach((visitor_id) => forget(visitor_id));

askVisitor({
  // This page was counted as it opened, before anybody was asked.
  onAllow: (visitor_id) => send(view, { visitor_id, counted: true }),
  onWithdraw: (visitor_id) => forget(visitor_id),
});

if (isNewView) {
  const visitor_id = allowedId();
  send(view, visitor_id ? { visitor_id } : undefined);
}
