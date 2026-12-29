/**
 * The made-up company behind every picture on the homepage. Totals are computed
 * once, here, so a figure in one picture always agrees with the same figure in
 * another, and the build stops if the books do not balance.
 */
const cents = (n: number) => Math.round(n * 100) / 100;
const must = (ok: boolean, what: string) => {
  if (!ok) throw new Error(`example.ts: ${what}`);
};
export const amount = (n: number) => n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (n: number) => `$${amount(n)}`;
export const dollars = (n: number) => `$${n.toLocaleString("en-CA", { maximumFractionDigits: 0 })}`;

const HST = 0.13;

/* ── One kitchen, from the deposit to the profit ─────────────────────────── */
const net = 14 * 640 + 42 * 95 + 2450;
const tax = cents(net * HST);
export const sale = { invoice: "INV-2118", customer: "Grace Okafor", net, tax, total: cents(net + tax), deposit: 5000, paid: 6000 };
export const owing = cents(sale.total - sale.deposit);
export const balance = cents(owing - sale.paid);

const plyNet = 10 * 88;
export const delivery = { net: plyNet, tax: cents(plyNet * HST), total: cents(plyNet * (1 + HST)) };

export const jobCosts = [
  { name: "Wood and hardware", cost: 4180 },
  { name: "Stone", cost: 2310 },
  { name: "Delivery and fitting", cost: 1400 },
  { name: "Shop hours", cost: 1980 },
];
const jobCost = jobCosts.reduce((total, { cost }) => total + cost, 0);
export const jobProfit = cents(sale.net - jobCost);
export const jobMargin = `${((jobProfit / sale.net) * 100).toFixed(1)}%`;

export interface Entry {
  account: string;
  debit?: number;
  credit?: number;
}
/** What each step of the job writes in the books. Every one has to balance. */
export const entries = {
  deposit: [
    { account: "Bank", debit: sale.deposit },
    { account: "Customer deposits", credit: sale.deposit },
  ],
  delivery: [
    { account: "Materials in stock", debit: delivery.net },
    { account: "HST to claim back", debit: delivery.tax },
    { account: "Owed to Northline", credit: delivery.total },
  ],
  build: [
    { account: "Finished cabinets", debit: jobCosts[0].cost },
    { account: "Materials in stock", credit: jobCosts[0].cost },
  ],
  invoice: [
    { account: "Owed by Grace", debit: owing },
    { account: "Deposit used", debit: sale.deposit },
    { account: "Sales", credit: sale.net },
    { account: "HST to send in", credit: sale.tax },
    { account: "Cost of the job", debit: jobCosts[0].cost },
    { account: "Finished cabinets", credit: jobCosts[0].cost },
  ],
  payment: [
    { account: "Bank", debit: sale.paid },
    { account: "Owed by Grace", credit: sale.paid },
  ],
} satisfies Record<string, Entry[]>;

const side = (rows: Entry[], key: "debit" | "credit") => cents(rows.reduce((total, row) => total + (row[key] ?? 0), 0));
for (const [name, rows] of Object.entries(entries)) must(side(rows, "debit") === side(rows, "credit"), `the ${name} entry does not balance`);

/* ── The quarter and the month ───────────────────────────────────────────── */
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

export const march = { sales: 52140, jobs: 27880, running: 17310, profit: 6950 };
must(march.sales - march.jobs - march.running === march.profit, "March's profit does not add up");

