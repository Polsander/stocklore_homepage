/**
 * Site validation harness — the merge gate from docs/REDESIGN_PLAN.md §10.
 *
 * For every page × theme × device in the matrix:
 *   1. asserts zero horizontal overflow (scrollWidth ≤ clientWidth), and
 *   2. runs axe-core (serious/critical violations fail the run) on a
 *      desktop + phone subset.
 * Once per page (desktop), it also guards the hand-off to the portal:
 *   3. every link into the portal lands on one of its signed-out screens, and a
 *      link that names one ("Sign in", "Get started", …) lands on that one;
 *   4. every sign-up form is a plain GET to /register whose one field is
 *      `email`, and submitting it really arrives URL-encoded.
 * And once per run:
 *   5. /favicon.svg is still a byte-for-byte copy of the portal's mark;
 *   6. each view of the live site sends the portal one visit, which says which
 *      page it was and what kind of place the visitor came from, and no more;
 *   7. nobody is remembered before pressing "Allow", the two answers are equal,
 *      the answer is kept, and taking it back tells the portal to forget,
 *      again and again until the portal says that it did.
 *
 * Usage:  node scripts/site-check.mjs [baseUrl]     (default http://localhost:8788)
 *   env:  SCREENSHOT_DIR=/path  → also saves review screenshots.
 */
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:8788";
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR;

// Every page, and the word the visit counter sends for it (README › "The visit counter").
const PAGE_WORDS = { "/": "home", "/features/": "features", "/roadmap/": "roadmap", "/contact/": "contact", "/email/": "updates", "/404.html": "not_found" };
const PAGES = Object.keys(PAGE_WORDS);
// The site is light-only by design decision (see docs/REDESIGN_PLAN.md addendum).
const THEMES = ["light"];

// REDESIGN_PLAN.md §10.1 device matrix (CSS px)
const DEVICES = [
  { name: "reflow-320", width: 320, height: 568 },
  { name: "iphone-se", width: 375, height: 667 },
  { name: "android-small", width: 360, height: 640 },
  { name: "iphone-14", width: 390, height: 844 },
  { name: "iphone-16", width: 393, height: 852 },
  { name: "iphone-pro-max", width: 430, height: 932 },
  { name: "pixel-8", width: 412, height: 915 },
  { name: "galaxy-s24", width: 384, height: 832 },
  { name: "iphone-14-landscape", width: 844, height: 390 },
  { name: "ipad-mini", width: 768, height: 1024 },
  { name: "ipad-landscape", width: 1024, height: 768 },
  { name: "desktop", width: 1440, height: 900 },
  { name: "desktop-xl", width: 1920, height: 1080 },
];

// axe runs on this subset (every page × theme, two representative widths)
const AXE_DEVICES = new Set(["iphone-14", "desktop"]);

// The portal's signed-out screens are a fixed contract (open_ims
// client/README.md › "Signed-out screens"). Pinned here rather than imported
// from src/data/site.ts, so a wrong constant there fails too.
const PORTAL = "https://portal.stocklore.app";
const PORTAL_HOST = new URL(PORTAL).host;
const PORTAL_SCREENS = {
  signIn: `${PORTAL}/`,
  register: `${PORTAL}/register`,
  terms: `${PORTAL}/terms`,
  privacy: `${PORTAL}/privacy`,
};
// A link that says where it goes has to go there — "Get started" landing on
// the sign-in form is the bug this guard exists for.
const LINK_INTENTS = [
  [/get started|start free|start now|sign up|create|claim/i, PORTAL_SCREENS.register],
  [/sign in|log in|open the app/i, PORTAL_SCREENS.signIn],
  [/terms/i, PORTAL_SCREENS.terms],
  [/privacy/i, PORTAL_SCREENS.privacy],
];
const SIGNUP_FORMS = `form[data-signup-form], form[action^="${PORTAL}"]`;
// Plus-addressing is the encoding trap: an unencoded `+` decodes to a space.
const PROBE_EMAIL = "Jordan+Test@Northwind.co";
const PROBE_LANDING = `${PORTAL_SCREENS.register}?email=Jordan%2BTest%40Northwind.co`;

