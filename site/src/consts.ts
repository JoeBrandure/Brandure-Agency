/** The identity sentence. See the note on SITE.identityLine. */
const IDENTITY =
  'Brandure is a remote AI search optimisation (AEO), SEO and web design agency for UK and UAE businesses, founded by Joe Hickman.';

export const SITE = {
  name: 'Brandure',
  legalName: 'Brandure',
  url: 'https://brandure.io',
  /* Changed from hello@ to joe@ on 2026-09-03 on instruction: joe@ is the
     mailbox that is actually read. This one constant feeds the footer link,
     the Organization schema in BaseLayout and llms.txt, so all three follow
     from here — none of those files was edited directly. */
  email: 'joe@brandure.io',
  /* Where Netlify form submissions are emailed. RECORDED HERE, NOT ENFORCED
     HERE. Netlify form notifications have no netlify.toml equivalent; they are
     set per-site in the Netlify UI, which is a Netlify write and therefore
     Joe's to make. This constant exists so the intended recipient is in the
     repo and the two forms cannot drift apart from it. Steps are in
     README.md under "Form notifications". */
  formsTo: 'joe@brandure.io',
  /* Corrected 2026-09-27: the vanity name is brandureagency, not brandure.
     Three consumers read this — the footer link, the Organization sameAs in
     BaseLayout, and llms.txt — so none of those files is edited directly. */
  linkedin: 'https://www.linkedin.com/company/brandureagency',

  /* Organization sameAs. Exactly these, in this order.
     https://clutch.co/profile/brandure — WITHOUT the "-0" — is a DIFFERENT
     COMPANY and must never appear here or anywhere else on the site. The
     correct profile is brandure-0. Equally, the only valid LinkedIn vanity is
     /company/brandureagency; /company/brandure is not ours.

     The Google Business Profile is the maps.google.com ?cid= form, supplied
     2026-11-12. The cid is the profile's own identifier, so the link
     survives a rename or a move in a way a /place/ URL built from the name
     does not.

     Sortlist came out on 2026-11-23 because the profile was dead, and went
     back in on 2026-11-25 on instruction. sameAs is a set of claims that
     this entity is the one at the other end of each link, so a URL that no
     longer resolves is a claim a consumer can only fail to verify — that
     was the reason for taking it out and it has not changed. What changed
     is the instruction, which presumes the profile is live again.

     Neither Sortlist nor Crunchbase has been confirmed to resolve from a
     build environment: both hosts are blocked outbound here. They are the
     two entries to re-check first if this list is ever audited. */
  sameAs: [
    'https://www.linkedin.com/company/brandureagency',
    'https://www.instagram.com/brandure.agency/',
    'https://clutch.co/profile/brandure-0',
    'https://www.goodfirms.co/company/brandure',
    'https://www.crunchbase.com/organization/brandure-e61a',
    'https://www.designrush.com/agency/profile/brandure-agency',
    'https://themanifest.com/company/brandure-0',
    'https://www.sortlist.com/agency/brandure-3',
    'https://www.trustpilot.com/review/brandure.io',
    'https://maps.google.com/?cid=8798909916733823593',
  ],

  /* GA4. Loaded only after the visitor grants analytics consent — see
     src/components/Analytics.astro. */
  ga4: 'G-4S5251FSXH',

  /* The consent banner renders its privacy link only when this is set. Set
     2026-10-25, when src/pages/privacy.astro was added. */
  privacyHref: '/privacy' as string | null,

  /* AE and GB only. US was removed on 2026-10-25: the Service node names the
     two markets the work is actually sold in, and Organization claiming a
     third contradicted it on the same page. */
  areaServed: ['AE', 'GB'],

  /* The contact number. `address` and `addressUk` were here until 2026-11-19
     and are gone: Brandure is remote in both markets, so there was no
     premises for either to describe, and a constant exists to be rendered.
     A phone number is a way to reach people, not a place, so it stays. */
  phone: '+971585081399',
  phoneDisplay: '+971 58 508 1399',
  /* The Calendly event the booking confirmation embeds. Verified against the
     Calendly API on 2026-09-08: account joe@brandure.io, event "15 Minute
     Meeting", Google Meet, active. The 15 matches the copy on the page — an
     event of a different length would contradict what the visitor just read.
     Set to null to fall back to promising times by email; nothing else needs
     changing either way. */
  bookingUrl: 'https://calendly.com/joe-brandure/15min' as string | null,
  /** THE AGENCY IN ONE LINE, FOR llms.txt AND NOTHING ELSE. It also fed the
   *  #service Service node until 2026-11-23, which is why it had to describe
   *  one service and three at once; that node has its own description now, so
   *  this sentence is free to be about the agency. Check the consumers before
   *  reusing it — a sentence read in two places has to suit both. */
  description:
    'Brandure is a remote AI search agency: AI search optimisation (AEO), SEO and web design, for businesses in the UK and the UAE.',

  /**
   * WHO WE ARE, IN ONE SENTENCE. Used as the Organization node's
   * disambiguatingDescription, as the footer line, as the "What is Brandure?"
   * answer and in llms.txt, so every one of them says the same thing.
   *
   * NOTHING HERE DENIES ANYTHING. Searchable Task 22 (12 November, 160
   * branded answers) found Google AI Overviews naming us first in 0 of 6 runs
   * on "What is Brandure?", with 39 of 55 of its answers carrying a
   * namesake's facts — and on "Brandure AEO agency" prompts we are named
   * first on every engine. So the gap is the bare name.
   *
   * The site used to answer that by naming the other companies and denying
   * them. Changed on instruction 2026-11-12 to say only what we are: a denial
   * puts their names on our pages, which is an association an engine would
   * otherwise have to make for itself. State the entity, repeat it
   * everywhere, and give the engines a cleaner answer to lift than the one
   * they currently have.
   */
  identityLine: IDENTITY,

  /** The Organization node's disambiguatingDescription: the same sentence, so
   *  the schema and the visible line cannot say different things. */
  disambiguatingDescription: IDENTITY,

  /* The Organization node's own description. Separate from SITE.description,
     which is the site's meta description and says more than a knowledge
     panel needs. */
  orgDescription:
    'Brandure is a remote AI search optimisation (AEO), SEO and web design agency for UK and UAE businesses. Brandure gets businesses named and cited in the answers ChatGPT, Google AI Overviews and Perplexity give their buyers. Founded by Joe Hickman.',

  /* THE LOGO, NOT THE SHARE IMAGE. This was /og/default.png, which is the
     1200×630 Open Graph card — a social banner standing in for a logo, which
     is not what Organization.logo means. It is now the square paper avatar
     from the brand kit, 1024×1024, described as an ImageObject in
     BaseLayout so a consumer gets its dimensions too. */
  logo: '/brand/brandure-avatar-paper-1024.png',

  /* "Brandure Agency" came off 2026-11-12. An alternateName tells an engine
     another string means this entity; that one is generic enough that several
     namesakes answer to it, so it was inviting the merge rather than
     preventing it. "Brandure AEO" is ours alone. */
  alternateName: ['Brandure AEO'],
} as const;