/* ── The year, account by account ────────────────────────────────────────── */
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
  { gifi: "1062", name: "Receivables", debit: 21870, shown: true },
  { gifi: "1120", name: "Inventory", debit: 58340, shown: true },
  { gifi: "1740", name: "Equipment, at cost", debit: 92000 },
  { gifi: "1741", name: "Amortization to date", credit: 27500 },
  { gifi: "2621", name: "Payables", credit: 17960, shown: true },
  { gifi: "2680", name: "HST owing", credit: 10565, shown: true },
  { gifi: "2961", name: "Customer deposits", credit: 9000 },
  { gifi: "3140", name: "Shop loan", credit: 41200 },
  { gifi: "3500", name: "Shares", credit: 100 },
  { gifi: "3660", name: "Retained earnings, opening", credit: 33900 },
  { gifi: "8000", name: "Sales", credit: 612480, shown: true },
  { gifi: "8320", name: "Materials used", debit: 262310, shown: true },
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
const sum = (key: "debit" | "credit") => cents(accounts.reduce((total, a) => total + (a[key] ?? 0), 0));
export const trialTotal = sum("debit");
must(trialTotal === sum("credit"), "the sample trial balance does not balance");

/* ── Questions, and the charts they come back as ─────────────────────────── */
const booked = (name: string, key: "debit" | "credit") => accounts.find((a) => a.name === name)?.[key] ?? 0;

export const kinds = [
  { name: "Kitchens", sales: 264300, cost: 148200, wages: 52000 },
  { name: "Built-ins", sales: 128900, cost: 52400, wages: 22600 },
  { name: "Vanities", sales: 71600, cost: 35900, wages: 14000 },
  { name: "Commercial", sales: 121480, cost: 78310, wages: 24000 },
  { name: "Repairs", sales: 26200, cost: 11500, wages: 6000 },
].map((k) => {
  const kept = k.sales - k.cost - k.wages;
  return { ...k, kept, share: Math.round((kept / k.sales) * 100) };
});
must(kinds.reduce((t, k) => t + k.sales, 0) === booked("Sales", "credit"), "sales by kind of work do not match the year");
must(
  kinds.reduce((t, k) => t + k.cost, 0) === booked("Materials used", "debit") + booked("Subcontractors", "debit"),
  "costs by kind of work do not match the year",
);

must(kinds.reduce((t, k) => t + k.wages, 0) === booked("Wages", "debit"), "wages by kind of work do not match the year");

/** The page the owner asks for to take to the bank. */
const work = booked("Materials used", "debit") + booked("Subcontractors", "debit") + booked("Wages", "debit");
const running = accounts.filter((a) => Number(a.gifi) >= 8600 && !["Wages"].includes(a.name)).reduce((t, a) => t + (a.debit ?? 0), 0);
export const year = {
  sales: booked("Sales", "credit"),
  work,
  running,
  profit: booked("Sales", "credit") - work - running,
  bank: booked("Bank", "debit"),
  owed: booked("Receivables", "debit"),
  stock: booked("Inventory", "debit"),
  loan: booked("Shop loan", "credit"),
};
must(
  year.profit === accounts.filter((a) => Number(a.gifi) >= 8000).reduce((t, a) => t + (a.credit ?? 0) - (a.debit ?? 0), 0),
  "the year's profit does not match the accounts",
);

/** Money in the bank, week by week, thirteen weeks out. */
const WEEKS: [week: string, bank: number][] = [
  ["Apr 6", 46200],
  ["Apr 13", 41800],
  ["Apr 20", 44900],
  ["Apr 27", 30500],
  ["May 4", 11900],
  ["May 11", 18400],
  ["May 18", 27300],
  ["May 25", 24100],
  ["Jun 1", 33800],
  ["Jun 8", 39600],
  ["Jun 15", 35200],
  ["Jun 22", 44700],
  ["Jun 29", 52300],
];
export const cash = WEEKS.map(([week, bank]) => ({ week, bank }));

export const lateBy = [
  { name: "Beckett Dental", days: 31 },
  { name: "Rosa Marchetti", days: 14 },
  { name: "Lakeview Property", days: 6 },
  { name: "Juniper Café", days: 2 },
];

export const daysLeft = [
  { name: "Soft-close hinges", days: 4, short: true },
  { name: "Maple ply, 3/4 in", days: 5, short: true },
  { name: "Drawer slides, 21 in", days: 19, short: false },
  { name: "Quartz, white", days: 33, short: false },
];
