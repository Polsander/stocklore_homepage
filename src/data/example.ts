/**
 * The made-up company behind every picture on the homepage. Totals are computed
 * once, here, so a figure in one picture always agrees with the same figure in
 * another, and the build stops if the books do not balance.
 */
const cents = (n: number) => Math.round(n * 100) / 100;
export const amount = (n: number) => n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (n: number) => `$${amount(n)}`;

const HST = 0.13;

const net = 14 * 640 + 42 * 95 + 2450;
const tax = cents(net * HST);
export const sale = { invoice: "INV-2118", customer: "Grace Okafor", tax, total: cents(net + tax), deposit: 5000, paid: 6000 };
export const owing = cents(sale.total - sale.deposit);
export const balance = cents(owing - sale.paid);

const bill = 10 * 88;
export const delivery = { net: bill, tax: cents(bill * HST), total: cents(bill * (1 + HST)) };

const beckettTax = cents(4300 * HST);
const collected = cents(148600 * HST);
export const quarter = {
  label: "Jan 1 – Mar 31",
  sales: 148600,
  collected,
  documents: [
    { ref: sale.invoice, who: sale.customer, tax: sale.tax },
    { ref: "INV-2098", who: "Beckett Dental", tax: beckettTax },
  ],
  others: { count: 52, tax: cents(collected - sale.tax - beckettTax) },
  paid: 9046.2,
  owed: cents(collected - 9046.2),
};

interface Account {
  gifi: string;
  name: string;
  debit?: number;
  credit?: number;
  /** Shown in the picture; the rest only count towards the total. */
  shown?: boolean;
}
export const accounts: Account[] = [
  { gifi: "1002", name: "Bank", debit: 46215, shown: true },
  { gifi: "1060", name: "Receivables", debit: 21870, shown: true },
  { gifi: "1120", name: "Inventory", debit: 58340, shown: true },
  { gifi: "1740", name: "Equipment, at cost", debit: 92000 },
  { gifi: "1741", name: "Amortization to date", credit: 27500 },
  { gifi: "2620", name: "Payables", credit: 17960, shown: true },
  { gifi: "2680", name: "HST owing", credit: 10565, shown: true },
  { gifi: "2961", name: "Customer deposits", credit: 9000 },
  { gifi: "3140", name: "Shop loan", credit: 41200 },
  { gifi: "3500", name: "Shares", credit: 100 },
  { gifi: "3660", name: "Retained earnings, opening", credit: 33900 },
  { gifi: "8000", name: "Sales", credit: 612480, shown: true },
  { gifi: "8320", name: "Materials", debit: 262310, shown: true },
  { gifi: "8360", name: "Subcontractors", debit: 64000 },
  { gifi: "9060", name: "Wages", debit: 118600 },
  { gifi: "8910", name: "Rent", debit: 42000 },
  { gifi: "9281", name: "Vehicles", debit: 13940 },
  { gifi: "9220", name: "Utilities", debit: 9860 },
  { gifi: "8690", name: "Insurance", debit: 7420 },
  { gifi: "8810", name: "Office", debit: 4310 },
  { gifi: "8670", name: "Amortization", debit: 9200 },
  { gifi: "8710", name: "Loan interest", debit: 2640 },
];
const sum = (side: "debit" | "credit") => cents(accounts.reduce((total, a) => total + (a[side] ?? 0), 0));
export const trialTotal = sum("debit");
if (trialTotal !== sum("credit")) throw new Error("example.ts: the sample trial balance does not balance");