// The visit counter's contract with the portal, pinned here like the screens
// above. Only the live site counts, wherever else this build may be opened.
const LIVE = "https://stocklore.app";
const PREVIEW = "https://deploy-preview-1--stocklore.netlify.app";
const VISIT_URL = `${PORTAL}/api/server/visit`;
const VISIT_SOURCES = {
  [`${PORTAL}/`]: "own_site",
  "https://www.google.ca/": "search",
  "https://l.facebook.com/": "social",
  // Near misses: Gmail is Google but not its search, and the last host only ends like ours.
  "https://mail.google.com/": "other_site",
  "https://notstocklore.app/": "other_site",
};
// A link we share says what it is, whatever the browser names; a word we never gave out says nothing.
const SHARED_LINKS = { "?from=ad": "ad", "?from=newsletter": "newsletter", "?from=qr_code": "qr_code", "?from=else": "search" };
const VISITOR_COOKIE = "stocklore_visitor";
const UNFORGOTTEN_COOKIE = "stocklore_forget";
const VISITOR_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// public/favicon.svg is a byte-for-byte copy of the portal's mark (open_ims
// microservices/ims/client/src/assets/public/svgs/logo.svg). A re-traced or
// minified copy silently drops the dog's eye and nose, which are <ellipse> and
// <rect> elements. A new mark means copying the file again AND updating this.
const FAVICON_SHA256 = "ffcb0f6810781fa5690b5c2b97edbd399f598701fb28f6de9bcaa8543f4fdfa0";

const failures = [];
let checks = 0;

/** Guards 3 and 4 on the loaded page. Leaves the page reloaded at `path`. */
async function portalHandoffFailures(page, path) {
  const out = [];
  const { links, forms } = await page.evaluate(
    ({ host, formSelector }) => ({
      links: [...document.querySelectorAll("a[href]")]
        .filter((a) => new URL(a.href).host === host)
        .map((a) => ({ href: a.getAttribute("href"), text: a.textContent.replace(/\s+/g, " ").trim() })),
      forms: [...document.querySelectorAll(formSelector)].map((form) => ({
        method: form.getAttribute("method"),
        action: form.getAttribute("action"),
        fields: [...form.elements].filter((el) => el.name).map((el) => el.name),
      })),
    }),
    { host: PORTAL_HOST, formSelector: SIGNUP_FORMS },
  );

  const screens = Object.values(PORTAL_SCREENS);
  checks++;
  for (const { href, text } of links) {
    const intended = LINK_INTENTS.find(([pattern]) => pattern.test(text))?.[1];
    if (!screens.includes(href)) out.push(`PORTAL-LINK ${path} "${text}" → ${href} is not one of ${screens.join(", ")}`);
    else if (intended && href !== intended) out.push(`PORTAL-LINK ${path} "${text}" → ${href}, expected ${intended}`);
  }

  for (const [i, form] of forms.entries()) {
    const at = `${path} sign-up form #${i + 1}`;
    const before = out.length;
    checks++;
    if (form.method?.toLowerCase() !== "get") out.push(`SIGNUP-FORM ${at} method="${form.method}", expected "get"`);
    if (form.action !== PORTAL_SCREENS.register) out.push(`SIGNUP-FORM ${at} action="${form.action}", expected "${PORTAL_SCREENS.register}"`);
    if (form.fields.join() !== "email") out.push(`SIGNUP-FORM ${at} named fields [${form.fields.join(", ")}], expected exactly [email]`);
    if (out.length > before) continue;

    // Submit it for real (the portal is stubbed): no script may block or rewrite it.
    const target = page.locator(SIGNUP_FORMS).nth(i);
    try {
      await target.locator('input[name="email"]').fill(PROBE_EMAIL, { timeout: 10_000 });
      await Promise.all([
        page.waitForURL((url) => url.host === PORTAL_HOST, { timeout: 10_000 }),
        target.locator('[type="submit"]').click({ timeout: 10_000 }),
      ]);
      if (page.url() !== PROBE_LANDING) out.push(`SIGNUP-FORM ${at} sent ${PROBE_EMAIL} to ${page.url()}, expected ${PROBE_LANDING}`);
    } catch (err) {
      out.push(`SIGNUP-FORM ${at} could not be submitted: ${err.message.split("\n")[0]}`);
    }
    await page.goto(BASE + path, { waitUntil: "networkidle" });
  }
  return out;
}

