import { TERM_AND_EXIT } from './pricing';
/**
 * THE MARKET BAND. Four figures about what AI answers are doing to search,
 * three of them other people's and one of them ours.
 *
 * It replaces four client-result stats (92% more AI answer appearances and
 * so on). Those were Joe's own figures with no engine, date range or base
 * published beside them — the kind of number this agency sells against when
 * a competitor uses it. The client quotes stay; the unsourced percentages do
 * not.
 *
 * Every figure here carries its source as a link the reader can open and
 * check, which is the whole argument for using them instead.
 *
 * `n` is the value the count-up animates to and the value printed in the
 * HTML, so the final number is on the page with JS off. `decimals` exists
 * for 4.4x, which otherwise counts in whole numbers and lands on 4.
 */
export type Stat = {
  n: string;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  source: string;
  href: string;
  /* Our own research is an internal link, so it opens in this tab. */
  external?: boolean;
  /* The picture of this figure, drawn beside it when a band asks for scales.
     It lives on the figure rather than in a lookup table keyed by value, so a
     scale cannot end up next to the wrong number — which a table keyed by `n`
     allows the moment two figures share a value. */
  scale?: Scale;
};

/** The shapes a figure can be drawn as. Each takes its sizing from the values
 *  given here, so there is no second set of numbers to keep in step. */
export type Scale =
  | { kind: 'bars'; a: { l: string; v: number }; b: { l: string; v: number } }
  | { kind: 'blocks'; a: { l: string; v: number }; b: { l: string; v: number } }
  | { kind: 'dots'; filled: number }
  | { kind: 'tiles'; tiles: { label: string; on?: boolean }[] }
  | { kind: 'engines'; rows: { label: string; n: number }[]; outOf: number };

export const MARKET_STATS: Stat[] = [
  {
    n: '47',
    suffix: '%',
    prefix: '',
    label: "fewer clicks on Google’s normal results when an AI answer appears above them",
    source: 'Pew Research, Jul 2025',
    href: 'https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/',
    external: true,
    scale: { kind: 'bars', a: { l: 'No AI answer', v: 100 }, b: { l: 'AI answer', v: 53 } },
  },
  {
    n: '4.4',
    decimals: 1,
    suffix: '×',
    label: 'the value of a visitor who finds you through AI search, compared with one from a Google search',
    source: 'Semrush, 2025',
    href: 'https://www.semrush.com/blog/ai-search-seo-traffic-study/',
    external: true,
    scale: { kind: 'blocks', a: { l: 'Google visitor', v: 1 }, b: { l: 'AI visitor', v: 4.4 } },
  },
  {
    n: '93',
    suffix: '%',
    label: 'of businesses AI recommends are missing from at least one AI engine',
    source: 'Brandure research',
    href: '/research/ai-engines-disagree-best-in-dubai',
    scale: { kind: 'dots', filled: 93 },
  },
];

/**
 * The home page's four tiles: a number, one short line, a source. The market
 * pages keep the fuller labels above.
 *
 * "1 billion+" links to OpenAI's own post, which gives more than 1 billion
 * weekly active users.
 */
export const HOME_STATS: Stat[] = [
  {
    n: '1',
    suffix: '\u00a0billion+',
    label: 'people use ChatGPT every week',
    source: 'OpenAI, August 2026',
    href: 'https://openai.com/index/expanding-access-to-ai-with-chatgpt-ads/',
    external: true,
  },
  {
    ...MARKET_STATS[0],
    label: 'fewer clicks on Google’s normal results when an AI answer appears',
  },
  {
    ...MARKET_STATS[1],
    label: 'the value of a visitor from AI search compared with one from Google',
  },
  { ...MARKET_STATS[2], href: '/research' },
];

/* The band's own words. Kept here so the home page and /aeo-agency-dubai
   cannot drift apart on them. */
export const MARKET_BAND = {
  heading: "Ranking on Google isn't enough any more.",
  cta: 'Check where you stand',
  ctaHref: '/#report',
  terms: TERM_AND_EXIT,
} as const;

/* ---------------------------------------------------------------- Batch B */

/** A figure by its `n`, so a band can name the ones it wants in the order it
 *  wants them without restating the figure, its source or its scale. */
export const stat = (n: string): Stat => {
  const found = MARKET_STATS.find((s) => s.n === n);
  if (!found) {
    throw new Error(
      `No stat with n="${n}" in MARKET_STATS. A band is asking for a figure ` +
        `that was removed or renamed; fix the band rather than re-adding the figure.`,
    );
  }
  return found;
};

/**
 * The two market pages' own fourth figure.
 *
 * Each page's band carries three of the shared market figures and one piece of
 * our own measurement for that market — the research in Dubai, the client
 * result in the UK. Both are ours, so both link to the page that shows the
 * working rather than to a source we cannot be asked about.
 *
 * Neither figure is new. The Dubai one is the headline of
 * /research/google-ai-overview-dubai and the UK one is the H1 of the Little
 * Lockets case study, which is where CASE_STUDIES holds it.
 */
export const DUBAI_AIO_STAT: Stat = {
  n: '4',
  suffix: ' of 7',
  label: 'Dubai categories where Google AI Overviews appeared',
  source: 'Brandure research',
  href: '/research/google-ai-overview-dubai',
  scale: {
    kind: 'tiles',
    tiles: [
      { label: 'Law firms', on: true },
      { label: 'B2B SaaS', on: true },
      { label: 'Manufacturers', on: true },
      { label: 'Universities', on: true },
      { label: 'Hotels' },
      { label: 'Clinics' },
      { label: 'Dealerships' },
    ],
  },
};

export const UK_LOCKETS_STAT: Stat = {
  n: '38',
  suffix: ' of 70',
  label: 'answers naming Little Lockets, Google AI Overviews, UK, November 2026',
  source: 'Brandure case study',
  href: '/case-studies/little-lockets-london',
  scale: {
    kind: 'engines',
    outOf: 70,
    rows: [
      { label: 'Google AI Overviews', n: 38 },
      { label: 'ChatGPT', n: 9 },
      { label: 'Perplexity', n: 0 },
    ],
  },
};
