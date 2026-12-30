import { TERM_AND_EXIT } from './pricing';
import { SITE } from '../consts';

const IDENTITY_SENTENCE = SITE.identityLine;
/**
 * THE ENGINES WE TRACK. Three, not six.
 *
 * The site used to claim six — ChatGPT, Claude, Perplexity, Gemini, Google
 * AI Overviews and Copilot — across every service page. We track three.
 * Claiming a surface we do not measure is the one thing an agency selling
 * measurement cannot do, so every service claim now names these and only
 * these.
 *
 * src/data/engines.ts still carries all six marks: research articles compare
 * how the wider market behaves, and that is describing the field rather than
 * promising coverage of it.
 */
export const ENGINES = ['ChatGPT', 'Google AI Overviews', 'Perplexity'] as const;

/** The three, written out the way plan features say them. */
export const ENGINES_SENTENCE = 'ChatGPT, Google AI Overviews and Perplexity';

/* HERO_MODE / HERO_STATS removed 2026-11-05. The hero's four figures now
   live in src/data/stats.ts and render through StatsBand, which the home
   page and /aeo-agency-dubai share. The toggle between "stats" and "cases"
   went with the client results it switched to. */

/* CLIENT RESULT FIGURES REMOVED 2026-11-05. HERO_CASES carried 92%, 183%,
   79% and 205% — Joe's own numbers with no engine, date range or base
   published beside them. A site that sells measurement cannot lead with
   unsourced percentages, so the home page and /aeo-agency-dubai now run the
   sourced market band in src/data/stats.ts instead. The client TESTIMONIALS
   are untouched; it is the numbers that went. */

/* ============================ THE FOUR STAGES ============================
 * Stated, not narrated. The previous copy asked rhetorical questions and
 * answered them, which is the register that gives away machine-written
 * marketing faster than any single word does.
 */
export const STAGES = [
  { n: 'S', a: 'cobalt', t: 'Surface', w: 'Week 1',  d: 'We agree the questions your buyers actually type, then run them across all three engines.' },
  { n: 'C', a: 'violet', t: 'Cause',   w: 'Week 2',  d: 'We find out which of the three is holding you back. Each one needs a different fix.' },
  { n: 'A', a: 'teal',   t: 'Act',     w: 'Ongoing', d: 'We fix what your site controls, then go and earn the mentions that actually move the answer.' },
  { n: 'N', a: 'deep',   t: 'Net',     w: 'Monthly', d: 'Every month you see what moved because of us, with your market\u2019s own movement taken out.' },
] as const;

/* ============================ FAQs ============================
 * One source for the accordion on /faq, the shorter set on the home page, and
 * the FAQPage structured data on both. `group` drives the headings on /faq.
 */

/** Strip tags, so an answer that renders links cannot drift from the plain
 *  string the FAQPage schema carries. scripts/check-faq-parity.mjs enforces
 *  the same equality against the built page. */
const plain = (html: string) => html.replace(/<[^>]+>/g, '');

/* The only answer on the site that renders links. Written once as HTML, with
   the schema's plain text derived from it rather than typed out twice. */
const REVIEWS_ANSWER =
  'Client testimonials are on the <a href="/">Brandure homepage</a>. Independent reviews of Brandure are collected on <a href="https://www.trustpilot.com/review/brandure.io">Trustpilot</a> and <a href="https://clutch.co/profile/brandure-0">Clutch</a>.';

