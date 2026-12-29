/**
 * Turns a guide's written-out FAQ section into a native accordion, and
 * collapses the research pieces' Methodology section.
 *
 * WHY A BUILD-TIME PLUGIN AND NOT FRONT MATTER. The guides write their FAQ as
 * `**Question?**` followed by the answer, inside the markdown body. Moving the
 * questions into a front-matter array — the way the research pieces do it —
 * would flatten every answer to a plain string, and these answers carry
 * internal links. Wrapping the section in raw `<details>` HTML inside the
 * markdown has the same effect from the other direction: markdown is not
 * processed inside a raw HTML block, so the links go dead.
 *
 * Rewriting the already-parsed tree keeps the answers as markdown, keeps the
 * questions where an editor expects to find them, and leaves `faqsFromBody` —
 * which reads the SOURCE to build the FAQPage schema — untouched. The schema
 * and the visible text therefore still come from one place, which is what
 * check-faq-parity enforces.
 *
 * WHY IT IS A SÄTTERI PLUGIN. Astro 7 parses markdown with Sätteri, not
 * unified, so `markdown.rehypePlugins` needs `@astrojs/markdown-remark` and a
 * processor swap to run at all. Swapping the processor to get one transform
 * would re-render every article through a different pipeline — different smart
 * quotes, different heading ids — for no gain.
 *
 * CLOSED BY DEFAULT. No `open` attribute: the answers are in the HTML, hidden,
 * which is what an accordion is. Nothing here needs JavaScript.
 */
import { defineHastPlugin } from 'satteri';

const FAQ_HEADINGS = new Set(['faqs', 'frequently asked questions']);

/**
 * Sections collapsed whole, heading included. Methodology is reference
 * material a reader consults rather than reads: it is the longest section on
 * every research piece and the one that pushes the FAQ and the author byline
 * below the point most readers reach. Collapsed, it is still in the HTML and
 * still one click away — which is the whole reason the pieces publish it.
 */
const COLLAPSE_WHOLE = new Set(['methodology']);

/** The heading's anchor. Every name in COLLAPSE_WHOLE is plain words. */
const slugOf = (text) => text.trim().toLowerCase().replace(/\s+/g, '-');

const blank = (n) => n.type === 'text' && !n.value.trim();
const isEl = (n, tag) => n && n.type === 'element' && (!tag || n.tagName === tag);

/**
 * A plain-object deep copy of a node from the tree.
 *
 * Sätteri hands a visitor lazy stubs: a stub carries its arena id eagerly and
 * only snapshots the real fields when something reads them. Putting a stub
 * straight into a NEW node compiles to a reference back to the node it came
 * from — which, for a node this plugin also moves or removes, resolves to
 * nothing and the accordion renders empty. Copying field by field forces every
 * field to be read, so what lands in the new tree is content rather than a
 * pointer.
 */
function clone(n) {
  if (!n || typeof n !== 'object') return n;
  const out = { type: n.type };
  if (n.tagName !== undefined) out.tagName = n.tagName;
  if (n.value !== undefined) out.value = n.value;
  if (n.properties !== undefined) out.properties = { ...n.properties };
  if (n.children !== undefined) out.children = (n.children ?? []).map(clone);
  return out;
}

function details(summaryChildren, bodyChildren, extraClass, id) {
  return {
    type: 'element',
    tagName: 'details',
    properties: {
      className: extraClass ? ['fa', extraClass] : ['fa'],
      ...(id ? { id } : {}),
    },
    children: [
      {
        type: 'element',
        tagName: 'summary',
        properties: { className: ['fa__q'] },
        children: summaryChildren,
      },
      {
        type: 'element',
        tagName: 'div',
        properties: { className: ['fa__a'] },
        children: bodyChildren,
      },
    ],
  };
}

/** Every cell of a row, in order: a row header counts as a cell. */
function cellsOf(row) {
  return (row.children ?? []).filter((c) => isEl(c, 'td') || isEl(c, 'th'));
}

/** The first row of a table's head, wherever the head is. */
function headerRow(table) {
  for (const section of table.children ?? []) {
    if (isEl(section, 'thead')) {
      return (section.children ?? []).find((r) => isEl(r, 'tr'));
    }
  }
  return undefined;
}

/** Markdown has no caption syntax, so an article writes one as a paragraph on
 *  its own directly above the table: `Table: UK prices, October 2026`. */
const CAPTION = /^Table:\s+/;

