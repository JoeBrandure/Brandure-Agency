/**
 * Read-next cards: three paths per article, keyed by the article's own path.
 *
 * Chosen by hand rather than generated. "Most recent" or "same collection"
 * both produce rows that make no sense to a reader — a cost guide offering two
 * more cost guides, or a research piece offering the piece it already links to
 * three times in its body. Each row here answers "what would someone who has
 * just read this want next", which is a judgement, not a query.
 *
 * Titles are NOT stored here: Related.astro reads them from the collections,
 * so a retitled guide cannot leave a stale label on another page's card. A
 * path that no longer exists is skipped rather than rendered dead.
 */
const G = '/guides';
const R = '/research';

export const RELATED: Record<string, string[]> = {
  [`${G}/aeo-cost-uk`]: [`${G}/aeo-agencies-uk`, `${G}/aeo-cost-uae`, `${G}/how-to-choose-an-aeo-agency`],
  [`${G}/aeo-cost-uae`]: [`${G}/aeo-agencies-uae`, `${G}/aeo-cost-uk`, `${G}/how-to-choose-an-aeo-agency`],
  [`${G}/aeo-agencies-uk`]: [`${G}/aeo-cost-uk`, `${G}/aeo-agencies-uae`, `${G}/how-to-choose-an-aeo-agency`],
  [`${G}/aeo-agencies-uae`]: [`${G}/aeo-cost-uae`, `${G}/aeo-agencies-uk`, `${G}/how-to-choose-an-aeo-agency`],
  [`${G}/how-to-choose-an-aeo-agency`]: [
    `${G}/aeo-agencies-uk`,
    `${G}/aeo-agencies-uae`,
    `${G}/what-ai-visibility-tools-measure`,
  ],
  [`${G}/what-ai-visibility-tools-measure`]: [
    `${G}/check-whether-chatgpt-recommends-your-business`,
    `${G}/answer-engine-optimisation-uk-uae-guide`,
    `${G}/how-to-choose-an-aeo-agency`,
  ],
  [`${G}/answer-engine-optimisation-uk-uae-guide`]: [
    `${G}/check-whether-chatgpt-recommends-your-business`,
    `${G}/what-ai-visibility-tools-measure`,
    `${R}/ai-engines-disagree-best-in-dubai`,
  ],
  [`${G}/check-whether-chatgpt-recommends-your-business`]: [
    `${G}/what-ai-visibility-tools-measure`,
    `${G}/answer-engine-optimisation-uk-uae-guide`,
    `${R}/google-ai-overview-dubai`,
  ],
  [`${R}/ai-engines-disagree-best-in-dubai`]: [
    `${R}/dubai-companies-writing-the-sources-ai-quotes`,
    `${R}/google-ai-overview-dubai`,
    `${G}/answer-engine-optimisation-uk-uae-guide`,
  ],
  [`${R}/dubai-companies-writing-the-sources-ai-quotes`]: [
    `${R}/ai-engines-disagree-best-in-dubai`,
    `${R}/google-ai-overview-dubai`,
    `${G}/what-ai-visibility-tools-measure`,
  ],
  [`${R}/google-ai-overview-dubai`]: [
    `${R}/ai-engines-disagree-best-in-dubai`,
    `${R}/dubai-companies-writing-the-sources-ai-quotes`,
    `${G}/check-whether-chatgpt-recommends-your-business`,
  ],
};
