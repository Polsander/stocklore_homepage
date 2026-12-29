/**
 * The homepage's questions: native <details> accordions plus FAQPage JSON-LD.
 * Answers are plain text because the JSON-LD reuses them verbatim.
 *
 * The data answer summarises the portal's Privacy Policy; it may not promise
 * more, or less, than the policy does. The first answer tells people when it is
 * safe to stop their present bookkeeping; change it only when that changes.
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
    question: "Does it replace QuickBooks?",
    answer:
      "Yes. That is what it is built for. Your orders, bills, jobs and payments write the books as they happen, so there is no second system to keep up. While we are in beta, the books are among the parts still being switched on, so keep your present bookkeeping running until yours are on here.",
    link: { href: "/roadmap", label: "See what’s on today" },
  },
  {
    question: "Will my accountant be happy with it?",
    answer:
      "They get what they already ask for: a trial balance with the codes they file by, the general ledger, profit and loss, the balance sheet and your GST/HST worksheet, with the invoice or bill behind every number. They still file your taxes. They just stop chasing you for paper.",
  },
  {
    question: "Can the assistant mess up my records?",
    answer:
      "Nothing in your records changes until you approve it. Every change is a card that says what will happen, and it is checked again when you say yes. An administrator can turn the assistant off for the whole business.",
  },
  {
    question: "Can my employees use it?",
    answer:
      "Yes, and that is half the point. Someone on their first day can ask how to receive an order and watch it done on their own screen. Each person’s assistant can only see and do what you let that person see and do.",
  },
  {
    question: "What does it not do?",
    answer: "Payroll, GPS tracking and route planning. Bring in the totals from your payroll service and the rest of the business runs here.",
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