export const FAQS = [
  /* ---- The basics ---- */
  {
    /* FIRST, BECAUSE IT IS THE ONE BEING ANSWERED WRONG. Searchable Task 22,
       12 November: Google AI Overviews named us first in 0 of 6 runs on
       "What is Brandure?", and 39 of 55 of its answers carried another
       company's facts. Ask it plainly, answer it plainly, and put it where
       both a reader and a crawler meet it first. It says only what Brandure
       is — see the note on SITE.identityLine for why there is no denial. */
    group: 'The basics',
    q: 'What is Brandure?',
    a: `${IDENTITY_SENTENCE} We measure where a brand appears in AI answers across ChatGPT, Google AI Overviews and Perplexity, find out why, and do the website, entity, content and third-party citation work that changes it. Each engine is reported separately.`,
  },
  {
    group: 'The basics',
    q: 'What does Brandure do?',
    a: 'We do three things. AI search optimisation (AEO) gets you named and cited when people ask ChatGPT, Google AI Overviews and Perplexity who to use, and SEO ranks you on Google for the same questions. Web design builds sites that AI engines and search engines can read easily.',
  },
  {
    group: 'The basics',
    q: 'Where can I read reviews of Brandure?',
    aHtml: REVIEWS_ANSWER,
    a: plain(REVIEWS_ANSWER),
  },
  {
    group: 'The basics',
    q: 'What is answer engine optimisation?',
    a: 'Getting your brand named and recommended inside the answers ChatGPT, Google AI Overviews and Perplexity give. A search engine hands your buyer a list of options. An answer engine hands them a decision.',
  },
  {
    group: 'The basics',
    q: 'How is this different from SEO?',
    a: 'Ranking third on Google still gets you seen; coming third in an AI’s judgement usually means it doesn’t mention you at all. SEO is mostly about your own site. AEO is mostly about whether the AI knows who you are, and whether the sources it trusts talk about you.',
  },
  {
    group: 'The basics',
    q: 'Does our SEO still matter?',
    a: 'Yes. Good search fundamentals help an AI find and trust you, and plenty of buyers still use the ordinary results page. Treat this as something you add to SEO, not something you swap it for.',
  },
  {
    group: 'The basics',
    q: 'Is this the same as GEO, LLMO or AI SEO?',
    a: 'Broadly, yes. The field is new and nobody has settled on a name. We say AEO because the thing you’re trying to get into is the answer.',
  },
  {
    group: 'The basics',
    q: 'Is it too early to bother with this?',
    a: 'It depends on your category. In some sectors buyers are already choosing suppliers this way; in others it hasn’t arrived yet. The free report shows you which one you’re in, and what would change it.',
  },

  /* ---- What gets measured ---- */
  {
    group: 'What gets measured',
    q: 'Which engines do you measure?',
    a: 'ChatGPT, Google AI Overviews and Perplexity, each reported on its own. They disagree with each other far more than people expect, so one averaged score hides the part you need.',
  },
  {
    group: 'What gets measured',
    q: 'How do you decide which questions to test?',
    a: 'We agree them with you up front, then leave them alone, because results only compare if the questions stay the same. They’re what someone types when they’re close to buying: comparisons, alternatives, “best X for Y”.',
  },
  {
    group: 'What gets measured',
    q: 'Do you add our city or country to the questions?',
    a: 'Only if your buyers do. If nobody types “in Dubai” when they look for what you sell, adding it gives you a different test rather than a sharper one. B2B software is the clearest case: put a city in and you get a local-services answer that has nothing to do with how anyone buys it.',
  },
  {
    group: 'What gets measured',
    q: 'How do you stop your own search history skewing the results?',
    a: 'Every run is signed out, with no history and no personalisation. We also note the model version each time, because an AI update can look exactly like a change in your position.',
  },
  {
    group: 'What gets measured',
    q: 'How often do you re-measure?',
    a: 'Monthly on a retainer, using the same questions every time. These answers shift on their own, so one reading tells you where you were on that day rather than where you stand.',
  },
  {
    group: 'What gets measured',
    q: 'What is a control set and why does it matter?',
    a: 'A group of your questions that we leave alone for the whole engagement. If those improve as much as the ones we work on, your category moved and we didn’t cause it. That’s how you get a net figure.',
  },
  {
    group: 'What gets measured',
    q: 'How many times do you run each prompt?',
    a: 'More than once, and we print the number in the report. Ask the same AI the same question twice and you can get two different lists of companies, so one run tells you very little.',
  },

  /* ---- What actually moves it ---- */
  {
    group: 'What actually moves it',
    q: 'What actually changes whether an AI names us?',
    a: 'Three things: whether the AI can work out who you are and what you sell, whether the sources it draws on mention you, and whether an answer can be lifted straight out of your own pages. Most of the weight sits on the second one, and you can’t publish your way to it.',
  },
  {
    group: 'What actually moves it',
    q: 'Can we just publish more content?',
    a: 'On its own, usually not. Most AI citations point at sites the brand doesn’t own: press, directories, review platforms, forums.',
  },
  {
    group: 'What actually moves it',
    q: 'Does schema and structured data help?',
    a: 'It helps the AI work out who you are, which is a real problem worth fixing. On its own it won’t get you named. We do it early because it’s quick and takes one of the three causes off the table.',
  },
  {
    group: 'What actually moves it',
    q: 'Do you do Reddit and forum posting?',
    a: 'Only genuine contributions. These models lean heavily on community sites, so we keep it to useful posts that carry your name openly.',
  },
  {
    group: 'What actually moves it',
    q: 'How long before anything moves?',
    a: 'The technical fixes can show up within a few weeks. Getting mentioned on other people’s sites takes months, because it depends on people who don’t work for you. We re-measure every month and show you where it has got to.',
  },
  {
    group: 'What actually moves it',
    q: 'Can you guarantee we appear in AI answers?',
    a: 'No. These tools change how they build answers without telling anybody. We show you where you stand now, work on the causes we can influence, then measure again, so you see what changed and why.',
  },
  {
    group: 'What actually moves it',
    q: 'What if a competitor is already dominant?',
    a: 'Sometimes that settles it and often it doesn’t: a competitor who owns ChatGPT in your category is frequently missing from Perplexity entirely. The first measurement shows you which. If your category is closed to new names for now, we’ll show you the evidence and recommend where to start instead.',
  },

  /* ---- Working together ---- */
  {
    group: 'Working together',
    q: 'What if our category is already locked up?',
    a: 'Then we’ll show you the evidence and recommend where to start instead. Some categories really are sewn up by two incumbents with no way in.',
  },
  {
    group: 'Working together',
    q: 'What does the free report actually include?',
    a: 'Your category run across all three engines: who gets named, in what order, and which sources each answer was built from. You keep it either way.',
  },
  {
    group: 'Working together',
    q: 'Do you need access to our website?',
    a: 'Not for the report. To make changes we need CMS access or a developer on your side, or we’ll write them up for your team.',
  },
  {
    group: 'Working together',
    q: 'Will you work with our existing SEO or PR agency?',
    a: 'Yes, and it usually works better that way. Third-party mentions are most of what a PR team already does.',
  },
  {
    group: 'Working together',
    q: 'What does reporting look like?',
    a: 'Every engine separately, never one blended score, with raw counts next to any summary figure. The questions we left alone sit beside the ones we worked on. The prompt list, market, date and run count are attached, so anything in it can be checked.',
  },
  {
    /* ChatGPT's read of Brandure lists the six-month commitment as a risk,
       and it only reads as one if the exit is somewhere else on the page.
       Composed from TERMS rather than restated, so the break clause cannot
       be described two ways. */
    group: 'Working together',
    q: 'Can I leave early?',
    a: `Yes. ${TERM_AND_EXIT} After the initial term it runs rolling monthly.`,
  },
  {
    group: 'Working together',
    q: 'Who is this for?',
    a: 'Businesses whose buyers already use AI to choose suppliers, and who want to see measured movement in how often they are named and cited. The free report shows where you stand before you commit to anything.',
  },
] as const;

