/**
 * Where the beta stands: the one place that says whether a thing is on. The
 * homepage and /features describe the whole product without marks, and send
 * people here (BetaLine.astro), so this list has to cover everything they say.
 *
 * `shipped` means on in production today. When something is switched on, change
 * its entry to `shipped` with its month and push; Netlify rebuilds the site.
 */

export type RoadmapStatus = "shipped" | "in-progress" | "planned" | "vision";

export type RoadmapArea = "inventory" | "manufacturing" | "catalog" | "sales" | "purchasing" | "platform" | "ai";

export interface RoadmapItem {
  id: string;
  title: string;
  blurb: string;
  status: RoadmapStatus;
  area: RoadmapArea;
  /** "YYYY-MM" — required when shipped; groups the timeline by month. */
  date?: string;
}

export const ROADMAP: RoadmapItem[] = [
  // ── Shipped ────────────────────────────────────────────────────────────────
  {
    id: "bills-payments-credits",
    title: "Bills, payments and credits",
    blurb:
      "Record supplier bills and check them against what arrived, take deposits and payments, split one payment across several invoices, and correct a mistake with a credit note.",
    status: "shipped",
    area: "purchasing",
    date: "2026-12",
  },
  {
    id: "team-roles",
    title: "Set each person’s role in the app",
    blurb: "An administrator can change a teammate between view, edit and admin from their page.",
    status: "shipped",
    area: "platform",
    date: "2026-12",
  },
  {
    id: "assistant-files-out",
    title: "Files from the assistant",
    blurb: "Ask for a spreadsheet or a PDF and the assistant generates it for you to download.",
    status: "shipped",
    area: "ai",
    date: "2026-10",
  },
  {
    id: "assistant-web-dashboards",
    title: "The assistant searches the web and builds dashboards",
    blurb:
      "Ask it to look something up and it cites its sources; describe a chart and it drafts, previews and publishes a dashboard for you. Every record now has an Ask assistant button, and it can take you straight to the screen you need.",
    status: "shipped",
    area: "ai",
    date: "2026-10",
  },
  {
    id: "analytics",
    title: "Analytics dashboards, in the app",
    blurb:
      "Six built-in dashboards — overview, finance (receivables, payables and a 90-day cash forecast), inventory, operations, sales and shipping — each reading only your workspace's data.",
    status: "shipped",
    area: "platform",
    date: "2026-10",
  },
  {
    id: "shipping-charges",
    title: "Shipping charges on every document",
    blurb:
      "Add shipping to an invoice, sales order or purchase order — each charge with its method, amount and its own tax treatment — and see shipping costs by method and carrier.",
    status: "shipped",
    area: "sales",
    date: "2026-10",
  },
  {
    id: "tax-summary",
    title: "Tax summaries by rate",
    blurb: "Every invoice, sales order and purchase order breaks its tax down by rate — on screen, and on the PDF if you want it there.",
    status: "shipped",
    area: "sales",
    date: "2026-10",
  },
  {
    id: "any-spreadsheet",
    title: "Import any spreadsheet",
    blurb: "Bring a spreadsheet in your own layout: Stocklore finds the header row and AI proposes how its columns map, for you to confirm.",
    status: "shipped",
    area: "platform",
    date: "2026-10",
  },
  {
    id: "pdf-photo-import",
    title: "PDFs and photos become draft documents",
    blurb: "Drop in a supplier's PDF or a photo of a document and AI extracts it into a draft purchase order, invoice or sales order for you to review.",
    status: "shipped",
    area: "ai",
    date: "2026-09",
  },
  {
    id: "assistant-email-approvals",
    title: "The assistant emails invoices, and one Approvals page",
    blurb:
      "Ask it to send an invoice and it prepares the email — recipient, subject and message — for you to confirm twice. Every proposal waiting on you now sits on one Approvals page, with bulk approve.",
    status: "shipped",
    area: "ai",
    date: "2026-09",
  },
  {
    id: "document-links",
    title: "Linked documents",
    blurb:
      "Link quotes, orders, bills and invoices to each other and see the related ones on every record; copy a document, or restore a deleted one as a new draft.",
    status: "shipped",
    area: "platform",
    date: "2026-09",
  },
  {
    id: "purchase-order-lifecycle",
    title: "Purchase orders: issue, receive, close",
    blurb: "Purchase orders move from draft to issued to closed (and can reopen), and what's on order shows on every product and on the reorder report.",
    status: "shipped",
    area: "purchasing",
    date: "2026-08",
  },
  {
    id: "spreadsheet-import",
    title: "Spreadsheet import for 18 kinds of data",
    blurb:
      "Products, contacts, opening stock, BOMs, invoices, orders and more, through a staging grid that checks every row before it lands — plus an export of your records to Excel.",
    status: "shipped",
    area: "platform",
    date: "2026-08",
  },
  {
    id: "alerts",
    title: "Alerts with a one-click fix",
    blurb:
      "Low stock, confirmed orders not yet shipped, late purchase orders and overdue invoices show up in the bell and on the record — two of them with a proposed fix you can approve in one click.",
    status: "shipped",
    area: "ai",
    date: "2026-08",
  },
  {
    id: "assistant",
    title: "The Stocklore assistant",
    blurb:
      "Ask about your business in plain language and get answers from your own data. Ask it to do the work and it drafts the change, every field shown, for you to approve — within your role, and never on its own.",
    status: "shipped",
    area: "ai",
    date: "2026-07",
  },
  {
    id: "sales-orders",
    title: "Sales orders, quotes and partial shipping",
    blurb:
      "Quote → order → ship → invoice, the way real operations flow. Convert a quote in one click, ship in as many parts as you need, and generate the invoice when you're ready. Stock moves when goods ship, not when paperwork does.",
    status: "shipped",
    area: "sales",
    date: "2026-07",
  },
  {
    id: "partial-receiving",
    title: "Partial receiving",
    blurb: "Receive what actually arrived — per line, as often as needed, into the location you choose — and let delivery status follow reality.",
    status: "shipped",
    area: "purchasing",
    date: "2026-07",
  },
  {
    id: "kits",
    title: "Kits & bundles",
    blurb: "Sell a bundle as one line: confirming the order explodes it into its components, and kit availability follows the components' stock.",
    status: "shipped",
    area: "catalog",
    date: "2026-07",
  },
  {
    id: "reports",
    title: "Valuation, aging and reorder reports",
    blurb: "What your stock is worth on any date (at current cost), how long it has been sitting, and what to reorder — exported to Excel or CSV.",
    status: "shipped",
    area: "inventory",
    date: "2026-07",
  },
  {
    id: "pdf-templates",
    title: "PDF templates",
    blurb: "Pick the layout, paper size, fonts, colours, logo and columns for invoices, quotes, sales orders and purchase orders, with a live preview.",
    status: "shipped",
    area: "sales",
    date: "2026-07",
  },
  {
    id: "public-api",
    title: "Public REST API (beta)",
    blurb:
      "Your data, programmable: personal access tokens capped by your role, OpenAPI docs and rate-limit headers. It's in beta, so it can still change before launch.",
    status: "shipped",
    area: "platform",
    date: "2026-07",
  },
  {
    id: "catalog-rebuild",
    title: "Product pages rebuilt — units of measure, photos, custom fields, categories",
    blurb:
      "Model your catalog your way: sell by the metre or the millilitre, attach product photos, define your own fields, and organize everything with categories.",
    status: "shipped",
    area: "catalog",
    date: "2026-07",
  },
  {
    id: "multi-location",
    title: "Multi-location stock + transfers",
    blurb: "See on-hand quantities per location and move stock between them with a proper two-sided transfer document — nothing goes missing in between.",
    status: "shipped",
    area: "inventory",
    date: "2026-07",
  },
  {
    id: "demo-self-serve",
    title: "Self-serve demo companies",
    blurb: "Curious? Seed a fully-stocked demo company from inside the app and explore with realistic data — no sales call required.",
    status: "shipped",
    area: "platform",
    date: "2026-07",
  },
  {
    id: "stock-ledger",
    title: "The stock ledger — every movement, recorded",
    blurb:
      "Every stock change is now one auditable ledger entry: sales, purchases, builds, transfers, and reason-coded manual adjustments — with low-stock alerts the moment a reorder point is crossed.",
    status: "shipped",
    area: "inventory",
    date: "2026-07",
  },
  {
    id: "permissions-enforced",
    title: "Role permissions enforced on every route",
    blurb: "Admin, edit, and view roles are now enforced server-side across all 100+ API routes — not just hidden buttons in the UI.",
    status: "shipped",
    area: "platform",
    date: "2026-07",
  },
  {
    id: "competitive-study",
    title: "Studied what else is out there",
    blurb: "We compared Stocklore with 27 other products, feature by feature, and used what we learned to decide what to build.",
    status: "shipped",
    area: "platform",
    date: "2026-06",
  },

  // ── Being switched on: everything the site describes that is not on yet ────
  {
    id: "bookkeeping",
    title: "The books",
    blurb:
      "The chart of accounts and the journal that orders, bills, jobs and payments write by themselves. Tax codes, bills, payments, credits and the GST/HST worksheet are on today.",
    status: "in-progress",
    area: "platform",
  },
  {
    id: "bank-month-end",
    title: "The bank and month-end",
    blurb: "Match the bank, close the month, and get profit and loss, a balance sheet, cash flow and a general ledger.",
    status: "planned",
    area: "platform",
  },
  {
    id: "year-end",
    title: "Year-end folder",
    blurb: "The closing entry, a trial balance with GIFI codes and the notes pack for your accountant.",
    status: "planned",
    area: "platform",
  },
  {
    id: "jobs",
    title: "Jobs, the calendar and the crew",
    blurb:
      "A page for each job, visits and a crew calendar, hours, photos, sign-off, work orders, approved changes, stage billing and holdbacks, and a warning when the parts won’t arrive in time.",
    status: "in-progress",
    area: "sales",
  },
  {
    id: "job-profit",
    title: "Profit by job and by kind of work",
    blurb: "What each job really made, from materials, hours and subcontractors, freight and duty included.",
    status: "planned",
    area: "sales",
  },
  {
    id: "customer-link",
    title: "Approve, sign and pay online",
    blurb: "One link where a customer approves a quote, signs it and pays the deposit or the invoice.",
    status: "planned",
    area: "sales",
  },
  {
    id: "texting",
    title: "Text the assistant",
    blurb: "Questions answered by text message. Changes wait for your approval in the app.",
    status: "planned",
    area: "ai",
  },
  {
    id: "assistant-files-in",
    title: "Files in the chat, and by email",
    blurb: "Attach a spreadsheet, PDF or photo to a message, or forward an email, and the assistant works from it.",
    status: "in-progress",
    area: "ai",
  },
  {
    id: "migration-kits",
    title: "Bring over your old books",
    blurb:
      "Your old bookkeeping file, and everything else in the shoebox, read and filed in one go. Spreadsheets, PDFs and photos can be imported today, and you check each one before it is saved.",
    status: "planned",
    area: "platform",
  },
  {
    id: "ai-choice",
    title: "Your choice of AI",
    blurb: "Pick a provider, bring your own key, or run a model on your own computer. We choose the provider today.",
    status: "planned",
    area: "ai",
  },
  {
    id: "forecast",
    title: "Forecasts from what’s booked",
    blurb: "A thirteen-week cash forecast that counts jobs and bills not yet due. A 90-day forecast is on the finance dashboard today.",
    status: "planned",
    area: "platform",
  },
  {
    id: "costing",
    title: "What your stock really cost",
    blurb: "Stock valued at what you paid, freight and duty included.",
    status: "planned",
    area: "inventory",
  },
  {
    id: "scan-lots",
    title: "Scanning, lots and serial numbers",
    blurb: "Scan with a phone’s camera, and trace a batch back to its delivery.",
    status: "planned",
    area: "inventory",
  },
  {
    id: "web-store",
    title: "Shopify",
    blurb: "Orders in, stock and tracking out.",
    status: "planned",
    area: "sales",
  },
  {
    id: "currencies",
    title: "Other currencies",
    blurb: "Buy and sell in another currency, with exchange differences.",
    status: "planned",
    area: "platform",
  },
  {
    id: "slips-thresholds",
    title: "Slips and GST thresholds",
    blurb: "T4A and T5018 slips, and a warning before you cross the $30,000 line where you have to register.",
    status: "planned",
    area: "platform",
  },
  {
    id: "tax-relief",
    title: "First Nations tax relief",
    blurb: "The point-of-sale relief worked out on the line, with the proof kept beside it.",
    status: "planned",
    area: "sales",
  },
  {
    id: "lender-package",
    title: "A package for the bank, and a file for your accountant",
    blurb: "What a lender asks for, and the period’s entries as a journal file for other bookkeeping software.",
    status: "planned",
    area: "platform",
  },
  {
    id: "customer-papers",
    title: "Price lists, statements and papers in French",
    blurb: "A price for each kind of customer, a statement of everything one owes, and documents in either language.",
    status: "planned",
    area: "sales",
  },
  {
    id: "labels-tracking",
    title: "Shipping labels and tracking",
    blurb: "Buy and print the label, with the tracking number on the order.",
    status: "planned",
    area: "sales",
  },
  {
    id: "reorder-counts",
    title: "One-press reorder and phone counts",
    blurb: "A purchase order for each supplier for what’s short, and stock counts from a phone. Ask the assistant for the orders today.",
    status: "planned",
    area: "inventory",
  },
  {
    id: "morning-email",
    title: "A morning email",
    blurb: "What needs you today. The same alerts are in the app now.",
    status: "planned",
    area: "ai",
  },
  {
    id: "stock-room-role",
    title: "A role for the stock room",
    blurb: "See and count the stock without seeing the prices. Look, edit and admin roles are on today.",
    status: "planned",
    area: "platform",
  },

  // ── The bigger vision ─────────────────────────────────────────────────────
  {
    id: "auto-build",
    title: "Automatic build orders from a sale",
    blurb: "An opt-in policy: confirm an order for an assembly and the build orders create themselves. Designed, not yet scheduled.",
    status: "vision",
    area: "manufacturing",
  },
  {
    id: "accounting-sync",
    title: "A live sync with other bookkeeping software",
    blurb: "Stocklore keeps its own books, so this is for businesses whose accountant insists. An export of each period’s entries comes first.",
    status: "vision",
    area: "platform",
  },
  {
    id: "mobile-app",
    title: "A native mobile app",
    blurb: "Stocklore installs as an app on any device today; a native app is further out.",
    status: "vision",
    area: "platform",
  },
];

