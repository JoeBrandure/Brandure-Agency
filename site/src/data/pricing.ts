/**
 * THE PRICE LIST. One source for the static tables, the builder and the
 * schema, so the three cannot disagree about what anything costs.
 *
 * Every price is fixed in both currencies, exactly as approved. There is NO
 * live conversion: £1,400 is the UK price of Core, not an exchange-rate view
 * of AED 6,500, and a rate that moved overnight would silently reprice the
 * site. Changing a price means changing both numbers here.
 *
 * `aed` and `gbp` are the numbers; the formatted strings are derived, so a
 * total computed by the builder and a figure printed in a table are produced
 * the same way.
 */
export type Money = { aed: number; gbp: number; usd: number };

/** The three currencies, in the order they are always written and offered. */
export const CURRENCIES = ['aed', 'gbp', 'usd'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const money = (m: Money) => ({
  aed: `AED ${m.aed.toLocaleString('en-GB')}`,
  gbp: `£${m.gbp.toLocaleString('en-GB')}`,
  usd: `$${m.usd.toLocaleString('en-GB')}`,
  /** The form every crawler and AI assistant should be able to quote. */
  both: `AED ${m.aed.toLocaleString('en-GB')} / £${m.gbp.toLocaleString('en-GB')} / $${m.usd.toLocaleString('en-GB')}`,
  /** The same three, pounds first, for the pages that lead with pounds. */
  gbpFirst: `£${m.gbp.toLocaleString('en-GB')} / AED ${m.aed.toLocaleString('en-GB')} / $${m.usd.toLocaleString('en-GB')}`,
});

/**
 * `who` and `bullets` are the card face of a plan — the one-line "this is for
 * you if" and the three things it buys. They live here, not in the component,
 * because the cards are now rendered in two places: the builder on /pricing
 * (labels wrapping radios) and the display-only cards on /aeo-agency-dubai
 * (links to /pricing). Two copies of the sentences would be two chances to
 * disagree about what Growth includes.
 */
export const PLANS = [
  {
    key: 'core',
    name: 'Core',
    monthly: { aed: 6500, gbp: 1400, usd: 1800 },
    who: 'For one category, where you need to be found and named.',
    bullets: [
      'ChatGPT, Google AI Overviews and Perplexity, each tracked separately',
      'Ongoing SEO for your priority pages',
      '2 earned citation placements a month',
    ],
    includes:
      'One category. AI search tracked separately across ChatGPT, Google AI Overviews and Perplexity. On-going SEO for your priority pages. 2 earned citation placements a month. Quarterly authority asset. Monthly reporting on AI visibility, rankings and AI-referred traffic.',
  },
  {
    key: 'growth',
    name: 'Growth',
    monthly: { aed: 12000, gbp: 2600, usd: 3300 },
    who: 'For several services or locations, and for taking ground from competitors.',
    bullets: [
      'Up to three categories or service lines',
      '4 earned citation placements a month',
      'Competitor displacement plan',
    ],
    includes:
      'Everything in Core, for up to three categories or service lines. 4 earned citation placements a month. Monthly authority asset. Competitor displacement plan. Entity correction across third-party sources.',
  },
] as const;

export const SETUP_FEE = {
  name: 'AI search & SEO setup',
  price: { aed: 3500, gbp: 750, usd: 950 },
  note: 'plus a one-off setup',
  d: 'Technical SEO audit and fixes, schema, AI crawler access, entity fixes, Google Business Profile, Search Console and GA4 tracking, and your AI visibility baseline. Ten working days.',
} as const;

/** One-off website work, added to a plan. Never sold alone — see the FAQs. */
export const ADDONS = [
  {
    key: 'page',
    label: 'New or rebuilt pages',
    price: { aed: 2500, gbp: 550, usd: 700 },
    perPage: true,
    notes: 'Built on your current platform, for AI search and SEO. Best for 1–4 pages.',
  },
  {
    key: 'rebuild10',
    label: 'Full site rebuild, up to 10 pages',
    price: { aed: 12000, gbp: 2600, usd: 3300 },
    perPage: false,
    notes: 'On your platform, or ours if a fresh start makes more sense',
  },
  {
    key: 'rebuild20',
    label: 'Full site rebuild, up to 20 pages',
    price: { aed: 19000, gbp: 4100, usd: 5200 },
    perPage: false,
    notes: 'As above',
  },
  {
    key: 'ecommerce',
    label: 'Ecommerce or larger sites',
    price: null,
    perPage: false,
    notes: 'Shopify, WooCommerce and sites over 20 pages',
  },
  {
    key: 'copy',
    label: 'Copywriting',
    price: { aed: 600, gbp: 130, usd: 165 },
    perPage: true,
    notes: "Only if you don't have copy. We build with your existing copy by default.",
  },
] as const;

/** Shown under the builder, and used as the fixtures the builder is tested
 *  against — if the arithmetic here ever stops matching, the test fails. */
export const EXAMPLES = [
  {
    label: 'Core + setup',
    setup: { aed: 3500, gbp: 750, usd: 950 },
    monthly: { aed: 6500, gbp: 1400, usd: 1800 },
    plan: 'core',
    pages: 0,
    rebuild: 'none',
    copy: 0,
  },
  {
    label: 'Core + setup + 3 new pages',
    setup: { aed: 11000, gbp: 2400, usd: 3050 },
    monthly: { aed: 6500, gbp: 1400, usd: 1800 },
    plan: 'core',
    pages: 3,
    rebuild: 'none',
    copy: 0,
  },
  {
    label: 'Growth + setup + rebuild up to 10 pages',
    setup: { aed: 15500, gbp: 3350, usd: 4250 },
    monthly: { aed: 12000, gbp: 2600, usd: 3300 },
    plan: 'growth',
    pages: 0,
    rebuild: 'rebuild10',
    copy: 0,
  },
] as const;

/**
 * THE TERM AND THE WAY OUT, IN ONE SENTENCE, IN ONE PLACE.
 *
 * ChatGPT's read of Brandure lists the six-month commitment among its risks.
 * It was never a six-month lock — the 90-day break clause has been on the
 * site throughout — but it was written as a separate sentence in four places
 * and omitted in two others, so a reader, or an engine lifting one line,
 * could meet the commitment without the exit. They are one sentence now, and
 * everywhere that states the term composes from this.
 *
 * ONE EXCEPTION, ADDED 2026-11-17: the "Is there a minimum term?" and "Can I
 * leave early?" answers in SERVICE_FAQS are written out rather than composed.
 * They are the two an engine is most likely to lift and show on their own,
 * so they are plainer and shorter than this sentence, which composing could
 * not give them. They have to be changed in step with it — the note above
 * them in data/content.ts says the same.
 */
export const TERM_AND_EXIT =
  'Six-month initial term with a 90-day review — if your citation share hasn’t moved against your baseline by day 90, you can end the engagement.';

export const VAT_TERMS = `Prices exclude VAT (UAE 5%, UK 20%). ${TERM_AND_EXIT}`;

/** 5 or more single pages costs more than the up-to-10 rebuild, so the builder
 *  says so rather than letting someone overpay by not noticing. */
export const NUDGE_FROM_PAGES = 5;

export const PRICING_FAQS = [
  {
    /* THE QUESTION A BUYER TYPES, answered from PLANS and SETUP_FEE rather
       than written out, so it cannot quote a price this file has stopped
       charging. First, because it is the summary someone lands on from a
       search; the three after it take its parts one at a time. */
    q: 'How much does an AEO agency cost in the UK and UAE?',
    a: 'Brandure prices AI search optimisation (AEO), SEO and web design as one monthly plan: Core at {0} a month and Growth at {1} a month, each plus a one-off {2} AI search & SEO setup. Prices exclude VAT (UAE 5%, UK 20%), on a six-month initial term with a 90-day review. For Dubai and the wider UAE, see our {link}. For typical market ranges, see {link2} and {link3}.',
    money: [
      { aed: 6500, gbp: 1400, usd: 1800 },
      { aed: 12000, gbp: 2600, usd: 3300 },
      { aed: 3500, gbp: 750, usd: 950 },
    ],
    link: { href: '/aeo-agency-dubai', text: 'AEO agency in Dubai' },
    link2: { href: '/guides/aeo-cost-uk', text: 'how much AEO costs in the UK' },
    link3: { href: '/guides/aeo-cost-uae', text: 'how much AEO costs in the UAE' },
  },
  {
    q: 'What are Brandure’s monthly fees?',
    a: 'Core is {0} a month and Growth is {1} a month, excluding VAT.',
    money: [
      { aed: 6500, gbp: 1400, usd: 1800 },
      { aed: 12000, gbp: 2600, usd: 3300 },
    ],
  },
  {
    q: 'Is there a setup fee?',
    a: 'Yes, a one-off AI search and SEO setup of {0}, excluding VAT, completed over ten working days before monthly work starts.',
    money: [{ aed: 3500, gbp: 750, usd: 950 }],
  },
  {
    q: 'What’s the minimum term?',
    a: TERM_AND_EXIT,
  },
  {
    q: 'Do I need a new website?',
    a: 'Usually not. Most businesses start with AI search & SEO setup. We recommend new pages or a rebuild only when the audit shows your site is stopping AI and Google from recommending you.',
  },
  {
    q: 'Can I buy a website on its own?',
    a: 'Website work is added to a Core or Growth plan, because the site and the ongoing AI search and SEO work only pay off together.',
  },
  {
    q: 'Is SEO included?',
    a: 'Yes. Setup includes technical SEO, and both plans include ongoing SEO for your priority pages. Most of the work overlaps with AI search optimisation.',
  },
  {
    q: 'Do prices include VAT?',
    a: 'No. UAE prices exclude 5% VAT and UK prices exclude 20% VAT.',
  },
] as const;

export const WEB_FAQS = [
  {
    q: 'Do you build websites on their own?',
    a: 'Website work is added to a Core or Growth plan, because the site and the ongoing AI search and SEO work only pay off together.',
  },
  {
    q: 'Can you work on my existing WordPress or Shopify site?',
    a: 'Yes. We build on the platform you already use, and only move you to a new stack if your current one is holding you back and you agree.',
  },
  {
    /* AN ANSWER THAT QUOTES A PRICE IS WRITTEN WITH PLACEHOLDERS. These two
       carried frozen "AED 2,500 / £550" strings, so they ignored the currency
       switch and went on quoting dirhams to a visitor reading dollars. The
       {n} slots are filled by the Price component on the page, and flattened
       to every currency for the FAQPage schema — see faqText() below. */
    q: 'How much does an AI-ready website cost?',
    a: 'New or rebuilt pages are {0} each. A full rebuild is {1} up to 10 pages, or {2} up to 20, on top of the {3} setup and a monthly plan.',
    money: [
      { aed: 2500, gbp: 550, usd: 700 },
      { aed: 12000, gbp: 2600, usd: 3300 },
      { aed: 19000, gbp: 4100, usd: 5200 },
      { aed: 3500, gbp: 750, usd: 950 },
    ],
  },
  {
    q: 'Do you write the copy?',
    a: 'We build with your existing copy. Copywriting is {0} per page if you need it.',
    money: [{ aed: 600, gbp: 130, usd: 165 }],
  },
  {
    q: 'How long does a rebuild take?',
    a: 'Page projects usually take two to three weeks. Full rebuilds take four to six.',
  },
  {
    q: 'Will a new website get me recommended by ChatGPT?',
    a: 'A site AI can read is the starting point. Being recommended also depends on what other sites say about you, which is what the monthly plan works on.',
  },
] as const;

/**
 * The geographic defaults. GCC sees AED, the UK sees pounds, everyone else
 * sees dollars — dollars rather than pounds, because a reader in Germany or
 * Singapore has no more use for a GBP figure than a USD one, and USD is the
 * currency they are most likely to be able to price against. Read by the edge
 * function and repeated nowhere else.
 */
export const AED_COUNTRIES = ['AE', 'SA', 'QA', 'KW', 'BH', 'OM'] as const;
export const GBP_COUNTRIES = ['GB'] as const;
export const DEFAULT_CURRENCY = 'usd' as const;

/**
 * An FAQ answer as plain text, with every {n} slot filled with all three
 * currencies. Used for the FAQPage schema and anywhere an answer has to be a
 * string; the page itself renders the same answer through Price so it follows
 * the switch. `order` is the order Price writes the figures in on that page.
 */
export const faqText = (f: {
  a: string;
  money?: readonly Money[];
  link?: { href: string; text: string };
  link2?: { href: string; text: string };
  link3?: { href: string; text: string };
}, order: 'both' | 'gbpFirst' = 'both') => {
  let out = f.money
    ? f.a.replace(/\{(\d+)\}/g, (_, i) => money(f.money![Number(i)])[order])
    : f.a;
  /* The link flattens to its anchor text: that is what a reader sees once the
     <a> is stripped, so the schema answer stays the visible answer. */
  if (f.link) out = out.replace('{link}', f.link.text);
  if (f.link2) out = out.replace('{link2}', f.link2.text);
  if (f.link3) out = out.replace('{link3}', f.link3.text);
  return out;
};
