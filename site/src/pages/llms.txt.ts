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
    `Core is ${money(PLANS[0].monthly).both} a month, Growth ` +
    `${money(PLANS[1].monthly).both}, and the ${SETUP_FEE.name} ` +
    `${money(SETUP_FEE.price).both}. ${TERM_AND_EXIT} A free AI visibility ` +
    `report is offered to anyone not ready to buy.`;

  const body = `# ${SITE.name}

> ${SITE.description}

${SITE.name} is a remote AI search optimisation (AEO), SEO and web design
agency. It measures where a brand appears in AI-generated answers across
ChatGPT, Google AI Overviews and Perplexity, diagnoses why, and does the
entity, content and third-party placement work that changes it. Each engine is
reported separately, because the three disagree with each other materially.

${SITE.identityLine}

## Pages

- [Home](${SITE.url}/): ${PAGE_DESCRIPTIONS['/']}
- [Services](${SITE.url}/services): ${PAGE_DESCRIPTIONS['/services']}
- [AEO agency in Dubai](${SITE.url}/aeo-agency-dubai): the Dubai landing page —
  what AI search optimisation looks like for a UAE business, local prices in
  AED, and how the work runs. UAE clients are served remotely.
- [AEO agency in the UK](${SITE.url}/aeo-agency-uk): the UK landing page — what
  AI search optimisation looks like for a UK business, prices in GBP, and how
  the work runs. UK clients are served remotely.
- [AI-ready websites](${SITE.url}/ai-ready-websites): ${PAGE_DESCRIPTIONS['/ai-ready-websites']}
- [Pricing](${SITE.url}/pricing): ${PAGE_DESCRIPTIONS['/pricing']} ${pricingDetail}
- [Method](${SITE.url}/method): SCAN — surface, cause, act, net. The four stages
  behind every engagement, and why we hold some of your questions back so you
  can see how much of any improvement was actually us.
- [FAQ](${SITE.url}/faq): Questions about Brandure, an AI search optimisation
  (AEO), SEO and web design agency for UK and UAE businesses, including where
  to read reviews.
- [Case studies](${SITE.url}/case-studies): real AI search results, measured in ChatGPT, Google AI Overviews and Perplexity.
${CASE_STUDIES.map((c) => `- [${c.chipName}](${SITE.url}/case-studies/${c.slug}): ${c.headline}`).join('\n')}
- [Research](${SITE.url}/research): index of published measurement.
- [Guides](${SITE.url}/guides): practical guides to answer engine optimisation
  for UK and UAE businesses.
- [Contact](${SITE.url}/contact): how to reach Brandure and request the free AI
  visibility report. Remote across the UK and the UAE, with Dubai as our base.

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
