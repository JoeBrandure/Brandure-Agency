/**
 * THE WHOLE SITE, EVERY TIME.
 *
 *     npm run audit            # against a server on :8099 serving dist/
 *     BASE=… npm run audit     # or any other origin
 *
 * This exists because a change kept being called done when the pages it
 * touched looked right, and the ones it did not touch had quietly broken:
 * dirham prices left on three pages after a currency switch shipped, a
 * permanent accent border that read as "selected", body copy sitting 71px off
 * the page axis on nine pages at once. None of those were hard to see. They
 * were only ever hard to see ALL OF, by hand, one page at a time.
 *
 * So: every sitemap page plus /thanks, at desktop 1440 and iPhone 13, in each
 * of AED, GBP and USD. Any failure exits non-zero and blocks the commit.
 *
 * The checks, in the order they run:
 *   1  HTTP 200 and no console errors
 *   2  no horizontal scroll
 *   3  no visible Brandure price in a currency other than the selected one
 *   4  no joined words or punctuation run straight into a link
 *   5  every internal link resolves
 *   6  section headings and reading columns centred on the page axis (±2px)
 *   7  nothing wears the accent border at rest, except a real selection
 *   8  sticky elements never cover a heading or a paragraph
 *   9  count-up and stat numbers render as non-empty text
 *  10  full-page screenshots of every page at both widths, into audit/
 *  11  every row has as many cells as its table has headers
 *  12  nothing inside a page needs a sideways swipe on a phone
 *  13  every engine mark resolves to a symbol in the page's sprite
 *
 * Checks 3, 6, 7, 8 and 12 all carry allowlists. Each entry is a deliberate
 * exception with a reason, not a way to make a failure go away: a market
 * figure in a guide is in the guide's own currency on purpose, and a
 * two-column section is not a reading column.
 */
import { readFile, readdir, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import pw from '/opt/node-tools/node_modules/playwright/index.js';

const { chromium, devices } = pw;
const BASE = process.env.BASE || 'http://127.0.0.1:8099';
const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = new URL('../audit/', import.meta.url).pathname;
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const SHOTS = process.env.SHOTS !== '0';

/* ---------------------------------------------------------------- pages */

async function sitemapPaths() {
  const xml = await readFile(join(DIST, 'sitemap-0.xml'), 'utf8');
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => new URL(m[1]).pathname)
    .map((p) => (p === '' ? '/' : p));
  /* /thanks is not in the sitemap by design — it is a form destination, not
     a landing page — but it is a page a visitor sees, so it is audited. */
  return [...new Set([...paths, '/thanks'])].sort();
}

/* ------------------------------------------------------------ allowlists */

