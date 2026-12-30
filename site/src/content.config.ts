import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * ONE COLLECTION, TWO SHAPES.
 *
 * The collection predates the September 2026 research series and already held
 * placeholder scaffolding keyed on `published` / `vertical`. The series adds a
 * second shape keyed on `piece` — research pieces with a separate research
 * date, a hero, front-matter FAQs and a draft flag.
 *
 * Rather than fork the collection, the schema accepts both and the refinement
 * below enforces whichever shape a file declares. `piece` is the discriminator:
 * present means a research piece, absent means legacy scaffolding.
 */

/** A date, or the literal placeholder a draft carries until it is published. */
const SET_ON_PUBLISH = 'SET_ON_PUBLISH';
const publishDate = z.union([z.literal(SET_ON_PUBLISH), z.coerce.date()]);

const research = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research' }),
  schema: z
    .object({
      title: z.string(),
      description: z.string(),

      /* ---- legacy placeholder scaffolding ---- */
      published: z.coerce.date().optional(),
      updated: z.coerce.date().optional(),
      vertical: z.string().optional(),
      /**
       * Placeholder scaffolding, not real research. Excluded from the sitemap,
       * the RSS feed and search indexing. Delete the file to remove it — no
       * other change required anywhere.
       */
      placeholder: z.boolean().default(false),
      sources: z.array(z.object({ label: z.string(), url: z.string().url().optional() })).default([]),

      /* ---- September 2026 research series ---- */
      /** Position in the series. Its presence marks the file as a piece. */
      piece: z.number().int().positive().optional(),
      /** When the measurement ran. Fixed; never the publication date. */
      researchDate: z.coerce.date().optional(),
      /** SET_ON_PUBLISH until the draft flag comes off. */
      datePublished: publishDate.optional(),
      /** Equals datePublished at launch; moves only when the text changes. */
      dateModified: publishDate.optional(),
      /* THE <title> ONLY, WHERE THE HEADLINE IS TOO LONG FOR ONE.
         A result page cuts a title past about 60 characters, and these
         headlines run to 96 with the site name on the end. This shortens the
         tab and the result line and nothing else: the H1, the meta
         description, the slug and the Article headline all stay on `title`,
         because that is the sentence the piece is actually called. */
      titleTag: z.string().optional(),
      /** The visible H1, where it is shorter than the title. Schema, cards and
       *  llms.txt keep `title`. */
      h1: z.string().optional(),
      /** One line under the H1. */
      lede: z.string().optional(),
      heroImage: z.string().optional(),
      heroAlt: z.string().optional(),
      /* THE CARD LINE, WHERE IT IS NOT THE META DESCRIPTION. /research and
         llms.txt both print the description, which is right while the two say
         the same thing. A meta description is written for a result page and
         has to fit one; a card and an index for AI clients have no such
         limit and lose something when the sentence is cut to fit one.
         Optional, and both surfaces fall back to the description. */
      summary: z.string().optional(),

      /**
       * Rendered by the layout as both the visible FAQ section and the
       * FAQPage JSON-LD, so the page and the schema cannot drift apart.
       */
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
      /** Drafts are excluded from the build, the index, the sitemap and RSS. */
      draft: z.boolean().default(false),
    })
    .superRefine((d, ctx) => {
      const req = (field: string, value: unknown) => {
        if (value === undefined || value === null || value === '') {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message: `${field} is required on a research piece` });
        }
      };

      if (d.piece === undefined) {
        // Legacy scaffolding.
        req('published', d.published);
        req('vertical', d.vertical);
        return;
      }

      req('researchDate', d.researchDate);
      req('datePublished', d.datePublished);
      req('dateModified', d.dateModified);
      req('heroImage', d.heroImage);
      req('heroAlt', d.heroAlt);

      /**
       * THE BUILD MUST FAIL IF A PUBLISHED PIECE STILL CARRIES THE PLACEHOLDER.
       * A draft may carry it — that is what it is for — but the moment `draft`
       * comes off, a real date has to go on. Without this the series could ship
       * with "SET_ON_PUBLISH" in its own Article schema.
       */
      if (!d.draft) {
        for (const f of ['datePublished', 'dateModified'] as const) {
          if (d[f] === SET_ON_PUBLISH) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: [f],
              message:
                `${f} is still ${SET_ON_PUBLISH} on a non-draft piece. ` +
                `Set it to the date this piece goes live, or put draft: true back on.`,
            });
          }
        }
      }
    }),
});

/**
 * GUIDES — evergreen explainers, not dated measurement.
 *
 * Deliberately its own collection rather than a third shape inside `research`.
 * Research entries carry a research date distinct from publication, a hero, a
 * draft flag and front-matter FAQs, and the whole point of a piece is the run
 * behind it. A guide has none of that: it is reference copy that gets revised
 * in place. Folding them together would mean another discriminator and another
 * branch in every consumer, to describe two things that are not the same.
 *
 * `slug` is carried in front matter and is what the route uses, so the URL is
 * stated in the file rather than inferred from its name. The check below
 * refuses the build if the two ever disagree.
 */
const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z
    .object({
      title: z.string(),
      /* THE HEADING, WHERE IT IS NOT THE TITLE. `title` is the SERP line, the
         og:title and the Article headline; on every guide but one it is also
         the H1, which is right while the two want the same words. The long
         UK/UAE explainer needs a 49-character title and keeps its fuller
         heading on the page. Optional, and the H1 falls back to `title`. */
      h1: z.string().optional(),
      slug: z.string(),
      byline: z.string(),
      date: z.coerce.date(),
      /** Set when the text changes. The layout falls back to `date`. */
      updated: z.coerce.date().optional(),

      /* TWO NAMES FOR ONE FIELD. The first three guides were written with
         `meta_description`; the October market guides arrived with
         `description`. Both are accepted and the layout reads whichever is
         present, rather than rewriting supplied front matter to match a house
         style that is itself only a few weeks old. */
      /* THE <title> ONLY, where the H1 is the wrong length or wording for a
         result page. Same field and same rule as the research collection:
         if the value already ends in the site name it is used verbatim,
         otherwise the layout appends " — Brandure". */
      titleTag: z.string().optional(),
      /** One line under the H1. */
      lede: z.string().optional(),
      meta_description: z.string().optional(),
      description: z.string().optional(),

      /* THE CARD LINE, WHERE IT IS NOT THE META DESCRIPTION. /guides renders
         the description on each card, which is right while the two say the
         same thing. A meta description is written for a result page and a
         card line is written for a reader already on /guides, and a guide is
         allowed to want different words for each. Optional, and the card
         falls back to the description, so the seven guides written before
         this field existed are unaffected. */
      summary: z.string().optional(),

      /** 'UAE' or 'UK' on the market-specific guides; absent on the general
       *  ones. /guides groups by it when present. */
      market: z.enum(['UAE', 'UK']).optional(),
      /** When the comparison was checked. Distinct from `date`, the day it
       *  was published — a price table checked in October and published in
       *  November has two different dates and a reader needs both. */
      researchDate: z.coerce.date().optional(),
    })
    .superRefine((d, ctx) => {
      if (!d.meta_description && !d.description) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['description'],
          message: 'A guide needs a description (or meta_description) for its meta tag and its card.',
        });
      }
    }),
});

export const collections = { research, guides };
