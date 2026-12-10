import { getCollection } from 'astro:content';
import { listable, sortDate, tagFor } from '../lib/research';
import { SITE } from '../consts';
import { GUIDE_ORDER, GUIDE_BLURBS } from '../data/guides';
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

  const body = `# ${SITE.name}

> ${SITE.description}

${SITE.name} is a remote AI search optimisation (AEO), SEO and web design
agency. It measures where a brand appears in AI-generated answers across
ChatGPT, Google AI Overviews and Perplexity, diagnoses why, and does the
entity, content and third-party placement work that changes it. Each engine is
reported separately, because the three disagree with each other materially.

${SITE.identityLine}

## Pages

- [Home](${SITE.url}/): Brandure is a remote AI search (AEO), SEO and web
  design agency for UK and UAE businesses, getting you named by ChatGPT,
  Google AI Overviews & Perplexity.
- [Services](${SITE.url}/services): AI search optimisation (AEO), SEO and web
  design as one plan for UK and UAE businesses. Core at AED 6,500 a month or
  Growth at AED 12,000, plus setup.
- [AEO agency in Dubai](${SITE.url}/aeo-agency-dubai): the Dubai landing page —
  what AI search optimisation looks like for a UAE business, local prices in
  AED, and how the work runs. UAE clients are served remotely.
- [AEO agency in the UK](${SITE.url}/aeo-agency-uk): the UK landing page — what
  AI search optimisation looks like for a UK business, prices in GBP, and how
  the work runs. UK clients are served remotely.
- [AI-ready websites](${SITE.url}/ai-ready-websites): Brandure builds sites as
  part of AEO, SEO and web design for UK and UAE businesses, so ChatGPT, Google
  AI Overviews and Perplexity can read them.
- [Pricing](${SITE.url}/pricing): Brandure's AEO, SEO and web design plans
  start at AED 6,500 or £1,400 a month, plus AED 3,500 or £750 setup, for UK
  and UAE businesses. Excludes VAT.
- [Method](${SITE.url}/method): SCAN — surface, cause, act, net. The four stages
  behind every engagement, and why we hold some of your questions back so you
  can see how much of any improvement was actually us.
- [FAQ](${SITE.url}/faq): Questions about Brandure, an AI search optimisation
  (AEO), SEO and web design agency for UK and UAE businesses, including where
  to read reviews.
- [Research](${SITE.url}/research): index of published measurement.
- [Guides](${SITE.url}/guides): practical guides to answer engine optimisation
  for UK and UAE businesses.

## Guides

${GUIDE_ORDER.map((s) => `- [${guideTitle(s)}](${SITE.url}/guides/${s}): ${GUIDE_BLURBS[s]}`).join('\n')}

## Research

${pieces.length === 0
  ? 'No research published yet.'
  : pieces
      .map((p) => `- [${p.data.title}](${SITE.url}/research/${p.id}) — ${p.data.summary ?? p.data.description} Published ${sortDate(p).toISOString().slice(0, 10)}. Category: ${tagFor(p)}.`)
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