/* Prices that are deliberately NOT Brandure's and do not follow the switch. */
const FOREIGN_PRICE_PAGES = [
  /* Market rates and competitor ranges, quoted in the currency of the market
     the guide is about. Converting them would misreport what was surveyed. */
  { match: /^\/guides\//, why: 'market figures, quoted in the market currency' },
  { match: /^\/research\//, why: 'surveyed data: hotel rates and competitor pricing' },
  { match: /^\/aeo-agency-dubai$/, why: 'AED by default and AED-only offers, by design' },
];

/* Blocks that quote somebody else's figures, wherever they appear. A guide's
   own summary is market copy even when it is being listed on an index page —
   the UAE cost guide's "audits from about AED 3,500" is a surveyed market
   rate that happens to match Brandure's setup fee, and it must not be
   rewritten to follow the switch. Narrower than exempting /guides wholesale,
   which would stop checking Brandure's own prices on that page. */
const MARKET_COPY = [
  '.rcard__d', '.rcard__t', '.piece-list p', '.piece-list h2', '.piece-list h3',
  /* The hub cards describe a market, so a UAE guide's card quotes AED
     whichever currency the reader has chosen — the same reason the research
     cards above are exempt. These are those cards after the Batch A
     rebuild, under their new class names. */
  '.gcard__d', '.gcard__t', '.tabs__blurb',
  /* The range bar is drawn on ONE market's axis, and everything on that axis
     has to be in that axis's currency — the band, the ticks, and the marker
     showing where our own plan falls. A marker reading "AED 6,500" sitting at
     the £1,400 point of a £0–£5k axis is not a price in another currency, it
     is a wrong answer. The market bands themselves exist in one currency
     only: they are surveyed figures from the cost guides, which
     FOREIGN_PRICE_PAGES already exempts for the same reason. */
  '.rng__ml', '.rng__v', '.rng__tick',
  /* The full price list on /pricing prints every currency side by side, on
     purpose: it is the table meant to be quoted without the switch. The rest
     of the page is still checked. */
  '.price-list',
];

/* NOT_A_READING_COLUMN went with check 6 on 2026-12-18. It listed the
   blocks exempt from the centre-axis rule; there is no centre-axis rule
   left to be exempt from. */

/* Sideways scrolling that is the design, not a defect. Each of these is a
   track a reader swipes on purpose, with its own indicator: the sector chips
   are one scrolling row rather than three wrapped ones, the testimonial
   track scroll-snaps and has dots under it, and the logo marquee is a
   marquee. A wide comparison table in a long-form page is allowed to scroll
   inside its own frame, but only outside the rotator: the allowance is
   written as a descendant selector rather than a bare .table-scroll so that
   putting the engine matrix back on a phone fails this check instead of
   inheriting an exemption written for prose. */
const DELIBERATE_SCROLLERS = [
  '.rotator__tabs', '.tst__cols', '.marquee',
  '.prose .table-scroll', '.rs__body .table-scroll', '.table-figure .table-scroll',
  /* Research and guide evidence tables, which scroll inside themselves rather
     than shrink — the call made when the series was built, on the grounds
     that a squeezed seven-column table is unreadable. They still swipe on a
     phone (measured: up to 639px of table in a 350px frame), which is the
     same complaint the homepage matrix got, so this entry is a scope line,
     not a verdict. */
  '.rs__body > table',
];

/* Selection states that are SUPPOSED to carry the accent at rest. */
const REAL_SELECTION = ['.pcard', '.tile', '.cur__b', '.rotator__tab'];

/* --------------------------------------------------------------- helpers */

const CUR = {
  aed: { label: 'AED', symbols: ['AED'], others: ['£', '$'] },
  gbp: { label: '£', symbols: ['£'], others: ['AED', '$'] },
  usd: { label: '$', symbols: ['$'], others: ['AED', '£'] },
};

/* Brandure's own figures, in every currency. A price seen on a page in a
   currency other than the selected one is the bug; any other number is not
   this check's business. */
const BRANDURE_FIGURES = {
  aed: ['AED 6,500', 'AED 12,000', 'AED 3,500', 'AED 2,500', 'AED 19,000', 'AED 600'],
  gbp: ['£1,400', '£2,600', '£750', '£550', '£4,100', '£130'],
  usd: ['$1,800', '$3,300', '$950', '$700', '$5,200', '$165'],
};

const results = [];
let failures = 0;
function fail(page, view, cur, check, detail) {
  failures += 1;
  results.push({ page, view, cur, check, ok: false, detail });
  console.log(`FAIL  ${check.padEnd(22)} ${page} [${view}/${cur}]\n      ${detail}`);
}

/* ------------------------------------------------------------------ main */

const paths = ONLY || (await sitemapPaths());
if (SHOTS) {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
}

const browser = await chromium.launch();
const internalLinks = new Map();
const shots = [];

for (const view of ['desktop', 'mobile']) {
  const ctx = await browser.newContext(
    view === 'mobile'
      ? { ...devices['iPhone 13'] }
      : {
          viewport: { width: 1440, height: 900 },
          userAgent:
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        },
  );
  /* The site takes a reduced, no-motion branch for automated agents, which
     would mean auditing a different page from the one a visitor gets. */
  await ctx.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });
  for (const h of ['**://*.google*.com/**', '**://*.posthog.com/**', '**://*.searchableanalytics.com/**'])
    await ctx.route(h, (r) => r.fulfill({ status: 200, body: '' }));

  for (const path of paths) {
    for (const cur of ['aed', 'gbp', 'usd']) {
      const page = await ctx.newPage();
      const errors = [];
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text().slice(0, 160));
      });
      page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));

      /* The currency is set before the first paint, the way the edge function
         sets it, so the page is audited in the state a visitor gets rather
         than one clicked into afterwards. */
      await page.addInitScript((c) => {
        try {
          localStorage.setItem('brandure_cur', c);
        } catch {
          /* private window: the attribute below still carries it */
        }
        document.addEventListener('DOMContentLoaded', () => {
          document.documentElement.setAttribute('data-cur', c);
        });
      }, cur);

      let status = 0;
      try {
        const res = await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 30000 });
        status = res ? res.status() : 0;
      } catch (e) {
        fail(path, view, cur, 'load', String(e).slice(0, 120));
        await page.close();
        continue;
      }

      /* 1 — status and console */
      if (status !== 200) fail(path, view, cur, 'http 200', `got ${status}`);
      const dismiss = page.locator('[data-consent="granted"]');
      if (await dismiss.isVisible().catch(() => false)) await dismiss.click().catch(() => {});
      await page.waitForTimeout(350);
      if (errors.length) fail(path, view, cur, 'console errors', errors.slice(0, 2).join(' | '));

      /* 2 — horizontal scroll */
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (overflow > 0) fail(path, view, cur, 'horizontal scroll', `${overflow}px wider than the viewport`);

      /* 3 — currency */
      const exempt = FOREIGN_PRICE_PAGES.find((r) => r.match.test(path));
      if (!exempt) {
        const wrong = await page.evaluate(
          ({ figures, quoted }) => {
            /* innerText, from the LIVE page, because that is the only reading
               that respects display:none — every page carries all three
               currencies in its markup and shows one, so textContent would
               report every page as broken. That also rules out reading a
               detached clone, where innerText quietly falls back to
               textContent. So: hide the quoted blocks, read, put them back. */
            const hidden = [...document.querySelectorAll(quoted.join(','))];
            const prev = hidden.map((n) => n.style.display);
            hidden.forEach((n) => (n.style.display = 'none'));
            const text = document.body.innerText;
            hidden.forEach((n, i) => (n.style.display = prev[i]));
            return figures.filter((f) => text.includes(f));
          },
          {
            figures: [...BRANDURE_FIGURES.aed, ...BRANDURE_FIGURES.gbp, ...BRANDURE_FIGURES.usd].filter(
              (f) => !BRANDURE_FIGURES[cur].includes(f),
            ),
            quoted: MARKET_COPY,
          },
        );
        if (wrong.length) fail(path, view, cur, 'wrong currency', `visible: ${wrong.join(', ')}`);
      }

      /* 5 — collect internal links (resolved once, after the sweep) */
      const links = await page.evaluate(() =>
        [...document.querySelectorAll('a[href]')]
          .map((a) => a.getAttribute('href'))
          .filter((h) => h && !/^(https?:|mailto:|tel:|#)/.test(h)),
      );
      /* Strip the fragment AND the query: the builder's CTA carries the whole
         selection in a query string, and /service?plan=Core… is still
         /service as far as "does this page exist" goes. */
      for (const l of links) internalLinks.set(l.split('#')[0].split('?')[0] || path, path);

      /* 6 — RETIRED, 2026-12-18, with the rule it enforced. Check 18 now holds
         the whole alignment rule: what is centred and what reads left. */

      /* 7 — accent border at rest */
      const accented = await page.evaluate((selection) => {
        const accent = getComputedStyle(document.documentElement)
          .getPropertyValue('--accent')
          .trim();
        if (!accent) return [];
        const probe = document.createElement('span');
        probe.style.color = accent;
        document.body.appendChild(probe);
        const want = getComputedStyle(probe).color;
        probe.remove();
        const out = [];
        for (const el of document.querySelectorAll('body *')) {
          if (selection.some((s) => el.matches(s) || el.closest(s))) continue;
          const r = el.getBoundingClientRect();
          /* CARDS, NOT ORNAMENT. The thing being guarded against is a panel
             that looks chosen. A 3px accent rule down the side of a callout
             and an 18px accent-ringed timeline dot are typographic devices,
             not selection — so this wants a full border, on all four sides,
             around something big enough to be a card. */
          if (r.width < 160 || r.height < 80) continue;
          const cs = getComputedStyle(el);
          const sides = ['borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth'];
          if (!sides.every((s) => parseFloat(cs[s]) >= 1)) continue;
          const colours = [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor];
          if (colours.every((c) => c === want)) {
            out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} (${Math.round(r.width)}x${Math.round(r.height)})`);
          }
          if (out.length >= 3) break;
        }
        return out;
      }, REAL_SELECTION);
      if (accented.length) fail(path, view, cur, 'accent border at rest', accented.join(', '));

      /* 8 — sticky elements never cover text */
      const sticky = await page.evaluate(() =>
        [...document.querySelectorAll('body *')]
          .filter((el) => getComputedStyle(el).position === 'sticky')
          .map((el) => el.className || el.tagName)
          .slice(0, 4),
      );
      if (sticky.length) {
        const covered = await page.evaluate(async () => {
          const docH = document.body.scrollHeight;
          const bad = [];
          const header = document.querySelector('.site-header');
          const targets = [...document.querySelectorAll('h1, h2, h3, p')].filter((e) => e.offsetWidth);
          /* Settle before hit-testing. The smart header slides away on a 380ms
             transition and the sticky bars below it move on the same curve,
             so a hit test 70ms after the jump reads a frame mid-slide: the
             bar is caught halfway across text it does not rest on. That is
             what made this check fail on one run in three. Poll the watched
             elements until two reads agree, capped, so a stop where nothing
             is moving costs 20ms rather than the old flat 70ms. */
          const watched = [header, ...document.querySelectorAll('.mth-track, .faq-nav, .sticky-head')].filter(Boolean);
          const positions = () => watched.map((e) => Math.round(e.getBoundingClientRect().top)).join(',');
          const settle = async () => {
            await new Promise((r) => setTimeout(r, 70));   /* let the scroll handler react */
            let prev = positions();
            for (let i = 0; i < 30; i++) {
              await new Promise((r) => setTimeout(r, 20));
              const now = positions();
              if (now === prev) return;
              prev = now;
            }
          };
          for (let y = 0; y < docH; y += Math.max(240, Math.round(innerHeight * 0.6))) {
            window.scrollTo({ top: y, behavior: 'instant' });
            await settle();
            /* The header's band, measured, not the 90px this used to assume.
               That constant was written when the header was about 90px tall;
               it is 104px on a phone today and 132px with the eight-item nav
               wrapped onto two rows, so text the header is legitimately in
               front of was being read as text the header had covered. Worse,
               the smart header slides away on a 380ms transition and this
               loop waits 70ms, so a scroll stop can land mid-slide: the
               failure was intermittent, and got likelier as the band grew.
               Measuring per stop is honest about where the header is right
               now, and the floor keeps it no more lenient than before. */
            const band = Math.max(90, header ? Math.round(header.getBoundingClientRect().bottom) : 0);
            for (const t of targets) {
              const r = t.getBoundingClientRect();
              /* Only text that is meant to be readable right now: fully
                 inside the viewport, below the header's own band. */
              if (r.top < band || r.bottom > innerHeight - 10 || r.width < 40) continue;
              const el = document.elementFromPoint(r.left + Math.min(20, r.width / 2), r.top + r.height / 2);
              if (!el || t.contains(el) || el === t) continue;
              if (getComputedStyle(el).position === 'sticky' || el.closest('.mth-track, .faq-nav, .sticky-head')) {
                bad.push(`${(t.textContent || '').trim().slice(0, 28)} under ${el.className || el.tagName}`);
              }
              if (bad.length >= 2) return bad;
            }
          }
          return bad;
        });
        if (covered.length) fail(path, view, cur, 'sticky covers text', covered.join(' | '));
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      }

      /* 9 — stat numbers are not empty */
      const empties = await page.evaluate(() =>
        [...document.querySelectorAll('[data-count], .case__n, .metric__n, .stat__n')]
          .filter((el) => el.offsetWidth && !(el.textContent || '').trim().replace(/[%+·\s]/g, ''))
          .map((el) => el.className || el.tagName)
          .slice(0, 3),
      );
      if (empties.length) fail(path, view, cur, 'empty stat number', empties.join(', '));

      /* 11 — a row has as many cells as the table has headers.
         The engine matrix shipped with three headers and six cells per row,
         because the headers came from the engine list and the cells came
         from a positional array that nobody updated. Three cells had no
         header, "Named" sat over the wrong column and the score read out of
         six. Counting both sides is the cheap way to never ship that again.
         Covers <table> and anything using the ARIA table/grid roles, which
         is every tabular thing on this site. */
      const ragged = await page.evaluate(() => {
        const out = [];
        const label = (el, i) =>
          `${el.closest('[id]')?.id || el.tagName.toLowerCase()}#${i}`;

        [...document.querySelectorAll('table')].forEach((t, i) => {
          const head = t.querySelector('thead tr') || t.querySelector('tr');
          if (!head) return;
          const cols = head.querySelectorAll('th, td').length;
          const body = [...t.querySelectorAll('tbody tr')].length
            ? [...t.querySelectorAll('tbody tr')]
            : [...t.querySelectorAll('tr')].slice(1);
          body.forEach((r) => {
            /* colspan counts for what it spans, or a summary row reads as
               ragged when it is doing the right thing. */
            const n = [...r.querySelectorAll('th, td')].reduce(
              (a, c) => a + (parseInt(c.getAttribute('colspan') || '1', 10) || 1), 0);
            if (n !== cols) out.push(`${label(t, i)}: ${cols} headers vs ${n} cells — ${(r.textContent || '').trim().slice(0, 40)}`);
          });
        });

        [...document.querySelectorAll('[role="table"], [role="grid"]')].forEach((t, i) => {
          const rows = [...t.querySelectorAll('[role="row"]')];
          if (rows.length < 2) return;
          const cols = rows[0].querySelectorAll('[role="columnheader"], [role="cell"], [role="gridcell"]').length;
          rows.slice(1).forEach((r) => {
            const n = r.querySelectorAll('[role="columnheader"], [role="cell"], [role="gridcell"], [role="rowheader"]').length;
            if (n !== cols) out.push(`${label(t, i)} (aria): ${cols} headers vs ${n} cells`);
          });
        });
        return out.slice(0, 3);
      });
      if (ragged.length) fail(path, view, cur, 'row/header cell mismatch', ragged.join(' | '));

      /* 12 — nothing inside the page needs a sideways swipe on a phone.
         Check 2 only catches the document scrolling; the engine matrix
         scrolled *inside itself*, which the document never noticed. At 390px
         its scroller was 348px wide with a 320px pinned prompt column, so
         three engine columns and a score shared 28px and the comparison was
         unreadable without swiping it through a slot. The page passed every
         check in this file.
         Only real scroll containers count — computed overflow-x of auto or
         scroll. An element with overflow visible reports a scrollWidth past
         its box without ever scrolling, so including those would flag every
         wrapper of a bleeding decoration. */
      if (view === 'mobile') {
        const swipers = await page.evaluate((allow) => {
          const ok = (el) => allow.some((s) => el.closest(s));
          return [...document.querySelectorAll('body *')]
            .filter((el) => {
              if (!el.offsetWidth || !el.offsetHeight) return false;
              const ov = getComputedStyle(el).overflowX;
              if (ov !== 'auto' && ov !== 'scroll') return false;
              return el.scrollWidth - el.clientWidth > 1 && !ok(el);
            })
            .map((el) => {
              const id = el.id ? `#${el.id}` : '';
              const cls = (el.getAttribute('class') || '').trim().split(/\s+/)[0];
              return `${el.tagName.toLowerCase()}${id}${cls ? '.' + cls : ''} ` +
                `(${el.scrollWidth}px in ${el.clientWidth}px)`;
            })
            .slice(0, 4);
        }, DELIBERATE_SCROLLERS);
        if (swipers.length)
          fail(path, view, cur, 'element scrolls sideways', swipers.join(' | '));
      }

      /* 13 — every engine mark resolves to a symbol on the page.
         The marks live in one <EngineSprite /> and each appearance is a
         <use href="#em-…">. A page that draws marks and forgets the sprite
         renders six empty chips next to six engine names, which looks like
         a loading state and passes every other check here. */
      const orphans = await page.evaluate(() => {
        const ids = new Set([...document.querySelectorAll('symbol[id^="em-"]')].map((s) => s.id));
        return [...document.querySelectorAll('use')]
          .map((u) => (u.getAttribute('href') || u.getAttribute('xlink:href') || '').replace(/^#/, ''))
          .filter((h) => h.startsWith('em-') && !ids.has(h))
          .slice(0, 3);
      });
      if (orphans.length)
        fail(path, view, cur, 'engine mark has no sprite', `missing symbol(s): ${[...new Set(orphans)].join(', ')}`);

      /* ============ 14–18: the mobile polish pass, 2026-12-18 ============
         Five rules Joe found broken by reading the live site on a phone.
         Each is here rather than in a checklist because every one of them
         was already true of pages that passed every check above. */

      /* 14 — no monospace in visible text.
         IBM Plex Mono used to set every source line, chip, caption, chart
         label and footer heading, which is what made the site read like a
         terminal. `code`/`kbd`/`samp`/`pre` are exempt: a literal prompt a
         reader is meant to type is the one place the face belongs. */
      const monos = await page.evaluate(() => {
        const out = [];
        const main = document.querySelector('main') || document.body;
        for (const el of main.querySelectorAll('*')) {
          if (!el.offsetWidth || !el.offsetHeight) continue;
          if (el.closest('code, kbd, samp, pre')) continue;
          const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          if (!own) continue;
          const ff = getComputedStyle(el).fontFamily;
          if (!/mono|courier/i.test(ff)) continue;
          out.push(`${el.tagName.toLowerCase()}.${(el.getAttribute('class') || '?').split(/\s+/)[0]} ` +
                   `"${el.textContent.trim().slice(0, 32)}"`);
        }
        return [...new Set(out)].slice(0, 3);
      });
      if (monos.length) fail(path, view, cur, 'monospace in body text', monos.join(' | '));

      /* 15 — nothing visible under 14px on a phone. */
      if (view === 'mobile') {
        const tiny = await page.evaluate(() => {
          const out = [];
          const main = document.querySelector('main') || document.body;
          for (const el of main.querySelectorAll('*')) {
            if (!el.offsetWidth || !el.offsetHeight) continue;
            const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
            if (!own) continue;
            const px = parseFloat(getComputedStyle(el).fontSize);
            if (px >= 13.9) continue;
            out.push(`${el.tagName.toLowerCase()}.${(el.getAttribute('class') || '?').split(/\s+/)[0]} ` +
                     `${px}px "${el.textContent.trim().slice(0, 26)}"`);
          }
          return [...new Set(out)].slice(0, 3);
        });
        if (tiny.length) fail(path, view, cur, 'text under 14px', tiny.join(' | '));
      }

      /* 16 — no fixed or sticky element sits on top of main content.
         A sticky header reserves its own space and is fine. What this
         catches is the floating element that covers what is behind it —
         the Menu pill that used to sit over the first line of whatever the
         reader had scrolled to. */
      const covering = await page.evaluate(() => {
        const main = document.querySelector('main');
        if (!main) return [];
        const out = [];
        for (const el of document.querySelectorAll('body *')) {
          const cs = getComputedStyle(el);
          if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
          if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0) continue;
          const r = el.getBoundingClientRect();
          if (r.width < 4 || r.height < 4) continue;
          if (el.contains(main) || main.contains(el)) continue;
          /* Does anything in main actually sit under it? Hit-test the box's
             centre: a bar that merely abuts the column is not covering it. */
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) continue;
          const stack = document.elementsFromPoint(cx, cy);
          const self = stack.indexOf(el) >= 0 ? stack.indexOf(el) : 0;
          const under = stack.slice(self + 1).find((n) => main.contains(n) && (n.textContent || '').trim());
          if (under) {
            out.push(`${el.tagName.toLowerCase()}.${(el.getAttribute('class') || '?').split(/\s+/)[0]} ` +
                     `over "${under.textContent.trim().slice(0, 30)}"`);
          }
        }
        return [...new Set(out)].slice(0, 3);
      });
      if (covering.length) fail(path, view, cur, 'fixed element covers content', covering.join(' | '));

      /* 17 — no table wider than the viewport on a phone.
         Below 640px every content table of three or more columns reflows
         into stacked cards, so none of them should be able to exceed the
         screen — including inside a scroll container, which is the shape
         this replaced. */
      if (view === 'mobile') {
        const wide = await page.evaluate(() => {
          const out = [];
          for (const t of document.querySelectorAll('main table')) {
            if (!t.offsetWidth) continue;
            const w = Math.max(t.scrollWidth, t.getBoundingClientRect().width);
            if (w <= document.documentElement.clientWidth + 1) continue;
            const cap = (t.querySelector('th, caption') || {}).textContent || '';
            out.push(`${Math.round(w)}px in ${document.documentElement.clientWidth}px ` +
                     `("${cap.trim().slice(0, 26)}")`);
          }
          return out.slice(0, 3);
        });
        if (wide.length) fail(path, view, cur, 'table wider than the screen', wide.join(' | '));
      }

      /* 18 — the alignment rule of 2026-12-30, enforced both ways.
         CENTRED: every H1 to H3, hero ledes, section intros, stat tiles, card
         titles and their one line, price strips, testimonials, CTA blocks and
         buttons. LEFT: bulleted lists, tables, FAQ questions and answers,
         form fields, and the body text of guides, research and case studies.
         Two tests per centred block: the computed alignment, and that its box
         sits on its parent's axis, because a narrow block with no auto
         margins is centred text in a left-hand box. */
      const axis = await page.evaluate(() => {
        const out = [];
        const shown = (n) => n.offsetWidth > 2 && n.offsetHeight > 2 && !n.closest('.sr-only, [hidden], .hp');
        const name = (n) => `${n.tagName.toLowerCase()}.${(n.getAttribute('class') || '?').split(/\s+/)[0]} ` +
          `"${(n.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`;
        const mid = (n) => {
          const r = n.getBoundingClientRect(), c = getComputedStyle(n);
          return (r.left + parseFloat(c.borderLeftWidth) + parseFloat(c.paddingLeft) +
                  r.right - parseFloat(c.borderRightWidth) - parseFloat(c.paddingRight)) / 2;
        };
        const CENTRED = ['h1', 'h2', 'h3', '.hero .lede', '.section-head p',
          '.metric p', '.hstat span', '.svc__d', '.two__k', '.two__d', '.cg__p', '.cg__n',
          '.sstrip__p', '.scan__d', '.pcard__n', '.pcard__who', '.pkg__lede', '.pkg__setup',
          '.plans p', '.plan-both', '.feeds__i', '.feeds__out', '.where', '.center-row',
          '.tst__card blockquote > p', '.ctaband__p', '.cta-card p', '.csx__m', '.csx__go',
          '.ct-card__k', '.ct-card__v', '.cs-pair__label', '.cs-card__t', '.cs-quote__q p', '.cs-close__more p', '.cs-lead__sub', '.keyans__k', '.keyans__v .cs-cap', '.rs-crumb', '.rs__chip', '.rs__lede', '.cs-lede', '.mth-acts__c', '.rcard__body', '.tglance__n', '.tabs__blurb', '.rs__by', '.rs__all', '.rel__t', '[data-form-intro]'];
        for (const n of document.querySelectorAll(CENTRED.map((s) => `main ${s}`).join(','))) {
          if (!shown(n)) continue;
          const c = getComputedStyle(n);
          if (c.textAlign !== 'center' && c.justifyContent !== 'center') { out.push(`${name(n)} is not centred`); continue; }
          /* Its box, against its parent's content box. A row parent places
             its own children, so only stacked ones are measured. */
          const p = n.parentElement, pc = getComputedStyle(p);
          if (c.display.startsWith('inline') || (pc.display.includes('flex') && pc.flexDirection.startsWith('row'))) continue;
          if (pc.display.includes('grid') && pc.gridTemplateColumns.split(' ').length > 1) continue;
          const r = n.getBoundingClientRect();
          if (Math.abs((r.left + r.right) / 2 - mid(p)) > 3) out.push(`${name(n)} sits off its column's centre`);
        }
        /* A button, or a row of them, sits on the centre of its block. */
        for (const row of new Set([...document.querySelectorAll('main .btn')].map((b) => b.parentElement))) {
          if (!shown(row) || row.closest('.pbx__bar, .pbx__side, .pbx__sum')) continue;
          const kids = [...row.children].filter(shown).filter((k) => k.matches('.btn, .textlink'));
          if (!kids.length) continue;
          const pos = getComputedStyle(kids[0].closest('.pbx') || kids[0]);
          if (pos.position === 'fixed' || pos.position === 'sticky') continue;
          const pc = getComputedStyle(row);
          if (kids.length < row.children.length && pc.display.includes('flex') && pc.flexDirection.startsWith('row')) continue;
          /* Same line by vertical middle: a text link is shorter than a button. */
          const vmid = (r) => (r.top + r.bottom) / 2;
          const rects = kids.map((k) => k.getBoundingClientRect());
          const line = rects.filter((r) => Math.abs(vmid(r) - vmid(rects[0])) < 8);
          const c = (Math.min(...line.map((r) => r.left)) + Math.max(...line.map((r) => r.right))) / 2;
          if (Math.abs(c - mid(row)) > 4) out.push(`${name(kids[0])} button is off centre`);
        }
        const LEFT = ['td', 'tbody th', '.prose li', '.panel__check li', '.two__l li', '.pcard__bul > span',
          '.qa summary', '.qa details > p', 'form label', 'form input', 'form textarea', 'form select',
          '.rs__body > p', '.art__body > p', '.cs-body > p', '.prose > p'];
        for (const n of document.querySelectorAll(LEFT.map((s) => `main ${s}`).join(','))) {
          if (!shown(n) || n.closest('.scard, .pbx, .cur, .section-head, .center-row, .ct-where')) continue;
          if (n.matches('.prose > p') && n.querySelector(':scope > :is(.btn, .textlink):only-child')) continue;
          if (getComputedStyle(n).textAlign === 'center') out.push(`${name(n)} is centred reading text`);
        }
        return [...new Set(out)];
      });
      if (axis.length) fail(path, view, cur, 'alignment', `${axis.length}: ${axis.slice(0, 4).join(' | ')}`);

      /* 19 — a table of three or more columns does not stay a table on a
         phone. Check 17 only catches one that overflows the screen; a
         three-column table at 390px usually fits and is unreadable anyway,
         four words to a line with the row label repeated down the left.
         The reflow is driven by data-label on the body cells, so a table
         without them was never going to stack: this catches both the missing
         attribute and a rule that stopped matching. */
      if (view === 'mobile') {
        const unstacked = await page.evaluate(() => {
          const out = [];
          for (const t of document.querySelectorAll('main table')) {
            if (!t.offsetWidth) continue;
            const cols = t.querySelectorAll('thead th').length;
            if (cols < 3) continue;
            const cell = t.querySelector('tbody td');
            if (!cell) continue;
            const head = (t.querySelector('thead th') || {}).textContent || '';
            /* Stacked means the cell has stopped being a table cell. It may
               then be block, grid or flex — the sector example on the home
               page lays each cell out as a grid — so the test is the one
               thing that matters: it is no longer in a table row. */
            const d = getComputedStyle(cell).display;
            const why = !cell.hasAttribute('data-label')
              ? 'no data-label on its cells'
              : d === 'table-cell' || getComputedStyle(cell.parentElement).display === 'table-row'
                ? `cells still ${d}`
                : null;
            if (why) out.push(`${cols} columns, ${why} ("${head.trim().slice(0, 26)}")`);
          }
          return out.slice(0, 3);
        });
        if (unstacked.length) fail(path, view, cur, 'wide table did not stack', unstacked.join(' | '));
      }

      /* 10 — screenshots, once per page per viewport (currency-independent) */
      if (SHOTS && cur === 'usd') {
        const name = `${path === '/' ? 'home' : path.replace(/^\//, '').replace(/\//g, '_')}-${view}.png`;
        await page.screenshot({ path: join(OUT, name), fullPage: true });
        shots.push(name);
      }

      if (!results.some((r) => r.page === path && r.view === view && r.cur === cur && !r.ok)) {
        results.push({ page: path, view, cur, ok: true });
      }
      await page.close();
    }
  }
  await ctx.close();
}

