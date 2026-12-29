/**
 * Renders the social card, public/og.png (1200×630), from the BUILT site, so
 * it can't drift from the page it advertises: the headline is the hero's own
 * <h1>, and the type, colours and mark come from the
 * site's stylesheet and /favicon.svg. Only the card's own words live here.
 *
 * Usage:
 *   npm run build
 *   (cd dist && python3 -m http.server 8788 &)
 *   CHROMIUM_PATH=/path/to/chromium npm run og:image     # → public/og.png
 * then rebuild, so dist/ carries the new card too. It refuses to write a card
 * whose text overflows it.
 */
import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:8788";
const OUT = "public/og.png";
const WIDTH = 1200;
const HEIGHT = 630;

// The card's own words. The headline is whatever the hero's <h1> says.
const SUBLINE = "The AI assistant that runs your quotes, stock, jobs, invoices and books. Free in open beta.";

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
await page.goto(BASE + "/", { waitUntil: "networkidle" });

await page.evaluate(
  ({ subline, width, height }) => {
    const [left, right] = [...document.querySelectorAll("main h1 span")].map((side) => side.textContent);
    const side = (text) => `<div style="font-family:var(--font-heading);font-size:88px;line-height:.96;font-weight:600;letter-spacing:-0.028em">${text}</div>`;
    document.body.className = "";
    document.body.style.margin = "0";
    document.body.innerHTML = `
      <div id="card" class="deep" style="position:relative;width:${width}px;height:${height}px;overflow:hidden;background:var(--background);color:var(--foreground)">
        <div style="position:absolute;left:599px;top:0;bottom:0;width:2px;background:currentColor"></div>
        <div style="position:relative;box-sizing:border-box;height:100%;padding:64px 60px;display:grid;grid-template-columns:1fr 1fr;column-gap:96px;align-content:space-between">
          <div style="grid-column:1/-1;display:flex;align-items:center;gap:16px;font-size:36px;font-weight:600">
            <img src="/favicon.svg" alt="" style="width:64px;height:64px">Stocklore
          </div>
          ${side(left)}${side(right)}
          <p style="margin:0;font-size:28px;line-height:1.35">${subline}</p>
          <p style="margin:0;font-size:28px;line-height:1.35;align-self:end">stocklore.app</p>
        </div>
      </div>`;
  },
  { subline: SUBLINE, width: WIDTH, height: HEIGHT },
);
await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((img) => img.decode())]));
const overflow = await page.evaluate(() => {
  const inner = document.querySelector("#card > div:last-child");
  return { scroll: inner.scrollHeight, client: inner.clientHeight };
});

if (overflow.scroll > overflow.client) {
  console.error(`❌ the card's text needs ${overflow.scroll}px of ${overflow.client}px — shorten SUBLINE (or the hero's <h1>)`);
  await browser.close();
  process.exit(1);
}
await page.screenshot({ path: OUT, clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT } });
await browser.close();
console.log(`✅ ${OUT} (${WIDTH}×${HEIGHT}) — rebuild so dist/ carries it`);
