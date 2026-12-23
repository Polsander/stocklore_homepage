/**
 * The homepage's questions: native <details> accordions plus FAQPage JSON-LD.
 * Answers are plain text because the JSON-LD reuses them verbatim.
 *
 * The data answer summarises the portal's Privacy Policy; it may not promise
 * more, or less, than the policy does.
 */
import { SITE } from "./site";

export interface FaqItem {
  question: string;
  answer: string;
  /** Rendered after the answer on the page only; never part of the JSON-LD text. */
  link?: { href: string; label: string };
}

export const FAQ: FaqItem[] = [
  {
    question: "Does it replace my bookkeeping software?",
    answer:
      "Not yet. That is where it is going: the ledger, bank matching and year-end reports are being built on the records you already keep here. Until then, run quotes, orders, stock, invoices and sales tax in Stocklore, and keep your bookkeeping software for the bank and year-end.",
    link: { href: "/roadmap", label: "See what we're building" },
  },
  {
    question: "So do I type everything twice for now?",
    answer:
      "You should not have to. You can export invoices, bills and payments to a spreadsheet for your bookkeeper, or give them view-only access. How neatly that fits depends on the software they use.",
  },
  {
    question: "Can the assistant mess up my records?",
    answer:
      "Nothing in your records changes until you approve it. Every change is a card that says what will happen, and it is checked again when you say yes. Don't want it? An administrator can turn it off for the whole business. Everything except reading PDFs and photos works without it.",
  },
  {
    question: "What does it not do?",
    answer:
      "There is no payroll, GPS tracking, route planning or customer texting inbox. There is no scheduling calendar, time tracking, online card payment or online quote approval yet. If you run crews from a job app, keep it for the schedule.",
  },
  {
    question: "How do I bring my business over?",
    answer:
      "Start with a spreadsheet of products or customers, or a PDF or photo of a document. Each becomes a draft you check before it is saved. Or look around a sample company first.",
  },
  {
    question: "Where does my data go?",
    answer:
      "The main database is in Toronto. When you use the assistant, what it needs to answer goes to an AI provider, which may be outside Canada. We do not sell your information or use your workspace to train AI models.",
    link: { href: SITE.privacyUrl, label: "Read the Privacy Policy" },
  },
];

export const faqJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});