/**
 * THE FOUR ON THE HOME PAGE, two sentences each. The questions are /faq's own,
 * and the throw keeps it that way: renaming one there fails the build. The
 * answers are written short here because the page that owns the long form is
 * one click away. The page and its FAQPage schema both read this list.
 */
const HOME_ANSWERS: Record<string, string> = {
  'What is Brandure?':
    'Brandure gets businesses named in AI answers and ranked on Google, and builds websites both can read. It was founded by Joe Hickman and is based in Dubai.',
  'What is answer engine optimisation?':
    'Getting your brand named and recommended inside the answers ChatGPT, Google AI Overviews and Perplexity give. A search engine hands your buyer a list of options; an answer engine hands them a decision.',
  'How is this different from SEO?':
    'SEO is mostly about your own site and where it ranks. AEO is mostly about whether the AI knows who you are, and whether the sources it trusts talk about you.',
  'Does our SEO still matter?':
    'Yes. Good search fundamentals help an AI find and trust you, and plenty of buyers still use the ordinary results page.',
};

export const FAQS_HOME = Object.entries(HOME_ANSWERS).map(([q, a]) => {
  if (!FAQS.some((f) => f.q === q)) throw new Error(`FAQS_HOME: no FAQ on /faq is titled "${q}"`);
  return { q, a };
});

/* ============================ SERVICE PAGE ============================
 * The service page's job is to answer one question the home page raises and
 * does not close: what actually happens, week by week, and what lands on the
 * client's desk at the end of each part.
 *
 * Deliverables are stated as artefacts — a file, a list, a document — not as
 * activity. "Entity and structured-data work" is a description of effort;
 * "a prioritised fix list with the change written out per item" is a thing
 * someone receives and can check.
 */