/* Convenience slices */
export const shipped = ROADMAP.filter((i) => i.status === "shipped");
export const switchingOn = ROADMAP.filter((i) => i.status === "in-progress" || i.status === "planned");
export const vision = ROADMAP.filter((i) => i.status === "vision");

/** Shipped items grouped by month, newest first. */
export const shippedByMonth = (): [string, RoadmapItem[]][] => {
  const groups = new Map<string, RoadmapItem[]>();
  for (const item of shipped) {
    const key = item.date ?? "undated";
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()].sort(([a], [b]) => (a < b ? 1 : -1));
};

export const formatMonth = (yyyyMm: string): string => {
  const [y, m] = yyyyMm.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-CA", {
    month: "long",
    year: "numeric",
  });
};

/** The top of /roadmap: what an account can do today, in one breath. The entries above are the detail. */
export const ON_TODAY = [
  "The assistant: answers, live charts, spreadsheets and PDFs, and changes you approve",
  "Quotes, orders, shipping and invoices, emailed as PDFs",
  "Purchase orders, receiving, and bills checked against what arrived",
  "Stock in more than one place, transfers, and low-stock alerts",
  "Recipes and build orders",
  "Payments, deposits, refunds and credit notes",
  "GST, HST, PST and QST on every line, and the GST/HST worksheet",
  "Spreadsheets, PDFs and photos in; Excel out",
  "Ready-made dashboards, roles for your team, and a demo company",
];