/**
 * A browser for guards 6 and 7. This build answers at the live address and at a preview's, and a stub answers for the
 * portal: `sent` lists every request it got, and `portal.answer` is the status it gives, or null while it can't be reached.
 */
async function liveBrowser(options) {
  const sent = [];
  const portal = { answer: 204 };
  const context = await browser.newContext(options);
  // What a customer's browser holds, and a visit must leave behind.
  await context.addCookies([{ name: "session", value: "probe", url: PORTAL }]);
  await context.route(`${PORTAL}/**`, async (route) => {
    const request = route.request();
    const extras = ["cookie", "referer"].filter((name) => name in request.headers()).map((name) => `+ ${name}`);
    sent.push([request.method(), request.url(), ...extras, ...(request.postData() ? [request.postData()] : [])].join(" "));
    if (portal.answer === null) await route.abort("internetdisconnected");
    else await route.fulfill({ status: portal.answer, headers: { "Access-Control-Allow-Origin": "*" } });
  });
  for (const origin of [LIVE, PREVIEW]) {
    await context.route(`${origin}/**`, async (route) => {
      await route.fulfill({ response: await context.request.get(BASE + new URL(route.request().url()).pathname) });
    });
  }
  return { context, sent, portal };
}

/** Guard 6. */
async function visitCounterFailures() {
  const out = [];
  const { context, sent } = await liveBrowser();
  const page = await context.newPage();
  const open = (url, referer) => () => page.goto(url, { referer, waitUntil: "networkidle" });

  for (const [when, arrive, words] of [
    ...Object.entries(PAGE_WORDS).map(([path, word]) => [path, open(LIVE + path), `page=${word}&source=direct`]),
    ...Object.entries(VISIT_SOURCES).map(([from, source]) => [`from ${from}`, open(LIVE, from), `page=home&source=${source}`]),
    ...Object.entries(SHARED_LINKS).map(([query, source]) => [query, open(`${LIVE}/${query}`, "https://www.google.ca/"), `page=home&source=${source}`]),
    ["after a reload", () => page.reload({ waitUntil: "networkidle" })],
    ["after Back", () => page.goBack({ waitUntil: "networkidle" })],
    ["at a deploy preview", open(PREVIEW)],
  ]) {
    checks++;
    sent.length = 0;
    await arrive();
    const expected = words ? `POST ${VISIT_URL}?${words}` : "";
    if (sent.join(", ") !== expected) out.push(`VISIT ${when}: sent [${sent.join(", ")}], expected [${expected}]`);
  }
  await context.close();
  return out;
}

