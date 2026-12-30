/**
 * Demonstration prompt sets for the home page.
 *
 * These replace the four `[bracketed placeholder]` rows that were there
 * before. A placeholder prompt shows the table's shape and nothing else; a
 * real one shows what the product is, which is the point of the section.
 *
 * THREE SECTORS, chosen to show the three shapes a prompt set takes: the city
 * in every question (Legal, Dubai), no city at all (B2B SaaS) and a UK
 * regional search (Hospitality). It was seven until 2026-12-30.
 *
 * WHAT THESE ARE AND ARE NOT. Every prompt below is real — it is the shape of
 * question a buyer types, and any of them could be run tomorrow. **Every
 * status beside them is invented**, and the page says so under the table.
 * These illustrate the format of a report, not the findings of one. Publishing
 * invented findings on a site that sells measurement would be self-defeating,
 * so the distinction is load-bearing rather than a disclaimer.
 *
 * MARKET IS EXPLICIT PER SET, never inferred. The B2B SaaS set deliberately
 * carries no market: adding a city to a query buyers never localise produces a
 * local-services answer shape that misrepresents how the category is bought.
 * That is the standing rule in CLAUDE.md, and this component follows it rather
 * than quietly attaching a city to every set.
 */

export type CellStatus = 'present' | 'partial' | 'absent';
export interface PromptCell {
  status: CellStatus;
  citation?: string;
}

export interface PromptRow {
  prompt: string;
  /** What the buyer is doing: choosing, comparing, pricing, checking. */
  intent: string;
  /**
   * KEYED BY ENGINE SLUG, NOT POSITIONAL. These were a bare array whose
   * order had to match the engine list by convention. When the site cut its
   * claim from six engines to three, the headers changed and the arrays did
   * not: every row went on rendering six cells under three headers, so
   * "Named" sat over the wrong column and the score read out of six. A slug
   * cannot drift out of step with a header the way an index can.
   */
  cells: Partial<Record<string, PromptCell>>;
}

export interface PromptSet {
  id: string;
  /** Tab label. */
  sector: string;
  /** Market as it appears in the prompts, or null where none belongs. */
  market: string | null;
  /** One line on why this set is shaped the way it is. */
  note: string;
  rows: PromptRow[];
}

/* Cells carry the three engines Brandure tracks, keyed by slug: chatgpt,
   google and perplexity. The Claude, Gemini and Copilot columns were dropped
   on 2026-11-05 with the rest of the six-engine claim, and their citation
   notes went with them — "Bing web result" described Copilot's Bing
   grounding and means nothing under a header that is no longer there.
   Google's notes ("local pack", "maps only", "ranking snippet") stayed,
   because that column stayed.

   Like every other status on this page these are invented, and the note
   under the table says so — the rows show the shape of a report, not the
   findings of one. Nothing here is a measurement. */
export const PROMPT_SETS: PromptSet[] = [
  {
    id: 'legal',
    sector: 'Legal',
    market: 'Dubai',
    note: 'The city goes in every question here.',
    rows: [
      { prompt: 'Best employment lawyers in Dubai for expat contract disputes', intent: 'Choosing', cells: {
        chatgpt: { status: 'present', citation: 'Legal 500 profile' },
        google: { status: 'absent' },
        perplexity: { status: 'partial', citation: 'named, unranked' },
      } },
      { prompt: 'How much does a DIFC employment tribunal claim cost', intent: 'Pricing', cells: {
        chatgpt: { status: 'absent' },
        google: { status: 'partial', citation: 'local pack' },
        perplexity: { status: 'present', citation: 'own fee guide' },
      } },
      { prompt: 'Comparing two Dubai law firms for corporate work', intent: 'Comparing', cells: {
        chatgpt: { status: 'absent' },
        google: { status: 'absent' },
        perplexity: { status: 'partial', citation: 'competitor page' },
      } },
      { prompt: 'Which Dubai law firms handle free zone company setup', intent: 'Discovering', cells: {
        chatgpt: { status: 'present', citation: 'trade press' },
        google: { status: 'partial', citation: 'maps only' },
        perplexity: { status: 'present', citation: 'directory' },
      } },
    ],
  },
  {
    id: 'saas',
    sector: 'B2B SaaS',
    market: null,
    note: 'No city on purpose: nobody looks for software near them.',
    rows: [
      { prompt: 'Best HR software for a 200-person company', intent: 'Choosing', cells: {
        chatgpt: { status: 'present', citation: 'G2 category page' },
        google: { status: 'absent' },
        perplexity: { status: 'partial', citation: 'listed seventh' },
      } },
      { prompt: 'Alternatives to BambooHR with payroll built in', intent: 'Comparing', cells: {
        chatgpt: { status: 'absent' },
        google: { status: 'partial', citation: 'listed sixth' },
        perplexity: { status: 'present', citation: 'own comparison page' },
      } },
      { prompt: 'How much does Deel cost per employee per month', intent: 'Pricing', cells: {
        chatgpt: { status: 'present', citation: 'own pricing page' },
        google: { status: 'absent' },
        perplexity: { status: 'present', citation: 'own pricing page' },
      } },
      { prompt: 'Is Rippling or Gusto better for a US-UK team', intent: 'Comparing', cells: {
        chatgpt: { status: 'absent' },
        google: { status: 'absent' },
        perplexity: { status: 'absent' },
      } },
    ],
  },
  {
    id: 'hospitality',
    sector: 'Hospitality',
    market: 'UK',
    note: 'Booking aggregators supply most of the sources.',
    rows: [
      { prompt: 'Best boutique hotels in the Cotswolds for a weekend', intent: 'Choosing', cells: {
        chatgpt: { status: 'present', citation: 'Condé Nast list' },
        google: { status: 'partial', citation: 'maps only' },
        perplexity: { status: 'partial', citation: 'Booking.com' },
      } },
      { prompt: 'How much is a room at a Lake District spa hotel in October', intent: 'Pricing', cells: {
        chatgpt: { status: 'absent' },
        google: { status: 'absent' },
        perplexity: { status: 'present', citation: 'Booking.com' },
      } },
      { prompt: 'Dog friendly country house hotels near Bath', intent: 'Discovering', cells: {
        chatgpt: { status: 'partial', citation: 'aggregator' },
        google: { status: 'present', citation: 'local pack' },
        perplexity: { status: 'present', citation: 'aggregator' },
      } },
      { prompt: 'Is The Pig or Lime Wood better for a special occasion', intent: 'Comparing', cells: {
        chatgpt: { status: 'present', citation: 'trade press' },
        google: { status: 'absent' },
        perplexity: { status: 'partial', citation: 'forum thread' },
      } },
    ],
  },
];