/**
 * What a client actually buys, and what is inside it.
 *
 * This replaces two separate structures — OFFERS (prices) and DELIVERABLES
 * (artefacts, listed stage by stage). Splitting them meant /service walked the
 * four stages in as much detail as /method did, so the two pages said the same
 * thing twice and neither owned it.
 *
 * The division now: `/service` is organised by what you buy, `/method` by how
 * it runs. Artefacts belong to a purchase, so they live here; the
 * stage-by-stage explanation belongs to the method, so it lives in
 * src/data/method.ts and `/service` only shows the four letters and links out.
 *
 * `covers` names the SCAN stages a package includes, so the connection to
 * /method is stated without the method being re-explained.
 */
export const PACKAGES = [
  {
    key: 'core',
    name: 'Core',
    a: 'cobalt',
    covers: ['S', 'C', 'A', 'N'],
    coversLabel: 'All four stages, monthly',
    lede: 'Own the market you\u2019re already in.',
    summary: '',
    gets: [
      'ChatGPT, Google AI Overviews and Perplexity, each tracked separately',
      '2 earned citation placements a month \u2014 most AI citations come from third-party sources, not your own site',
      'Quarterly category authority asset',
      'Technical and entity foundation: schema, AI crawler access, Google Business Profile',
      'Technical SEO at setup, ongoing SEO every month',
      'Monthly reporting on mention rate, share of voice and AI-referred traffic',
    ],
    /* "One category, English, Dubai." until 2026-10-21. With Arabic and
       UAE-wide gone from Growth, the language and geography clauses here were
       drawing a contrast against a tier that no longer makes the claim, and
       left English as the only language promise on the site. Category count
       is the real difference between the two tiers, so that is all it says. */
    honest: 'One category, English, UK or UAE.',
    teaser: [
      'ChatGPT, Google AI Overviews and Perplexity, each tracked separately',
      '2 earned citation placements a month',
      'Monthly reporting on mention rate and share of voice',
    ],
    cta: 'Book a call',
    primary: true,
  },
  {
    key: 'growth',
    name: 'Growth',
    a: 'violet',
    covers: ['S', 'C', 'A', 'N'],
    coversLabel: 'All four stages, monthly',
    lede: 'Take the ground you don\u2019t hold yet.',
    summary: 'Everything in Core, plus:',
    /* Arabic and UAE-wide were removed from this tier on 2026-10-21. They are
       not part of the offer and were being advertised in three places. The
       bullet, the honest line and the teaser all carried it; all three are
       gone rather than reworded, because a softened version of a thing we do
       not sell is still a thing we do not sell. */
    gets: [
      'Up to three categories or service lines, with a wider set of questions tracked',
      '4 earned citation placements a month',
      'Monthly category authority asset',
      'Active competitor displacement \u2014 named targets, quarterly plan',
      'Entity correction across third-party sources',
    ],
    honest: 'Up to three categories.',
    /* Three bullets, matching Core. Removing the Arabic line left this tier
       showing two against Core's three on the home page, which read as Growth
       offering less. "Monthly category authority asset" is lifted from gets
       above rather than written for the teaser, and keeps that list's order. */
    teaser: [
      'Up to three categories or service lines',
      '4 earned citation placements a month',
      'Monthly category authority asset',
    ],
    cta: 'Book a call',
    primary: false,
  },
] as const;

/**
 * Sold alongside both paid tiers, not as a third card. Rendered as a line
 * under the packages on /service.
 *
 * THE FREE VISIBILITY REPORT IS NOT A TIER and was removed from this list on
 * 2026-09-03. It has its own CTA in several places already; sitting it beside
 * two priced cards made the page read as a three-tier ladder with a free
 * entry point, which is not the offer.
 */
/* THE FIGURE IS NOT HERE. It lives once, in data/pricing.ts, and renders
   through the Price component so it follows the currency switch like every
   other price on the site. This carries the name and the description only —
   a second copy of "AED 3,500" is how /service ended up quoting dirhams to a
   visitor reading dollars. */
export const SETUP = {
  name: 'One-off setup',
  d: 'Schema, crawler access, entity fixes, tracking baseline and measurement setup. Ten working days, completed before month one begins.',
} as const;

/**
 * The free report, described as an offer rather than as a form.
 *
 * It is deliberately NOT in PACKAGES — see the note above SETUP. It appears on
 * /pricing only, where a buyer comparing numbers needs to see that there is a
 * way in that costs nothing, and where leaving it out is what makes pricing
 * read as "call us". It is not a tier and carries no price, so it is not in
 * the OfferCatalog either.
 */