/** Guard 7. */
async function permissionFailures() {
  const out = [];
  const expect = (what, got, wanted) => {
    checks++;
    if (JSON.stringify(got) !== JSON.stringify(wanted)) out.push(`PERMISSION ${what}: ${JSON.stringify(got)}, expected ${JSON.stringify(wanted)}`);
  };
  const { context, sent } = await liveBrowser();
  const page = await context.newPage();
  const bar = page.locator("[data-visitor-bar]");
  const choices = page.getByRole("button", { name: "Privacy choices" });
  const cookie = async () => (await context.cookies(LIVE)).find(({ name }) => name === VISITOR_COOKIE);
  const daysLeft = (held) => Math.round((held.expires - Date.now() / 1000) / 86_400);
  const during = async (act) => {
    sent.length = 0;
    await act();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(200); // a request an answer sends
    return [...sent];
  };
  const visit = (path = "/") => during(() => page.goto(LIVE + path, { waitUntil: "networkidle" }));

  await visit();
  expect("the bar, before an answer", [await bar.locator("button:visible").allInnerTexts(), await cookie()], [["No thanks", "Allow"], undefined]);
  const [no, yes] = await Promise.all(
    ["No thanks", "Allow"].map((name) =>
      bar.getByRole("button", { name }).evaluate((el) => {
        const { width, height } = el.getBoundingClientRect();
        const { color, backgroundColor, borderColor, fontWeight, fontSize } = getComputedStyle(el);
        return { width: Math.round(width), height: Math.round(height), color, backgroundColor, borderColor, fontWeight, fontSize };
      }),
    ),
  );
  expect("the two answers look the same", no, yes);

  // Allow: this page was counted already, so it is stored and not counted; the next one carries the same id.
  const allowed = await during(() => bar.getByRole("button", { name: "Allow" }).click());
  const held = await cookie();
  const id = held?.value;
  expect(
    "Allow keeps a random id for 90 days on both sites",
    [VISITOR_ID.test(id), held && daysLeft(held), held?.domain, held?.secure],
    [true, 90, ".stocklore.app", true],
  );
  expect("Allow stores this page", allowed, [`POST ${VISIT_URL}?page=home&source=direct ${JSON.stringify({ visitor_id: id, counted: true })}`]);
  expect("the next page carries the id", await visit("/roadmap/"), [`POST ${VISIT_URL}?page=roadmap&source=direct ${JSON.stringify({ visitor_id: id })}`]);
  expect("the bar, once answered", await bar.isVisible(), false);

  // Taking it back.
  await choices.click();
  expect(
    "Privacy choices opens the bar, and puts the keyboard in it",
    [await bar.isVisible(), await bar.evaluate((el) => el === document.activeElement)],
    [true, true],
  );
  const withdrawn = await during(() => bar.getByRole("button", { name: "No thanks" }).click());
  expect("No thanks after Allow tells the portal to forget", withdrawn, [`POST ${VISIT_URL}/forget ${JSON.stringify({ visitor_id: id })}`]);
  const after = await cookie();
  expect("No thanks is remembered for 180 days, and nothing else is", [after?.value, after && daysLeft(after)], ["no", 180]);
  expect("after No thanks a view is only counted", await visit(), [`POST ${VISIT_URL}?page=home&source=direct`]);
  expect("after No thanks nobody is asked again", await bar.isVisible(), false);
  await context.close();

  // Global Privacy Control, turned on in a browser that had allowed it.
  const signal = await liveBrowser();
  await signal.context.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
  await signal.context.addCookies([{ name: VISITOR_COOKIE, value: id, domain: ".stocklore.app", path: "/", secure: true }]);
  const quiet = await signal.context.newPage();
  await quiet.goto(LIVE, { waitUntil: "networkidle" });
  expect("Global Privacy Control takes an Allow back", signal.sent.sort(), [
    `POST ${VISIT_URL}/forget ${JSON.stringify({ visitor_id: id })}`,
    `POST ${VISIT_URL}?page=home&source=direct`,
  ]);
  expect("Global Privacy Control is not asked", await quiet.locator("[data-visitor-bar]").isVisible(), false);
  await quiet.getByRole("button", { name: "Privacy choices" }).click();
  expect("Global Privacy Control is told so, and offered no Allow", await quiet.locator("[data-visitor-bar] button:visible").allInnerTexts(), ["OK"]);
  await signal.context.close();

  // Taken back while the portal can't delete.
  const { context: unlucky, sent: asked, portal } = await liveBrowser();
  await unlucky.addCookies([{ name: VISITOR_COOKIE, value: id, domain: ".stocklore.app", path: "/", secure: true }]);
  const later = await unlucky.newPage();
  await later.clock.install();
  const value = async (name) => (await unlucky.cookies(LIVE)).find((held) => held.name === name)?.value;
  const answer = async (name) => {
    await later.getByRole("button", { name: "Privacy choices" }).click();
    await later.locator("[data-visitor-bar]").getByRole("button", { name }).click();
  };
  const askedDuring = async (act) => {
    asked.length = 0;
    await act();
    await later.waitForTimeout(300);
    return [...asked].sort();
  };
  const forget = (visitor_id) => `POST ${VISIT_URL}/forget ${JSON.stringify({ visitor_id })}`;
  const next = () => later.goto(LIVE, { waitUntil: "networkidle" });
  const counted = `POST ${VISIT_URL}?page=home&source=direct`;

  await next();
  portal.answer = 503;
  expect("a delete that fails was asked for", await askedDuring(() => answer("No thanks")), [forget(id)]);
  expect("a delete that failed is remembered, and the answer is still no", [await value(VISITOR_COOKIE), await value(UNFORGOTTEN_COOKIE)], ["no", id]);
  // No leading dot: a browser sends it to this host alone, and not to the portal.
  expect("what is left to delete is this site's own", (await unlucky.cookies(LIVE)).find(({ name }) => name === UNFORGOTTEN_COOKIE)?.domain, "stocklore.app");
  portal.answer = null;
  expect("a delete that failed is asked for again on the same page", await askedDuring(() => later.clock.runFor(5_000)), [forget(id)]);
  // A second permission, taken back too, does not push the first one out.
  await answer("Allow");
  const second = await value(VISITOR_COOKIE);
  await answer("No thanks");
  portal.answer = 429;
  expect("the next page asks for every delete that failed", await askedDuring(next), [counted, forget(id), forget(second)].sort());
  portal.answer = 204;
  expect("the page after it asks again", await askedDuring(next), [counted, forget(id), forget(second)].sort());
  expect("a delete the portal confirmed is not asked for again", [await askedDuring(next), await value(UNFORGOTTEN_COOKIE)], [[counted], undefined]);
  await unlucky.close();
  return out;
}

