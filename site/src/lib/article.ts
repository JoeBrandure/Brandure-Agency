/**
 * Shared helpers for the article template (8 guides, 3 research pieces).
 *
 * WHY THESE LIVE OUTSIDE THE LAYOUTS. Both GuideLayout and ResearchLayout need
 * the same three things — a reading time, a contents list built from the page's
 * own H2s, and the anchor ids those H2s were given. Duplicating the parsing in
 * two layouts is how the contents list ends up pointing at an anchor the body
 * does not have.
 *
 * THE IDS MUST MATCH THE BODY'S. Astro slugs markdown headings with
 * github-slugger, so the contents list uses the same library on the same text
 * rather than a hand-rolled slugifier that agrees with it most of the time.
 * The duplicate-suffix behaviour (`-1`, `-2`) only matches if the slugger sees
 * the headings in document order, which is why headings() walks the body once
 * with a single slugger instance.
 */
import GithubSlugger from 'github-slugger';

export interface Heading {
  text: string;
  id: string;
}

/** Strip the YAML front matter so its text is not read as body copy. */
function stripFrontMatter(md: string): string {
  return md.replace(/^---\n[\s\S]*?\n---\n/, '');
}

/**
 * Markdown inline syntax, removed so a heading reads as it renders.
 * Links keep their text and lose the target; emphasis and code marks go.
 */
function plain(s: string): string {
  return s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .trim();
}

/**
 * The page's H2s, in order, with the ids Astro will have given them.
 *
 * Fenced code blocks are skipped: a `## ` inside one is a comment, not a
 * section, and putting it in the contents list links to an anchor that the
 * rendered page does not contain.
 */
export function headings(body: string): Heading[] {
  const slugger = new GithubSlugger();
  const out: Heading[] = [];
  let fenced = false;
  for (const line of stripFrontMatter(body).split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced;
      continue;
    }
    if (fenced) continue;
    const m = /^##\s+(.+?)\s*$/.exec(line);
    if (!m) continue;
    const text = plain(m[1]);
    out.push({ text, id: slugger.slug(text) });
  }
  return out;
}

/**
 * Reading time in whole minutes, words ÷ 200 rounded up, never below 1.
 *
 * Counted on the markdown source rather than the rendered text because the
 * layout has the source and not the output. Table pipes, heading hashes and
 * link targets are dropped first so a comparison table full of `|` does not
 * read as a hundred extra words.
 */
export function readingMinutes(body: string): number {
  const words = stripFrontMatter(body)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[|#>*_`~\-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
