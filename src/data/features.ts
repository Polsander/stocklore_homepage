/**
 * The /features page content: the whole product, area by area. It carries no
 * status. Where each thing stands in the beta is roadmap.ts's to say, and every
 * page that describes the product links there (BetaLine.astro). Adding something
 * here that is not on yet means adding it there too.
 */

export interface FeatureItem {
  title: string;
  blurb: string;
}

export interface FeatureArea {
  /** Anchor id: /features#<id>. */
  id: string;
  title: string;
  lede: string;
  items: FeatureItem[];
}

export const FEATURE_AREAS: FeatureArea[] = [
  {
    id: "assistant",
    title: "The assistant",
    lede: "Ask it, tell it, or have it show you. You approve every change.",
    items: [
      {
        title: "Does the work",
        blurb: "Quotes, orders, bills, payments, stock fixes: it writes them up, shows you what will change, and waits for your yes.",
      },
      { title: "Answers from your own records", blurb: "What’s low, who’s late, how the month went. Ask the way you’d ask a person." },
      { title: "Draws live charts", blurb: "Describe the chart you want. It builds it on your numbers, and it’s up to date every time you open it." },
      { title: "Writes custom reports", blurb: "Ask for a spreadsheet or a PDF, laid out how you like, and download it." },
      { title: "Shows you how", blurb: "It opens the right screen, points at the next button and fills in the form with you. It stops before Save." },
      { title: "Notices first", blurb: "An order that hasn’t shipped or a delivery that’s late comes to you with the fix already written." },
      { title: "Reads what you hand it", blurb: "Drop in a photo of a receipt, a supplier’s PDF or a messy spreadsheet, and it works from that." },
      { title: "Takes texts", blurb: "Ask by text message. Anything that changes your records waits for your yes in the app." },
      { title: "Takes forwarded email", blurb: "Send it the supplier’s email and tell it what to do with what’s attached." },
      { title: "Looks things up", blurb: "It searches the web and shows you where it found the answer." },
      { title: "Sends the invoice", blurb: "It writes the email to your customer and attaches the PDF. You press send." },
      { title: "Your choice of AI", blurb: "Use the provider you like, on your own account and your own key, or run it on a computer in your own office." },
      { title: "A morning email", blurb: "What needs you today, before you’ve opened anything." },
    ],
  },
  {
    id: "bookkeeping",
    title: "The books",
    lede: "The work writes the books. Your accountant gets a finished year.",
    items: [
      { title: "Books that keep themselves", blurb: "A Canadian chart of accounts, with every sale, bill, build and payment posted to it as it happens." },
      { title: "The bank, matched", blurb: "Your bank activity lined up with your records, and a short list of what’s left to explain." },
      { title: "Month-end", blurb: "Profit and loss, balance sheet, cash flow and general ledger, then the month is locked." },
      { title: "Year-end folder", blurb: "The closing entry, a trial balance with GIFI codes, and the notes your accountant asks for." },
      {
        title: "GST/HST worksheet",
        blurb: "Fills in from your invoices and bills. Open any figure to see the documents behind it. You file the return yourself.",
      },
      { title: "Cash forecast", blurb: "Thirteen weeks ahead, from what you’re owed, what you owe and what’s booked." },
      { title: "Bills, checked", blurb: "A bill can’t be posted for more than arrived, and the same supplier invoice can’t go in twice." },
      { title: "Payments, deposits and refunds", blurb: "Money in and out, one payment split across several invoices, and what’s still owed." },
      { title: "Credit notes", blurb: "Correct a mistake line by line, and put the goods back in stock if they came back." },
      { title: "Other currencies", blurb: "Buy and sell in another currency, with the exchange difference worked out." },
      {
        title: "Receipts that hold up",
        blurb: "It flags a bill whose paperwork won’t support the tax you’re claiming, while you can still ask for a better one.",
      },
      { title: "Slips and thresholds", blurb: "T4A and T5018 slips for your subcontractors, and a warning before you cross the $30,000 GST line." },
      { title: "A package for the bank", blurb: "What a lender asks for, from your own books, without a weekend of printing." },
      { title: "Entries for their software", blurb: "If your accountant wants the period in their own program, export it as a journal file." },
    ],
  },
  {
    id: "jobs",
    title: "Jobs and scheduling",
    lede: "Every job on one page: the plan, the people, the parts and the profit.",
    items: [
      { title: "The job, start to finish", blurb: "Quote, orders, deliveries, hours, invoices and payments for one job, together." },
      { title: "A calendar for the crew", blurb: "Book visits, see who is where, and get a warning when the parts won’t be there in time." },
      { title: "On site", blurb: "Photos, notes, a work order and the customer’s signature, from a phone." },
      { title: "Hours and costs", blurb: "Time, materials and subcontractors land on the job as they’re used." },
      { title: "What the job made", blurb: "Profit per job, from what it really cost, before the next quote goes out." },
      { title: "Changes and stage billing", blurb: "Get a change approved, bill in stages, and hold back what the contract says." },
    ],
  },
  {
    id: "sales",
    title: "Quotes, sales and invoices",
    lede: "From quote to paid, with the sales tax worked out on every line.",
    items: [
      { title: "Quotes", blurb: "Send a clean PDF, then turn it into an order in one press." },
      { title: "Approval and payment online", blurb: "Your customer opens one link to approve the quote, sign it and pay the deposit." },
      { title: "Orders and shipping", blurb: "Ship all of it or part of it, from whichever location has it. Stock moves when the goods do." },
      { title: "Invoices", blurb: "Made from the order, emailed from the app, and marked paid when the money lands." },
      { title: "Canadian sales tax", blurb: "GST, HST, PST and QST, each worked out separately, at the rate for that date and that province." },
      { title: "Your own look", blurb: "Your logo, colours, paper size and columns on every document, with a live preview." },
      { title: "Shipping charges", blurb: "On orders and invoices, each with its own method, amount and tax." },
      { title: "Your web store, connected", blurb: "Orders come in from Shopify and stock goes back out to it." },
      { title: "Price lists", blurb: "A price for each kind of customer, filled in on every quote." },
      { title: "Customer statements", blurb: "Everything a customer owes, on one page, ready to send." },
      { title: "Labels and tracking", blurb: "Buy the label, print it, and the tracking number lands on the order." },
      { title: "Papers in French", blurb: "Quotes and invoices in the language your customer reads." },
    ],
  },
  {
    id: "purchasing",
    title: "Buying",
    lede: "Order it, receive it, pay for it once.",
    items: [
      { title: "Purchase orders", blurb: "Written, sent as a PDF, and tracked until the last box is in." },
      { title: "Receiving", blurb: "Receive a delivery in one go or as it trickles in, to the location you choose." },
      { title: "What’s on the way", blurb: "On-order quantities on every product and on the reorder report." },
      { title: "Several suppliers per product", blurb: "Each with its own cost, and one marked as your first choice." },
      { title: "Reorder in one press", blurb: "A purchase order for each supplier, for everything that’s short." },
    ],
  },
  {
    id: "inventory",
    title: "Stock",
    lede: "A number you can trust, because every change is on record.",
    items: [
      { title: "The whole history", blurb: "Every sale, delivery, build, transfer and recount, with who did it, when, and why." },
      { title: "Low-stock alerts", blurb: "Set the point where you’d reorder. The moment you cross it, your team hears about it." },
      { title: "More than one location", blurb: "What’s in the shop, the yard and the truck, and transfers between them." },
      { title: "What it’s worth", blurb: "Stock valued at what you really paid, freight and duty included, on any date." },
      { title: "What’s gathering dust", blurb: "How long each thing has sat, and how fast it moves. Export it to Excel." },
      { title: "Barcodes, lots and serial numbers", blurb: "Scan with the phone in your pocket, and trace any batch back to the delivery it came from." },
      { title: "Counts on your phone", blurb: "Walk the shelves, type what’s there, and fix the differences together." },
    ],
  },
  {
    id: "manufacturing",
    title: "Building and assembly",
    lede: "Build from your own recipes, and the parts come off the shelf.",
    items: [
      { title: "Recipes within recipes", blurb: "A part can have parts of its own, six levels deep, with labour in the mix." },
      { title: "Build orders", blurb: "Finish a build and the parts come out of stock as the finished goods go in." },
      { title: "Linked builds", blurb: "Tie a build to the sale or the bigger build it’s for, and see the whole chain." },
    ],
  },
  {
    id: "catalog",
    title: "Products",
    lede: "Set up the way you actually sell.",
    items: [
      { title: "Units and packs", blurb: "Buy by the case, stock by the box, sell by the piece. The conversions are done for you." },
      { title: "Kits and bundles", blurb: "Sell a set as one line, and every piece in it comes out of stock." },
      { title: "Your own fields", blurb: "Add what your business needs to know about a product: text, numbers, dates, yes or no." },
      { title: "Photos, files and categories", blurb: "Pictures, spec sheets and categories inside categories." },
    ],
  },
  {
    id: "platform",
    title: "Your team and your data",
    lede: "One set of records, and everybody sees what they should.",
    items: [
      {
        title: "A role for each person",
        blurb: "Let people look, edit or run the place, or see the stock without the prices. Their assistant can only do what they can.",
      },
      { title: "Always up to date", blurb: "A change on one screen shows on everybody else’s straight away." },
      {
        title: "Bring it all in, take it all out",
        blurb: "Your spreadsheets, PDFs, photos and old books come in. Your records go out to Excel whenever you like.",
      },
      { title: "Ready-made dashboards", blurb: "Sales, money, stock, shipping and operations, there on the first day." },
      { title: "More than one business", blurb: "Run several from one login and switch between them." },
      { title: "A demo company to play in", blurb: "Fully stocked, yours to break, and gone after 15 days." },
      { title: "On your phone and your desk", blurb: "Install it like an app on either." },
      { title: "An API", blurb: "For the developer in your life. It’s in beta too, so it can still change." },
    ],
  },
];