// CHROMIUM_PATH lets CI/sandboxes point at a preinstalled browser instead of
// downloading one (e.g. /opt/pw-browsers/chromium).
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
if (SCREENSHOT_DIR) mkdirSync(SCREENSHOT_DIR, { recursive: true });

// 5. The mark, byte for byte
{
  const page = await browser.newPage();
  const res = await page.goto(BASE + "/favicon.svg");
  const sha = createHash("sha256")
    .update(await res.body())
    .digest("hex");
  checks++;
  if (sha !== FAVICON_SHA256) {
    failures.push(`FAVICON /favicon.svg sha256 ${sha} is not the portal's mark (${FAVICON_SHA256}) — copy logo.svg, don't re-export it`);
  }
  await page.close();
}

// 6 and 7, each in a browser context of its own, beside the matrix below
const liveSiteFailures = Promise.all([visitCounterFailures(), permissionFailures()]);

for (const theme of THEMES) {
  const context = await browser.newContext();
  await context.addInitScript((t) => localStorage.setItem("theme", t), theme);
  // Hermetic: nothing here ever reaches the real portal; a form submit lands on this stub.
  await context.route(
    (url) => url.host === PORTAL_HOST,
    (route) => route.fulfill({ status: 200, contentType: "text/plain", body: "portal stub" }),
  );

  for (const device of DEVICES) {
    const page = await context.newPage();
    await page.setViewportSize({ width: device.width, height: device.height });

    for (const path of PAGES) {
      const res = await page.goto(BASE + path, { waitUntil: "networkidle" });

      // 1. Horizontal-overflow assertion
      const overflow = await page.evaluate(() => {
        const el = document.scrollingElement;
        return { scrollWidth: el.scrollWidth, clientWidth: el.clientWidth };
      });
      checks++;
      if (overflow.scrollWidth > overflow.clientWidth + 1) {
        failures.push(`OVERFLOW ${path} [${theme}/${device.name}] scrollWidth=${overflow.scrollWidth} > clientWidth=${overflow.clientWidth}`);
      }

      // 2. axe-core on the representative subset
      if (AXE_DEVICES.has(device.name)) {
        const results = await new AxeBuilder({ page }).analyze();
        const serious = results.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""));
        checks++;
        for (const v of serious) {
          failures.push(`AXE ${path} [${theme}/${device.name}] ${v.impact}: ${v.id} — ${v.help} (${v.nodes.length} nodes)`);
        }
      }

      if (SCREENSHOT_DIR && ["desktop", "iphone-14"].includes(device.name)) {
        const slug = path === "/" ? "home" : path.replaceAll("/", "").replace(".html", "");
        await page.screenshot({
          path: `${SCREENSHOT_DIR}/${slug}-${theme}-${device.name}.png`,
          fullPage: true,
        });
      }

      // 3 + 4. The portal hand-off — markup is the same at every width, so once per page.
      if (device.name === "desktop") {
        checks++;
        if (res?.status() !== 200) failures.push(`HTTP ${path} answered ${res?.status()}, expected 200`);
        failures.push(...(await portalHandoffFailures(page, path)));
      }
    }
    await page.close();
  }
  await context.close();
}

failures.push(...(await liveSiteFailures).flat());

await browser.close();

console.log(`\n${checks} checks across ${PAGES.length} pages × ${THEMES.length} themes × ${DEVICES.length} devices`);
if (failures.length) {
  console.error(`\n❌ ${failures.length} failure(s):`);
  for (const f of failures) console.error("  " + f);
  process.exit(1);
}
console.log(
  "✅ zero horizontal overflow, zero serious/critical axe violations, portal links and sign-up forms on contract, favicon is the portal's mark, every visit counted once, nobody remembered without asking",
);
