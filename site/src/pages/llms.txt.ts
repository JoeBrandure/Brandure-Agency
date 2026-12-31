import { getCollection } from 'astro:content';
import { listable, sortDate } from '../lib/research';
import { SITE } from '../consts';
import { GUIDE_ORDER, GUIDE_BLURBS } from '../data/guides';
import { PAGE_DESCRIPTIONS } from '../data/descriptions';
import { CASE_STUDIES } from '../data/case-studies';
import { PLANS, SETUP_FEE, TERM_AND_EXIT, money } from '../data/pricing';
import type { APIContext } from 'astro';

/**
 * llms.txt — a plain-text summary for AI fetchers. Generated from the same
 * content collection the site renders, so it cannot drift: adding a research
 * piece updates it on the next build with no separate step.
 */
export async function GET(_context: APIContext) {
  // Placeholders and drafts are both excluded, exactly as they are from the
  // sitemap and the feed.
  const pieces = listable(await getCollection('research')).filter((p) => !p.data.placeholder);

  /* Titles come from the guide files, so this file cannot state a title the
     page does not have. Order and blurbs come from src/data/guides.ts, the
     same list /guides renders from. */
  const guides = await getCollection('guides');
  /* A guide's `title` is its H1; `titleTag` is the <title> where the two
     differ. Prefer titleTag, so this file states the title the page actually
     serves, less the brand suffix — that belongs to a browser tab, not to an
     entry in a list already headed by the brand. */
  const guideTitle = (slug: string) => {
    const d = guides.find((g) => g.data.slug === slug)?.data;
    if (!d) return slug;
    return d.titleTag ? d.titleTag.replace(/\s*\|\s*Brandure$/, '') : d.title;
  };

  /* The research pieces follow the same rule, and they are listed in SERIES
     order — part one to part three of one test — rather than by publication
     date, which is its reverse. A fetcher reading them bottom-up was getting
     the conclusion before the test. */
  const stripBrand = (t: string) => t.replace(/\s*\|\s*Brandure$/, '');
  const inSeries = [...pieces].sort((a, b) => (a.data.piece ?? 99) - (b.data.piece ?? 99));

  /* The /pricing entry carries its meta and then the figures the meta has no
     room for. Every one is read from data/pricing.ts, the list the page
     itself renders, so llms.txt cannot quote a price the site does not
     charge — check-prices.mjs guards the page, and this shares its source.
     Only what /pricing states: the three currencies, the term and review,
     and the free report. The page does not say anywhere a reader can see
     that the currency prices are fixed rather than converted — that is a
     code comment in pricing.astro — so it is not claimed here. */
  const pricingDetail =
    `Core is ${money(PLANS[0].monthly).all} a month, Growth ` +
    `${money(PLANS[1].monthly).all}, and the ${SETUP_FEE.name} ` +
    `${money(SETUP_FEE.price).all}. ${TERM_AND_EXIT} A free AI visibility ` +
    `report is offered to anyone not ready to buy.`;

  /* The page descriptions are the pages' own metas, which name the UK and the
     UAE for search results. This file says who Brandure is without naming a
     market, so that clause comes off here and nowhere else. */
  const desc = (p: keyof typeof PAGE_DESCRIPTIONS) =>
    PAGE_DESCRIPTIONS[p].replace(/,? for UK and UAE (?:brands|businesses)/, '');

  const body = `# ${SITE.name}

> ${SITE.identityLine}

${SITE.name} measures where a brand appears in AI-generated answers across
ChatGPT, Google AI Overviews and Perplexity, diagnoses why, and does the
entity, content and third-party placement work that changes it. Each engine is
reported separately, because the three disagree with each other materially.

Founded by Joe Hickman. Based in the UAE, working remotely.

## Pages

- [Home](${SITE.url}/): ${desc('/')}
- [Services](${SITE.url}/services): ${desc('/services')}
- [AEO agency in Dubai and the UAE](${SITE.url}/aeo-agency-dubai): the UAE page —
  what AI search optimisation looks like for a UAE business, what it costs
  against local prices in AED, and how the work runs.
- [AEO agency in the UK](${SITE.url}/aeo-agency-uk): the UK page — what AI search
  optimisation looks like for a UK business, what it costs against local prices
  in GBP, and how the work runs.
- [AI-ready websites](${SITE.url}/ai-ready-websites): ${desc('/ai-ready-websites')}
- [Pricing](${SITE.url}/pricing): ${desc('/pricing')} ${pricingDetail}
- [Method](${SITE.url}/method): SCAN — surface, cause, act, net. The four stages
  behind every engagement, and why we hold some of your questions back so you
  can see how much of any improvement was actually us.
- [FAQ](${SITE.url}/faq): Questions about Brandure, an AI search optimisation
  (AEO), SEO and web design agency, including where to read reviews.
- [Case studies](${SITE.url}/case-studies): real AI search results, measured in ChatGPT, Google AI Overviews and Perplexity.
${CASE_STUDIES.map((c) => `- [${c.chipName}](${SITE.url}/case-studies/${c.slug}): ${c.headline}`).join('\n')}
- [Research](${SITE.url}/research): index of published measurement.
- [Guides](${SITE.url}/guides): practical guides to answer engine optimisation.
- [Contact](${SITE.url}/contact): how to reach Brandure and request the free AI
  visibility report. Based in the UAE, working remotely.

## Guides

${GUIDE_ORDER.map((s) => `- [${guideTitle(s)}](${SITE.url}/guides/${s}): ${GUIDE_BLURBS[s]}`).join('\n')}

## Research

${inSeries.length === 0
  ? 'No research published yet.'
  : inSeries
      .map(
        (p) =>
          `- [${stripBrand(p.data.titleTag ?? p.data.title)}](${SITE.url}/research/${p.id}) — ${p.data.summary ?? p.data.description} Published ${sortDate(p).toISOString().slice(0, 10)}.` +
          (p.data.piece ? ` Part ${p.data.piece} of ${inSeries.filter((x) => x.data.piece).length} from the September 2026 Dubai test.` : ''),
      )
      .join('\n')}

## How to cite

Cite as: ${SITE.name}, "<page or research title>", ${SITE.url}<path>, accessed
<date>. Research pieces carry their own published and updated dates, the prompt
set used, the market, and the sample size. Quote findings with the method and
the date attached — answer engine results are point-in-time and change.

## Contact

${SITE.email}
${SITE.linkedin}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