/* 5 — every internal link resolves (checked once against the built output) */
const built = new Set();
async function walk(dir, prefix = '') {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) await walk(join(dir, e.name), `${prefix}/${e.name}`);
    else if (e.name.endsWith('.html')) {
      built.add(`${prefix}/${e.name.replace(/\.html$/, '')}`.replace(/\/index$/, '') || '/');
    } else built.add(`${prefix}/${e.name}`);
  }
}
await walk(DIST);
for (const [href, from] of internalLinks) {
  const clean = href.replace(/\/$/, '') || '/';
  if (!built.has(clean) && !built.has(`${clean}/index`) && !built.has(href)) {
    fail(from, 'build', '-', 'dead internal link', href);
  }
}

/* 4 — whitespace and punctuation, over the whole build */
const { spawnSync } = await import('node:child_process');
const ws = spawnSync('node', [new URL('./check-whitespace.mjs', import.meta.url).pathname], {
  encoding: 'utf8',
});
if (ws.status !== 0) {
  fail('(build)', 'all', '-', 'whitespace/punctuation', (ws.stdout || '').trim().split('\n').slice(-6).join(' | '));
}

await browser.close();

/* ------------------------------------------------------------- summary */

const pages = [...new Set(results.map((r) => r.page))].sort();
const checked = results.length;
console.log(`\n${'PAGE'.padEnd(46)} ${'DESKTOP'.padEnd(9)} MOBILE`);
console.log('-'.repeat(68));
for (const p of pages) {
  const cell = (v) => {
    const rows = results.filter((r) => r.page === p && r.view === v);
    if (!rows.length) return '-';
    const bad = rows.filter((r) => !r.ok).length;
    return bad ? `${bad} FAIL` : 'ok';
  };
  console.log(`${p.padEnd(46)} ${cell('desktop').padEnd(9)} ${cell('mobile')}`);
}
console.log('-'.repeat(68));
console.log(
  `${pages.length} pages x 2 viewports x 3 currencies = ${checked} page-checks, ` +
    `${shots.length} screenshots in audit/`,
);
console.log(failures === 0 ? '\nPASS — whole site clean' : `\nFAIL — ${failures} problem(s)`);
process.exit(failures === 0 ? 0 : 1);
