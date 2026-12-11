/**
 * The concept dashboard under the hero: Brandure's own weekly read.
 *
 * Every value and the date live here so a refresh after each weekly read is
 * a change to this file and nothing else — no markup is touched, and the
 * label, footnote and source line move with the figures they describe rather
 * than being retyped beside them.
 *
 * Static values by design. No arrows, no trend lines and no change badges:
 * one read is not a trend, and a badge beside a single figure invents one.
 */
export const DASHBOARD = {
  /** The week this read covers, written as the label and the source line use it. */
  label:
    "Example: Brandure’s own AI search tracking, ChatGPT, Google AI Overviews and Perplexity, week of 3 December 2026",

  tiles: [
    { n: '1,018', l: 'times named' },
    { n: '252', l: 'pages cited' },
    { n: '#1.9', l: 'average position when named' },
  ],

  barsTitle: 'Share of answers naming Brandure',
  /** `pct` drives both the printed figure and the bar width, so a bar cannot
   *  disagree with the number beside it. */
  bars: [
    { engine: 'ChatGPT', pct: 13.0 },
    { engine: 'Google AI Overviews', pct: 12.2 },
    { engine: 'Perplexity', pct: 12.2 },
  ],

  footnote: "Includes questions that name Brandure. Questions that don’t: 0.3%.",
  source: 'Source: Brandure AI search tracking, 3–9 Dec 2026. Static values.',
} as const;
