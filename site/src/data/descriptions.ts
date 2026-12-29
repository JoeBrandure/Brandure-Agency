/**
 * Meta descriptions for the hand-written pages that llms.txt also lists.
 *
 * These used to live only as a `description` prop inside each .astro file,
 * where llms.txt.ts could not reach them — so the two drifted. llms.txt spent
 * the December pass quoting descriptions that /faq and /ai-ready-websites had
 * already replaced, and nothing failed, because nothing compared them. Guide
 * titles never drifted: they come from the content collection, so llms.txt
 * reads the same value the page renders. This gives these four pages that
 * same single source.
 *
 * Keyed by path, so a page and its llms.txt entry cannot disagree. A page not
 * listed in llms.txt keeps its description inline — this module is for the
 * overlap, not a registry of every description on the site.
 *
 * check-heads.mjs enforces the 155-character ceiling against the built HTML,
 * so a description edited here is still checked where it is served.
 */
export const PAGE_DESCRIPTIONS = {
  '/':
    'Brandure is a remote AI search optimisation (AEO), SEO and web design agency for UK and UAE brands. Get named by ChatGPT, Google AI Overviews & Perplexity.',
  '/services':
    'AI search optimisation (AEO), SEO and web design as one plan for UK and UAE businesses. Core at AED 6,500 a month or Growth at AED 12,000, plus setup.',
  '/ai-ready-websites':
    'Brandure builds sites as part of AEO, SEO and web design for UK and UAE businesses, so ChatGPT, Google AI Overviews and Perplexity can read them.',
  '/pricing':
    "Brandure's AEO, SEO and web design plans start at AED 6,500 or £1,400 a month, plus AED 3,500 or £750 setup, for UK and UAE businesses. Excludes VAT.",
} as const;