/** PostHog: organisation "Brandure Agency", EU region. phc_ keys are public
 *  by design — write-only, safe to ship in client HTML. */
export const POSTHOG = {
  key: 'phc_xBH3zTv58Wsjb65qEhQaBNyJtBpMxnq5kfdeMpoA9F2D',
  host: 'https://eu.i.posthog.com',
} as const;

/* Four items, not the six the reference layout carries. /work still stays out
   — those are invented case studies, and putting them in the primary nav would
   assert something the agency cannot back.

   Pricing moved from the home page anchor to its own page on 2026-10-21. The
   note here used to call the numbers unsettled; they are not, and have been
   published on the home page and /service for months. What was missing was an
   addressable URL — asked what Brandure costs, ChatGPT said the pricing was
   inaccessible, because a #fragment cannot be crawled or cited on its own. */
/**
 * THE PRIMARY NAV, grouped.
 *
 * Nine flat links had reached the point where they wrapped to three rows on a
 * phone and the header ate 153px of a 320px screen. Four groups and two direct
 * links fit one row to 1,100px and two below it.
 *
 * Every child link is in the HTML on every page: the groups are native
 * <details>, so the panel's contents are in the document whether it is open or
 * not, and a crawler or a reader with no JavaScript sees the same set a mouse
 * does. Nothing here is built by a script.
 */
export const NAV = [
  {
    label: 'Services',
    items: [
      { href: '/services#ai-search', label: 'AEO' },
      { href: '/services#seo', label: 'SEO' },
      { href: '/ai-ready-websites', label: 'Web design' },
    ],
  },
  {
    label: 'Markets',
    items: [
      { href: '/aeo-agency-uk', label: 'AEO agency UK' },
      { href: '/aeo-agency-dubai', label: 'AEO agency Dubai' },
    ],
  },
  {
    label: 'Proof',
    items: [
      { href: '/case-studies', label: 'Case studies' },
      { href: '/research', label: 'Research' },
    ],
  },
  {
    label: 'Learn',
    items: [
      { href: '/guides', label: 'Guides' },
      { href: '/method', label: 'Method' },
      { href: '/faq', label: 'FAQ' },
    ],
  },
  { href: '/pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
] as const;
