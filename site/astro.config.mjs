// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { satteri } from '@astrojs/markdown-satteri';
import satteriFaqAccordion from './plugins/satteri-faq-accordion.mjs';

/**
 * Slugs of research pieces marked `placeholder: true`, read from frontmatter
 * at config time. Driven by the flag rather than by the filename, so a real
 * piece is never excluded by what it happens to be called, and a placeholder
 * can never leak into the sitemap by being named something else.
 */
function placeholderSlugs() {
  const dir = './src/content/research';
  try {
    return readdirSync(dir)
      .filter((f) => f.endsWith('.md'))
      .filter((f) => /^---[\s\S]*?\bplaceholder:\s*true\b[\s\S]*?^---/m.test(readFileSync(`${dir}/${f}`, 'utf8')))
      .map((f) => f.replace(/\.md$/, ''));
  } catch {
    return [];
  }
}
const excluded = new Set(placeholderSlugs().map((s) => `/research/${s}`));

const SITE_URL = 'https://brandure.io';

/**
 * Under `trailingSlash: 'never'` the sitemap integration emits the root as
 * `https://brandure.io`, while the homepage canonical resolves to
 * `https://brandure.io/` — the form `new URL()` produces and the form crawlers
 * normalise to. The two are the same URL per RFC 3986, so this is cosmetic
 * rather than a duplicate-content problem, but "the canonical matches the
 * sitemap entry byte for byte" is a rule worth being able to check mechanically,
 * and one entry that almost matches costs more to explain than to fix.
 *
 * The integration's own `serialize` hook cannot do it: it receives the root as
 * `https://brandure.io/` and strips the trailing slash afterwards. So this
 * rewrites the emitted file instead, and only the root entry.
 */
function rootSlashInSitemap() {
  return {
    name: 'brandure-root-slash-in-sitemap',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const file = new URL('sitemap-0.xml', dir);
        try {
          const xml = readFileSync(file, 'utf8');
          const fixed = xml.replace(`<loc>${SITE_URL}</loc>`, `<loc>${SITE_URL}/</loc>`);
          if (fixed !== xml) writeFileSync(file, fixed);
        } catch {
          /* No sitemap emitted (e.g. a partial build). Nothing to normalise. */
        }
      },
    },
  };
}

/**
 * Add rel="noopener" to external links in the BUILT HTML.
 *
 * Done here rather than as a rehype plugin because Astro 7's default Markdown
 * processor does not take them — wiring them back up means installing
 * @astrojs/markdown-remark and switching the whole site to the unified
 * pipeline, which would re-render every research page to add one attribute.
 *
 * NO nofollow. The guides cite other agencies' pricing pages and third-party
 * reviews, and those citations are the point; a source worth citing is worth
 * linking properly. noopener only closes the window.opener hole and carries no
 * ranking signal.
 *
 * Existing rel values are preserved, not replaced — the footer's rel="me" on
 * the LinkedIn link has to survive.
 */
function externalLinkRel() {
  const EXT = /<a\s+([^>]*?)href="(https?:\/\/[^"]+)"([^>]*)>/gi;
  return {
    name: 'brandure-external-link-rel',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const root = fileURLToPath(dir);
        const walk = (d) => {
          for (const e of readdirSync(d, { withFileTypes: true })) {
            const full = join(d, e.name);
            if (e.isDirectory()) walk(full);
            else if (e.name.endsWith('.html')) {
              const html = readFileSync(full, 'utf8');
              const out = html.replace(EXT, (m, pre, href, post) => {
                if (href.startsWith(SITE_URL)) return m;
                const attrs = pre + post;
                const existing = /rel="([^"]*)"/i.exec(attrs);
                const rel = new Set((existing?.[1] ?? '').split(/\s+/).filter(Boolean));
                if (rel.has('noopener')) return m;
                rel.add('noopener');
                const value = [...rel].join(' ');
                return existing
                  ? m.replace(/rel="[^"]*"/i, `rel="${value}"`)
                  : `<a ${pre}href="${href}"${post} rel="${value}">`;
              });
              if (out !== html) writeFileSync(full, out);
            }
          }
        };
        walk(root);
      },
    },
  };
}

/**
 * <lastmod>, FROM EACH PAGE'S LAST COMMIT.
 *
 * Every sitemap URL shipped without a lastmod, so a crawler had nothing to
 * tell it which pages had moved. The honest source is git: the last commit
 * that touched the file a URL is built from. A single build-time date on
 * every URL would be worse than nothing — it claims the whole site changed
 * on every deploy — so when the date cannot be established the URL simply
 * goes without one.
 *
 * Netlify's default clone is shallow, where `git log` can only see the tip
 * and every page would collapse to the deploy commit. netlify.toml unshallows
 * before building; if that ever stops working, EVERY date here comes back
 * identical, which is the one case this deliberately refuses to publish.
 */
const gitRoot = (() => {
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
})();

function gitLastmod(fileFromRepoRoot) {
  if (!gitRoot) return null;
  try {
    const iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', fileFromRepoRoot], {
      cwd: gitRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return iso || null;
  } catch {
    return null;
  }
}