export const FREE_OFFER = {
  name: 'Free',
  title: 'AI Visibility Report',
  price: 'Free',
  lede: 'See where you stand before you spend anything.',
  gets: [
    'Your visibility across ChatGPT, Google AI Overviews and Perplexity',
    'Share of voice against three competitors',
    'Which sources are recommending them instead of you',
  ],
  honest: 'Delivered on a 15-minute call.',
  cta: 'Get your free report',
  href: '/#report',
} as const;


/**
 * Shown under the packages on both pages. The 90-day break clause is the
 * commercial expression of the Net stage: it only works because a baseline is
 * taken at the start and held back prompts make the movement attributable.
 */
export const TERMS = `${TERM_AND_EXIT} Rolling monthly thereafter. Prices exclude VAT.`;

/**
 * /pricing only. The four things a buyer asks before they ask for a call, and
 * the four an engine quoting our pricing most needs to get right.
 *
 * Answers are composed from SETUP.d and TERMS rather than retyped, so a change
 * to the commercial terms cannot leave a stale duplicate behind in an answer \u2014
 * which is exactly the failure that puts a wrong price into an AI answer.
 */
export const PRICING_FAQS = [
  { q: 'What\u2019s included in setup?', a: SETUP.d },
  { q: 'How long is the contract?', a: TERMS },
  { q: 'Do prices include VAT?', a: 'No, prices exclude VAT.' },
  {
    q: 'Can I see where I stand first?',
    a: 'Yes, the free AI Visibility Report, delivered on a 15-minute call.',
  },
] as const;

/**
 * THE ONE SOURCED STATISTIC ON THE SITE.
 *
 * Muck Rack, "What Is AI Reading?" / Generative Pulse, May 2026 edition. More
 * than 25 million links from ChatGPT, Claude and Gemini responses across 17
 * industries. Earned media accounts for 84% of all AI citations; the figure has
 * held between 82% and 89% across three editions running back to July 2025.
 * Method at generativepulse.ai/report.
 *
 * TWO THINGS TO KNOW BEFORE QUOTING IT ELSEWHERE. Muck Rack sells PR software,
 * so they have a commercial interest in earned media mattering — that is worth
 * saying out loud, and the sample size and the stability across three editions
 * are why it is used anyway. And it is a citation-share figure, not a promise
 * about anyone's results. It says where the inputs come from. It does not say
 * what a given brand would gain, and the copy must never imply that it does.
 *
 * Corroborated independently: AirOps 2026 State of AI Search puts brand
 * mentions from third-party pages at 85%, and an academic study of LLM brand
 * sourcing puts non-owned URL citations at 85.7%.
 */
export const PRIZE = {
  /* 85, not 84, since 2026-09-03. The pricing sheet states "around 85%" in the
     Core tier and the site was carrying 84% here, so a reader got two numbers
     for one fact. Both sit inside the source's own 82–89% band, so this is a
     rounding choice rather than a different claim, and the citation below is
     unchanged. Change one and change the other. */
  n: '85',
  suffix: '%',
  claim: 'of what AI answers cite is media you don’t own.',
  point: 'Most businesses are busy optimising the other 15%. That gap is the opportunity, and it is where almost all of the work sits.',
  source:
    'Muck Rack, “What Is AI Reading?”, May 2026. 25 million+ links from ChatGPT, Claude and Gemini across 17 industries. Held between 82% and 89% across three editions since July 2025.',
  caveat:
    'Muck Rack sells PR software, so read it with that in mind. We use it because of the sample size and because the number has barely moved in a year.',
} as const;

/* COST_OF_ABSENCE WAS HERE, AND IS GONE. Three cards on /service — "your
 * reporting says everything's fine", "the shortlist gets made without you",
 * "it gets pricier the longer you leave it" — each with a "Why it matters"
 * box under it.
 *
 * Removed 2026-11-17: the home page's problem grid (itself since removed) made the same
 * argument to the same reader, four cards instead of three, and a buyer who
 * reached /services has already read it. #ai-search now opens on the
 * comparison table, which is the thing that page can say and the home page
 * cannot. The copy is in the history if the argument is wanted back.
 */

/** What separates this from an SEO retainer, stated as a comparison. */
export const NOT_SEO = [
  {
    axis: 'What you are competing for',
    seo: 'A place on a list your buyer chooses from',
    aeo: 'A place on a shortlist the AI has already chosen',
  },
  {
    axis: 'Where the answer comes from',
    seo: 'Mostly your own pages, ranked',
    aeo: 'Mostly other people’s pages, cited',
  },
  {
    axis: 'What coming third gets you',
    seo: 'Still getting clicks',
    aeo: 'Usually no mention at all',
  },
  {
    axis: 'How you measure it',
    seo: 'Rank, impressions, clicks',
    aeo: 'Named or not, engine by engine',
  },
  {
    axis: 'What the report tells you',
    seo: 'Your traffic went up',
    aeo: 'Your position went up, and your competitors’ did not',
  },
] as const;

