/**
 * What the homepage may promise, and whether it works today. The one switch for
 * every "Coming" mark: when a capability is live in production, change it to
 * "live" here and the mark disappears everywhere it is used (<Coming of="…" />).
 *
 * Honesty rule: "live" means a customer can use it in production today. Read the
 * sentence beside the mark when you flip one; the FAQ in faq.ts may need a word too.
 */
export const CAPABILITIES = {
  /** Double-entry ledger behind the documents. */
  ledger: "coming",
  /** Bank matching, profit and loss, balance sheet, trial balance, year-end file. */
  yearEnd: "coming",
  /** What a job made, from real costs. */
  jobProfit: "coming",
  /** Asking the assistant by text message. */
  texting: "coming",
  /** Documents by email or in the chat, and another bookkeeping app's files. */
  documentsAnywhere: "coming",
  /** A customer picks the AI provider, uses their own key, or hosts the model. */
  aiChoice: "coming",
} as const satisfies Record<string, "live" | "coming">;

export type Capability = keyof typeof CAPABILITIES;

export const isLive = (capability: Capability): boolean => (CAPABILITIES as Record<Capability, "live" | "coming">)[capability] === "live";