/* Use when the latest change to a route's mapped files did not change that
   route's published content. ignoredThrough = the latest non-content commit
   time; contentDate = the time of the last real content change. A later commit
   takes precedence automatically. Remove an entry once it is superseded. */
/** @type {Record<string, { ignoredThrough: string, contentDate: string }>} */
const LASTMOD_NON_CONTENT = {};

/* The file each URL is actually built from. Guides and research pieces map to
   their Markdown, never to [slug].astro: the template is older than the
   content and would date every piece to the same commit. /faq and /pricing
   take the later of the page and the data module that holds their answers,
   because an answer changing is the page changing. */
const PAGE_SOURCES = {
  '/': ['site/src/pages/index.astro'],
  '/about': ['site/src/pages/about.astro'],
  '/case-studies': ['site/src/pages/case-studies/index.astro', 'site/src/data/case-studies.ts'],
  '/case-studies/little-lockets-london': ['site/src/pages/case-studies/little-lockets-london.astro'],
  '/case-studies/moneyvs': ['site/src/pages/case-studies/moneyvs.astro'],
  '/aeo-agency-dubai': ['site/src/pages/aeo-agency-dubai.astro'],
  '/aeo-agency-uk': ['site/src/pages/aeo-agency-uk.astro'],
  '/ai-ready-websites': ['site/src/pages/ai-ready-websites.astro'],
  '/contact': ['site/src/pages/contact.astro'],
  '/faq': ['site/src/pages/faq.astro', 'site/src/data/content.ts'],
  /* The two cost guides open on a paragraph that lives in a component. */
  '/guides/aeo-cost-uae': ['site/src/content/guides/aeo-cost-uae.md', 'site/src/components/article/AnswerFirst.astro'],
  '/guides/aeo-cost-uk': ['site/src/content/guides/aeo-cost-uk.md', 'site/src/components/article/AnswerFirst.astro'],
  '/guides': ['site/src/pages/guides/index.astro'],
  '/method': ['site/src/pages/method.astro'],
  '/pricing': ['site/src/pages/pricing.astro', 'site/src/data/pricing.ts'],
  '/privacy': ['site/src/pages/privacy.astro'],
  '/research': ['site/src/pages/research/index.astro'],
  '/services': ['site/src/pages/services.astro'],
};
const collectionSource = (p) => {
  const guide = p.match(/^\/guides\/(.+)$/);
  if (guide) return [`site/src/content/guides/${guide[1]}.md`];
  const piece = p.match(/^\/research\/(.+)$/);
  if (piece) return [`site/src/content/research/${piece[1]}.md`];
  return null;
};

function lastmodFor(url) {
  const path = new URL(url).pathname.replace(/\/$/, '') || '/';
  const files = PAGE_SOURCES[path] ?? collectionSource(path);
  if (!files) return undefined;
  const dates = files.map(gitLastmod).filter(Boolean).sort();
  const held = LASTMOD_NON_CONTENT[path];
  if (held && dates.length) {
    const latest = dates[dates.length - 1];
    if (Date.parse(latest) <= Date.parse(held.ignoredThrough)) return held.contentDate;
  }
  return dates.length ? dates[dates.length - 1] : undefined;
}

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'never',
  /* The guides write their FAQ as bold question, plain answer, inside the
     body. This turns that section into a native accordion after markdown has
     been parsed, so the answers keep their internal links — which neither a
     front-matter array nor raw <details> in the markdown would. It also
     collapses the research pieces' Methodology section. See the plugin for
     why it runs here rather than in the layouts. */
  markdown: { processor: satteri({ hastPlugins: [satteriFaqAccordion] }) },
  /* STYLESHEETS ARE LINKED, NOT INLINED. `inlineStylesheets: 'always'` put the
     whole 108 KB bundle into every page, so all 30 pages shipped the same
     stylesheet again and shared none of it: the smallest page on the site,
     /404, was 154 KB of which 145 KB was CSS and JS a visitor had already
     downloaded on the page before. 'auto' keeps small per-component styles
     inline, where a request would cost more than the bytes, and links the
     bundle so it is fetched once and cached for every page after.

     A linked stylesheet in <head> is render-blocking exactly as an inline one
     is, so there is no flash of unstyled content and nothing moves; the cost
     is one request on a cold first page, against ~108 KB saved on every page
     after it. Verified by pixel-comparing 10 pages at two viewports before
     and after: identical. */
  build: { format: 'file', inlineStylesheets: 'auto' },
  integrations: [
    sitemap({
      filter: (page) => {
        const p = new URL(page).pathname.replace(/\/$/, '') || '/';
        if (p.startsWith('/og/') || p === '/404') return false;
        // Post-submission pages. They carry noindex, so listing them in the
        // sitemap would ask a crawler to fetch a page we then tell it to drop.
        if (p === '/thanks' || p === '/thanks-call') return false;
        return !excluded.has(p);
      },
      serialize(item) {
        const lastmod = lastmodFor(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    rootSlashInSitemap(),
    externalLinkRel(),
  ],
});