/* ======================= /service AND /method FAQs =======================
 *
 * Searchable's 11 November re-audit flagged both pages for missing FAQ
 * schema, and ChatGPT's read of Brandure put the six-month commitment in its
 * risks. Both are the same problem: the answers exist on the site, but not on
 * the pages an engine reads when it is asked what Brandure sells and how it
 * works.
 *
 * Plain strings, as on every other FAQ here, because the page renders these
 * and the FAQPage JSON-LD is built from the same array — the marked-up answer
 * is the visible answer by construction, not by anyone keeping two copies in
 * step.
 *
 * THE PRICE IS COMPOSED, NOT TYPED, for the reason recorded above SETUP: the
 * figure lives once, in data/pricing.ts. It is given in all three currencies
 * rather than through the Price component, which is the one place on the site
 * that is right: a switch shows one figure and the JSON-LD can only carry one
 * string, so a dirham answer would be marked up for a reader seeing dollars.
 * All three in both means the answer is true whichever currency is selected,
 * and it is the form the price list itself calls the one every crawler should
 * be able to quote.
 */
import { PLANS, SETUP_FEE, money } from './pricing';

const core = PLANS.find((p) => p.key === 'core')!;
const growth = PLANS.find((p) => p.key === 'growth')!;

/** Shared where the two pages answer the same question the same way. */
const ENGINES_ANSWER =
  'ChatGPT, Google AI Overviews and Perplexity. Each is measured separately, because the same business can be named in one and missing from another.';

const TIMING_ANSWER =
  'Entity data and on-site changes can start to show within four to eight weeks, and earned citations usually take two to three months. Timing depends on your starting visibility, the engine and how competitive your category is.';

export const SERVICE_FAQS = [
  /* SELF-CONTAINED, DELIBERATELY. These were one-sentence pointers back to
     the terms line under the plans — fine for a reader scrolling the page,
     useless to an engine, which lifts a single acceptedAnswer and shows it
     with no page around it. "The full terms are stated beside the plans on
     this page" answers nothing once it is the whole answer. Both now carry
     the term themselves.

     They are literal strings rather than compositions of TERM_AND_EXIT. The
     composed version WAS the repetition that put that paragraph on the page
     three times, and these are deliberately shorter and plainer than it.
     That means they can drift: if the six months, the 90-day review or the
     rolling-monthly tail ever change, TERM_AND_EXIT in data/pricing.ts and
     these two answers all have to change together. */
  {
    q: 'Is there a minimum term?',
    a: 'Yes. There\u2019s a six-month initial term with a 90-day review, then it runs month to month.',
  },
  {
    q: 'Can I leave early?',
    a: 'Yes, at the 90-day review, if your citation share hasn\u2019t moved against your baseline. After six months it\u2019s rolling monthly.',
  },
  { q: 'How soon will we see results?', a: TIMING_ANSWER },
  { q: 'Which AI engines do you track?', a: ENGINES_ANSWER },
  {
    q: 'How much does it cost?',
    a:
      `Core is ${money(core.monthly).both} a month and Growth is ${money(growth.monthly).both}, ` +
      `plus a one-off setup of ${money(SETUP_FEE.price).both}.`,
  },
  {
    q: 'What happens before we sign anything?',
    a: 'We run a free AI visibility report and go through it with you on a 15-minute call. It shows where you and your competitors are named, and which sources the answers are built from.',
  },
] as const;

export const METHOD_FAQS = [
  {
    q: 'What does SCAN stand for?',
    a: 'Surface, cause, act, net: the four stages behind every Brandure engagement. We surface where you stand, find the cause, act on the fixes, and net out what actually moved.',
  },
  {
    q: 'Why do you hold some of our questions back?',
    a: 'We keep a control set of questions we don’t work on. If the questions we’ve worked on move and the control set doesn’t, the movement came from the work, not from the engines changing.',
  },
  {
    q: 'Which AI engines does SCAN measure?',
    a: 'ChatGPT, Google AI Overviews and Perplexity, each reported separately.',
  },
  {
    q: 'How do you measure progress?',
    a: 'Against your baseline: how often you’re named (mention rate), how often your site is cited (citation share), and your share of voice against competitors, per engine.',
  },
] as const;