export default function satteriFaqAccordion() {
  return defineHastPlugin({
    name: 'brandure-faq-accordion',
    element: [
      {
        /* EVERY BODY CELL LEARNS ITS COLUMN'S NAME.
           Below 640px a table of four or more columns either scrolls
           sideways or squeezes its text to nothing, and both are unreadable
           on a phone. The CSS stacks each row into a card there and prints
           the column name before the value — but a stacked cell with no
           label is just a list of values with no idea what they are.
           The name is carried as an ATTRIBUTE and drawn by CSS, not inserted
           as text, so the markup order and the text a crawler reads are
           exactly what they were. */
        filter: ['table'],
        visit(node, ctx) {
          const head = headerRow(node);
          if (!head) return;
          const heads = cellsOf(head);
          const names = heads.map((c) => ctx.textContent(c).trim());
          for (const c of heads) ctx.setProperty(c, 'scope', 'col');

          /* The caption paragraph moves inside the table, without its prefix. */
          const parent = ctx.parent(node);
          const idx = ctx.indexOf(node);
          if (parent && idx !== undefined) {
            const above = (parent.children ?? []).slice(0, idx).filter((n) => !blank(n)).pop();
            const said = isEl(above, 'p') ? ctx.textContent(above).trim() : '';
            if (CAPTION.test(said)) {
              ctx.prependChild(node, {
                type: 'element',
                tagName: 'caption',
                properties: {},
                children: [{ type: 'text', value: said.replace(CAPTION, '') }],
              });
              ctx.removeNode(above);
            }
          }

          if (names.length < 3) return;

          for (const section of node.children ?? []) {
            if (!isEl(section, 'tbody')) continue;
            for (const row of section.children ?? []) {
              if (!isEl(row, 'tr')) continue;
              cellsOf(row).forEach((cell, i) => {
                if (names[i]) ctx.setProperty(cell, 'data-label', names[i]);
              });
            }
          }
        },
      },
      {
        /* The guides write a question and its answer as ONE paragraph: a bold
           question, a single newline, the answer. So the question and answer
           are split out of one node rather than paired across two, and nothing
           around them is touched — a closing line, the italic "prices as of"
           note and the sources list all stay exactly where they were. */
        filter: ['p'],
        visit(node, ctx) {
          const kids = node.children ?? [];
          const first = kids.findIndex((c) => !blank(c));
          if (first === -1 || !isEl(kids[first], 'strong')) return;
          if (!ctx.textContent(kids[first]).trim().endsWith('?')) return;

          /* The answer starts on the line after the question, so its first
             text node opens with the newline that separated them. Trimmed, or
             the accordion's answer begins with a stray space. */
          const rest = kids.slice(first + 1).map(clone);
          if (rest.length && rest[0].type === 'text') {
            rest[0] = { ...rest[0], value: rest[0].value.replace(/^\s+/, '') };
          }
          if (rest.filter((c) => !blank(c)).length === 0) return;

          const parent = ctx.parent(node);
          const idx = ctx.indexOf(node);
          if (!parent || idx === undefined) return;
          const siblings = parent.children ?? [];

          let inFaq = false;
          for (let i = idx - 1; i >= 0; i -= 1) {
            const s = siblings[i];
            if (isEl(s) && /^h[1-6]$/.test(s.tagName)) {
              inFaq =
                s.tagName === 'h2' &&
                FAQ_HEADINGS.has(ctx.textContent(s).trim().toLowerCase());
              break;
            }
          }
          if (!inFaq) return;

          return details(
            (kids[first].children ?? []).map(clone),
            [
              {
                type: 'element',
                tagName: 'p',
                properties: {},
                children: rest,
              },
            ],
          );
        },
      },
      {
        /* A whole named section, heading included. The contents list links to
           the section by the heading's slug, and Astro has not put an id on
           the H2 by the time this visitor runs, so the id is derived here from
           the same text. It sits on the <details>, which is the element that
           has to open; ResearchLayout opens it when the hash names it. */
        filter: ['h2'],
        visit(node, ctx) {
          if (!COLLAPSE_WHOLE.has(ctx.textContent(node).trim().toLowerCase())) return;

          const parent = ctx.parent(node);
          const idx = ctx.indexOf(node);
          if (!parent || idx === undefined) return;
          const siblings = parent.children ?? [];

          const body = [];
          for (let i = idx + 1; i < siblings.length; i += 1) {
            const n = siblings[i];
            if (isEl(n, 'h2')) break;
            if (blank(n)) continue;
            body.push(n);
          }
          if (body.length === 0) return;
          for (const n of body) ctx.removeNode(n);

          return details(
            (node.children ?? []).map(clone),
            body.map(clone),
            'fa--whole',
            slugOf(ctx.textContent(node)),
          );
        },
      },
    ],
  });
}
