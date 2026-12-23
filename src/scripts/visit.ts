/**
 * The visit counter: each view of a page sends the portal one request, saying
 * which page it was and what kind of place the visitor came from (README ›
 * "The visit counter").
 *
 * The page's word and the portal's address come from BaseLayout.astro as data
 * attributes. Importing SITE here would share a module with EmailCapture's
 * script, and Astro writes a script into the page only while it shares nothing:
 * both would become files for every page to fetch.
 */
import type { VisitSource } from "../data/visits";

// Tested on the referrer's host, which is a package name when an Android app opened the link.
// Google is matched by its search hosts alone: Gmail, Docs and Messages carry its name too, as mail.yandex does.
const SEARCH =
  /^((www|gemini)\.)?google\.|^(?!mail\.)(.+\.)?(googlequicksearchbox|search\.brave|search\.yahoo|bing|duckduckgo|ecosia|qwant|startpage|baidu|yandex|kagi|chatgpt|perplexity|claude|copilot)(\.|$)/;
const SOCIAL = /^(t\.co|x\.com)$|(^|\.)(facebook|instagram|linkedin|lnkd|twitter|reddit|youtube|pinterest|tiktok|threads|bsky|whatsapp)(\.|$)/;

/** The referrer itself never leaves the browser, only the word this returns. */
const sourceOf = (referrer: string): VisitSource => {
  if (!referrer) return "direct";
  const host = new URL(referrer).hostname;
  if (`.${host}`.endsWith(`.${location.hostname}`)) return "own_site";
  if (SEARCH.test(host)) return "search";
  return SOCIAL.test(host) ? "social" : "other_site";
};

const countVisit = async () => {
  const { page, visitUrl } = document.body.dataset;
  try {
    // Not sendBeacon: it always sends the portal's cookies and stores any it answers with.
    await fetch(visitUrl!, {
      method: "POST",
      mode: "no-cors",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      keepalive: true, // still sent when the visitor leaves at once
      body: new URLSearchParams({ page: page!, source: sourceOf(document.referrer) }),
    });
  } catch {
    // The visitor loses nothing, so there is nothing to say or retry.
  }
};

// Reload, Back and Forward show a page that was already counted. So does the
// back/forward cache, which never runs this again: don't count on `pageshow`.
const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
const isNewView = navigation?.type !== "reload" && navigation?.type !== "back_forward";

// Only the live site counts, not a deploy preview, localhost or the merge gate.
if (location.origin === import.meta.env.SITE && isNewView) {
  // A browser may load a page ahead of time and never show it.
  if ("prerendering" in document && document.prerendering) document.addEventListener("prerenderingchange", countVisit, { once: true });
  else countVisit();
}
